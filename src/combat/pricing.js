import sales from '../data/trades.json' with { type: 'json' }
import ranks from '../data/ranks.json' with { type: 'json' }
import { codeFor } from '../planner/profile.js'
import { stat } from '../solver.js'

export const stamp = sales.capturedAt.slice(0, 16).replace('T', ' ') + ' UTC'
export function trade(slot, t, roll, crit) {
  const key = [codeFor(slot, t), roll, ...(slot ? [] : [crit])].join('/')
  const row = sales.trades[key]
  if (!row) return null
  const [median, count, last, time] = row
  return { median, count, last, time }
}
export function quote(b, i, costs) {
  const t = b.gear[i]
  if (!t) return { price: 0, source: 'Empty' }
  if (b.offers?.[i]) return { price: b.offers[i], source: 'Offer' }
  const sale = trade(i, t, b.rolls[i], b.rolls[6])
  return sale ? { price: sale.median, source: 'Median' } : { price: costs[t][i], source: 'Tier avg' }
}
export function referenceCosts(costs) {
  return costs.map((row, t) => row.map((avg, i) => trade(i, t, stat[t][i], stat[t][6])?.median ?? avg))
}
export function militaryRank(damage, reported) {
  const i =
    Number.isInteger(reported) && reported >= 1 && reported <= ranks.length
      ? reported - 1
      : ranks.findLastIndex(([threshold]) => threshold <= damage)
  if (i < 0) return null
  const [threshold, title, bonus] = ranks[i]
  return { number: i + 1, title, bonus, threshold, next: ranks[i + 1]?.[0] }
}
export function rankByBonus(value) {
  const i = ranks.findIndex((row) => row[2] === value)
  return i === -1 ? null : militaryRank(0, i + 1)
}
export function production(s) {
  const energy = 100 + 10 * s[0],
    work = 30 + 3 * s[1]
  return { energy, work, companies: 2 + s[2], management: 1 + s[3], full: (energy / 10) * work }
}

// The player supplies margins and active capacity. Never infer wages or sales from a slot limit.
export function incomeFromWork(s, plan) {
  const { energy, work, companies } = production(s)
  const actions = Math.min(Math.floor((energy * 2.4) / 10), plan.actions)
  const active = Math.min(plan.active, companies)
  const points = actions * work + 24 * active * plan.engine
  return {
    actions,
    active,
    points,
    income: Math.floor((points * plan.margin + plan.other) * 100 + 1e-8) / 100
  }
}
export function validWork(p) {
  const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max
  return (
    p &&
    whole(p.actions, 0, 100) &&
    whole(p.active, 0, 30) &&
    whole(p.engine, 1, 7) &&
    Number.isFinite(p.margin) &&
    p.margin >= 0 &&
    p.margin <= 100 &&
    Number.isFinite(p.other) &&
    p.other >= -1e6 &&
    p.other <= 1e8
  )
}
