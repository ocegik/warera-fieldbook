import { plans, initial as prices } from './seeds.js'
const names = ['Weapon', 'Helmet', 'Chest', 'Pants', 'Boots', 'Gloves']
const tier = ['Bare', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic']
const guns = ['None', 'Knife', 'Gun', 'Rifle', 'Sniper', 'Tank', 'Jet']
const foodNames = ['Bread', 'Steak', 'Fish'],
  ammoNames = ['None', 'Light', 'Ammo', 'Heavy']
const costs = [
  [0, 0, 0, 0, 0, 0],
  [1.74, 1.48, 1.48, 1.49, 1.48, 1.49],
  [4.45, 4.46, 4.45, 4.45, 4.44, 4.44],
  [14.3, 13.9, 14, 14.1, 13.8, 14.4],
  [55.5, 61.5, 58, 60.4, 53, 53],
  [156, 132, 147, 150, 187, 167],
  [488, 399, 375, 372, 476, 439]
]
const stat = [
  [0, 0, 0, 0, 0, 0, 0],
  [30, 8, 3, 3, 3, 3, 3],
  [55, 23, 8, 8, 8, 8, 8],
  [80, 40, 13, 13, 13, 13, 13],
  [115, 80, 25, 25, 23, 23, 18],
  [155, 100, 43, 43, 35, 35, 30],
  [260, 135, 63, 63, 55, 55, 45]
]
function route(l, n) {
  let a = +Object.keys(plans)
    .filter((k) => +k <= Math.min(l, 50))
    .pop()
  let b = +Object.keys(plans).find((k) => +k > a)
  let r = plans[a].slice()
  let bank = 4 * Math.min(l, 50) - 10 - r.reduce((s, x) => s + (x * (x + 1)) / 2, 0)
  if (b && a < l)
    for (let j of [1, 0, 2, 3, 5, 4, 6, 7, 8]) {
      if (plans[b][j] > r[j]) {
        if (bank < r[j] + 1) break
        bank -= ++r[j]
      }
    }
  return [2, n === 2 ? 3 : 2, n - 2, 1, ...r]
}
const total = (r) => r.reduce((s, x) => s + (x * (x + 1)) / 2, 0)
// All three foods heal multiples of 5% of max HP. Keep the cheapest
// shopping list per recovery amount, then discard dominated lists.
export function meals(count, prices) {
  let frontier = [{ cost: 0, qty: [0, 0, 0], heal: 0 }],
    all = [frontier[0]]
  for (let n = 1; n <= count; n++) {
    const next = []
    for (const meal of frontier)
      for (const [k, price] of prices.entries()) {
        const heal = meal.heal + k + 2,
          cost = meal.cost + price
        if (next[heal]?.cost <= cost) continue
        const qty = meal.qty.slice()
        qty[k]++
        next[heal] = { cost, heal, qty }
      }
    frontier = next.filter(Boolean)
    for (const x of frontier) if (!(all[x.heal]?.cost <= x.cost)) all[x.heal] = x
  }
  let cheapest = Infinity
  return all
    .reverse()
    .filter((x) => {
      if (x.cost >= cheapest) return false
      cheapest = x.cost
      return true
    })
    .reverse()
}
export function master(l) {
  const out = Array(13).fill(0)
  for (let j of [4, 5, 6, 7, 9, 8, 10, 11, 12, 1].slice(0, Math.max(0, l - 50))) out[j]++
  for (let j of [4, 5, 6, 7, 9].slice(0, Math.max(0, Math.floor((l - 60) / 2)))) out[j]++
  return out
}
export function masteryCost(levels) {
  return levels.reduce((a, x) => a + 2 ** x - 1, 0)
}
export function breakEven(gap, damage, share, cap) {
  if (gap <= 0) return 0
  if (cap < gap - 1e-8 || damage <= 0 || share <= 0) return null
  return Math.ceil((gap * 1e10) / (damage * share) - 1e-8) / 100
}
export function validPrices(p) {
  return ['bread', 'steak', 'cookedFish', 'cocain', 'case1', 'case2', 'lightAmmo', 'ammo', 'heavyAmmo'].every(
    (k) => Number.isFinite(p?.[k]) && p[k] > 0
  )
}
function solve(o, restrict = null) {
  const [energy, prod, co, man, atk, pr, cc, cd, ar, dg, hp, hun, loot] = o.skill
  const hpMax = 100 + hp * 10,
    bars = o.bars || (o.pill ? 1.7 : 2.4)
  const healing = (o.available?.health ?? hpMax * bars) + o.help
  const foods = Math.min(o.available?.meals ?? Math.floor((4 + hun) * bars), o.maxfood)
  const A = 100 + atk * 25,
    P = 50 + pr * 5,
    C = 10 + cc * 5,
    D = 100 + cd * 20
  const p = o.price,
    mult = o.markup / 100,
    supplies = o.expense / 100
  const vAmmo = [0, p.lightAmmo, p.ammo, p.heavyAmmo].map((x) => x * supplies)
  const vFood = [p.bread, p.steak, p.cookedFish].map((x) => x * supplies)
  if (!validPrices(p)) throw Error('Missing or invalid combat price.')
  const menu = meals(foods, vFood)
  const vPill = o.pill ? p.cocain * supplies : 0
  const budget = o.income - o.target - vPill,
    credit = o.credit || 0,
    rate = ((o.rate || 0) * (o.cover || 0)) / 1e8,
    cap = o.cap || 0
  if (budget < 0 && (!rate || !cap) && !credit) return null
  const quotes = o.gearCosts || costs
  const sets = restrict ? [restrict.gear] : o.lock ? [o.fixed] : null
  const size = sets ? 1 : (o.maxTier + 1) ** 6
  let best = null,
    high = 0
  for (let g = 0; g < size; g++) {
    let t = sets ? sets[0] : [],
      z = g
    if (!sets)
      for (let j = 0; j < 6; j++) {
        t.push(z % (o.maxTier + 1))
        z = Math.floor(z / (o.maxTier + 1))
      }
    // Chest and pants contribute the same armor at each reference tier.
    if (!sets && t[2] > t[3] && quotes[t[2]][2] + quotes[t[3]][3] >= quotes[t[2]][3] + quotes[t[3]][2])
      continue
    let rolls = o.lock ? o.rolls : t.map((q, j) => stat[q][j]).concat(stat[t[0]][6])
    let prices = o.lock ? o.quotes : t.map((q, j) => quotes[q][j])
    let [weapon, helmet, chest, pants, boots, gloves, crit] = rolls
    let precision = Math.min(1, (P + gloves) / 100)
    if (o.full && precision < 1) continue
    let attack = A + weapon + 4 * Math.max(0, P + gloves - 100)
    let critP = Math.min(1, (C + crit) / 100)
    let extra = (D + helmet + 4 * Math.max(0, C + crit - 100)) / 100
    let base =
      attack *
      (0.5 * (1 - precision) + precision * (1 + critP * extra)) *
      (1 + o.rank / 100) *
      (1 + o.bonus / 100) *
      (o.pill ? 1.6 : 1)
    const unDodged = 40 / (40 + dg * 4 + boots)
    const hpHit = ((10 * 40) / (40 + ar * 6 + chest + pants)) * unDodged
    const weaponWear = (prices[0] * mult) / 100,
      armorWear = ((prices[1] + prices[2] + prices[3] + prices[4] + prices[5]) * mult) / 100
    const expected = weaponWear + armorWear * unDodged,
      wear = o.safe ? weaponWear + armorWear : expected
    const drop = (precision * (5 + loot * 2)) / 100
    const caseHit = (drop * (p.case1 + p.case2 / 100) * credit) / 100
    const recovery = hpMax / 20
    const hitLimit = (healing + menu.at(-1).heal * recovery) / hpHit
    for (let m = 0; m <= o.ammo; m++) {
      const unit = base * [1, 1.1, 1.2, 1.4][m],
        per = wear + vAmmo[m]
      const paid = unit * rate,
        net = per - caseHit,
        value = o.farm ? drop : unit
      if (unit <= 0 || value * hitLimit < high) continue
      // Both inequalities must hold: cost minus earned pay and cost minus
      // the remaining cap. Final check covers a negative initial balance.
      for (const meal of menu) {
        const left = budget - meal.cost
        const affordable = Math.min(
          net > 0 ? (left + cap) / net : Infinity,
          net > paid ? left / (net - paid) : Infinity
        )
        if (affordable * value < high - 1e-7) break
        const height = (healing + meal.heal * recovery) / hpHit
        const hits = Math.floor(Math.min(height, affordable) + 1e-9)
        if (hits <= 0 || hits * net - Math.min(cap, hits * paid) > left + 1e-7) continue
        const score = hits * value,
          damage = hits * unit,
          spent = hits * per + meal.cost + vPill
        if (
          score < high ||
          (score === high &&
            best &&
            (damage < best.damage || (damage === best.damage && spent >= best.spent)))
        )
          continue
        high = score
        const qty = meal.qty
        best = {
          damage,
          hits,
          unit,
          spent,
          profit: o.income - spent + hits * caseHit + Math.min(cap, hits * paid),
          paid: Math.min(cap, hits * paid),
          caseValue: hits * caseHit,
          gear: t,
          rolls,
          prices,
          attack,
          extra,
          precision,
          critP,
          hpHit,
          unDodged,
          wear,
          expected,
          per,
          qty,
          i: qty.reduce((s, q) => s + q),
          f: qty.findIndex(Boolean),
          m,
          vPill,
          food: meal.cost,
          ammo: hits * vAmmo[m],
          cases: hits * drop,
          stock: prices.reduce((a, b) => a + b, 0) * mult
        }
      }
    }
  }
  return best
}
function baseOptions(level = 26, n = 2) {
  const skill = route(level, n)
  return {
    level,
    n,
    skill,
    rank: 0,
    bonus: 0,
    pill: false,
    help: 0,
    maxfood: 50,
    price: prices,
    markup: 100,
    expense: 100,
    income: (20 * (30 + skill[1] * 3) + 24 * 4 * n) * 0.095 + 25,
    target: 10,
    safe: true,
    maxTier: 4,
    full: false,
    ammo: 3
  }
}
export { solve, route, total, baseOptions, stat, costs, tier, guns, foodNames, ammoNames, names }
