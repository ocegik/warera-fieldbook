import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  ago,
  day,
  appendPoint,
  dailyDamage,
  wealthPoint,
  potential,
  investment,
  chain,
  products
} from '../src/rookie/model.js'
import { questions, searchQuestions } from '../src/rookie/questions.js'
import { initial } from '../src/seeds.js'
import { keys, parseProfile } from '../src/planner/profile.js'
import { costs, route } from '../src/solver.js'

test('Rookie topics have stable URLs, guided steps and matching searches', () => {
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length)
  for (const q of questions) {
    assert.ok(q.guide >= 1 && q.guide <= 29 && q.steps.length >= 3)
    assert.equal(searchQuestions(q.title)[0]?.id, q.id)
  }
  for (const [q, id] of [
    ['ae 6', 'engine'],
    ['employee happiness', 'happy'],
    ['clanker hiring', 'traits'],
    ['what should be my 3 companies while i would be in perma war', 'three'],
    ['bhai mere employees ki hapiness bhut tezi se kam ho rhi hai kya reason hai', 'happy'],
    ['perma war', 'ready'],
    ['armor vs dodge', 'armor']
  ])
    assert.equal(searchQuestions(q)[0]?.id, id)
})
test('Wallet readings replace the same UTC date and never infer skipped days', () => {
  const start = Date.parse('2026-12-31T23:00:00Z')
  const point = wealthPoint({ stats: { wealth: { money: 12, total: 50 } } }, start)
  assert.equal(point.items, null)
  assert.equal(wealthPoint({}), null)
  assert.equal(ago(day(start + 3600000), 1), point.date)
  let h = appendPoint([point], { ...point, money: 20, time: start + 100 })
  assert.equal(h.length, 1)
  assert.equal(h[0].money, 20)
  for (let i = 2; i <= 100; i++)
    h = appendPoint(h, { date: day(start + 86400000 * i), time: start + 86400000 * i })
  assert.equal(h.length, 90)
})
test('Daily chart requires consecutive readings and excludes rollbacks', () => {
  const history = [
    ['2026-12-10', 100],
    ['2026-12-11', 115],
    ['2026-12-13', 155],
    ['2026-12-14', 150],
    ['2026-12-15', 150]
  ].map(([day, value]) => ({ day, value }))
  assert.deepEqual(
    dailyDamage(history, '2026-12-17').map((r) => r.value),
    [null, 15, null, null, null, 0, null]
  )
})
test('Engine payback, slot costs and full-chain economics use the same point budget', () => {
  const prices = { ...initial, lead: 0.1, heavyAmmo: 4, steel: 2, concrete: 1.5 }
  const x = investment(5, 10, prices, 0.1)
  assert.deepEqual([x.ae.qty, x.ae.cost, x.build.qty, x.build.cost], [320, 640, 550, 825])
  assert.ok(Math.abs(x.ae.days - 640 / 2.4) < 1e-8)
  assert.equal(investment(6, 11, prices, 0).build.days, null)
  assert.equal(investment(7, 12, prices, 0.1).ae, null)
  assert.equal(investment(7, 12, prices, 0.1).build, null)
  assert.deepEqual(
    chain(
      products(prices).find((g) => g.k === 'heavyAmmo'),
      32
    ),
    { buy: 4.8, make: 4, input: 32 }
  )
})
test('Current loadout uses actual rolls and keeps funded output separate from burst', () => {
  const skills = Object.fromEntries(keys.map((k, i) => [k, { level: route(26, 2)[i], total: 2 }]))
  const kit = {
    weapon: { code: 'rifle', state: 50, maxState: 100, skills: { attack: 81, criticalChance: 13 } }
  }
  const p = parseProfile({ leveling: { level: 26 }, skills }, kit)
  const o = { income: 70, target: 10, ammo: 2, bonus: 0, pill: false }
  const r = potential(p, initial, costs, o)
  assert.equal(r.bar.rolls[0], 81)
  assert.equal(r.bar.i, 0)
  assert.ok(r.day.damage > r.bar.damage && r.day.damage >= r.funded.damage)
  assert.ok(r.funded.profit >= 10)
  assert.equal(potential(p, initial, costs, { ...o, income: 0 }).funded, null)
})

import { batchSize } from '../src/rookie/model.js'
import { chapters } from '../src/rookie/checklist.js'
import { walkthrough } from '../src/guide-screens.js'
test('Each checkpoint saves independently and links to a matching game screen', () => {
  const tasks = chapters.flatMap((c) => c.tasks)
  assert.equal(new Set(tasks.map(([id]) => id)).size, tasks.length)
  for (const [key, , , , , guide, step] of tasks) assert.ok(walkthrough(guide)[step], key)
})
test('Whole batches report leftover points and ingredients and the next shortage', () => {
  const steel = ['steel', 10, 'iron', 10]
  assert.deepEqual(batchSize(steel, 20, 30), {
    count: 2,
    spare: 10,
    remaining: 0,
    needStock: 0,
    needPoints: 10
  })
  assert.deepEqual(batchSize(steel, 18, 7), {
    count: 0,
    spare: 7,
    remaining: 18,
    needStock: 3,
    needPoints: 0
  })
  assert.deepEqual(batchSize(['steak', 20, 'livestock', 1], 39, 1), {
    count: 1,
    spare: 0,
    remaining: 19,
    needStock: 1,
    needPoints: 1
  })
})

import { supplyPlan } from '../src/rookie/supply.js'

test('Building supplies deduct finished goods first and keep the two PP balances separate', () => {
  assert.deepEqual(supplyPlan('steel', 20, 8, 17), {
    raw: 'iron',
    make: 12,
    gather: 103,
    processing: 120,
    extraction: 103
  })
  assert.deepEqual(supplyPlan('concrete', 200, 190, 130), {
    raw: 'limestone',
    make: 10,
    gather: 0,
    processing: 100,
    extraction: 0
  })
  assert.deepEqual(supplyPlan('steel', 20, 21, 0), {
    raw: 'iron',
    make: 0,
    gather: 0,
    processing: 0,
    extraction: 0
  })
})
