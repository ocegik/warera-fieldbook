import { $, esc, fmt, int, num } from '../common.js'
import { fetchGame } from '../api.js'
import { estimateFill } from '../market.js'
import { foodNames, ammoNames, tier, guns, names } from '../solver.js'
import { dailyLimit, ammoCodes, foodCodes } from './model.js'
import { incomeFromWork, militaryRank, rankByBonus, trade, stamp } from './pricing.js'
import { limits } from '../planner/profile.js'

export function rankLabel(b) {
  const r = b.lifetime != null ? militaryRank(b.lifetime, b.reported) : rankByBonus(b.rank)
  return r && r.bonus === b.rank ? '#' + r.number + ' · ' + r.title : 'Custom bonus'
}
export function rankDialog(b, modal, apply) {
  modal(`<h2>Military rank</h2><form id="rankForm"><label>Lifetime damage ${num('rankDamage', b.lifetime ?? '', 0, Number.MAX_SAFE_INTEGER, 1, 'Lifetime damage')}</label>
    <div id="rankResult" aria-live="polite"></div>
    <p>Find total damage in your profile. Importing a player uses their game bonus. Manual estimates use the rounded thresholds in the <a class="accent" href="https://warera.wiki/en/military-rank" target="_blank" rel="noopener noreferrer">military rank table</a>.</p>
    <button class="btn">Use calculated bonus</button></form>`)
  const calc = () => militaryRank(+$('rankDamage').value)
  const show = () => {
    const r = calc()
    $('rankResult').innerHTML =
      $('rankDamage').checkValidity() && r
        ? `<h3>#${r.number} · ${r.title} · +${r.bonus}%</h3>${r.next ? int(r.next - +$('rankDamage').value) + ' damage to the next rank' : 'Maximum rank'}`
        : 'Enter a whole number.'
  }
  $('rankDamage').oninput = show
  show()
  $('rankForm').onsubmit = (e) => {
    e.preventDefault()
    apply(+$('rankDamage').value, calc().bonus)
  }
}
export function spending(b, o, x) {
  const cap = b.income - b.target
  const toggle = b.funded
    ? ''
    : `<button type="button" id="simCap">${b.capped ? 'Show full daily cost' : 'Limit daily hits to budget'}</button>`
  if (!x)
    return (
      '<div class="simBudget">' +
      '<b class="loss">No funded attacks</b><p>Check your budget above or try cheaper gear.</p>' +
      toggle +
      '</div>'
    )
  const gap = cap - x.spent,
    safe = gap >= -1e-7
  const limit = b.funded
    ? { hits: x.hits, meals: x.i, damage: x.damage, spent: x.spent }
    : dailyLimit(o, b.food)
  const label = safe ? 'Within budget' : x.profit < 0 ? 'Projected loss' : 'Below savings goal'
  const food = limit.meals && !b.funded ? ' · ' + limit.meals + ' ' + foodNames[b.food - 1] : ''
  const ammo = x.m
    ? ' · ' + limit.hits + ' ' + (x.m === 2 ? 'standard' : ammoNames[x.m].toLowerCase()) + ' rounds'
    : ''
  const pack =
    (b.funded ? x.qty.map((n, i) => (n ? ' · ' + n + ' ' + foodNames[i] : '')).join('') : food) +
    ammo +
    (b.pill ? ' · 1 pill' : '')
  const bad = b.income - Math.abs(b.income) * 0.2 - x.spent * 1.2
  return `<div class="simBudget ${safe ? 'within' : ''}"><div class="simCaption"><b class="${safe ? 'gain' : 'loss'}">${label}</b><strong>${fmt(x.spent)} G/day</strong></div>
  <div class="simBar"><i style="width:${cap > 0 ? Math.min(100, (100 * x.spent) / cap) : 100}%"></i></div>
  <small>${b.capped ? 'Daily limit on · ' : ''}${fmt(b.income)} income − ${fmt(b.target)} to keep = ${fmt(cap)} G available</small>
  <p>${limit.hits ? `<b>Stop at ${int(limit.hits)} hits/day</b>${pack}. Budget ${fmt(limit.spent)} G for about ${int(limit.damage)} damage.` : '<b>Hold fire.</b> No hits fit this kit and savings goal. Try a cheaper set or Optimize.'}</p>
  <small>${safe ? 'Savings cushion' : 'Cut spending by'} <b>${fmt(Math.abs(gap))} G</b> · Same hits, bad day <b class="${bad < 0 ? 'loss' : 'gain'}">${fmt(bad)} G</b></small>
  <div class="simActions">${toggle}<a href="#log">Daily wealth →</a></div></div>`
}
export function editQuote(next, i, t) {
  if (!t) return ''
  const range = limits(i, t)
  return `<div class="simQuote"><div id="rollMarket"></div>
  <label>Exact offer · G per full item<input id="simOffer" type="number" min="0.000001" max="1000000" step="any" placeholder="Use estimate" value="${next.offers?.[i] ?? ''}"></label>
  <small>Leave blank for the matching sale median, or the tier average if no sales match. Editing stats clears a previous offer.</small>
  <details><summary>Check an offer by ID</summary><input id="offerId" type="text" aria-label="WarEra item offer ID" placeholder="24-character offer ID" maxlength="24"><button id="offerRead" type="button">Check offer</button><small id="offerStatus" role="status"></small></details>
  <details><summary>Compare ${range.join('–')} rolls</summary><div id="rollTable"></div></details></div>`
}
export function updateQuote(i, t, costs, clear = false) {
  if (!t) return
  if (clear) {
    $('simOffer').value = ''
    $('offerStatus').textContent = ''
  }
  const value = +$('sim-roll' + i).value,
    crit = i ? 0 : +$('sim-roll6').value
  const match = trade(i, t, value, crit)
  const [lo, hi] = limits(i, t)
  $('rollMarket').innerHTML = match
    ? `<b>${fmt(match.median, 4)} G median</b> · ${match.count} matching sales<br>Last sale ${match.last} G · ${new Date(match.time).toISOString().slice(0, 16).replace('T', ' ')} UTC`
    : `No matching sales · ${fmt(costs[t][i], 4)} G tier average`
  $('rollTable').innerHTML = Array.from({ length: hi - lo + 1 }, (_, j) => {
    const row = trade(i, t, lo + j, crit)
    return `<button type="button" data-roll-value="${lo + j}" aria-pressed="${lo + j === value}">+${lo + j} ${i ? '' : 'ATK'}<span>${row ? fmt(row.median) + ' G' : 'No sale'}</span></button>`
  }).join('')
  $('rollTable').onclick = (e) => {
    const target = e.target.closest('[data-roll-value]')
    if (!target) return
    $('sim-roll' + i).value = target.dataset.rollValue
    updateQuote(i, t, costs, true)
  }
}
export const marketNote = `<a href="https://sim.warera.app/combat" target="_blank" rel="noopener noreferrer">Sale medians</a> · 72h ending ${stamp}. Tap a piece to check sales or enter a current offer.`

