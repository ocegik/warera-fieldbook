import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseProfile, keys, limits, rollError, codeFor } from '../src/planner/profile.js'
import { stat, route, solve, baseOptions, masteryCost, total } from '../src/solver.js'
import { improve, compare } from '../src/search.js'
import config from '../src/data/equipment.json' with { type: 'json' }

const player = () => ({
  leveling: { level: 26 },
  skills: Object.fromEntries(
    keys.map((key, i) => [
      key,
      { level: route(26, 2)[i], mastery: 0, ...(key === 'companies' ? { total: 2 } : {}) }
    ])
  )
})
const rifle = {
  weapon: { code: 'rifle', skills: { attack: 80, criticalChance: 13 }, state: 1, maxState: 100 }
}
test('All 36 equipment codes, both weapon attributes and empty slots match the API snapshot', () => {
  assert.equal(Object.keys(config.items).length, 36)
  for (let t = 0; t <= 6; t++) {
    const gear = Array(6).fill(t)
    assert.equal(rollError(gear, stat[t]), undefined)
    for (let i = 0; i < 7; i++) {
      if (t) assert.ok(config.items[codeFor(i % 6, t)])
      const [a, b] = limits(i, t)
      for (const v of [a - 1, a, b, b + 1, NaN]) {
        const rolls = stat[t].slice()
        rolls[i] = v
        assert.equal(!rollError(gear, rolls), v === a || v === b)
      }
    }
  }
})
test('Profile rejects invalid skills, over-budget ranks and insufficient company slots', () => {
  for (const mutate of [
    (s) => delete s.hunger,
    (s) => (s.attack.level = 2.3),
    (s) => (s.health.level = -1),
    (s) => (s.armor.mastery = 1),
    (s) => (s.attack.level = 10),
    (s) => (s.companies.total = 1),
    (s) => (s.attack.militaryRankPercent = NaN)
  ]) {
    const p = player()
    mutate(p.skills)
    assert.throws(() => parseProfile(p))
  }
})
test('Unknown equipment, depleted items and partial stats fall back to auto without phantom rolls', () => {
  const p = player()
  for (const g of [
    null,
    {},
    { weapon: {} },
    { weapon: { ...rifle.weapon, code: 'jet' } },
    { weapon: { ...rifle.weapon, state: 0 } },
    { helmet: { code: 'helmet1', skills: {} } }
  ])
    assert.equal(parseProfile(p, g).kit, null)
  assert.deepEqual(parseProfile(p, rifle).kit, { gear: [3, 0, 0, 0, 0, 0], rolls: [80, 0, 0, 0, 0, 0, 13] })
})
test('Only exact bonuses are imported, with no gear or overflow counted twice', () => {
  const p = player()
  Object.assign(p.skills.precision, { strategic: 10, equipment: 25 })
  Object.assign(p.skills.attack, { weapon: 80, overflow: 60, tournament: 2 })
  const x = parseProfile(p, rifle)
  assert.equal(x.extra[5], 2)
  assert.equal(x.extra[4], 0)
  assert.deepEqual(x.warnings, ['attack'])
})
test('Single free MP search matches an exhaustive fixed-kit check and respects locked ranks', () => {
  const o = {
    ...baseOptions(51),
    lock: true,
    fixed: [0, 0, 0, 0, 0, 0],
    quotes: Array(6).fill(0),
    rolls: stat[0]
  }
  const sp = o.skill.slice(),
    mp = sp.map(() => 0),
    locked = sp.map((_, i) => i === 4 || i < 4)
  // No free SP move is possible at this checkpoint.
  assert.ok(200 - total(sp) < Math.min(...sp.slice(5)) + 1)
  const candidates = sp.map((_, i) =>
    locked[i] ? 0 : solve({ ...o, skill: sp.map((x, j) => x + Number(j === i)) }).damage
  )
  const x = improve(o, sp, locked, false, mp)
  assert.equal(x.result.damage, Math.max(...candidates))
  assert.equal(x.mp[4], 0)
  assert.equal(x.freeMP, 0)
  assert.equal(masteryCost(x.mp), 1)
  assert.equal(masteryCost(mp), 0)
})
test('Stress plan prices all replacements and supplies independently and excludes battle pay', () => {
  const o = { ...baseOptions(26), maxTier: 2 }
  const [a, b, m, bad] = compare(o, { rate: 500, cap: 10, cover: 50 }, { rate: 250, cap: 12, cover: 100 })
  for (const x of [a, b, m, bad]) {
    assert.ok(x.profit >= o.target - 1e-7)
    assert.equal(x.caseValue, 0)
  }
  assert.equal(bad.paid, 0)
  assert.equal(a.paid, 0)
  assert.ok(Math.abs(bad.profit - (0.8 * o.income - bad.spent)) < 1e-7)
  assert.ok(Math.abs(bad.wear - bad.prices.reduce((s, n) => s + n, 0) * 0.012) < 1e-7)
})
