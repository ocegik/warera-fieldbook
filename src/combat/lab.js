import { t } from '../i18n/messages.js'
import { companyPicker } from '../planner/companies.js'
import { production, quote, incomeFromWork } from './pricing.js'
import {
  budgetDialog,
  offerLookup,
  rankLabel,
  rankDialog,
  spending,
  editQuote,
  updateQuote,
  marketNote,
  kitLabel,
  shopping
} from './advice.js'
import { get, save, fetchGame } from '../api.js'
import { myPlayer } from '../account.js'
import { item } from '../media.js'
import { $, esc, fmt, int, put, num } from '../common.js'
import { route, total, masteryCost, tier, guns, names, foodNames } from '../solver.js'
import { limits, codeFor, attributes } from '../planner/profile.js'
import {
  windows,
  example,
  changeGear,
  optionsFor,
  forecast,
  distribution,
  fromPlayer,
  validBuild,
  ammoCodes,
  foodCodes
} from './model.js'

const ink = [
  '#ffb568',
  '#69ccc3',
  '#ff9292',
  '#e098bb',
  '#76b5ff',
  '#80dce6',
  '#75dca1',
  '#f2c469',
  '#c8adff',
  '#76b5ff',
  '#ffb568',
  '#75dca1',
  '#c8adff'
]
const glyphs = [
  'Swords',
  'Crosshair',
  'Zap',
  'Target',
  'Shield',
  'Activity',
  'HeartPulse',
  'Utensils',
  'Star',
  'Zap',
  'Factory',
  'Landmark',
  'Users'
]
const stats = ['Attack', 'Crit dmg', 'Armor', 'Armor', 'Dodge', 'Precision', 'Crit chance']
const signed = (x) => (x > 0 ? '+' : '') + fmt(x)
const tint = (x) => (x < 0 ? 'loss' : 'gain')
const saved = () => {
  const entries = get('simBuilds', [])
  return Array.isArray(entries) ? entries.filter(validBuild).map((b) => ({ ...b, reading: null })) : []
}
let draftPlayerId = null,
  panel = 0,
  build = { ...example(), capped: true },
  win = 2,
  pin = null,
  mode = 'sp',
  edited = false,
  version = 0
const line = (label, value, cls = '') =>
  `<div class="simLine"><span>${label}</span><b class="${cls}">${value}</b></div>`
const pick = (key, labels, v) =>
  `<select id="sim-${key}" aria-label="${key}">${labels.map((t, i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`
const field = (key, label, value, min, max, step = 'any') =>
  `<label>${label}${num('sim-' + key, value, min, max, step, label)}</label>`
const summary = (x) =>
  [
    ...x.qty.map((q, i) => (q ? q + ' × ' + foodNames[i] : '')).filter(Boolean),
    x.m ? x.hits + ' × ' + ['', 'Light', 'Standard', 'Heavy'][x.m] + ' ammo' : 'No ammo',
    x.vPill ? '1 pill' : ''
  ]
    .filter(Boolean)
    .join(' · ')
