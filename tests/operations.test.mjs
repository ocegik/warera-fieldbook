import test from 'node:test'
import assert from 'node:assert/strict'
import { example, validBuild } from '../src/combat/model.js'
import { initial as prices } from '../src/seeds.js'
import { costs as gearCosts, solve } from '../src/solver.js'
import { strikes, windowOptions, choose, moves, supply, compareSide } from '../src/operations/model.js'
const planner = { prices, gearCosts }

test('Strike budgets match the existing locked solver across windows, levels and pill settings', () => {
  for (const level of [10, 32, 55])
    for (const pill of [true, false])
      for (const win of [0, 1, 2, 3]) {
        const b = { ...example(level), pill, reading: { health: 56.3, hunger: 3.9 } }
        const o = windowOptions(b, planner, win)
        const lines = strikes(o)
        for (const income of [0, 50, 123.45, 1000, 20000]) {
          const { best } = choose(lines, 'budget', income)
          const x = solve({ ...o, income })
          assert.equal(!!best, !!x)
          if (x) {
            assert.ok(Math.abs(best.damage - x.damage) < 1e-6)
            assert.ok(best.spent <= income + 1e-7)
            assert.ok(Math.abs(best.spent - x.spent) < 1e-6)
          }
        }
      }
})

test('A damage target returns the minimum cost whole-hit solution without rounding up the budget', () => {
  const o = windowOptions(example(), planner, 1)
  const lines = strikes(o)
  for (const target of [1, 15000, 100000, 183416, 234567, 280000]) {
    const { best } = choose(lines, 'target', target)
    assert.ok(best.damage >= target)
    assert.ok((solve({ ...o, income: best.spent - 0.0001 })?.damage || 0) < target)
    assert.ok(best.qty.reduce((a, b) => a + b) <= Math.floor(1.8 * (4 + o.skill[11])))
  }
  const miss = choose(lines, 'target', 1e12)
  assert.equal(miss.best, undefined)
  assert.equal(miss.plan, miss.max)
  assert.equal(choose(lines, 'budget', 0).plan, null)
})

test('Now uses whole hunger and current health, including an empty bar', () => {
  const b = { ...example(), reading: { health: 0, hunger: 0.9 } }
  const lines = strikes(windowOptions(b, planner, 3))
  assert.equal(choose(lines, 'target', 50).plan, undefined)
  assert.throws(() => windowOptions(example(), planner, 3))
})

test('Skill changes preserve the starting kit, economy and legal point budgets', () => {
  for (const level of [32, 51, 70])
    for (const kind of ['sp', 'mp'])
      for (const goal of ['damage', 'cases']) {
        const b = example(level)
        const old = structuredClone(b)
        const { list, free } = moves(b, planner, 1, 100, kind, goal, true)
        if (kind === 'sp' || level > 50) assert.ok(list.length > 0)
        else assert.equal(list.length, 0)
        list.forEach(({ next, result, net, gain }, i) => {
          assert.ok(validBuild(next))
          assert.deepEqual(next[kind].slice(0, 4), b[kind].slice(0, 4))
          assert.ok(net <= free && result.spent <= 100 + 1e-7)
          if (i) assert.ok(list[i - 1].gain >= gain)
        })
        assert.deepEqual(b, old)
      }
})

test('Production charges consumed points, whole batches, bought materials and fixed costs once', () => {
  const p = { ...prices, iron: 0.1, steel: 2 }
  const args = { points: 105, wage: 0.01, overhead: 1, stress: 10, chain: 'buy' }
  const row = (chain) => supply(p, { ...args, chain }, 8).find((r) => r.code === 'steel')
  const buy = row('buy')
  assert.equal(buy.requiredPP, 100)
  assert.equal(buy.net, 8)
  assert.equal(buy.floor, 2)
  assert.ok(Math.abs(buy.low - 5) < 1e-9)
  const make = row('make')
  assert.equal(make.units, 5)
  assert.equal(make.net, 8)
  assert.equal(make.input, 0)
  assert.equal(make.requiredPP, 100)
  const loss = supply(p, { ...args, wage: 100, points: 1 }, 10).find((r) => r.code === 'steel')
  assert.equal(loss.floor, null)
  assert.equal(loss.requiredPP, null)
})

test('Round lead requires a strict majority and pay respects both caps and eligibility', () => {
  const side = { damage: 200, rate: 100000, pool: 50 }
  const plan = { damage: 1000, spent: 30 }
  const paid = compareSide(side, { damage: 1199 }, plan, 80, 45)
  assert.equal(paid.net, 15)
  assert.equal(paid.flips, true)
  assert.equal(paid.gap, 1000)
  assert.equal(compareSide(side, { damage: 1200 }, plan, 100, 60).flips, false)
  assert.equal(compareSide(side, { damage: 0 }, plan, 100, 60).payout, 50)
  assert.equal(compareSide(side, { damage: 0 }, plan, 20, 60).payout, 20)
  assert.equal(compareSide(side, { damage: 0 }, plan, 0, 60).net, -30)
})

test('Engines keep separate production and count overhead only once', async () => {
  const { fleetIncome } = await import('../src/operations/model.js')
  const engines = ['steel', 'iron'].map((itemCode) => ({
    itemCode,
    activeUpgradeLevels: { automatedEngine: 1 }
  }))
  const totals = fleetIncome(engines, { ...prices, iron: 0.1, steel: 2 }, { overhead: 1, stress: 0, wage: 0 })
  assert.ok(Math.abs(totals.low - 3.4) < 1e-9)
  assert.equal(totals.low, totals.net)
})
