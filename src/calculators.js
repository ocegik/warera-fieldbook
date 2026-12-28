import { $, put, val, fmt, fs, res, valid } from './common.js'
import { total } from './solver.js'
const summary = (...stats) =>
  '<div class="calcStats">' +
  stats.map(([label, value]) => `<div><span>${label}</span> <strong>${value}</strong></div>`).join('') +
  '</div>'
function calc(id, title, arr, fn) {
  put(id, '<h3>' + title + '</h3>' + fs(arr) + '<div id="' + id + 'out" aria-live="polite"></div>')
  let re = () => put(id + 'out', res(valid(id) ? fn(...arr.map(([k]) => val(k))) : 'Check the input values.'))
  $(id).oninput = re
  re()
}
calc(
  'rate',
  'Bounty break-even rate',
  [
    ['cost', 'Combat cost (G)', 160],
    ['net', 'Other income and loot (G)', 115, -1e6],
    ['save', 'Profit goal (G)', 10],
    ['dmg', 'Expected damage', 1000000],
    ['qual', 'Eligible damage (%)', 60, 0, 100],
    ['offer', 'Gold per 1M damage', 50],
    ['left', 'Payout limit (G)', 100]
  ],
  (c, n, g, d, q, o, k) => {
    let m = (d * q) / 1e8,
      p = Math.min(k, m * o),
      gap = Math.max(0, c + g - n)
    return summary(
      ['Estimated profit', fmt(n + p - c) + ' G'],
      ['Bounty payout', fmt(p) + ' G'],
      ['Goal gap', fmt(Math.max(0, gap - p)) + ' G'],
      [
        'Required rate',
        !gap
          ? '0 G'
          : k < gap
            ? 'Payout limit too low'
            : m
              ? fmt(Math.ceil((gap / m) * 100) / 100) + ' G / 1M'
              : 'No eligible damage'
      ],
      ['Profit if unpaid', fmt(n - c) + ' G']
    )
  }
)
calc(
  'upgrade',
  'Payback and storage',
  [
    ['steel', 'Steel required', 160],
    ['spr', 'Gold per steel', 2],
    ['diff', 'Extra PP per day', 24],
    ['vv', 'Gold per PP', 0.1],
    ['up', 'Uptime (%)', 100, 0, 100],
    ['free', 'Free storage (PP)', 30],
    ['hr', 'Total PP per hour', 10]
  ],
  (s, p, d, v, u, f, h) =>
    summary(
      ['Payback time', d * v * u ? fmt((s * p * 100) / (d * v * u), 1) + ' days' : 'No return'],
      ['Upgrade cost', fmt(s * p) + ' G'],
      ['Storage fills in', h ? fmt(f / h, 1) + ' hours' : 'No passive production']
    )
)
calc(
  'hire',
  'Will hiring pay off?',
  [
    ['before', 'Daily profit before (G)', 4, -1e6],
    ['after', 'Daily profit after (G)', 5.5, -1e6],
    ['searchcost', 'Hiring and slot cost (G)', 42.7],
    ['rem', 'Days of work', 30]
  ],
  (b, a, c, d) =>
    summary(
      ['Profit after hiring costs', fmt((a - b) * d - c) + ' G'],
      ['Daily change', fmt(a - b) + ' G'],
      ['Payback time', a > b ? fmt(c / (a - b), 1) + ' days' : 'No return']
    )
)
calc(
  'tool',
  'Should I replace my hammer?',
  [
    ['pick', 'Pickaxes', 20],
    ['roll', 'Current bonus (%)', 31, 0, 65],
    ['hours', 'Work hours left', 500],
    ['tv', 'Gold per PP', 0.095],
    ['alt', 'Extra PP from replacement', 1375],
    ['expense', 'Replacement cost (G)', 45]
  ],
  (p, b, h, v, a, c) => {
    let pp = (p * b * h) / 400
    return summary(
      ['Gain from switching', fmt(a * v - c - pp * v) + ' G'],
      ['Current hammer', fmt(pp * v) + ' G'],
      ['Replacement after costs', fmt(a * v - c) + ' G']
    )
  }
)
calc(
  'shot',
  'Damage and HP cost',
  [
    ['normal', 'Damage per normal hit', 200],
    ['prec', 'Precision (%)', 80, 0, 100],
    ['crit', 'Critical chance (%)', 25, 0, 100],
    ['cd', 'Critical damage bonus (%)', 100],
    ['ar', 'Armor points', 40],
    ['dg', 'Dodge points', 40],
    ['cnt', 'Attacks', 100, 0, 1e6, 1]
  ],
  (n, p, c, d, a, g, t) =>
    summary(
      ['Expected damage', fmt(n * (0.5 + (p / 100) * (0.5 + (c * d) / 1e4)) * t, 0)],
      ['Expected HP spent', fmt((t * 16000) / ((40 + a) * (40 + g)))],
      ['Armor durability used', fmt((t * 40) / (40 + g)) + '%']
    )
)
let chart = {
  26: [7, 5, 5, 3, 3, 4, 3, 3, 3, 3],
  31: [7, 5, 6, 3, 5, 5, 3, 3, 3, 3],
  36: [7, 6, 6, 3, 4, 7, 3, 3, 5, 2],
  42: [8, 6, 6, 5, 3, 6, 6, 2, 6, 2],
  47: [8, 6, 7, 6, 3, 7, 6, 2, 6, 2]
}
let steps = {
  27: 9,
  28: 6,
  29: 4,
  30: 8,
  32: 3,
  33: 6,
  34: 8,
  35: 9,
  37: 3,
  38: 6,
  39: 7,
  40: 9,
  41: 4,
  43: 4,
  44: 7,
  45: 4,
  46: 7,
  48: 4,
  49: 7,
  50: 4
}
for (let l = 26; l <= 50; l++)
  if (!chart[l]) {
    chart[l] = chart[l - 1].slice()
    chart[l][steps[l]]++
  }
calc(
  'build',
  'Combat skills by level',
  [['chartlv', 'Level', 28, 26, 50, 1]],
  (l) =>
    [
      'Attack',
      'Precision',
      'Critical chance',
      'Critical damage',
      'Armor',
      'Dodge',
      'Health',
      'Loot',
      'Hunger',
      'Companies'
    ]
      .map((name, i) => name + ' ' + chart[l][i])
      .join(' · ') +
    '<br>' +
    total(chart[l]) +
    ' of ' +
    4 * l +
    ' SP · ' +
    (2 + chart[l][9]) +
    ' active company slots'
)