export function kitLabel(x) {
  return x.gear.every((t) => t === x.gear[0])
    ? 'Full ' + tier[x.gear[0]]
    : x.gear.map((t, i) => (i ? names[i] + ' ' + tier[t] : guns[t])).join(' · ')
}
export async function shopping(x, modal, daily) {
  const rows = [
    ...x.qty.map((q, i) => [foodCodes[i + 1], foodNames[i], q]),
    [ammoCodes[x.m], (x.m === 2 ? 'Standard' : ammoNames[x.m]) + ' ammo', x.m ? x.hits : 0],
    ['cocain', 'Pill', x.vPill ? 1 : 0]
  ].filter((row) => row[2])
  modal(
    `<h2>Supply orders</h2><p>Cheapest sell orders for these quantities, up to 100 orders per item. Check the game before buying. The forecast uses reference prices.</p><div id="supplyOrders">Checking orders…</div>`
  )
  const out = $('supplyOrders')
  const totals = await Promise.all(
    rows.map(async ([itemCode, label, n]) => {
      try {
        const book = await fetchGame('tradingOrder.getTopOrders', { itemCode, limit: 100 }, 0)
        const fill = estimateFill(book, 'buy', n)
        return { label, n, ...fill }
      } catch {
        return { label, n }
      }
    })
  )
  if (!out.isConnected) return
  const full = totals.every((x) => x.filled === x.n)
  const sum = totals.reduce((s, r) => s + (r.total ?? 0), 0)
  const cost = x.wear * x.hits + sum
  const dailyNote =
    daily && full
      ? `<p>After supplies and wear, keep ${fmt(daily.income - cost)} G today. ${daily.income - cost >= daily.target ? 'This meets your goal.' : 'This misses your goal by ' + fmt(daily.target + cost - daily.income) + ' G.'}</p>`
      : ''
  out.innerHTML =
    totals
      .map(
        (r) =>
          `<p><b>${r.n} × ${esc(r.label)}</b><br>${r.best ? `From ${r.best} G · ${r.filled} available for ${fmt(r.total, 5)} G` : 'No price available'}</p>`
      )
      .join('') +
    (full
      ? `<h3>${fmt(sum, 5)} G total</h3><p>With wear, this window costs ${fmt(cost)} G.</p>${dailyNote}`
      : 'Some quantities are unpriced.') +
    '<small>Checked ' +
    new Date().toISOString().slice(11, 19) +
    ' UTC</small>'
}