function supply(pic, label, html) {
  return `<label class="simSupply">${item(pic) || '<span>—</span>'}<span>${label}</span>${html}</label>`
}
export function combatDraft() {
  return { build: structuredClone(build), version, edited, playerId: draftPlayerId }
}
export function simulatePlayer(p, gear) {
  useDraft(fromPlayer(p, gear), p._id)
}
export function useDraft(next, id = null) {
  if (!validBuild(next)) throw Error('Check the imported ranks and equipment.')
  draftPlayerId = id
  build = structuredClone(next)
  edited = true
  panel = 0
  version++
}
export function useIncome(v) {
  build = { ...build, income: v, workPlan: undefined, funded: false }
  edited = true
  version++
}
export function currentForecast(planner) {
  const o = optionsFor(build, planner.prices, planner.gearCosts)
  return { name: build.name, window: windows[win], kit: forecast(o, win, build.food, build.funded) }
}
export function combat(ctx) {
  const { icon, paint, modal, planner, notify, account, signal, send } = ctx
  const host = $('view')
  let pendingImport = false
  const live = () => !signal.aborted && !!$('simLab')
  const dialog = () => $('dialog').close()
  let timer
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
  function change(next, reset = false) {
    if (reset) next.funded = false
    if (!validBuild(next)) return notify('Check the level, skill points and equipment ranges.')
    if (next.workPlan)
      next.income = incomeFromWork(
        next.sp.map((v, i) => v + next.mp[i] + next.extra[i]),
        next.workPlan
      ).income
    build = next
    edited = true
    version++
    draw()
  }
  function edit(fn, reset = false) {
    const next = structuredClone(build)
    fn(next)
    change(next, reset)
  }
  function draw(patch = false) {
    const b = build
    const opts = optionsFor(b, planner.prices, planner.gearCosts)
    if (win === 3 && !b.reading) win = 2
    const series = windows.slice(0, b.reading ? 4 : 3).map((_, i) => forecast(opts, i, b.food, b.funded))
    const x = series[win]
    const s = opts.skill,
      r = b.rolls
    const armor = 6 * s[8] + r[2] + r[3],
      dodge = 4 * s[9] + r[4]
    const values = [
      100 + 25 * s[4] + r[0] + 4 * Math.max(0, 50 + 5 * s[5] + r[5] - 100),
      Math.min(100, 50 + s[5] * 5 + r[5]) + '%',
      Math.min(100, 10 + s[6] * 5 + r[6]) + '%',
      100 + s[7] * 20 + r[1] + 4 * Math.max(0, 10 + s[6] * 5 + r[6] - 100) + '%',
      armor,
      dodge,
      100 + 10 * s[10],
      4 + s[11],
      5 + 2 * s[12] + '%'
    ]
    const eco = production(s)
    values.push(eco.energy, eco.work, eco.companies, eco.management)
    const mult =
      (1 + b.rank / 100) *
      (1 + b.bonus / 100) *
      (b.pill ? 1.6 : 1) *
      [1, 1.1, 1.2, 1.4][x?.m ?? (b.funded ? 0 : b.ammo)]
    const sp = 4 * Math.min(50, b.level) - total(b.sp),
      mp = Math.max(0, b.level - 50) - masteryCost(b.mp)
    const pts = mode === 'mp' ? mp : sp
    const metric = (glyph, label, value, cls = '') =>
      `<div><small>${icon(glyph)}${label}</small><strong class="${cls}">${value}</strong></div>`
    const daily = series[2]
    const cap = b.income - b.target
    const auto = !b.funded && cap >= 0 ? forecast({ ...opts, ammo: 3 }, 2, b.food, true) : null
    const budgetTip =
      !daily || cap < 0
        ? cap < 0
          ? 'Enter daily earnings above ' + fmt(b.target) + ' G to fund this plan.'
          : 'No hits fit. Try cheaper gear or turn off the pill.'
        : daily.spent > cap + 1e-7
          ? 'Over budget by ' + fmt(daily.spent - cap) + ' G. Limit daily hits or use auto supplies.'
          : int(daily.hits) + ' hits/day · ' + fmt(daily.spent) + ' G cost · ' + fmt(daily.profit) + ' G left'
    const windowTip = [
      'One full bar of health and hunger. No regeneration.',
      'Full bars plus eight hours of recovery.',
      b.pill
        ? 'One pill window with 1.7 bars of recovery budgeted.'
        : '24 hours of recovery, with no extra starting bar.',
      'Current HP and whole hunger slots at import. No regeneration.'
    ][win]
    const html = `<div id="simLab">
      <div class="simToolbar"><h1>Combat simulator</h1>
        <div class="simButtons"><button id="simLoad">${icon('UserRoundPlus')}${myPlayer() ? 'Load my player' : 'Import player'}</button><button id="simBuilds">${icon('Bookmark')} Builds</button><button class="btn" id="simOptimize">${icon('Zap')} Optimize</button></div>
      </div>
      <div class="combatStart">
        <div><strong>${esc(b.name)} · Level ${b.level}</strong><small>${b.workPlan ? 'Income follows your work plan. Type an amount to unlink.' : b.name === 'Example' ? 'Sample build. Import your player or edit the amounts.' : 'Use earnings after wages and materials, before combat.'}</small><a href="#guide/30">How to read your forecast →</a></div>
        <div class="simFields">${field('income', 'Net income · G/day', b.income, -1e6, 1e10)}${field('target', 'Keep · G/day', b.target, 0.01, 1e10)}</div>
        <div class="combatEstimate"><button type="button" id="simWork">${b.workPlan ? 'Edit linked work' : 'Estimate from work'}</button>${myPlayer() ? '<button type="button" id="simCompanies">Use my companies</button>' : ''}</div>
        <div class="combatPlan"><div><small>Daily plan · ${b.funded ? 'Auto supplies' : b.capped ? 'Budget limit on' : 'Full cost'}</small><b class="${daily && daily.spent <= cap + 1e-7 ? 'gain' : 'loss'}">${budgetTip}</b></div>
        ${b.funded ? '<button id="stopAuto">Choose supplies</button>' : `<button id="autoPack" ${auto ? '' : 'disabled'}>Auto supplies${auto ? ' · ' + int(auto.damage) + ' dmg' : ''}</button>`}
        </div>
      </div>
      <div class="simKpis" aria-live="polite">
        ${metric('Crosshair', windows[win] + ' damage', x ? int(x.damage) : win === 3 ? 'No hits' : 'No fit', 'heat')}
        ${metric('Swords', 'Attempts', x ? int(x.hits) : '—')}
        ${metric('Coins', 'Cost · G', x ? fmt(x.spent) : '—')}
        ${metric('Wallet', 'G per 1M dmg', x ? fmt((x.spent * 1e6) / x.damage, 1) : '—')}
      </div>
      <div class="simDesktopJump">${['Loadout', 'Skills'].map((name, i) => `<button data-edit="${i}" aria-pressed="${i === (panel === 1 ? 1 : 0)}">${name}</button>`).join('')}<a href="#ops">Plan a strike ${icon('ArrowRight')}</a></div>
      <div class="simJump">${['Loadout', 'Skills', 'Forecast'].map((name, i) => `<button data-panel="${i}" aria-pressed="${i === panel}">${name}</button>`).join('')}</div>
      <div class="simGrid" data-active="${panel}">
      <section class="simBox"><div class="simTitle"><h2>${icon('Shield')} Loadout</h2>
        <div class="simSwitch">${['min', 'mid', 'max'].map((m) => `<button data-preset="${m}">${m}</button>`).join('')}</div></div>
      <div class="simBulk"><label for="sim-set">Full set</label><select id="sim-set"><option value="" disabled selected>${b.gear.every((t) => t === b.gear[0]) ? tier[b.gear[0]] + ' set' : 'Choose rarity'}</option>${tier.map((label, t) => `<option value="${t}">${label} · ${guns[t]}</option>`).join('')}</select><button id="simCompareSets">Compare</button></div>
      <div class="simPieces">${b.gear
        .map((t, i) => {
          const q = quote(b, i, planner.gearCosts)
          return `<button data-piece="${i}" data-rarity="${t}" title="Edit ${names[i]}"><small>${names[i]}</small>${t ? item(codeFor(i, t)) : '<span>—</span>'}<b>${i ? tier[t] : guns[t]}</b><em>${t ? '+' + r[i] + ' ' + (i ? stats[i] : 'ATK') : 'Empty'}${!i && t ? ' · ' + r[6] + '%' : ''}</em><span class="piecePrice">${t ? q.source + ' ' + fmt(q.price) + ' G' : '—'}</span></button>`
        })
        .join('')}</div>
      <div class="simInset">${line('Full kit · replacement', fmt(opts.quotes.reduce((a, v) => a + v, 0)) + ' G')}
        <small class="simNote">${marketNote}</small><h3>Supplies ${b.funded ? (b.objective === 'cases' ? '· case farming' : '· funded damage') : ''}</h3>
        ${
          b.funded
            ? `<p>${x ? summary(x) : 'Over budget'}</p><button id="simManual">Choose supplies manually</button>`
            : supply(
                ammoCodes[b.ammo],
                'Ammo',
                pick('ammo', ['None', 'Light +10%', 'Standard +20%', 'Heavy +40%'], b.ammo)
              ) +
              supply(
                foodCodes[b.food],
                'Food',
                pick('food', ['None', 'Bread +10% HP', 'Steak +15% HP', 'Fish +20% HP'], b.food)
              )
        }
        ${supply('cocain', 'Pill', pick('pill', ['Off', '+60% · 8h'], +b.pill))}
        <div class="simUnits">${[
          ammoCodes[b.funded ? x?.m : b.ammo],
          ...(b.funded ? foodCodes.slice(1).filter((_, i) => x?.qty[i]) : [foodCodes[b.food]]),
          b.pill ? 'cocain' : ''
        ]
          .filter(Boolean)
          .map((k) => `<span>${item(k)} ${fmt(opts.price[k], 4)} G</span>`)
          .join('')}</div>
        <div class="simRank"><button id="simRank">${icon('Medal')}${rankLabel(b)}</button><b>${fmt((mult - 1) * 100, 1)}% attack bonus</b></div>
        <div class="simFields">${field('rank', 'Rank bonus %', b.rank, 0, 1e10)}${field('bonus', 'Battle bonus %', b.bonus, -99, 500)}</div>
        <small class="simNote">Click the rank to calculate it from lifetime damage. Battle bonus is the combined modifier on your side.</small>
      </div></section>
      <section class="simBox"><div class="simTitle"><h2>${icon('Target')} Skills</h2>
        <div class="simSwitch">${['sp', 'mp'].map((k) => `<button data-skill-mode="${k}" aria-pressed="${mode === k}">${k === 'sp' ? sp : mp} ${k.toUpperCase()} left</button>`).join('')}</div></div>
      <div class="simOwner"><b>${esc(b.name)}</b><button id="simRanksPlan">War builds</button><label>Level ${num('sim-level', b.level, 10, 70, 1, 'Level')}</label></div>
      <div class="simRanks">${values
        .map((v, j) => {
          const i = (j + 4) % 13,
            n = b[mode][i],
            cost = mode === 'mp' ? 2 ** n : n + 1
          return `${i === 0 ? '<h3 class="ecoBand">Economy · shared points</h3>' : ''}<div style="--stat:${ink[j]}"><span>${icon(glyphs[j])}${planner.skills[i]}</span><b>${v}</b>
          <div class="simPips" aria-hidden="true">${Array.from({ length: mode === 'sp' ? 10 : 4 }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>
          <button aria-label="Decrease ${planner.skills[i]}" data-step="-${i}" ${n ? '' : 'disabled'}>−</button><strong>${n}</strong><button data-step="${i}" aria-label="Increase ${planner.skills[i]}" title="Costs ${cost} ${mode.toUpperCase()}" ${cost > pts || n >= (mode === 'mp' ? 4 : 10) ? 'disabled' : ''}>+</button></div>`
        })
        .join('')}</div>
      <div class="simInset"><div class="simEco"><b>${eco.work} PP per Work · ${int(eco.full)} per full bar</b><small>${b.workPlan ? 'Income follows these skills. Enter income manually to unlink.' : 'Income stays fixed until you link your work or edit it.'} Release ranks with − to free points.</small>
      <a class="simLink" href="#levels/7">Learn production & automation →</a>
      ${b.extra.some(Boolean) ? `<details><summary>External bonuses</summary>${planner.skills.map((name, i) => (b.extra[i] ? line(name, '+' + b.extra[i] + ' ranks') : '')).join('')}</details>` : ''}</div>

        <a class="simLink" href="#economy">Estimate company income ${icon('ArrowRight')}</a></div>
      </section>
      <section class="simBox"><div class="simTitle"><h2>${icon('ChartNoAxesCombined')} Forecast</h2><button id="simPin">${icon('Scale')}${pin ? 'Clear pin' : 'Pin build'}</button></div>
      <div class="simTabs" data-count="${series.length}">${series.map((a, i) => `<button data-window="${i}" aria-pressed="${win === i}"><small>${windows[i]}</small><b>${a ? int(a.damage) : i === 3 ? 'No hits' : 'No fit'}</b><span>${a ? fmt(a.spent, 1) + ' G' : '—'}</span></button>`).join('')}</div>
      <div class="simWindow"><p>${windowTip} ${win !== 2 ? (b.funded ? 'Uses the daily budget independently.' : 'Shows full cost without the daily limit.') : ''}</p>
      ${win === 2 ? spending(b, opts, daily) : ''}</div>
      <div class="simInset">${b.reading ? `<div class="simReading">${icon('HeartPulse')} ${fmt(b.reading.health, 1)} HP &nbsp; ${icon('Utensils')} ${fmt(b.reading.hunger, 1)} hunger · ${esc(b.reading.time)} UTC</div>` : ''}${pin && x ? `<p class="simDelta">vs ${esc(pin.build.name)} · ${pin.label} · ${int(pin.damage)} dmg<br>${signed(x.damage - pin.damage)} damage · ${signed(x.spent - pin.spent)} G cost <button id="simRestore">Restore</button></p>` : ''}
      ${
        x
          ? `<div class="simCaption"><b>Damage spread</b><small>5,000 trials</small></div><div id="simChart"></div>
        <div class="simCaption"><b>${int(x.hits)} attempts</b><strong>${fmt(x.spent)} G</strong></div>
        <div class="simBar">${[x.wear * x.hits, x.ammo, x.food, x.vPill].map((n, i) => `<i style="width:${(n * 100) / (x.spent || 1)}%;background:${['#ff844c', '#efbd65', '#75cac1', '#bd9ae9'][i]}"></i>`).join('')}</div>
        ${['Gear wear', 'Ammunition', 'Food', 'Pill'].map((name, i) => line('<i class="simDot" style="background:' + ['#ff844c', '#efbd65', '#75cac1', '#bd9ae9'][i] + '"></i>' + name, fmt([x.wear * x.hits, x.ammo, x.food, x.vPill][i]) + ' G')).join('')}
        ${line('Average damage per attempt', int(x.unit))}
        ${line('Armor reduction', fmt((100 * armor) / (40 + armor), 1) + '%')}
        ${line('Dodge chance', fmt((100 * dodge) / (40 + dodge), 1) + '%')}
        ${line('Expected cases · excluded', fmt(x.cases))}
        <p>${summary(x)}</p>${x.i || x.m || x.vPill ? '<button id="ordersNow">Check live supply orders</button>' : ''}
        <a class="simLink" href="#ops">Plan a strike ${icon('Target')}</a>
        <a class="simLink" href="#battles">Compare on live fronts ${icon('ArrowRight')}</a>`
          : win === 3
            ? '<p>No attacks fit the recorded bars and current settings. Check your food, income or reload the player.</p>'
            : '<p>No funded attacks fit this budget. Check your income or switch to manual supplies.</p>'
      }
        <button id="simSend">Copy to build planner ${icon('ArrowRight')}</button>
      </div></section></div>
      <div class="simFoot"><span>Goods · ${esc(document.querySelector('#planner .asof').textContent)} &nbsp; / &nbsp; ${esc(document.querySelector('#planner .gearStamp').textContent)}</span><button id="simReset">Reset example</button></div>
      <details class="simMethod"><summary>How these estimates work</summary><p>Now uses imported HP and whole hunger slots with no regeneration. Reload the player to update those readings. Burst starts full. Eight hours adds 0.8 bars to a full start. Daily counts 2.4 regenerated bars, or 1.7 during one pill window. Food uses whole hunger slots. Auto supplies keeps your gear, skills and pill, then chooses meals and ammo for damage within budget. Manual mode uses all available healing unless you limit daily hits. The limit applies only to Daily. Optimize searches for a self-funded daily plan. In funded mode each window independently uses the same daily budget and recomputes meals and ammo.</p>
      <p>Damage varies with precision and critical hits at a fixed number of attempts. Armor and dodge use expected HP loss. The chart shows the 10th, 50th and 90th percentiles. It excludes changes in attempt count, timing, buffs, prices and settlement. We reserve full wear per hit even on dodges. Bad day reduces income by 20% and raises costs by 20% for the full daily plan. The daily stop limit uses the supply mix you selected, with only the meals needed. Daily balance subtracts daily combat costs from your stated net income. Cases, scrap and bounties contribute zero. Player import uses public ranks and equipment. Enter income, temporary modifiers and supplies separately.</p></details>
    </div>`
    if (patch && $('simLab')) {
      // Keep the active controls mounted while typing numbers or syncing quotes.
      const node = document.createElement('template')
      node.innerHTML = html
      for (const selector of [
        '.simKpis',
        '.combatStart > div:first-child',
        '.combatEstimate',
        '.combatPlan',
        '.simWindow',
        '.simPieces',
        '.simEco',
        '.simRank',
        '.simUnits',
        '.simRanks',
        '.simBox:nth-child(2) .simTitle',
        '.simBox:nth-child(3) .simInset',
        '.simTabs',
        '.simFoot',
        '.simBox:first-child .simLine',
        '.simBox:first-child .simInset p'
      ]) {
        const replacement = node.content.querySelector(selector)
        if (replacement) host.querySelector(selector)?.replaceWith(replacement)
      }
    } else host.innerHTML = html
    clearTimeout(timer)
    if (x)
      timer = setTimeout(() => {
        if (!live() || !$('simChart')) return
        const { bins, quantiles } = distribution(x)
        const max = Math.max(...bins)
        put(
          'simChart',
          `<div class="simHist">${bins.map((n, i) => `<i title="${n} trials" style="height:${(100 * n) / max}%;opacity:${1 - Math.abs(i - 17) / 26}"></i>`).join('')}</div><div class="simScale">${quantiles.map((v, i) => `<span>${['P10', 'Median', 'P90'][i]}<b>${int(v)}</b></span>`).join('')}</div>`
        )
      }, 40)
    $('simLab').onclick = (e) => {
      const el = e.target.closest('button')
      if (!el) return
      const d = el.dataset
      if (d.panel || d.edit) {
        panel = +(d.panel ?? d.edit)
        draw()
      }
      if (d.window) {
        win = +d.window
        draw()
      }
      if (el.id === 'simRanksPlan') warBuilds()
      if (el.id === 'simCompareSets') compareSets()
      if (el.id === 'autoPack' && auto) {
        win = 2
        panel = 2
        edit((v) => {
          v.manualAmmo = v.ammo
          v.ammo = 3
          v.funded = true
          v.objective = 'damage'
          v.capped = false
        })
      }
      if (el.id === 'stopAuto' || el.id === 'simManual') {
        edit((v) => {
          v.ammo = v.manualAmmo ?? x?.m ?? 0
          delete v.manualAmmo
          v.capped = true
        }, true)
      }
      if (el.id === 'simCompanies' && myPlayer()) {
        modal(
          '<h2>Company income</h2><div class="baseEstimate" id="combatCompanies"></div><small>Applying replaces your current income with a fixed estimate. Recheck it when prices or production change.</small>'
        )
        const box = $('combatCompanies')
        companyPicker(
          box,
          myPlayer().id,
          planner.prices,
          () => eco.companies,
          (income) => {
            dialog()
            win = 2
            edit((v) => {
              v.income = income
              delete v.workPlan
              v.capped = !v.funded
            })
          }
        ).then((refresh) => {
          if (refresh && box.isConnected)
            document.addEventListener('fieldbook:prices', refresh, { signal, once: true })
        })
      }
      if (el.id === 'simWork')
        budgetDialog(build, s, modal, (plan) => {
          dialog()
          edit((v) => {
            v.workPlan = plan
          })
        })
      if (el.id === 'simCap') {
        win = 2
        edit((v) => {
          v.capped = !v.capped
        })
      }
      if (el.id === 'ordersNow' && x) shopping(x, modal, win === 2 ? b : null)
      if (el.id === 'simRank')
        rankDialog(build, modal, (lifetime, rank) => {
          dialog()
          change({ ...build, rank, lifetime, reported: undefined })
        })
      if (d.skillMode) {
        mode = d.skillMode
        draw()
      }
      if (d.step) {
        edit((v) => (v[mode][Math.abs(+d.step)] += d.step.startsWith('-') ? -1 : 1))
        host.querySelector('[data-step="' + d.step + '"]')?.focus({ preventScroll: true })
      }
      if (d.piece) editPiece(+d.piece)
      if (d.preset) edit((v) => v.gear.forEach((t, i) => changeGear(v, i, t, d.preset)))
    }
    $('simLab').oninput = (e) => {
      const el = e.target
      if (el.type !== 'number') return
      if (!el.checkValidity()) {
        host.querySelector('.combatPlan').innerHTML =
          '<b class="loss">Check the highlighted input. Results use the last valid values.</b>'
        return
      }
      const next = { ...build, [el.id.slice(4)]: +el.value }
      if (el.id === 'sim-income') delete next.workPlan
      if (!validBuild(next)) return
      build = next
      edited = true
      version++
      draw(true)
    }
    $('simLab').onchange = (e) => {
      const el = e.target,
        key = el.id.slice(4)
      if (key === 'set') return edit((v) => v.gear.forEach((_, i) => changeGear(v, i, +el.value)))
      if (!el.checkValidity()) {
        el.value = build[key]
        draw(true)
        notify('Value outside range. Kept the last valid number.')
        return
      }
      const next = structuredClone(build)
      next[key] = key === 'pill' ? !!+el.value : +el.value
      if (!validBuild(next)) {
        if (key === 'level' && b.name === 'Example') {
          const defaults = example(+el.value)
          change({ ...b, level: defaults.level, sp: defaults.sp, mp: defaults.mp })
          notify('Applied the example ranks for this level.')
        } else {
          notify('Lower spent ranks before reducing level.')
          draw()
        }
        return
      }
      if (el.type !== 'number') change(next, key !== 'pill')
    }
    $('simPin').disabled = !pin && !x
    $('simPin').onclick = () => {
      pin = pin
        ? null
        : { build: b, playerId: draftPlayerId, label: windows[win], win, damage: x.damage, spent: x.spent }
      draw()
    }
    if ($('simRestore'))
      $('simRestore').onclick = () => {
        draftPlayerId = pin.playerId
        win = pin.win
        change(pin.build, false)
      }
    $('simReset').onclick = () => {
      draftPlayerId = null
      mode = 'sp'
      change({ ...example(), capped: true })
    }
    $('simLoad').onclick = () => loadPlayer(true)
    $('simBuilds').onclick = builds
    $('simOptimize').onclick = () => {
      if ($('simLab').querySelector(':invalid')) return $('simLab').querySelector(':invalid').reportValidity()
      optimizer()
    }
    $('simSend').onclick = () => send(build)
    paint()
  }
  function compareSets() {
    const variations = tier.slice(1).map((name, j) => {
      const next = structuredClone(build)
      next.gear.forEach((_, i) => changeGear(next, i, j + 1))
      const o = optionsFor(next, planner.prices, planner.gearCosts)
      const full = forecast({ ...o, capped: false }, 2, next.food, next.funded)
      const limited = forecast({ ...o, capped: true }, 2, next.food, next.funded)
      return { next, name, full, limited, stock: o.quotes.reduce((a, v) => a + v, 0) }
    })
    const best = Math.max(...variations.map((v) => v.limited?.damage ?? 0))
    modal(`<h2>Compare full sets</h2><p>Each set uses middle rolls and keeps your skills and pill choice. ${build.funded ? 'Meals and rounds adapt to your budget.' : 'The daily limit keeps your chosen ammo and uses only the food needed.'} Choose a set to apply the budget limit and replace custom gear quotes.</p>
    <div id="setRows">${variations
      .map(
        (
          { name, stock, full, limited },
          j
        ) => `<button data-compare-set="${j}" data-rarity="${j + 1}">${item(codeFor(0, j + 1))}<span><b>${name} · ${guns[j + 1]}</b><small>${fmt(stock)} G per kit</small></span><span><strong>${limited ? int(limited.damage) + ' dmg' : 'No fit'}</strong><small>${limited ? limited.hits + ' hits · ' + fmt(limited.profit) + ' G left' : 'Check income'}</small></span>
    <em>${!build.funded && full ? 'Full day ' + signed(full.profit) + ' G' : 'Daily budget applied'}${limited?.damage === best ? ' · Highest funded damage' : ''}</em></button>`
      )
      .join('')}</div>`)
    $('setRows').onclick = (e) => {
      const btn = e.target.closest('[data-compare-set]')
      if (!btn) return
      const { next } = variations[+btn.dataset.compareSet]
      next.capped = !next.funded
      dialog()
      win = 2
      change(next)
    }
  }
  function warBuilds() {
    const b = build
    const preview = (n) => {
      const sp = route(b.level, n)
      const linked = b.workPlan
        ? incomeFromWork(
            sp.map((v, i) => v + b.mp[i] + b.extra[i]),
            { ...b.workPlan, active: n }
          )
        : null
      return `<button type="button" data-war-build="${n}"><b>${n} companies · ${total(sp)} SP</b><small>${planner.skills.map((name, i) => name + ' ' + sp[i]).join(' · ')}</small><strong>${linked ? fmt(linked.income) + ' G/day from linked work' : 'Enter income for this setup'}</strong></button>`
    }
    modal(`<h2>War builds · Level ${b.level}</h2><p>Choose a starting allocation for your active companies. Numbers are skill ranks. This replaces simulated SP only. Mastery, bonuses and equipment stay in place.</p><div id="warRanks">${[2, 3, 4].map(preview).join('')}</div>
    <p>${b.workPlan ? 'Your linked estimate will use the selected company count.' : 'Manual income resets to zero so an old salary cannot fund a new build.'} Review income, then use Optimize. Allow for any in-game reset cost separately.</p>`)
    $('warRanks').onclick = (e) => {
      const button = e.target.closest('[data-war-build]')
      if (!button) return
      const n = +button.dataset.warBuild
      dialog()
      mode = 'sp'
      edit((v) => {
        v.sp = route(v.level, n)
        v.companyCount = n
        if (v.workPlan) v.workPlan.active = n
        else v.income = 0
        v.capped = false
      }, true)
    }
  }
  function editPiece(i) {
    let next = structuredClone(build)
    const update = () => {
      const t = next.gear[i]
      const roll = (j) =>
        field('roll' + j, stats[j] + ' · ' + limits(j, t).join('–'), next.rolls[j], ...limits(j, t), 1)
      put(
        'simPieceFields',
        `<div class="simFields">${roll(i)}${i ? '' : roll(6)}</div>${editQuote(next, i, t)}`
      )
      updateQuote(i, t, planner.gearCosts)
      offerLookup(i, codeFor(i, t), attributes[i])
      $('simPieceFields').oninput = (e) => {
        if (e.target.id.startsWith('sim-roll')) updateQuote(i, t, planner.gearCosts, true)
      }
    }
    modal(
      `<h2>Edit ${names[i].toLowerCase()}</h2><form id="simPieceForm">${pick('tier', i ? tier : guns, next.gear[i])}<div id="simPieceFields"></div><button class="btn">Apply piece</button></form>`
    )
    update()
    $('sim-tier').onchange = (e) => {
      changeGear(next, i, +e.target.value)
      update()
    }
    $('simPieceForm').onsubmit = (e) => {
      e.preventDefault()
      next.rolls[i] = +$('sim-roll' + i).value
      if (!i) next.rolls[6] = +$('sim-roll6').value
      next.offers ??= Array(6).fill(null)
      next.offers[i] = Number($('simOffer')?.value) || null
      dialog()
      change(next)
    }
  }
  async function loadPlayer(refresh = false) {
    const me = myPlayer()
    if (!me) {
      pendingImport = true
      account.open()
      $('dialog').addEventListener(
        'close',
        () => {
          pendingImport = false
        },
        { once: true }
      )
      return
    }
    const token = ++version
    const load = $('simLoad')
    load.disabled = true
    load.textContent = 'Loading…'
    try {
      const [p, g] = await Promise.all([
        (!refresh && account.current()) ||
          fetchGame('user.getUserById', { userId: me.id }, refresh ? 0 : 60000),
        fetchGame('inventory.fetchCurrentEquipment', { userId: me.id }, refresh ? 0 : 60000)
      ])
      if (!live() || version !== token || myPlayer()?.id !== me.id || p._id !== me.id) return
      const next = fromPlayer(p, g)
      draftPlayerId = p._id
      win = next.reading ? 3 : 2
      change(next)
      notify(
        next.warnings.length
          ? 'Check omitted bonuses · ' + next.warnings.join(', ')
          : 'Equipped kit loaded. Check supplies, bonuses and net income.'
      )
    } catch (e) {
      if (live() && version === token) notify(e.message)
    } finally {
      if (load.isConnected) draw()
    }
  }
  function builds() {
    let list = saved()
    modal(`<h2>Combat builds</h2><p>Saved on this device without current HP or hunger. Loading uses the latest available prices.</p>
      <form id="simSave" class="row wrap"><input required maxlength="45" placeholder="Build name" aria-label="Build name"><button class="btn">Save build</button></form>
      <div id="simSaves">${list.map((b, i) => `<div class="simLine"><span>${esc(b.name)} · L${b.level}</span><button data-load="${i}">Load</button><button data-delete="${i}">Delete</button></div>`).join('')}</div>`)
    $('simSave').onsubmit = (e) => {
      e.preventDefault()
      const name = e.target.querySelector('input').value.trim()
      if (name && save('simBuilds', [{ ...build, name, reading: null }, ...list])) {
        dialog()
        notify('Build saved on this device')
      } else notify('Check the name or device storage')
    }
    $('simSaves').onclick = (e) => {
      const d = e.target.dataset
      if (d.load) {
        dialog()
        draftPlayerId = null
        change(list[+d.load], false)
      }
      if (d.delete) {
        list.splice(+d.delete, 1)
        if (save('simBuilds', list)) builds()
      }
    }
  }
  function optimizer() {
    const b = build
    modal(`<h2>Daily optimizer</h2><p>Search for damage or cases while keeping a daily surplus after replacements. Test four spending limits with all ammo types and mixed meals. No bounty or loot income.</p>
    <form id="simSearch"><div class="simFields">${field('budget', 'Income / day · G', b.income, -1e6, 1e10)}${field('keep', 'Keep / day · G', b.target, 0.01, 1e10)}</div>
    <div class="row wrap"><select id="simObjective" aria-label="Objective"><option value="damage">Most damage</option><option value="cases">Most cases</option></select><label><input id="simLocked" type="checkbox"> Keep this gear</label></div>
    <label class="simCompare"><input id="comparePill" type="checkbox" checked> Compare with and without a pill</label>
    <select aria-label="Skill search" id="simSkillPlan"><option value="free">Spend unused SP and MP</option><option value="fixed">Keep my skills</option><option value="reset">Redistribute combat SP</option></select>
    <p>Skill search tests local moves and can miss better builds. Economy ranks, spent Mastery, and external ranks stay fixed. Reset costs excluded.</p>
    <button class="btn">Find builds</button></form>
    <div id="simChoices" aria-live="polite"></div><small>Automatic gear uses representative rolls through Mythic. Keep this gear to preserve exact stats and offer prices. Choose a plan to set its gear and savings goal. Actual prices and rolls vary.</small>`)
    let worker
    const stop = () => {
      worker?.terminate()
      worker = null
    }
    $('dialog').addEventListener('close', stop, { once: true })
    signal.addEventListener('abort', stop, { once: true })
    const choices = $('simChoices')
    document.addEventListener(
      'fieldbook:prices',
      () => {
        if (choices.isConnected && choices.textContent) {
          stop()
          choices.textContent = 'Prices updated. Run the search again.'
        }
      },
      { signal, once: true }
    )
    $('simSearch').oninput = () => {
      stop()
      choices.textContent = ''
    }
    $('simSearch').onsubmit = (e) => {
      e.preventDefault()
      stop()
      const income = +$('sim-budget').value,
        target = +$('sim-keep').value,
        objective = $('simObjective').value
      if (income <= target) {
        choices.textContent = 'Enter income greater than the amount to keep.'
        return
      }
      const opts = optionsFor({ ...b, income, target }, planner.prices, planner.gearCosts)
      choices.textContent = 'Comparing equipment and meals…'
      const fail = () => {
        choices.textContent = 'Unable to run search. Try refreshing prices.'
        stop()
      }
      try {
        worker = new Worker(new URL('./optimizer.worker.js', import.meta.url), { type: 'module' })
      } catch {
        return fail()
      }
      worker.onerror = fail
      worker.onmessage = ({ data }) => {
        stop()
        if (!data) return fail()
        if (!choices.isConnected) return
        const changes = (x) =>
          ['sp', 'mp']
            .flatMap(
              (k) =>
                x[k]?.map((n, i) =>
                  n === b[k][i]
                    ? ''
                    : planner.skills[i] + (k === 'mp' ? ' MP' : '') + ' ' + b[k][i] + ' → ' + n
                ) || []
            )
            .filter(Boolean)
            .join(' · ')
        choices.innerHTML = data.length
          ? data
              .map(
                (x, i) =>
                  `<button data-choice="${i}"><span>${item(guns[x.gear[0]].toLowerCase())}<b>${int(x.damage)} dmg · ${fmt(x.cases)} cases</b></span><span>${fmt(x.spent)} G spent · ${fmt(x.profit)} G left</span><small>${x.hits} hits · ${summary(x)}</small><small>${kitLabel(x)} · ${x.pill ? 'Pill on' : 'No pill'}</small><small>${changes(x)}</small><small>${x.sp ? 'Ranks · ' + planner.skills.map((name, i) => name + ' ' + x.sp[i] + (x.mp[i] ? ' + ' + x.mp[i] + ' MP' : '')).join(' · ') : 'Current ranks'}</small></button>`
              )
              .join('')
          : 'No affordable plan. Check your budget and pill.'
        choices.onclick = (e) => {
          const el = e.target.closest('button')
          if (!el) return
          const x = data[+el.dataset.choice]
          const offers = $('simLocked').checked ? b.offers : undefined
          dialog()
          win = 2
          panel = 2
          change(
            {
              ...b,
              sp: x.sp || b.sp,
              mp: x.mp || b.mp,
              gear: x.gear,
              rolls: x.rolls,
              offers,
              pill: x.pill,
              income,
              workPlan: income === b.income ? b.workPlan : undefined,
              target: Math.max(target, income - x.cap),
              objective,
              funded: true,
              capped: false,
              manualAmmo: b.manualAmmo ?? b.ammo,
              ammo: 3
            },
            false
          )
        }
      }
      const choice = $('simSkillPlan').value
      worker.postMessage([
        opts,
        objective,
        $('simLocked').checked,
        choice === 'fixed' ? null : { sp: b.sp, mp: b.mp, reset: choice === 'reset' },
        $('comparePill').checked
      ])
    }
  }
  if (ctx.exampleLevel) {
    const level = ctx.exampleLevel
    if (
      !edited ||
      confirm(t('Load the level ' + level + ' example? This replaces unsaved simulator changes.'))
    ) {
      draftPlayerId = null
      build = { ...example(level), capped: true }
      edited = true
      version++
      win = 2
      panel = 0
      mode = 'sp'
    }
    history.replaceState(null, '', '#combat')
  }
  draw()
  if (!edited && myPlayer()) loadPlayer()
  document.addEventListener('fieldbook:prices', () => draw(true), { signal })
  account.onChange(() => {
    if (!live()) return
    if ((!edited || pendingImport) && myPlayer()) {
      pendingImport = false
      loadPlayer()
    } else if (!!$('simCompanies') !== !!myPlayer()) draw()
    paint()
  }, signal)
}
