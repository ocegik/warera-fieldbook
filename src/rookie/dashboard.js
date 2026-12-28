import { t } from '../i18n/messages.js'
import { esc, fmt, fs, int, tbl, val } from '../common.js'
import { get, save, fetchGame } from '../api.js'
import { item } from '../media.js'
import { parseProfile } from '../planner/profile.js'
import { ammoNames } from '../solver.js'
import {
  ago,
  appendPoint,
  dailyDamage,
  investment,
  offsets,
  potential,
  products,
  wealthPoint
} from './model.js'
import { name, payback } from './tools.js'

const metric = (title, value, caption = '') =>
  `<div><small>${title}</small><strong>${value}</strong>${caption ? `<small>${caption}</small>` : ''}</div>`
const metrics = (...entries) => `<div class="dashMetrics">${entries.join('')}</div>`
const show = (v, d = 2) => (Number.isFinite(v) ? fmt(v, d) : '—')
const signed = (n) =>
  `<span class="${n >= 0 ? 'dashPositive' : 'dashNegative'}">${n > 0 ? '+' : ''}${fmt(n)}</span>`
const labels = {
  money: 'Cash',
  total: 'Total wealth',
  companies: 'Companies',
  items: 'Inventory',
  equipments: 'Equipment',
  weapons: 'Weapons'
}
function wealth(el, p, onTrack) {
  const now = wealthPoint(p),
    id = 'balances.' + p._id
  const display = () => {
    let history = get(id, []),
      recording = Array.isArray(history) && history.length > 0,
      failed = false
    if (recording && now) {
      history = appendPoint(history, now)
      failed = !save(id, history)
    }
    const past = now ? offsets.map((n) => history.find((x) => x.date === ago(now.date, n))) : []
    const change = (k, point) =>
      Number.isFinite(point?.[k]) && Number.isFinite(now?.[k]) ? signed(now[k] - point[k]) : '—'
    el.innerHTML =
      metrics(
        metric(
          'Level',
          show(p.leveling?.level, 0),
          'Rank bonus ' + show(p.skills?.attack?.militaryRankPercent, 1) + '%'
        ),
        metric('Cash', show(now?.money), 'Spendable coins'),
        metric('Total wealth', show(now?.total), 'Cash and assets'),
        metric('Weekly damage', show(p.rankings?.weeklyUserDamages?.value, 0), 'Game ranking')
      ) +
      `<div class="dashBox dashBalances"><div class="dashTitle"><h3>Balance changes</h3><a href="#rookie/wealth">How to read this →</a></div>
 ${now ? '<div class="dashPeriods">' + ['Yesterday', '7 days ago', '30 days ago'].map((s, i) => '<button data-period="' + i + '" aria-pressed="' + (i === 0) + '">' + s + '</button>').join('') + '</div><div data-comparison></div>' : '<p>WarEra did not return a wealth breakdown.</p>'}
 <p>${recording ? 'Tracking on this device since ' + esc(history[0].date) + '. ' : 'The game keeps wealth history private. '}Open this profile daily or refresh your saved player to record a reading. Only the last reading per UTC day is kept, for up to 90 dates.</p>
 ${failed ? '<p>Storage full. Today’s reading could not be saved.</p>' : ''}
 <div class="row wrap">${now || recording ? `<button data-balance>${recording ? 'Stop & clear history' : 'Start local tracking'}</button>` : ''}
 <a href="#log">Compare daily wealth →</a></div>
 ${
   recording
     ? `<details><summary>Saved readings · ${history.length}</summary>${tbl(
         ['UTC', 'Cash', 'Wealth'],
         history
           .slice()
           .reverse()
           .map((h) => [
             esc(new Date(h.time).toISOString().slice(0, 16).replace('T', ' ')),
             show(h.money),
             show(h.total)
           ])
       )}</details>`
     : ''
 }</div>`
    if (now) {
      const selectPeriod = (i) => {
        el.querySelectorAll('[data-period]').forEach((b) =>
          b.setAttribute('aria-pressed', +b.dataset.period === i)
        )
        el.querySelector('[data-comparison]').innerHTML =
          tbl(
            ['Asset', 'Now', 'Change'],
            Object.entries(labels).map(([k, label]) => [label, show(now[k]), change(k, past[i])])
          ) +
          (past[i]
            ? '<small>Compared with ' +
              esc(new Date(past[i].time).toISOString().slice(0, 16).replace('T', ' ')) +
              ' UTC.</small>'
            : '<small>No reading saved for ' + ago(now.date, offsets[i]) + '.</small>')
      }
      el.querySelectorAll('[data-period]').forEach((b) => (b.onclick = () => selectPeriod(+b.dataset.period)))
      selectPeriod(0)
    }
    const button = el.querySelector('[data-balance]')
    if (button)
      button.onclick = () => {
        if (recording && !confirm(t('Stop tracking and remove all saved balance readings for this player?')))
          return
        if (!save(id, recording ? [] : [now])) {
          button.textContent = 'Cannot save on this device'
          return
        }
        if (!recording) onTrack()
        display()
      }
  }
  display()
}
async function historyChart(el, userId) {
  try {
    const data = await fetchGame(
      'rankingSnapshot.getHistory',
      { entityId: userId, rankingType: 'userDamages', range: '30d' },
      300000
    )
    const rows = dailyDamage(data),
      known = rows.filter((x) => x.value != null)
    if (!known.length) throw Error()
    const max = Math.max(1, ...known.map((x) => x.value))
    const avg = known.reduce((s, x) => s + x.value, 0) / known.length
    el.innerHTML = `<div class="dashTitle"><h3>Damage history</h3><small>${int(avg)} / day over ${known.length} recorded days</small></div>
 <div class="dashBars">${rows.map((r) => `<div><b>${show(r.value, 0)}</b><div><i style="height:var(--amount);--amount:${((r.value ?? 0) / max) * 100}%"></i></div><small>${r.date.slice(5)}</small></div>`).join('')}</div><small>Daily change between consecutive lifetime damage snapshots, ending on the date shown (UTC). Missing days are excluded.</small>`
    return avg
  } catch {
    el.innerHTML = '<h3>Damage history</h3><p>Daily snapshots unavailable. Check the weekly total above.</p>'
  }
}
const priceStamp = () =>
  `<small>Goods · ${esc(document.querySelector('#planner .asof').textContent)} · ${esc(document.querySelector('#planner .gearStamp').textContent)}</small>`
