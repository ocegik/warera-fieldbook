import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route, total, baseOptions, solve } from '../src/solver.js'
test('All 183 checkpoint paths fit SP and do not take levels back', () => {
  for (let n of [2, 3, 4])
    for (let l = 10; l <= 70; l++) {
      const r = route(l, n)
      assert.ok(total(r) <= Math.min(l, 50) * 4)
      if (l > 10) assert.ok(r.every((v, i) => v >= route(l - 1, n)[i]))
    }
})
test('Dated level 26 no-pay reference', () => {
  const a = solve(baseOptions(26))
  assert.equal(Math.round(a.damage), 97795)
  assert.equal(a.profit.toFixed(2), '10.51')
})
test('Paid and unpaid projections are separate', () => {
  const o = { ...baseOptions(50), rank: 40, bonus: 35, pill: true, safe: false }
  const a = solve(o),
    b = solve({ ...o, rate: 50, cover: 80, cap: 100, credit: 50 })
  assert.equal(Math.round(a.damage), 485221)
  assert.equal(Math.round(b.damage), 732228)
  assert.ok(a.profit >= 10 && b.profit >= 10 && b.spent > o.income)
  assert.equal(a.paid, 0)
})

import { masteryCost, meals, breakEven } from '../src/solver.js'
import { compare, improve } from '../src/search.js'
test('Mixed level 26 meals match independent recovery and cost calculation', () => {
  const o = baseOptions(),
    x = solve(o)
  assert.deepEqual(x.qty, [6, 10, 0])
  const hits = Math.floor((130 * (2.4 + 0.6 + 1.5) * (40 + 18 + 16) * (40 + 16 + 8)) / 16000)
  assert.equal(x.hits, hits)
  assert.ok(
    Math.abs(
      x.profit -
        (o.income -
          6 * o.price.bread -
          10 * o.price.steak -
          (hits * (14.3 + 4.46 + 4.45 + 4.45 + 4.44 + 4.44)) / 100)
    ) < 1e-6
  )
})
test('Meal frontier matches exhaustive shopping lists', () => {
  const prices = [1, 1.35, 2.1],
    menu = meals(8, prices)
  for (let h = 0; h <= 32; h++) {
    let best = Infinity
    for (let a = 0; a <= 8; a++)
      for (let b = 0; b <= 8 - a; b++)
        for (let c = 0; c <= 8 - a - b; c++)
          if (2 * a + 3 * b + 4 * c >= h) best = Math.min(best, a + b * 1.35 + c * 2.1)
    assert.ok(Math.abs(menu.find((x) => x.heal >= h).cost - best) < 1e-7)
  }
})
test('Paid scenarios respect eligibility, depletion and caps', () => {
  const o = { ...baseOptions(), maxTier: 2 }
  const [self, b, m] = compare(o, { rate: 50, cap: 0, cover: 100 }, { rate: 50, cover: 20, cap: 0.5 })
  assert.deepEqual(b, self)
  assert.ok(m.paid <= 0.5 && m.paid <= m.damage * 0.00001 + 1e-9)
  assert.equal(breakEven(10, 1e6, 20, 10), 50)
  assert.equal(breakEven(10, 1e6, 20, 0), null)
  assert.equal(breakEven(10, 1e6, 0, 10), null)
  assert.throws(() => solve({ ...o, price: { ...o.price, bread: NaN } }))
})
test('Skill search preserves locks, MP and budget at the 50/51 boundary', () => {
  for (const l of [50, 51]) {
    const o = { ...baseOptions(l), maxTier: 2 },
      sp = o.skill.slice(),
      locked = sp.map((_, i) => i === 5)
    o.skill[4] += l - 50
    const x = improve(o, sp, locked, true)
    assert.ok(total(x.levels) <= 200 && x.result.damage >= x.before)
    assert.equal(x.levels[5], sp[5])
    assert.deepEqual(x.levels.slice(0, 4), sp.slice(0, 4))
    assert.equal(masteryCost(o.skill.map((v, i) => v - sp[i])), l - 50)
  }
})
