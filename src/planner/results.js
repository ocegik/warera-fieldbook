import { compareSlot } from '../search.js'
import { item } from '../media.js'
import { $, put, fmt, int, btn } from '../common.js'
import { breakEven, names, tier, guns, foodNames } from '../solver.js'
import { limits, codeFor } from './profile.js'
export const menuText = (x) =>
  x.qty
    .map((q, i) => (q ? q + ' × ' + foodNames[i] : ''))
    .filter(Boolean)
    .join(' + ')
let pinned = null
let scenario = 0
export function resetScenario() {
  scenario = 0
}
function pinComparison(x, o, j) {
  const box = $('pinComparison')
  if (!box) return
  const snapshot = {
    damage: x.damage,
    profit: x.profit,
    wear: x.wear * x.hits,
    level: o.level,
    n: o.n,
    mode: labels[j],
    weapon: guns[x.gear[0]]
  }
  if (!pinned) {
    put('pinComparison', btn('pin', 'Pin result'))
    $('pin').onclick = () => {
      pinned = snapshot
      pinComparison(x, o, j)
    }
    return
  }
  const delta = x.damage - pinned.damage
  put(
    'pinComparison',
    `<div class="pinRow"><div><b>Pinned · L${pinned.level} · ${pinned.n} companies · ${pinned.mode}</b><br>${pinned.weapon} · ${int(pinned.damage)} damage · ${fmt(pinned.profit)} net · ${fmt(pinned.wear)} wear<br>Current change &nbsp; ${delta > 0 ? '+' : ''}${int(delta)} damage · ${sign(x.profit - pinned.profit)} coins</div>${btn('unpin', 'Clear pin')}</div>`
  )
  $('unpin').onclick = () => {
    pinned = null
    pinComparison(x, o, j)
  }
}
const labels = ['Self-funded', 'Open bounty', 'MU contract', 'Bad day']
const stats = ['ATK', 'Crit dmg', 'Armor', 'Armor', 'Dodge', 'Precision']
const sign = (v) => (v > 0 ? '+' : '') + fmt(v)
function slot(x, i) {
  const t = x.gear[i],
    roll = x.rolls[i],
    [min, max] = limits(i, t)
  const ratio = t ? ((roll - min) / (max - min)) * 100 : 0
  return `<button type="button" class="slot" data-rarity="${t}" data-slot="${i}" data-code="${codeFor(i, t)}" aria-pressed="false">
 <span class="slotName">${i ? names[i] : guns[t]}<small>${t ? tier[t] : 'Empty'}</small></span>
 ${t ? item(codeFor(i, t)) : '<span class="noItem">—</span>'}
 <b>${t ? '+' + roll + ' ' + stats[i] + (!i ? ' · ' + x.rolls[6] + '% crit' : '') : '—'}</b>
 <span class="range" aria-hidden="true">${t ? '<i style="left:' + ratio + '%"></i>' : ''}</span>
 </button>`
}
function kit(x, j, o, bounty, mu) {
  const paid = j === 1 || j === 2,
    p = j === 1 ? bounty : mu,
    unpaid = o.income - x.spent
  const need = paid ? breakEven(o.target - unpaid, x.damage, p.cover, p.cap) : null
  const income = j === 3 ? o.income - 0.2 * Math.abs(o.income) : o.income
  const parts = [
    ['Wear', x.wear * x.hits],
    ['Food', x.food],
    ['Ammo', x.ammo],
    ['Pill', x.vPill],
    ['Profit', x.profit]
  ]
  const cash = income + x.paid
  return `<div class="readout">
 <div><small>${labels[j]} · damage / day</small><strong>${int(x.damage)}</strong></div>
 <div><small>Left per day · G</small><strong>${sign(x.profit)}</strong></div></div>
 <div class="funds">${fmt(income)} income ${paid ? '+ ' + fmt(x.paid) + ' estimated pay ' : ''}− ${fmt(x.spent)} costs</div>
 <div class="planOrder"><b>${int(x.hits)} attempts</b><span>${menuText(x) || 'No food'} · ${x.m ? int(x.hits) + ' × ' + ['', 'light', 'standard', 'heavy'][x.m] + ' ammo' : 'No ammo'}${x.vPill ? ' · 1 pill' : ''}</span></div>
 <div class="costStrip">${parts.map(([k, v], i) => '<i class="c' + i + '" style="width:' + (v / cash) * 100 + '%"></i>').join('')}</div>
 <div class="legend">${parts.map(([k, v], i) => (v ? '<span><i class="c' + i + '"></i>' + k + ' ' + fmt(v) + '</span>' : '')).join('')}</div>
 ${paid ? `<p class="notice">Without payment <b>${sign(unpaid)} coins</b> · ${need === null ? 'Goal unreachable' : need ? fmt(need) + '/M needed for goal' : 'Covers goal without pay'}. ${p.cover}% eligible · cap ${fmt(p.cap)}. ${j === 1 ? 'Check pool, competition and cooldown.' : 'Check MU settlement.'}</p>` : j === 3 ? '<p class="notice">20% less income, 20% higher costs. Re-optimized without pay.</p>' : ''}
 <div class="kitTitle"><h2>${o.lock ? 'Locked' : 'Suggested'} loadout</h2><small>${x.hits} hits · ${fmt(x.precision * 100, 0)}% precision</small></div>
 <div class="slots">${names.map((_, i) => slot(x, i)).join('')}</div>
 <div class="slotInfo" id="slotInfo"></div>
 ${j === 0 ? '<details id="swap"><summary>Compare tiers for <span id="swapName"></span></summary><p class="tiny">Pick a slot above. All tiers use reference rolls and average prices except the current piece. The other five pieces stay fixed. Meals and ammo adjust to your budget. Selecting a row locks that kit.</p><div id="swapList"></div></details>' : ''}
 <div class="supplies"><b>${
   x.qty
     .map((q, i) => (q ? item(['bread', 'steak', 'cookedFish'][i]) + q + ' × ' + foodNames[i] : ''))
     .filter(Boolean)
     .join(' + ') || 'No meals'
 }</b><span>${x.m ? item(['', 'lightAmmo', 'ammo', 'heavyAmmo'][x.m]) + x.hits + ' × ' + ['', 'Light ammo', 'Ammo', 'Heavy ammo'][x.m] : 'No ammo'}${o.pill ? item('cocain') + '1 pill' : ''}</span></div>
 <div class="actions">${btn('useLoadout', o.lock ? 'Edit locked kit' : 'Use & edit kit')}${btn('optimize', 'Find skill upgrades')}<div id="pinComparison"></div></div><div id="suggestion"></div>
 <details><summary>Cost and combat details</summary>
 <p>${fmt(x.stock)} coins for one full kit before spares. Wear reserves ${fmt(x.wear, 3)} per attempt ${o.safe ? 'including dodges' : 'with expected dodges'}. ${fmt((x.spent * 1e6) / x.damage)} coins per 1M damage.</p>
 <p>Mean damage ${fmt(x.unit, 1)} and ${fmt(x.hpHit)} HP per attempt. Estimated drops of ${fmt(x.cases)} normal and ${fmt(x.cases / 100, 3)} elite cases contribute zero coins.</p></details>`
}