function combat(el, p, gear, planner, load, average) {
  let profile
  try {
    profile = parseProfile(p, gear)
    if (!profile.kit) throw Error('We couldn’t verify an equipped kit for this player.')
  } catch (e) {
    el.innerHTML = `<h3>Damage potential</h3><p>${esc(e.message)} <a href="#planner">Enter a kit manually →</a></p>`
    return () => {}
  }
  const currentAmmo = ['', 'lightAmmo', 'ammo', 'heavyAmmo'].indexOf(gear?.ammo)
  el.innerHTML = `<div class="dashTitle"><h3>Damage potential</h3><a href="#rookie/burst">How it works →</a></div>
 <p>Using equipped rolls, skills, Mastery and rank. Try a battle bonus and a daily budget. The calculator picks food and ammo up to your limit.</p>
 ${fs([
   ['dashAmmo', 'Ammo limit', ammoNames, Math.max(0, currentAmmo)],
   ['dashBonus', 'Battle bonus %', 0, -99, 500],
   ['dashIncome', 'Net income / day', 0, 0],
   ['dashGoal', 'Save / day', 10, 0.01]
 ])}
 <label><input type="checkbox" id="dashPill"> Use one pill and fight only during the boost</label>
 <div data-potential aria-live="polite"></div>
 <button data-load>Use this budget in planner</button>`
  const out = el.querySelector('[data-potential]'),
    button = el.querySelector('[data-load]')
  const inputs = () => ({
    ammo: val('dashAmmo'),
    bonus: val('dashBonus'),
    pill: el.querySelector('#dashPill').checked,
    income: val('dashIncome'),
    target: val('dashGoal')
  })
  const draw = () => {
    if (!el.isConnected) return
    button.disabled = !!el.querySelector(':invalid')
    if (button.disabled) {
      out.textContent = 'Check the amounts and enter a positive savings target.'
      return
    }
    const o = inputs(),
      { bar, day, funded } = potential(profile, planner.prices, planner.gearCosts, o)
    if (!bar || !day) {
      out.textContent = 'This setup could not be estimated.'
      return
    }
    out.innerHTML =
      metrics(
        metric('Average hit', int(bar.unit), ['No ammo', 'Light ammo', 'Normal ammo', 'Heavy ammo'][bar.m]),
        metric('Full bar', int(bar.damage), bar.hits + ' hits · no food'),
        metric('Daily potential', int(day.damage), fmt(day.spent) + ' coins used'),
        metric(
          'Self-funded / day',
          funded ? int(funded.damage) : '—',
          funded ? fmt(funded.profit) + ' coins left' : 'Check income and goal'
        )
      ) +
      `${average() != null ? '<p>Recent average · ' + int(average()) + ' damage/day. That is ' + int((100 * average()) / day.damage) + '% of this setup’s daily estimate. Previous gear, bonuses and play time may differ.</p>' : ''}
 <p>${
   funded
     ? `For ${funded.hits} funded hits, use ${['no ammo', 'light ammo', 'normal ammo', 'heavy ammo'][funded.m]} and ${
         funded.qty
           .map((qty, i) => (qty ? qty + ' ' + ['bread', 'steak', 'cooked fish'][i] : ''))
           .filter(Boolean)
           .join(', ') || 'no food'
       }. Budget ${fmt(funded.food)} for food, ${fmt(funded.ammo)} for ammo, ${fmt(funded.vPill)} for the pill and ${fmt(funded.wear * funded.hits)} for gear wear. That is ${fmt((funded.spent * 1e6) / funded.damage)} coins per million damage.`
     : 'Enter reliable income after company expenses or use the company estimate below. No hits fit this savings goal yet.'
 }</p>
 <small>Expected values for ${o.pill ? '1.7 bars in the boost window' : '2.4 bars per day'}. Daily potential ignores cost. The funded estimate reserves full wear on every hit and excludes loot and payments. ${profile.warnings.length ? 'Check omitted bonuses for ' + esc(profile.warnings.join(', ')) + '.' : ''}</small><br>${priceStamp()}`
  }
  el.oninput = draw
  button.onclick = () => load(inputs())
  draw()
  return draw
}
export async function publicCompanies(userId, prices) {
  const ids = (await fetchGame('company.getCompanies', { userId, perPage: 12 })).items.slice(0, 12)
  const records = await Promise.all(
    ids.map((i) =>
      fetchGame('company.getById', { companyId: typeof i === 'string' ? i : i._id }, 300000).catch(() => null)
    )
  )
  const valid = records.filter(
    (x) =>
      Number.isInteger(x?.activeUpgradeLevels?.automatedEngine) &&
      x.activeUpgradeLevels.automatedEngine >= 1 &&
      x.activeUpgradeLevels.automatedEngine <= 7 &&
      products(prices).some((g) => g.k === x.itemCode)
  )
  return { ids, valid }
}

