import { recipes } from '../seeds.js'
import { baseOptions, solve } from '../solver.js'

export function products(prices) {
  return recipes
    .map(([k, c, a, n]) => ({ k, c, a, n, price: prices[k], v: (prices[k] - (prices[a] || 0) * n) / c }))
    .sort((a, b) => b.v - a.v)
}
export function investment(level, owned, prices, value) {
  const steel = level >= 7 ? null : 20 * 2 ** (level - 1),
    concrete = owned >= 12 ? null : 50 * (owned + 1),
    gain = 24 * value
  const option = (qty, price) =>
    qty === null ? null : { qty, cost: qty * price, days: gain > 0 ? (qty * price) / gain : null }
  return { gain, ae: option(steel, prices.steel), build: option(concrete, prices.concrete) }
}
export function chain(g, pp) {
  const raw = recipes.find((r) => r[0] === g.a)
  return { buy: pp * g.v, make: (pp * g.price) / (g.c + raw[1] * g.n), input: (pp / g.c) * g.n }
}
export const offsets = [1, 7, 30]
export const day = (time = Date.now()) => new Date(time).toISOString().slice(0, 10)
export const ago = (date, n) => day(Date.parse(date) - n * 86400000)
export function wealthPoint(p, t = Date.now()) {
  const w = p.stats?.wealth
  if (!Number.isFinite(w?.money) || !Number.isFinite(w?.total)) return null
  return {
    date: day(t),
    time: t,
    ...Object.fromEntries(
      ['money', 'total', 'companies', 'items', 'equipments', 'weapons'].map((k) => [
        k,
        Number.isFinite(w[k]) ? w[k] : null
      ])
    )
  }
}
export function appendPoint(history, point) {
  return [...history.filter((x) => x.date !== point.date), point].sort((a, b) => a.time - b.time).slice(-90)
}
export function dailyDamage(rows, today = day()) {
  const byDate = new Map(rows.filter((r) => Number.isFinite(r.value)).map((r) => [r.day, r.value]))
  return Array.from({ length: 7 }, (_, i) => {
    const date = ago(today, 7 - i),
      delta = byDate.get(date) - byDate.get(ago(date, 1))
    return { date, value: Number.isFinite(delta) && delta >= 0 ? delta : null }
  })
}
export function potential(profile, prices, quotes, { ammo, bonus, pill, income, target }) {
  const { sp, mp, extra, level, n, rank, kit } = profile
  const base = {
    ...baseOptions(level, n),
    skill: sp.map((v, i) => v + mp[i] + extra[i]),
    rank,
    bonus,
    pill,
    lock: true,
    fixed: kit.gear,
    rolls: kit.rolls,
    quotes: kit.gear.map((t, i) => quotes[t][i]),
    price: prices,
    income: 1e10,
    target: 0,
    ammo
  }
  return {
    bar: solve({ ...base, bars: 1, maxfood: 0 }),
    day: solve(base),
    funded: solve({ ...base, income, target })
  }
}

// A company can only deliver complete items. Report shortages for one more item.
export function batchSize([, cost, , required], points, stock) {
  const count = Math.min(Math.floor(points / cost), Math.floor(stock / required))
  const spare = stock - count * required
  const remaining = points - count * cost
  return {
    count,
    spare,
    remaining,
    needStock: Math.max(0, required - spare),
    needPoints: Math.max(0, cost - remaining)
  }
}