export function results(data, job, edit, actions, openInputs) {
  const { o, bounty, mu } = job
  const needsTerms = (i) => {
    const terms = [null, bounty, mu, null][i]
    return terms && !(terms.rate > 0 && terms.cap > 0 && terms.cover > 0)
  }
  const setup = (i) => {
    scenario = i
    openInputs()
    $('payments').open = true
    $('payments').scrollIntoView({ block: 'start' })
    $(i === 1 ? 'bountyRate' : 'rateM').focus({ preventScroll: true })
  }

  put(
    'answer',
    `<div class="scenarios" role="group" aria-label="Daily scenario">${labels.map((k, j) => '<button data-mode="' + j + '">' + k + '</button>').join('')}</div>
 <div id="selectedKit"></div>
 <div class="compareTitle"><h3>Daily comparison</h3><small>Independent kits</small></div>
 <div class="comparison"><div><small>Scenario</small><small>Damage</small><small>Cost</small><small>Pay</small><small>Net</small></div>
 ${data.map((x, i) => '<button data-mode="' + i + '"><span>' + labels[i] + '</span>' + (needsTerms(i) ? '<span class=termsHint>Enter payment terms →</span>' : x ? [int(x.damage), fmt(x.spent), fmt(x.paid), fmt(x.profit)].map((v) => '<span>' + v + '</span>').join('') : '<span>No fit</span>') + '</button>').join('')}</div>
 <p class="tiny">The planner chooses each kit separately. Bad day uses 20% less income and 20% higher costs. Paid plans assume settlement. <a class="accent" href="#guide/33">Check the rate and cap →</a></p>
 <div id="advanced"></div>`
  )
  function select(j) {
    if (needsTerms(j)) return setup(j)
    const x = data[j]
    for (const el of $('answer').querySelectorAll('[data-mode]'))
      el.setAttribute('aria-pressed', +el.dataset.mode === j)
    put(
      'selectedKit',
      x
        ? kit(x, j, o, bounty, mu)
        : '<p class="notice">' +
            (j === 0 && o.income < o.target
              ? 'You need ' +
                fmt(o.target - o.income) +
                ' G more income just to meet your savings goal. Enter daily net income or estimate it from work.'
              : 'No ' +
                labels[j].toLowerCase() +
                ' plan fits. Check your savings goal, locked prices, precision requirement and pill.') +
            '</p>' +
            btn('fixBudget', 'Review inputs') +
            '<div hidden>' +
            btn('optimize', 'Find skill upgrades') +
            '<div id="suggestion"></div></div>'
    )
    if (x) {
      const mult = (o.markup / 100) * (j === 3 ? 1.2 : 1)
      const detail = (i) => {
        for (let el of $('selectedKit').querySelectorAll('[data-slot]'))
          el.setAttribute('aria-pressed', +el.dataset.slot === i)
        const t = x.gear[i]
        if (j === 0) {
          put('swapName', names[i].toLowerCase())
          const list = compareSlot(o, x, i)
          put(
            'swapList',
            list
              .map((alt, k) => {
                const delta = alt ? Math.round(alt.damage - x.damage) : 0
                return `<button data-choice="${k}" data-rarity="${k}" ${!alt || k === t ? 'disabled' : ''}><span>${item(codeFor(i, k))}${i ? tier[k] : guns[k]}</span><span>${alt ? int(alt.damage) + ' dmg' : 'No fit'}</span><span>${t === k ? 'Current' : alt ? (delta > 0 ? '+' : '') + int(delta) : '—'}</span></button>`
              })
              .join('')
          )
          for (const el of $('swapList').querySelectorAll('button:enabled'))
            el.onclick = () => edit(list[+el.dataset.choice])
        }
        put(
          'slotInfo',
          t
            ? names[i] +
                ' · ' +
                stats[i] +
                ' ' +
                limits(i, t).join('–') +
                (!i ? ' · crit ' + limits(6, t).join('–') + '%' : '') +
                ' · ' +
                fmt(x.prices[i] * mult) +
                ' coins'
            : names[i] + ' · no replacement cost'
        )
      }
      $('selectedKit')
        .querySelectorAll('[data-slot]')
        .forEach((el) => (el.onclick = () => detail(+el.dataset.slot)))
      detail(0)
      pinComparison(x, o, j)
      $('useLoadout').onclick = () => edit(x)
      if (j !== 0) $('optimize').hidden = true
    } else $('fixBudget').onclick = () => edit(null)
    actions()
  }
  for (const el of $('answer').querySelectorAll('[data-mode]'))
    el.onclick = () => {
      scenario = +el.dataset.mode
      select(scenario)
      if (!needsTerms(+el.dataset.mode) && el.closest('.comparison'))
        $('answer').scrollIntoView({ block: 'start' })
    }
  select(needsTerms(scenario) ? 0 : scenario)
}