// Offers are read by ID. Never treat a different roll or a worn item as a full replacement.
export function offerLookup(i, code, attribute) {
  const button = $('offerRead')
  if (!button) return
  button.onclick = async () => {
    const id = $('offerId').value.trim()
    const status = $('offerStatus')
    if (!/^[a-f0-9]{24}$/i.test(id)) {
      status.textContent = 'Use the 24-character offer ID from WarEra.'
      return
    }
    button.disabled = true
    status.textContent = 'Checking WarEra…'
    try {
      const v = await fetchGame('itemOffer.getById', { itemOfferId: id }, 0)
      if (!button.isConnected || $('offerId').value.trim() !== id) return
      const item = v.item ?? v.equipment
      if (
        (v._id && v._id !== id) ||
        (v.itemCode ?? item?.code) !== code ||
        !Number.isFinite(v.price) ||
        v.price <= 0 ||
        v.price > 1e6 ||
        v.quantity === 0 ||
        v.soldAt ||
        v.cancelledAt ||
        v.isActive === false
      ) {
        status.textContent = 'No matching offer price. Check the item and availability.'
        return
      }
      const match =
        item?.skills?.[attribute] === +$('sim-roll' + i).value &&
        (i || item.skills.criticalChance === +$('sim-roll6').value)
      status.textContent = 'Offer ' + v.price + ' G. '
      if (!match || item.state !== 100 || (item.maxState != null && item.maxState !== 100)) {
        status.textContent += 'Check stats and condition in WarEra before entering a full replacement price.'
        return
      }
      $('simOffer').value = v.price
      status.textContent += 'Matching roll at full condition. Confirm availability in game.'
    } catch {
      status.textContent = 'Offer unavailable. Enter a verified price manually.'
    } finally {
      button.disabled = false
    }
  }
}

export function budgetDialog(b, skills, modal, apply) {
  const defaults = b.workPlan ?? { actions: 20, active: 2, engine: 4, margin: 0.095, other: 25 }
  const entries = [
    ['actions', 'Work actions / day', 0, 100, 1],
    ['active', 'Active companies', 0, 30, 1],
    ['engine', 'Engine level per company', 1, 7, 1],
    ['margin', 'Net G per PP', 0, 100, 'any'],
    ['other', 'Other net G / day', -1e6, 1e8, 'any']
  ]
  modal(`<h2>Work income</h2><p>Use the same engine level across active companies. Enter the sale value per production point after ingredients. Subtract payroll and add reliable rewards under Other. For different engines use <a href="#economy" class="accent">Companies</a>.</p>
  <form id="workPlan"><div class="simFields">${entries.map(([k, label, min, max, step]) => `<label>${label}${num('work-' + k, defaults[k], min, max, step, label)}</label>`).join('')}</div>
  <p id="workOutput"></p><small>Example values until edited. Assumes 2.4 Energy bars per day, free storage and all output sold. Work actions and companies are capped by your skills.</small>
  <button class="btn">Link to daily income</button></form>`)
  const read = () => Object.fromEntries(entries.map(([k]) => [k, +$('work-' + k).value]))
  const render = () => {
    const plan = read()
    const x = incomeFromWork(skills, plan)
    $('workOutput').textContent = $('workPlan').checkValidity()
      ? x.actions +
        ' actions · ' +
        x.active +
        ' companies · ' +
        int(x.points) +
        ' PP = ' +
        fmt(x.income) +
        ' G/day'
      : 'Check your values.'
  }
  $('workPlan').oninput = render
  render()
  $('workPlan').onsubmit = (e) => {
    e.preventDefault()
    apply(read())
  }
}
