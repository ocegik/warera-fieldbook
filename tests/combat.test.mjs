import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  example,
  validBuild,
  optionsFor,
  forecast,
  distribution,
  changeGear,
  optimize,
  projectedSide
} from '../src/combat/model.js'
import { costs, masteryCost, total, solve } from '../src/solver.js'
import { initial } from '../src/seeds.js'

const options = (b) => optionsFor(b, initial, costs)
test('Manual supplies are exact and never spend anticipated revenue', () => {
  const b = example()
  b.income = 0
  const o = options(b)
  for (const [window, bars] of [1, 1.8, 2.4].entries()) {
    const x = forecast(o, window, 2, false)
    const meals = Math.floor((4 + o.skill[11]) * bars)
    assert.deepEqual(x.qty, [0, meals, 0])
    assert.equal(x.ammo, initial.lightAmmo * x.hits)
    assert.equal(x.food, initial.steak * meals)
    assert.equal(x.profit, -x.spent)
    assert.equal(x.paid, 0)
    assert.equal(x.caseValue, 0)
    assert.equal(forecast(o, window, 2, true), null)
  }
  const pill = forecast({ ...o, pill: true }, 2, 0, false)
  assert.equal(pill.vPill, initial.cocain)
  assert.equal(pill.hits, Math.floor((140 * 1.7) / pill.hpHit))
})
test('Gear bounds, point limits and stored values are checked before use', () => {
  const b = example()
  for (let t = 0; t <= 6; t++)
    for (const preset of ['min', 'mid', 'max']) {
      b.gear.forEach((_, i) => changeGear(b, i, t, preset))
      assert.ok(validBuild(b))
    }
  assert.ok(!validBuild({ ...b, level: 10 }))
  assert.ok(!validBuild({ ...b, level: NaN }))
  assert.ok(!validBuild({ ...b, target: 0 }))
  assert.ok(!validBuild({ ...b, rolls: [0] }))
  b.mp[4]++
  assert.ok(!validBuild(b))
})
test('Simulation is reproducible and handles a zero-width distribution', () => {
  const x = forecast(options(example()), 1, 1, false)
  const result = distribution(x)
  assert.deepEqual(result, distribution(x))
  assert.equal(
    result.bins.reduce((a, v) => a + v, 0),
    5000
  )
  assert.ok(result.quantiles[0] < x.damage && result.quantiles[2] > x.damage)
  assert.ok(Math.abs(result.quantiles[1] / x.damage - 1) < 0.01)
  const fixed = distribution({ ...x, precision: 1, critP: 0 }, 100)
  assert.deepEqual(fixed.quantiles, [x.damage, x.damage, x.damage])
  assert.equal(fixed.bins[17], 100)
})
test('Four budget searches reproduce displayed results with the selected ranks and exact gear', () => {
  const b = example(51)
  for (const objective of ['damage', 'cases']) {
    const opts = { ...options(b), maxTier: 2 }
    const ranked = optimize(opts, objective, false, { sp: b.sp, mp: b.mp, reset: false })
    assert.ok(ranked.length > 0)
    for (const x of ranked) {
      assert.ok(total(x.sp) <= 200 && masteryCost(x.mp) <= 1)
      assert.deepEqual(x.sp.slice(0, 4), b.sp.slice(0, 4))
      assert.ok(x.sp.every((v, i) => v >= b.sp[i]))
      assert.ok(x.spent <= x.cap + 1e-7 && x.profit >= b.target - 1e-7)
      const plan = {
        ...b,
        sp: x.sp,
        mp: x.mp,
        gear: x.gear,
        rolls: x.rolls,
        ammo: 3,
        target: Math.max(b.target, b.income - x.cap),
        funded: true,
        objective
      }
      assert.ok(validBuild(plan))
      const actual = forecast(options(plan), 2, 0, true)
      for (const k of ['damage', 'spent', 'cases', 'profit']) assert.equal(actual[k], x[k])
    }
  }
})
test('Locked gear uses exact rolls and surplus goals never use future loot', () => {
  const o = options(example())
  assert.deepEqual(optimize({ ...o, income: 0 }, 'damage', false), [])
  const choices = optimize(o, 'cases', true)
  assert.ok(choices.length)
  for (const x of choices) {
    assert.deepEqual(x.rolls, o.rolls)
    assert.deepEqual(x.gear, o.fixed)
    assert.equal(x.cases, solve({ ...o, target: o.income - x.cap, farm: true, ammo: 3 }).cases)
    assert.equal(x.caseValue, 0)
  }
})
test('Front projections cap pay and compute shift relative to the original damage share', () => {
  const side = { pool: 8, rate: 20, damage: 1e6 },
    other = { damage: 1e6 },
    kit = { damage: 1e6, spent: 9 }
  const result = projectedSide(side, other, kit)
  assert.equal(result.pay, 8)
  assert.equal(result.net, -1)
  assert.ok(Math.abs(result.swing - 100 / 6) < 1e-7)
  assert.equal(projectedSide(side, other, kit, 25).pay, 5)
  assert.equal(projectedSide({ ...side, rate: 0 }, other, kit).pay, 0)
})
test('Now uses observed HP and whole food slots without adding regeneration', () => {
  const o = options(example())
  assert.equal(forecast(o, 3, 1, false), null)
  const empty = { ...o, reading: { health: 0, hunger: 0 } }
  for (const funded of [true, false]) {
    assert.equal(forecast(empty, 3, 0, funded), null)
    const one = { ...o, reading: { health: 30, hunger: 1.8 } }
    const x = forecast(one, 3, 1, funded)
    assert.ok(x.hits > 0 && x.i <= 1)
    if (!funded) assert.equal(x.hits, Math.floor(44 / x.hpHit))
    assert.deepEqual(forecast(empty, 2, 1, funded), forecast(o, 2, 1, funded))
  }
})
