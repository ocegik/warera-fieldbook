import test from 'node:test'
import assert from 'node:assert/strict'
import { baseOptions, solve, costs } from '../src/solver.js'
import { compareSlot } from '../src/search.js'
import { item, avatar } from '../src/media.js'
import { readFileSync } from 'node:fs'
import { equipmentCodes, quoteMatrix, alternatives, rollPreset, historyChart } from '../src/market.js'
import { limits } from '../src/planner/profile.js'
import { recipes } from '../src/seeds.js'

test('All 36 equipment codes and production recipes use local PNGs', () => {
  assert.equal(new Set(equipmentCodes).size, 36)
  for (const k of [...equipmentCodes, ...recipes.map((x) => x[0]), 'case1', 'case2', 'scraps']) {
    const path = item(k).match(/src="([^"]+)"/)[1]
    assert.equal(readFileSync(new URL('../public' + path, import.meta.url)).toString('hex', 0, 4), '89504e47')
  }
  assert.equal(item('../invalid'), '')
  assert.doesNotMatch(avatar({ avatarUrl: 'https://media.warera.io.fake/avatars/a.jpg' }), /<img/)
  assert.match(avatar({ avatarUrl: 'https://media.warera.io/avatars/mu/id.gif' }), /<img/)
})
test('Ordered gear batch updates the actual replacement cost and rejects partial responses', () => {
  const values = costs.slice(1).flat()
  assert.deepEqual(quoteMatrix(values), costs)
  assert.throws(() => quoteMatrix(values.slice(1)))
  assert.throws(() => quoteMatrix(values.map((x, i) => (i ? x : null))))
  const o = baseOptions(),
    x = solve(o)
  const gearCosts = quoteMatrix(values.map((v) => v * 10))
  assert.ok(solve({ ...o, gearCosts }).damage < x.damage)
  for (let i = 0; i < 7; i++)
    for (let t = 0; t < 7; t++) {
      assert.equal(rollPreset(i, t, 'min'), limits(i, t)[0])
      assert.equal(rollPreset(i, t, 'max'), limits(i, t)[1])
    }
})
test('Tier comparison holds unrelated gear, reserves profit and respects quotes', () => {
  const o = baseOptions(),
    x = solve(o)
  const list = compareSlot(o, x, 0)
  assert.equal(list[x.gear[0]], x)
  for (const a of list.filter(Boolean)) {
    assert.deepEqual(a.rolls.slice(1, 6), x.rolls.slice(1, 6))
    assert.deepEqual(a.prices.slice(1), x.prices.slice(1))
    assert.ok(a.profit >= o.target - 1e-7)
  }
})
test('Company gains hold payroll fixed, price chart handles a flat history', () => {
  const [a, b] = alternatives(
    [
      ['a', 2, 1, 1, 2],
      ['b', 1, 0, 0, 0]
    ],
    [
      { k: 'a', v: 0.1 },
      { k: 'b', v: 0.2 }
    ]
  )
  assert.equal(a.net, 3)
  assert.equal(a.gain, 5)
  assert.equal(b.gain, 0)
  const html = historyChart(
    [
      { time: 600000, values: { a: 1 } },
      { time: 0, values: { a: 1 } }
    ],
    'a'
  )
  assert.match(html, /polyline/)
  assert.doesNotMatch(html, /NaN|Infinity/)
})

import { estimateFill } from '../src/market.js'
test('Batch quotes use the right side, cross price levels and leave the remainder unquoted', () => {
  const book = {
    sellOrders: [
      { quantity: 13, price: 1.925 },
      { quantity: 12, price: 1.924 }
    ],
    buyOrders: [
      { quantity: 10, price: 1.91 },
      { quantity: 1, price: 1.917 }
    ]
  }
  const { filled, total, average, best } = estimateFill(book, 'buy', 13)
  assert.equal(filled, 13)
  assert.equal(best, 1.924)
  assert.equal(total.toFixed(3), '25.013')
  assert.equal(average, total / 13)
  assert.equal(book.sellOrders[0].price, 1.925)
  const sell = estimateFill(book, 'sell', 12)
  assert.equal(sell.filled, 11)
  assert.equal(sell.best, 1.917)
  assert.equal(sell.total.toFixed(3), '21.017')
  assert.equal(estimateFill({ buyOrders: [] }, 'sell', 5).average, null)
  for (const qty of [0, -1, 0.1, NaN]) assert.throws(() => estimateFill(book, 'buy', qty))
  assert.throws(() => estimateFill({ buyOrders: [{ price: null, quantity: 2 }] }, 'sell', 1))
})