async function companies(el, p, planner, onImport) {
  const userId = p._id
  el.textContent = 'Reading public companies…'
  try {
    const { ids, valid } = await publicCompanies(userId, planner.prices)
    if (!el.isConnected) return
    if (!valid.length) throw Error('There are no companies to compare.')
    const cap = p.skills?.companies?.total
    el.innerHTML = `<div class="dashTitle"><h3>Company returns</h3><a href="#rookie/engine">AE payback →</a></div>
 <p>${valid.length} of ${ids.length} companies loaded · ${show(cap, 0)} active slots. Select the ones running. Start with base engines, then enter daily work and employee points plus wages and other costs. Private payroll is unavailable.</p>
 <div class="dashFleet">${valid
   .map((c, i) => {
     const u = c.activeUpgradeLevels
     return `<div><label><input type="checkbox" data-active ${ids.length <= cap && !c.isDisabled && !c.disabled ? 'checked' : ''}> ${item(c.itemCode)} ${name(c.itemCode)} · AE${u.automatedEngine}</label>
 <small>${esc(c.name || 'Company ' + (i + 1))} · Storage ${show(u.storage ?? 1, 0)} · Break room ${show(u.breakRoom ?? 1, 0)}${c.isFull ? ' · Storage full' : ''}</small>
 ${fs([
   ['dWork' + i, 'Extra PP / day', 0],
   ['dWage' + i, 'Costs / day', 0]
 ])}
 <div data-company></div></div>`
   })
   .join('')}</div>
 <div data-summary aria-live="polite"></div>
 <div class="row wrap"><button id="planCompanies">Review in company planner</button>${document.getElementById('dashIncome') ? '<button data-use>Use net for combat</button>' : ''}</div>`
    const boxes = [...el.querySelectorAll('.dashFleet>div')],
      net = el.querySelector('[data-summary]'),
      use = el.querySelector('[data-use]'),
      review = el.querySelector('#planCompanies')
    let rows = [],
      total = 0
    const draw = () => {
      if (!el.isConnected) return
      rows = []
      total = 0
      const options = [],
        goods = products(planner.prices)
      let invalid = false
      boxes.forEach((box, i) => {
        const c = valid[i],
          l = c.activeUpgradeLevels.automatedEngine,
          g = goods.find((g) => g.k === c.itemCode),
          extra = val('dWork' + i),
          cost = val('dWage' + i),
          active = box.querySelector('[data-active]').checked
        const x = investment(l, ids.length, planner.prices, g.v),
          profit = (l * 24 + extra) * g.v - cost
        const problem = !!box.querySelector(':invalid')
        box.querySelector('[data-company]').innerHTML = problem
          ? 'Check values'
          : `<b>${signed(profit)} / day</b> · ${fmt(g.v, 4)} / PP<br><small>${x.ae ? 'AE' + (l + 1) + ' · ' + fmt(x.ae.cost) + ' coins · ' + payback(x.ae.cost, x.gain) : 'Maximum engine'}</small>`
        if (!active) return
        invalid ||= problem
        rows.push([g.k, l, extra, 0, cost])
        total += profit
        if (x.ae && x.gain > 0)
          options.push({ title: (c.name || name(g.k)) + ' to AE' + (l + 1), ...x.ae, gain: x.gain })
      })
      if (ids.length < cap && ids.length < 12) {
        const best = goods[0],
          x = investment(1, ids.length, planner.prices, best.v)
        if (x.gain > 0) options.push({ title: 'New ' + name(best.k) + ' company', ...x.build, gain: x.gain })
      }
      const best = options.sort((a, b) => a.days - b.days)[0]
      const error = invalid
        ? 'Check the daily costs and points.'
        : !rows.length
          ? 'Select your active companies.'
          : rows.length > cap
            ? 'Too many companies for the current skill limit.'
            : ''
      review.disabled = !!error
      if (use) use.disabled = !!error || total <= 0
      net.innerHTML = error
        ? `<p>${error}</p>`
        : `<p><strong>${rows.length} selected · ${signed(total)} coins per day</strong> after ingredients and entered costs.</p>
 ${best ? `<p>Shortest estimated payback · ${esc(best.title)} costs ${fmt(best.cost)} coins in materials and adds ${fmt(best.gain)} daily. About ${fmt(best.days, 1)} active days to break even.</p>` : ''}
 ${rows.length > 4 ? '<p>Planning a move to war? Pick the two to four companies you will keep before transferring this budget.</p>' : ''}
 <small>Compares the next engine on each selected company and a new company if there is room. Assumes full uptime, sales at reference prices and base production. Excludes build time, local bonuses and changes to staff.</small><br>${priceStamp()}`
    }
    el.oninput = draw
    review.onclick = () => onImport(rows)
    if (use)
      use.onclick = () => {
        const input = document.getElementById('dashIncome')
        input.value = (Math.floor(total * 100) / 100).toFixed(2)
        input.dispatchEvent(new Event('input', { bubbles: true }))
        input.closest('.dashBox').scrollIntoView({ block: 'start' })
        input.focus({ preventScroll: true })
      }
    draw()
    return draw
  } catch (e) {
    el.innerHTML = `<h3>Company returns</h3><p>We couldn’t find company details for this player. <a href="#economy">Enter companies manually →</a></p>`
  }
}
export function dashboard(root, p, gear, planner, actions) {
  root.innerHTML = `<div class="dashJump"><button data-jump="[data-wallet]">Balance</button><button data-jump="[data-daily]">Damage</button><button data-jump="#companyList">Companies</button><button data-jump=".dashGear">Skills &amp; gear</button></div><div data-wallet></div><div class="dashBox" data-daily>Loading damage history…</div><div class="dashBox" data-combat></div><div class="dashBox" id="companyList"></div>`
  wealth(root.querySelector('[data-wallet]'), p, actions.watch)
  root.querySelectorAll('[data-jump]').forEach(
    (b) =>
      (b.onclick = () => {
        const target = root.parentElement.querySelector(b.dataset.jump)
        if (target.tagName === 'DETAILS') target.open = true
        target.scrollIntoView({ block: 'start' })
      })
  )
  let average
  const redraw = combat(root.querySelector('[data-combat]'), p, gear, planner, actions.load, () => average)
  historyChart(root.querySelector('[data-daily]'), p._id).then((x) => {
    average = x
    redraw()
  })
  let refresh
  companies(root.querySelector('#companyList'), p, planner, actions.import).then((fn) => (refresh = fn))
  return () => {
    if (root.isConnected) {
      redraw()
      refresh?.()
    }
  }
}
