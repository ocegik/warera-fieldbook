import { tier, stat, costs, solve, total, masteryCost } from './solver.js'

// Evaluate inexpensive skill moves on the current kit, then search all
// allowed gear again. Never lower an economic skill or a checked rank.
export function improve(o, sp, locked, allowReset, mp = sp.map(() => 0)) {
  const scoreOf = (x) => (o.farm ? x?.cases : x?.damage)
  const originalMP = mp.slice()
  const budget = 4 * Math.min(50, o.level)
  const open = sp.map((_, i) => i).filter((i) => i >= 4 && !locked[i])
  const options = (s) => ({ ...o, skill: s.map((x, i) => o.skill[i] + x - sp[i] + mp[i] - originalMP[i]) })
  let levels = sp.slice(),
    result = solve(o)
  if (!result) return null
  const before = result.damage
  for (let round = 0; round < 4; round++) {
    const kit = { gear: result.gear },
      start = levels
    for (let pass = 0; pass < 24; pass++) {
      let winner = levels,
        score = scoreOf(result)
      for (const from of allowReset ? [-1, ...open] : [-1]) {
        if (from >= 0 && !levels[from]) continue
        for (const to of open) {
          if (from === to || levels[to] >= 10) continue
          const test = levels.slice()
          if (from >= 0) test[from]--
          test[to]++
          if (total(test) > budget) continue
          const candidate = solve(options(test), kit)
          if (scoreOf(candidate) > score + 1e-7) {
            winner = test
            score = scoreOf(candidate)
            result = candidate
          }
        }
      }
      if (winner === levels) break
      levels = winner
    }
    if (start === levels) break
    result = solve(options(levels))
  }
  // Spend only unused Mastery points. Each additional rank costs 2^current.
  let freeMP = Math.max(0, o.level - 50) - masteryCost(mp)
  while (freeMP > 0) {
    let pick = -1,
      score = scoreOf(result)
    const kit = { gear: result.gear }
    for (const i of open) {
      if (2 ** mp[i] > freeMP) continue
      const test = options(levels)
      test.skill[i]++
      const candidate = solve(test, kit)
      if (scoreOf(candidate) > score + 1e-7) {
        pick = i
        score = scoreOf(candidate)
      }
    }
    if (pick < 0) break
    freeMP -= 2 ** mp[pick]
    mp = mp.slice()
    mp[pick]++
    result = solve(options(levels))
  }
  return { before, levels, mp, freeMP, result, remaining: budget - total(levels) }
}

export function compare(o, bounty, mu) {
  const self = solve(o)
  const paid = (p) => (p.rate && p.cap && p.cover ? solve({ ...o, ...p }) : self)
  return [
    self,
    paid(bounty),
    paid(mu),
    solve({ ...o, income: o.income - 0.2 * Math.abs(o.income), markup: o.markup * 1.2, expense: 120 })
  ]
}
export function calculate({ mode, o, bounty, mu, sp, mp, locked, allowReset, credit }) {
  switch (mode) {
    case 'skills':
      return improve(o, sp, locked, allowReset, mp)
    case 'extras':
      return [
        solve({ ...o, bars: 1 }),
        solve({ ...o, farm: true }),
        credit ? solve({ ...o, ...mu, credit }) : null
      ]
    case 'curves': {
      const unique = (a) => [...new Set(a)].sort((x, y) => x - y)
      return [
        unique([0, 10, 20, 30, o.target]).map((target) => [target, solve({ ...o, target })]),
        unique([0, 20, 50, 80, mu.rate]).map((rate) => [rate, solve({ ...o, ...mu, rate })])
      ]
    }
    default:
      return compare(o, bounty, mu)
  }
}

// Isolate one slot at a time. Keep imported stats and full-item quotes for the
// five unchanged slots. Recompute meals and ammo under the same savings goal.
export function compareSlot(o, current, slot) {
  return tier.map((_, t) => {
    if (t === current.gear[slot]) return current
    const fixed = current.gear.slice(),
      rolls = current.rolls.slice(),
      quotes = current.prices.slice()
    fixed[slot] = t
    rolls[slot] = stat[t][slot]
    if (!slot) rolls[6] = stat[t][6]
    quotes[slot] = (o.gearCosts || costs)[t][slot]
    return solve({ ...o, lock: true, fixed, rolls, quotes })
  })
}
