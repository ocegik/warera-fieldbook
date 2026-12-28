import test from 'node:test'
import assert from 'node:assert/strict'
import {
  example,
  forecast,
  dailyLimit,
  optionsFor,
  changeGear,
  validBuild,
  searchPlans
} from '../src/combat/model.js'
import { militaryRank, trade, production, incomeFromWork } from '../src/combat/pricing.js'
import { initial, recipes } from '../src/seeds.js'
import { costs } from '../src/solver.js'
import { changeInWealth, recentTransactions } from '../src/rookie/wealth.js'
import { engineBatch } from '../src/rookie/levels.js'

test('Roll medians, manual offers and expiry on equipment changes', () => {
  const b = example()
  for (const atk of [104, 127]) {
    b.rolls[0] = atk
    assert.equal(optionsFor(b, initial, costs).quotes[0], trade(0, 4, atk, 18).median)
  }
  assert.notEqual(trade(0, 4, 104, 18).median, trade(0, 4, 127, 18).median)
  b.offers = [93.15, null, null, null, null, null]
  assert.equal(optionsFor(b, initial, costs).quotes[0], 93.15)
  assert.ok(!validBuild({ ...b, offers: [-1, null, null, null, null, null] }))
  changeGear(b, 0, 2)
  assert.equal(b.offers[0], null)
})
test('Lifetime damage and economy ranks calculate rank and linked income', () => {
  assert.equal(militaryRank(499).number, 1)
  assert.equal(militaryRank(500).number, 2)
  assert.equal(militaryRank(16585097).bonus, 46.5)
  assert.equal(militaryRank(1e10).next, undefined)
  assert.equal(militaryRank(0, 76).number, 76)
  const s = [2, 3, 0, 1]
  assert.equal(production(s).full, 468)
  assert.equal(
    incomeFromWork(s, { actions: 20, active: 3, engine: 4, margin: 0.095, other: 25 }).income,
    117.34
  )
  const batch = engineBatch(
    recipes.find(([k]) => k === 'steel'),
    4,
    8,
    0,
    30
  )
  assert.equal(batch.count, 3)
  assert.equal(batch.needStock, 10)
  assert.equal(batch.needPoints, 8)
})
test('Daily cap preserves chosen supplies, accounts for fixed pill, and meets the savings goal', () => {
  for (const food of [0, 1, 2, 3])
    for (const pill of [true, false])
      for (const income of [0, 90, 490, 1250]) {
        const o = optionsFor({ ...example(), pill, income, capped: true }, initial, costs)
        const cap = dailyLimit(o, food),
          x = forecast(o, 2, food, false)
        assert.equal(x?.hits ?? 0, cap.hits)
        if (x) {
          assert.equal(x.m, 1)
          assert.equal(x.i, cap.meals)
          assert.ok(x.profit >= o.target - 1e-7)
          assert.ok(Math.abs(x.spent - cap.spent) < 1e-7)
        }
      }
  const o = optionsFor(example(), initial, costs)
  const list = searchPlans({ ...o, maxTier: 2 }, 'damage', false, null, true)
  for (const x of list) assert.ok(x.profit >= o.target - 1e-7 && x.pill === !!x.vPill)
})
test('Wealth changes skip blanks, retain zero, and isolate optional API calls', async (t) => {
  assert.equal(changeInWealth(NaN, 28), null)
  assert.deepEqual(changeInWealth(0, 28), { delta: 28, percent: null })
  assert.deepEqual(changeInWealth(100, 98), { delta: -2, percent: -2 })
  const mock = t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({ result: { data: { items: [{ transactionType: '<test>', money: 5 }] } } })
  }))
  const id = 'a'.repeat(24),
    signal = new AbortController().signal
  const data = await recentTransactions(id, 'test-token', signal)
  assert.equal(data[0][1], '&lt;test&gt;')
  const [u, opts] = mock.mock.calls[0].arguments
  assert.equal(new URL(u).hostname, 'api2.warera.io')
  assert.ok(!u.includes('test-token'))
  assert.equal(opts.headers['X-API-Key'], 'test-token')
  assert.equal(opts.redirect, 'error')
  assert.equal(opts.cache, 'no-store')
  mock.mock.mockImplementation(async () => ({ status: 401 }))
  await assert.rejects(recentTransactions(id, 'test-token', signal), /declined/)
})

import { manualHistory } from '../src/rookie/wealth.js'
import { engineEstimate } from '../src/planner/companies.js'
import { ago } from '../src/rookie/model.js'

test('Manual history keeps prior dates, handles zero and expires only the oldest dates', () => {
  const now = '2026-12-28'
  const saved = Object.fromEntries(Array.from({ length: 90 }, (_, i) => [ago(now, i + 1), i + 1]))
  const next = manualHistory(saved, { [now]: 0, [ago(now, 7)]: 120, bad: 10 })
  assert.equal(Object.keys(next).length, 90)
  assert.equal(next[now], 0)
  assert.equal(next[ago(now, 7)], 120)
  assert.equal(next[ago(now, 30)], 30)
  assert.equal(next[ago(now, 90)], undefined)
})
test('Engine earnings deduct ingredients and payroll once and reject missing quotes', () => {
  const rows = [2, 4].map((automatedEngine) => ({
    itemCode: 'steel',
    activeUpgradeLevels: { automatedEngine }
  }))
  assert.equal(engineEstimate(rows, { iron: 0.11, steel: 2 }, 4), 8.96)
  assert.equal(engineEstimate(rows, { iron: 0.11, steel: 2 }, 14), -1.04)
  assert.ok(Number.isNaN(engineEstimate(rows, { steel: 2 }, 4)))
})
