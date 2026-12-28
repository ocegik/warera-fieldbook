import { quote, referenceCosts, validWork } from './pricing.js'
import { baseOptions, solve, total, masteryCost, stat } from '../solver.js'
import { rollError, parseProfile } from '../planner/profile.js'
import { improve } from '../search.js'
import { rollPreset } from '../market.js'

export const windows = ['Burst', '8 hours', 'Daily', 'Now']
export const ammoCodes = ['', 'lightAmmo', 'ammo', 'heavyAmmo']
export const foodCodes = ['', 'bread', 'steak', 'cookedFish']
export function example(level = 32) {
  const o = baseOptions(level)
  const gear = [4, 3, 3, 3, 4, 3]
  return {
    name: 'Example',
    level,
    sp: o.skill,
    mp: Array(13).fill(0),
    extra: Array(13).fill(0),
    rank: 0,
    bonus: 0,
    gear,
    rolls: gear.map((t, i) => stat[t][i]).concat(stat[gear[0]][6]),
    ammo: 1,
    food: 2,
    pill: false,
    income: Math.floor(o.income * 100) / 100,
    target: 10,
    funded: false
  }
}
export function fromPlayer(p, equipment, { allowEmptyGear = false } = {}) {
  const v = parseProfile(p, equipment)
  if (!v.kit && !allowEmptyGear)
    throw Error('No verifiable equipment. Try the build planner for a manual kit.')
  const health = p.skills.health.currentBarValue
  const hunger = p.skills.hunger.currentBarValue
  const reading = [health, hunger].every((x) => Number.isFinite(x) && x >= 0)
    ? { health, hunger, time: p.checkedAt || new Date().toISOString().slice(11, 16) }
    : null
  return {
    reading,
    ...example(v.level),
    ...(v.kit ?? { gear: Array(6).fill(0), rolls: Array(7).fill(0), missingGear: true }),
    sp: v.sp,
    mp: v.mp,
    extra: v.extra,
    rank: v.rank,
    lifetime: Number.isSafeInteger(p.rankings?.userDamages?.value) ? p.rankings.userDamages.value : undefined,
    reported: Number.isInteger(p.militaryRank) ? p.militaryRank : undefined,
    name: p.username,
    ammo: Math.max(0, ammoCodes.indexOf(equipment?.ammo)),
    food: 0,
    income: 0,
    warnings: v.warnings
  }
}
export function changeGear(b, i, t, mode = 'mid') {
  if (b.offers) b.offers[i] = null
  b.gear[i] = t
  b.rolls[i] = rollPreset(i, t, mode)
  if (!i) b.rolls[6] = rollPreset(6, t, mode)
}
export function validBuild(b) {
  const range = (x, max, min = 0) => Number.isFinite(x) && x >= min && x <= max
  const ints = (arr, n, m) =>
    Array.isArray(arr) && arr.length === n && arr.every((x) => Number.isInteger(x) && range(x, m))
  return (
    b &&
    typeof b.name === 'string' &&
    Number.isInteger(b.level) &&
    range(b.level, 70, 10) &&
    ints(b.sp, 13, 10) &&
    ints(b.mp, 13, 4) &&
    ints(b.extra, 13, 10) &&
    total(b.sp) <= 4 * Math.min(50, b.level) &&
    masteryCost(b.mp) <= Math.max(0, b.level - 50) &&
    ints(b.gear, 6, 6) &&
    ints(b.rolls, 7, 500) &&
    (b.offers == null ||
      (Array.isArray(b.offers) &&
        b.offers.length === 6 &&
        b.offers.every((x, i) => x === null || (b.gear[i] && range(x, 1e6, 0.000001))))) &&
    (b.lifetime == null || (Number.isSafeInteger(b.lifetime) && b.lifetime >= 0)) &&
    !rollError(b.gear, b.rolls) &&
    (b.workPlan == null || validWork(b.workPlan)) &&
    (b.capped == null || typeof b.capped === 'boolean') &&
    range(b.rank, 1e10) &&
    range(b.bonus, 500, -99) &&
    ints([b.ammo, b.food], 2, 3) &&
    (b.manualAmmo == null || ints([b.manualAmmo], 1, 3)) &&
    range(b.income, 1e10, -1e6) &&
    range(b.target, 1e10, 0.01) &&
    typeof b.pill === 'boolean' &&
    typeof b.funded === 'boolean'
  )
}
export function optionsFor(b, price, gearCosts) {
  return {
    ...baseOptions(b.level),
    reading: b.reading,
    capped: b.capped === true,
    skill: b.sp.map((x, i) => x + b.mp[i] + b.extra[i]),
    price,
    gearCosts: referenceCosts(gearCosts),
    income: b.income,
    target: b.target,
    farm: b.funded && b.objective === 'cases',
    rank: b.rank,
    bonus: b.bonus,
    pill: b.pill,
    ammo: b.ammo,
    maxTier: 6,
    lock: true,
    fixed: b.gear,
    rolls: b.rolls,
    quotes: b.gear.map((t, i) => quote(b, i, gearCosts).price)
  }
}
// Full bars at the start of short windows. Daily represents repeatable regeneration.
export function forecast(o, window, food, funded) {
  const bars = [1, 1.8, o.pill ? 1.7 : 2.4, 1][window]
  if (window === 3 && !o.reading) return null
  const maxHp = 100 + 10 * o.skill[10]
  const available =
    window === 3
      ? {
          health: Math.min(o.reading.health, maxHp),
          meals: Math.min(Math.floor(o.reading.hunger + 1e-9), 4 + o.skill[11])
        }
      : null
  if (funded) return solve({ ...o, bars, available })
  // Recover the solver's per-hit numbers, then price the exact selected meal count.
  const x = solve({ ...o, income: 1e15, target: 0, bars, maxfood: 0 })
  if (!x) return null
  const limit = window === 2 && o.capped ? dailyLimit(o, food) : null
  if (limit && !limit.hits) return null
  const meals = limit ? limit.meals : food ? (available?.meals ?? Math.floor((4 + o.skill[11]) * bars)) : 0
  const hp = (available?.health ?? maxHp * bars) + (maxHp * meals * (food + 1)) / 20
  const hits = limit?.hits ?? Math.floor(hp / x.hpHit + 1e-9)
  if (!hits) return null
  const qty = [0, 0, 0]
  if (food) qty[food - 1] = meals
  const foodCost = meals * (o.price[foodCodes[food]] || 0)
  const spent = hits * x.per + x.vPill + foodCost
  return {
    ...x,
    hits,
    damage: hits * x.unit,
    qty,
    food: foodCost,
    i: meals,
    f: food - 1,
    ammo: hits * (o.price[ammoCodes[x.m]] || 0),
    spent,
    profit: o.income - spent,
    cases: (x.cases * hits) / x.hits
  }
}
// Reuse the same random sequence between builds so small changes are easier to compare.
// Conditional on the planned number of attacks, independent accuracy and critical rolls.
export function distribution(x, runs = 5000) {
  let seed = 17321
  const base = x.unit / (0.5 * (1 - x.precision) + x.precision * (1 + x.critP * x.extra))
  const miss = 1 - x.precision,
    critical = miss + x.precision * x.critP
  const values = []
  for (let r = 0; r < runs; r++) {
    let misses = 0,
      crits = 0
    for (let j = 0; j < x.hits; j++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const v = seed / 4294967296
      if (v < miss) misses++
      else if (v < critical) crits++
    }
    values.push(base * (x.hits - 0.5 * misses + x.extra * crits))
  }
  values.sort((a, b) => a - b)
  const low = values[0],
    span = values.at(-1) - low,
    bins = Array(35).fill(0)
  for (const v of values) bins[span ? Math.min(34, Math.floor(((v - low) * 35) / span)) : 17]++
  return { bins, quantiles: [0.1, 0.5, 0.9].map((q) => values[Math.floor(q * runs)]) }
}
export function optimize(o, objective, locked, ranks) {
  const budget = o.income - o.target
  if (budget <= 0) return []
  const found = []
  for (const fraction of [0.25, 0.5, 0.75, 1]) {
    const cap = budget * fraction
    const job = {
      ...o,
      target: Math.max(o.target, o.income - cap),
      ammo: 3,
      lock: locked,
      farm: objective === 'cases'
    }
    const upgraded = ranks ? improve(job, ranks.sp, [], ranks.reset, ranks.mp) : null
    const x = ranks ? upgraded?.result : solve(job)
    if (x && !found.some((v) => v.damage === x.damage && v.spent === x.spent))
      found.push({ ...x, cap, profit: o.income - x.spent, sp: upgraded?.levels, mp: upgraded?.mp })
  }
  // Drop dominated candidates when the local skill searches land on different allocations.
  const value = (x) => (objective === 'cases' ? x.cases : x.damage)
  return found.filter(
    (x) =>
      !found.some(
        (y) => y.spent <= x.spent && value(y) >= value(x) && (value(y) > value(x) || y.spent < x.spent)
      )
  )
}
// Preserve the player's chosen ammunition and food. Find the most attacks
// that leave their savings intact, using the fewest meals for that count.
export function dailyLimit(o, food) {
  const x = forecast({ ...o, capped: false }, 2, food, false)
  if (!x) return null
  const bars = o.pill ? 1.7 : 2.4,
    hp = 100 + 10 * o.skill[10]
  let best = { hits: 0, meals: 0, spent: 0, damage: 0 }
  for (let n = 0; n <= x.i; n++) {
    const fixed = x.vPill + n * (o.price[foodCodes[food]] || 0)
    const cash = o.income - o.target - fixed
    if (cash < 0) break
    const hits = Math.floor(
      Math.min(x.per ? cash / x.per : Infinity, (hp * bars + (n * hp * (food + 1)) / 20) / x.hpHit) + 1e-9
    )
    if (hits > best.hits) best = { hits, meals: n, spent: fixed + x.per * hits, damage: x.unit * hits }
  }
  return best
}
export function searchPlans(o, objective, locked, ranks, comparePill = false) {
  const plans = (pill) => optimize({ ...o, pill }, objective, locked, ranks).map((x) => ({ ...x, pill }))
  if (!comparePill) return plans(o.pill)
  const results = [...plans(false), ...plans(true)]
  const value = (x) => (objective === 'cases' ? x.cases : x.damage)
  return results
    .filter(
      (x) =>
        !results.some(
          (y) => y.spent <= x.spent && value(y) >= value(x) && (value(y) > value(x) || y.spent < x.spent)
        )
    )
    .sort((a, b) => a.spent - b.spent)
}
export function projectedSide(side, opponent, kit, share = 100) {
  const pay = Math.min(side.pool, (kit.damage * side.rate * share) / 1e8)
  const sum = side.damage + opponent.damage
  const before = sum ? side.damage / sum : 0.5
  return {
    pay,
    net: pay - kit.spent,
    swing: 100 * ((side.damage + kit.damage) / (sum + kit.damage) - before)
  }
}
