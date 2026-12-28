import { meals, solve, total, masteryCost } from '../solver.js'
import { ammoCodes, foodCodes, optionsFor } from '../combat/model.js'
import { recipes } from '../seeds.js'

// Match the simulator's recovery windows. The planner always reserves full wear.
export function windowOptions(b, planner, window) {
  const o = optionsFor(b, planner.prices, planner.gearCosts)
  o.bars = [1, 1.8, o.pill ? 1.7 : 2.4, 1][window]
  if (window === 3) {
    if (!b.reading) throw Error('Missing current bars')
    o.available = {
      health: Math.min(b.reading.health, 100 + 10 * o.skill[10]),
      meals: Math.min(Math.floor(b.reading.hunger + 1e-9), 4 + o.skill[11])
    }
  }
  return { ...o, ammo: 3, farm: false, target: 0 }
}

// Enumerate each attainable whole attempt count with its cheapest mix of food.
// One ammo type per plan. A more expensive meal with the same healing never helps.
export function strikes(o) {
  const base = solve({ ...o, available: null, bars: 1, ammo: 0, income: 1e12, maxfood: 0 })
  const hp = 100 + 10 * o.skill[10]
  const health = o.available?.health ?? hp * o.bars
  const count = o.available?.meals ?? Math.floor((4 + o.skill[11]) * o.bars)
  const menu = meals(
    Math.min(o.maxfood, count),
    foodCodes.slice(1).map((k) => o.price[k])
  )
  const lines = ammoCodes.map(() => [])
  let hits = 0
  for (const meal of menu) {
    const max = Math.floor((health + (hp * meal.heal) / 20) / base.hpHit + 1e-9)
    while (hits < max) {
      hits++
      for (const [m, code] of ammoCodes.entries()) {
        const unit = base.unit * [1, 1.1, 1.2, 1.4][m]
        const ammo = m ? o.price[code] * hits : 0
        const wear = hits * base.wear
        lines[m].push({
          m,
          unit,
          hits,
          damage: hits * unit,
          ammo,
          wear,
          food: meal.cost,
          qty: meal.qty,
          spent: ammo + wear + meal.cost + base.vPill,
          pill: base.vPill,
          precision: base.precision,
          critP: base.critP,
          extra: base.extra
        })
      }
    }
  }
  return lines
}

export function choose(lines, mode, value) {
  const max = lines[3].at(-1)
  const picks = lines.map((line) =>
    mode === 'target' ? line.find((x) => x.damage >= value) : line.findLast((x) => x.spent <= value + 1e-9)
  )
  const best = picks
    .filter(Boolean)
    .sort((a, b) =>
      mode === 'target' ? a.spent - b.spent || b.damage - a.damage : b.damage - a.damage || a.spent - b.spent
    )[0]
  return { picks, max, best, plan: best ?? (mode === 'target' ? max : null) }
}

// Test all affordable purchases or one-for-one rank changes. Keep economic
// ranks and the gear fixed. Every row gets the same cash and supply options.
export function moves(b, planner, window, budget, kind, objective, swaps) {
  const free =
    kind === 'sp' ? 4 * Math.min(b.level, 50) - total(b.sp) : Math.max(0, b.level - 50) - masteryCost(b.mp)
  const cost = (rank) => (kind === 'sp' ? rank + 1 : 2 ** rank)
  const evaluate = (next) =>
    solve({ ...windowOptions(next, planner, window), income: budget, farm: objective === 'cases' })
  const base = evaluate(b)
  const list = []
  const ranks = b[kind]
  for (let to = 4; to < ranks.length; to++) {
    if (ranks[to] >= (kind === 'sp' ? 10 : 4)) continue
    const needed = cost(ranks[to])
    for (let from = -1; from < ranks.length; from++) {
      if (from >= 0 && (!swaps || from < 4 || from === to || !ranks[from])) continue
      const net = needed - (from < 0 ? 0 : cost(ranks[from] - 1))
      if (net > free) continue
      const next = { ...b, [kind]: ranks.slice() }
      next[kind][to]++
      if (from >= 0) next[kind][from]--
      const result = evaluate(next)
      if (result)
        list.push({ from, to, net, next, result, gain: result[objective] - (base?.[objective] ?? 0) })
    }
  }
  list.sort((a, b) => b.gain - a.gain || a.result.spent - b.result.spent || a.from - b.from)
  return { list, base, free }
}

// A complete batch includes the raw producer's PP only in self-supply mode.
// PP cost is charged on consumed points, with fixed overhead once per day.
export function supply(prices, { points, wage, overhead, stress, chain }, goal) {
  return recipes
    .map(([code, pp, raw, qty]) => {
      const make = !!raw && chain === 'make'
      const cost = pp + (make ? recipes.find((r) => r[0] === raw)[1] * qty : 0)
      const input = raw && !make ? prices[raw] * qty : 0
      const units = Math.floor(points / cost)
      const margin = prices[code] - input - wage * cost
      const adverse = margin - ((prices[code] + input) * stress) / 100
      const required = goal + overhead
      return {
        code,
        raw,
        qty,
        cost,
        units,
        input,
        margin,
        adverse,
        make,
        net: units * margin - overhead,
        low: units * adverse - overhead,
        requiredPP: margin > 0 ? cost * Math.ceil(required / margin - 1e-10) : null,
        floor: units ? input + wage * cost + required / units : null
      }
    })
    .sort((a, b) => b.low - a.low || b.net - a.net)
}

// Keep each engine's production separate. Carry is excluded, and raw inputs
// are bought even when another owned company produces them.
export function fleetIncome(engines, prices, settings) {
  return engines.reduce(
    (acc, c) => {
      const points = 24 * c.activeUpgradeLevels.automatedEngine
      const product = supply(prices, { ...settings, points, chain: 'buy', overhead: 0 }, 0).find(
        (row) => row.code === c.itemCode
      )
      return { net: acc.net + product.net, low: acc.low + product.low }
    },
    { net: -settings.overhead, low: -settings.overhead }
  )
}

export function compareSide(side, opponent, plan, share, cap) {
  const total = side.damage + opponent.damage
  const before = total ? side.damage / total : 0.5
  const after = (side.damage + plan.damage) / (total + plan.damage)
  const payout = Math.min(side.pool, cap, (plan.damage * side.rate * share) / 1e8)
  const gap = Math.max(0, Math.floor(opponent.damage - side.damage) + 1)
  return {
    before,
    after,
    swing: (after - before) * 100,
    payout,
    net: payout - plan.spent,
    gap,
    flips: gap > 0 && plan.damage >= gap
  }
}
