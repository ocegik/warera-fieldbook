import { fmt, int, fs, tbl, esc } from '../common.js'
import { fetchGame } from '../api.js'
import { initial, recipes } from '../seeds.js'
import { item } from '../media.js'
import { chain, investment, products } from './model.js'
export const name = (k) =>
  ({ coca: 'Mysterious plant', cocain: 'Pill' })[k] ||
  k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
export const payback = (cost, gain) => (gain > 0 ? fmt(cost / gain, 1) + ' days' : 'No payback')
const goods = recipes.map(([k]) => k),
  processed = recipes.filter((r) => r[2]).map(([k]) => k)
const product = (keys, code) => ['rqProduct', 'Product', keys.map(name), keys.indexOf(code)]
const pp = ['rqPoints', 'Points per day', 120]
const value = ['rqValue', 'Coins per point', 0.095]
const money = (n) => fmt(n) + ' coins'
const balance = (profit) =>
  profit >= 0 ? money(profit) + ' left per day' : money(-profit) + ' short per day'
const tools = {
  factory: [
    'Compare products',
    [product(goods, 'steel'), pp, ['rqCost', 'Daily wages & costs', 0]],
    ([index, points, wage], prices) => {
      const all = products(prices),
        g = all.find((r) => r.k === goods[index])
      return `<strong>${item(g.k)}${name(g.k)} · ${balance(points * g.v - wage)}</strong><p>${g.a ? g.n + ' × ' + name(g.a) + ' + ' : ''}${g.c} PP makes 1 unit. Each processing point returns ${fmt(g.v, 4)} coins after ingredients.</p>${tbl(
        ['Top returns', 'Coins / PP', 'Net / day'],
        all.slice(0, 3).map((r) => [item(r.k) + name(r.k), fmt(r.v, 4), fmt(points * r.v - wage)])
      )}<small>Same daily points and costs for each option. Assumes continuous production and all goods sold.</small>`
    },
    true
  ],
  chain: [
    'Buy or produce the input?',
    [product(processed, 'heavyAmmo'), pp],
    ([i, points], prices) => {
      const g = products(prices).find((r) => r.k === processed[i]),
        c = chain(g, points)
      return `<strong>${item(g.a)}${name(g.a)} → ${name(g.k)}</strong><p>Buy ${fmt(c.input, 1)} units of ${name(g.a)} and process · ${money(c.buy)} per day<br>Split the same points across the chain · ${money(c.make)} per day</p><small>${Math.abs(c.buy - c.make) < 0.005 ? 'About even' : (c.buy > c.make ? 'Buying inputs' : 'Making inputs') + ' leads by ' + money(Math.abs(c.buy - c.make)) + ' per day'}. Before wages and fees, with unused fractions carried forward.</small>`
    },
    true
  ],
  upgrade: [
    'Where should I invest?',
    [
      product(goods, 'iron'),
      ['rqEngine', 'Current AE', 5, 1, 7, 1],
      ['rqOwned', 'Companies owned', 3, 1, 12, 1]
    ],
    ([i, l, n], prices) => {
      const g = products(prices).find((r) => r.k === goods[i]),
        x = investment(l, n, prices, g.v)
      const row = (title, o, code) => [
        title,
        o ? int(o.qty) + ' ' + code : 'At limit',
        o ? fmt(o.cost) : '—',
        o ? payback(o.cost, x.gain) : '—'
      ]
      return `<strong>${x.ae || x.build ? money(x.gain) + ' extra per active day' : 'Engine and company limits reached'}</strong>${tbl(['Option', 'Material', 'Coins', 'Payback'], [row('AE ' + l + (l < 7 ? ' → ' + (l + 1) : ''), x.ae, 'steel'), row('New company', x.build, 'concrete')])}<small>For 24 more points in ${name(g.k)}. Assumes an available slot for the new company. Excludes construction time, construction points, staffing, bonuses and downtime.</small>`
    },
    true
  ],
  hire: [
    'Is the hire worth it?',
    [['rqGain', 'Extra PP / day', 30, -1e5], value, ['rqWage', 'Extra cost / day', 2]],
    ([p, v, w]) =>
      `<strong>${balance(p * v - w)}</strong><p>Use the change for the whole company, including lost bonuses. Enter any extra manager pay with the wage.</p>`
  ],
  move: [
    'Will the move pay off?',
    [
      ['rqOld', 'Net here / day', 8, -1e6],
      ['rqNew', 'Net there / day', 8.2, -1e6],
      ['rqFee', 'Move cost in coins', 10]
    ],
    ([a, b, c]) =>
      `<strong>${payback(c, b - a)}</strong><p>Daily change of ${money(b - a)}. ${b > a ? 'Compare this wait with the time you expect to stay.' : 'There is no daily financial gain at these rates.'}</p>`
  ],
  war: [
    'Can I pay for a day of war?',
    [
      ['rqIncome', 'Net income / day', 80, -1e6],
      ['rqSpend', 'Supplies & wear / day', 66],
      ['rqDamage', 'Damage / day', 200000, 1],
      ['rqGoal', 'Savings goal / day', 10]
    ],
    ([income, cost, dmg, goal]) =>
      `<strong>${balance(income - cost)}</strong><p>${money((cost * 1e6) / dmg)} per million damage before payment. ${income - cost >= goal ? 'You meet your savings goal without paid hits.' : 'Cut costs by ' + money(goal - income + cost) + ' to meet the goal without pay.'}</p><small>With income 20% lower and costs 20% higher · ${balance(income - Math.abs(income) * 0.2 - cost * 1.2)}. Keep loot out of this test.</small>`
  ],
  defense: [
    'Compare one extra rank',
    [
      ['rqArmor', 'Armor now', 30],
      ['rqDodge', 'Dodge now', 20],
      ['rqHealth', 'Full health', 160, 1]
    ],
    ([a, d, h]) => {
      const hits = (a, d) => (h * (40 + a) * (40 + d)) / 16000
      return `<strong>Hits from full health</strong><p>Current · ${fmt(hits(a, d), 1)}<br>With 6 more Armor · ${fmt(hits(a + 6, d), 1)}<br>With 4 more Dodge · ${fmt(hits(a, d + 4), 1)}</p><small>Average health use before food. Compare the skill point cost of each rank in game.</small>`
    }
  ],
  food: [
    'Compare one meal',
    [
      ['rqMax', 'Maximum HP', 160, 1],
      ['rqMissing', 'Missing HP', 20, 1]
    ],
    ([hp, missing], prices) =>
      missing > hp
        ? 'Missing health cannot exceed your maximum.'
        : tbl(
            ['Food', 'Useful HP', 'Coins / HP'],
            ['bread', 'steak', 'cookedFish']
              .map((k, i) => {
                const heal = Math.min(missing, (hp * (2 + i)) / 20)
                return [item(k) + name(k), fmt(heal, 1), fmt(prices[k] / heal, 3)]
              })
              .sort((a, b) => parseFloat(a[2].replaceAll(',', '')) - parseFloat(b[2].replaceAll(',', '')))
          ),
    true
  ]
}

