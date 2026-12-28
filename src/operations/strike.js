import { fmt, int } from '../common.js'
import { item } from '../media.js'
import { ammoCodes, distribution, foodCodes } from '../combat/model.js'

const names = ['No ammo', 'Light ammo', 'Ammo', 'Heavy ammo']
const colors = ['#7dd8c1', '#f8b651', '#96baff', '#caa6ff']
export const gold = (n) => fmt(n) + ' G'
export const signed = (n) => (n > 0 ? '+' : '') + fmt(n)
export const stat = (name, value) => `<div><small>${name}</small><strong>${value}</strong></div>`

function chart(lines, plan, short) {
  const maxD = lines[3].at(-1).damage
  const maxG = Math.max(1, ...lines.map((l) => l.at(-1).spent))
  const x = (v) => ((v.spent / maxG) * 600).toFixed(2)
  const y = (v) => (220 - (v.damage / maxD) * 220).toFixed(2)
  return `<div class="opGraph">
    <div>${[1, 0.75, 0.5, 0.25, 0].map((n) => `<span>${short(n * maxD)}</span>`).join('')}</div>
    <svg viewBox="0 0 600 220" preserveAspectRatio="none" role="img" aria-label="Expected damage by gold spent">
    ${lines.map((l, i) => `<polyline vector-effect="non-scaling-stroke" fill="none" stroke="${colors[i]}" stroke-width="${i === plan.m ? 3 : 1.7}" points="${l.map((p) => x(p) + ',' + y(p)).join(' ')}"/>`).join('')}
    <path vector-effect="non-scaling-stroke" stroke="#fff" stroke-dasharray="4 4" opacity=".8" fill="none" d="M0 ${y(plan)} H${x(plan)} V220"/>
    </svg><i style="left:${x(plan) / 6}%;top:${y(plan) / 2.2}%;--dot:${colors[plan.m]}"></i>
    <footer>${[0, 0.25, 0.5, 0.75, 1].map((n) => `<span>${short(n * maxG)} G</span>`).join('')}</footer>
  </div>`
}

export function strikeHTML({ lines, plan, picks, best, max }, s, { short, icon }) {
  if (!plan) return `<p class="opNotice">No attempts fit. Check your bars, pill and spending limit.</p>`
  const target = s.mode === 'target'
  const [lo, , hi] = distribution(plan, 2500).quantiles
  const list = [
    [ammoCodes[plan.m], plan.hits],
    ...plan.qty.map((q, i) => [foodCodes[i + 1], q]),
    ['cocain', plan.pill ? 1 : 0]
  ].filter(([k, n]) => k && n)
  return `${!best ? `<p class="opNotice">Target out of reach. Showing maximum damage instead. <b>${int(s.target - max.damage)}</b> <span>damage short</span></p>` : ''}
  <div class="opBoard">
    <section class="opBox opCurve">
      <div class="opTitle"><h2>${icon('ChartNoAxesCombined')} Damage by spend</h2><small>${best ? (target ? 'Lowest cost' : 'Highest damage') : 'Maximum damage'}</small></div>
      <div class="opNumbers">${stat('Expected damage', int(plan.damage))}${stat('Total cost', gold(plan.spent))}${stat('Attempts', int(plan.hits))}</div>
      ${chart(lines, plan, short)}
      <div class="opAmmo">${lines
        .map(
          (l, i) => `<div class="${i === plan.m ? 'picked' : ''}" style="--dot:${colors[i]}">
        <span><i></i>${names[i]}</span><b>${!picks[i] ? '—' : target ? gold(picks[i].spent) : int(picks[i].damage)}</b></div>`
        )
        .join('')}</div>
      <p>${target ? 'Cost to reach the target by ammo type.' : 'Maximum damage within your budget by ammo type.'} <span>A dash means no fit.</span></p>
    </section>
    <section class="opBox opPack">
      <div class="opTitle"><h2>${icon('Crosshair')} Strike kit</h2><button id="opCopy">${icon('ScrollText')} Copy plan</button></div>
      <div class="opItems">${list.map(([code, n]) => `<a href="#market/${code}">${item(code)}<span>${code === 'cocain' ? 'Pill' : code === 'cookedFish' ? 'Cooked fish' : code === ammoCodes[plan.m] ? names[plan.m] : code === 'bread' ? 'Bread' : 'Steak'}</span><b>× ${int(n)}</b></a>`).join('') || '<span>No consumables</span>'}</div>
      ${[
        ['Gear wear', plan.wear],
        ['Ammunition', plan.ammo],
        ['Food', plan.food],
        ['Pill', plan.pill]
      ]
        .filter(([, v], i) => i < 3 || v)
        .map(([k, v]) => `<div class="opRow"><span>${k}</span><b>${gold(v)}</b></div>`)
        .join('')}
      <div class="opRow"><span>Cost / 1M</span><b>${gold((plan.spent * 1e6) / plan.damage)}</b></div>
      <div class="opRange"><small>Damage range · P10–P90</small><b>${int(lo)} – ${int(hi)}</b>
      <p>2,500 trials at the planned attempt count. Actual hits and recovery vary.</p></div>
      <div class="opActions"><a href="#ops/fronts" class="btn">Find fronts ${icon('ArrowRight')}</a><a href="#ops/supply">Fund this strike</a></div>
    </section>
  </div>`
}

export function briefing(b, win, p) {
  const shopping = [
    p.m ? p.hits + ' × ' + names[p.m] : names[0],
    ...p.qty.map((v, i) => v && v + ' × ' + ['Bread', 'Steak', 'Cooked fish'][i]).filter(Boolean),
    ...(p.pill ? ['1 × Pill'] : [])
  ]
  return [
    b.name + ' · L' + b.level + ' · ' + win,
    int(p.hits) + ' attempts · ' + int(p.damage) + ' expected damage',
    shopping.join(' · '),
    gold(p.spent) + ' including ' + gold(p.wear) + ' full wear · No bounty included'
  ].join('\n')
}
