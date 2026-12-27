import { $, put, val, fmt, fs, res, valid } from './common.js'
import { total } from './solver.js'
function calc(id, title, arr, fn) {
  put(id, '<h3>' + title + '</h3>' + fs(arr) + '<div id="' + id + 'out" aria-live="polite"></div>')
  let re = () => put(id + 'out', res(valid(id) ? fn(...arr.map(([k]) => val(k))) : 'Check the input values.'))
  $(id).oninput = re
  re()
}
calc(
  'rate',
  'What rate do I need?',
  [
    ['cost', 'Full combat cost', 160],
    ['net', 'Net income + sold loot', 115, -1e6],
    ['save', 'Wanted profit', 10],
    ['dmg', 'Damage attempted', 1000000],
    ['qual', 'Paid share %', 60, 0, 100],
    ['offer', 'Coins per million', 50],
    ['left', 'Available payout cap', 100]
  ],
  (c, n, g, d, q, o, k) => {
    let m = (d * q) / 1e8,
      p = Math.min(k, m * o),
      gap = Math.max(0, c + g - n)
    return (
      'Estimated payment ' +
      fmt(p) +
      ' · Profit ' +
      fmt(n + p - c) +
      ' · Goal gap ' +
      fmt(Math.max(0, gap - p)) +
      '<br>Required rate ' +
      (!gap ? 'zero' : m ? fmt(Math.ceil((gap / m) * 100) / 100) + '/M' : 'unreachable with no paid damage') +
      (k < gap ? ' · Pool too small for goal' : '') +
      '<br>Profit if unpaid ' +
      fmt(n - c)
    )
  }
)
calc(
  'upgrade',
  'Payback and storage',
  [
    ['steel', 'Steel required', 160],
    ['spr', 'Price per steel', 2],
    ['diff', 'Extra PP/day', 24],
    ['vv', 'Net value/PP', 0.1],
    ['up', 'Uptime %', 100, 0, 100],
    ['free', 'Free storage', 30],
    ['hr', 'Total PP/hour', 10]
  ],
  (s, p, d, v, u, f, h) =>
    'Upgrade ' +
    fmt(s * p) +
    ' coins · Payback ' +
    (d * v * u ? fmt((s * p * 100) / (d * v * u), 1) + ' days' : 'never at zero output') +
    ' · Fills in ' +
    (h ? fmt(f / h, 1) + ' hours' : 'no passive production')
)
calc(
  'hire',
  'Whole-company hiring test',
  [
    ['before', 'Net/day before', 4, -1e6],
    ['after', 'Net/day after', 5.5, -1e6],
    ['searchcost', 'Search + slot cost', 42.7],
    ['rem', 'Days expected', 30]
  ],
  (b, a, c, d) =>
    'Daily change ' +
    fmt(a - b) +
    ' · Payback ' +
    (a > b ? fmt(c / (a - b), 1) + ' days' : 'none') +
    ' · Net over period ' +
    fmt((a - b) * d - c)
)
calc(
  'tool',
  'Keep or replace a Hammer',
  [
    ['pick', 'Pickaxes', 20],
    ['roll', 'Current tool %', 31, 0, 65],
    ['hours', 'Worked hours left', 500],
    ['tv', 'Value per PP', 0.095],
    ['alt', 'Alternative total extra PP', 1375],
    ['expense', 'Alternative costs', 45]
  ],
  (p, b, h, v, a, c) => {
    let pp = (p * b * h) / 400
    return (
      'Keep ' +
      fmt(pp) +
      ' PP worth ' +
      fmt(pp * v) +
      ' · Alternative after costs ' +
      fmt(a * v - c) +
      ' · Advantage of switching ' +
      fmt(a * v - c - pp * v)
    )
  }
)
calc(
  'shot',
  'Damage and Health check',
  [
    ['normal', 'Final normal damage', 200],
    ['prec', 'Final precision %', 80, 0, 100],
    ['crit', 'Crit chance %', 25, 0, 100],
    ['cd', 'Extra crit %', 100],
    ['ar', 'Armor points', 40],
    ['dg', 'Dodge points', 40],
    ['cnt', 'Attempts', 100, 0, 1e6, 1]
  ],
  (n, p, c, d, a, g, t) =>
    'Mean damage ' +
    fmt(n * (0.5 + (p / 100) * (0.5 + (c * d) / 1e4)) * t) +
    ' · Expected HP spent ' +
    fmt((t * 16000) / ((40 + a) * (40 + g))) +
    ' · Non-weapon uses ' +
    fmt((t * 40) / (40 + g))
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