export function mountTool(el, key, player) {
  const [title, fields, render, market] = tools[key]
  const question = el.closest('[data-question]').dataset.question
  const uniqueFields = fields.map(([key, ...rest]) => [question + '-' + key, ...rest])
  const s = player?.skills
  const health = s?.health?.total
  const missing = health - s?.health?.currentBarValue
  const values =
    key === 'defense'
      ? [s?.armor?.total, s?.dodge?.total, health]
      : key === 'food' && missing > 0
        ? [health, Math.ceil(missing)]
        : null
  const imported = health > 0 && values?.every((v) => Number.isFinite(v) && v >= 0)
  if (imported) uniqueFields.forEach((field, i) => (field[2] = values[i]))
  let prices = initial
  el.innerHTML = `<h3>${title}</h3>${imported ? '<small>Profile · ' + esc(player.username) + '</small>' : ''}${fs(uniqueFields)}<div class="rqOutput" aria-live="polite"></div>${market ? '<div class="rqRefresh"><small>Example prices · 17 Dec 2026</small><button>Check live prices</button></div>' : imported ? '' : '<small>Example values. Replace them with yours.</small>'}`
  const draw = () => {
    el.querySelector('.rqOutput').innerHTML = el.querySelector(':invalid')
      ? 'Check the highlighted inputs.'
      : render(
          [...el.querySelectorAll('input,select')].map((e) => Number(e.value)),
          prices
        )
  }
  el.oninput = draw
  draw()
  if (!market) return
  const button = el.querySelector('button'),
    stamp = el.querySelector('.rqRefresh small')
  button.onclick = async () => {
    button.disabled = true
    button.textContent = 'Checking…'
    try {
      const p = await fetchGame('itemTrading.getPrices', undefined, 0)
      if (!goods.every((k) => Number.isFinite(p[k]) && p[k] > 0)) throw Error()
      prices = p
      stamp.textContent =
        'Market reference · ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
      draw()
    } catch {
      stamp.textContent = 'Refresh failed. ' + stamp.textContent.replace('Refresh failed. ', '')
    } finally {
      button.disabled = false
      button.textContent = 'Check live prices'
    }
  }
}
