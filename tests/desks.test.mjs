import { test } from 'node:test'
import assert from 'node:assert/strict'
import { offices, diplomacy, unitRole, unitOrders, utc } from '../src/desks/data.js'

const [a, b, c] = [1, 2, 3].map((x) => String(x).repeat(24))
test('Office holders keep distinct titles and invalid profile ids are not linked', () => {
  assert.deepEqual(
    offices({
      president: a,
      minOfDefense: b,
      ministers: [{ user: b, title: 'Defense' }, { user: b, customTitle: 'Advisor' }, { user: 'invalid' }]
    }),
    [
      [a, 'President'],
      [b, 'Defense · Advisor']
    ]
  )
})
test('Relations exclude expired periods, the selected country and absent alliance identifiers', () => {
  const x = { _id: a, allianceId: 'same', nonAggressionUntil: { [b]: '2026-12-18', [c]: '2026-12-16' } }
  const all = [x, { _id: b, allianceId: 'same' }, { _id: c }]
  assert.deepEqual(diplomacy(x, all, Date.parse('2026-12-17')), { peers: [b], active: [[b, '2026-12-18']] })
  assert.deepEqual(diplomacy(all[2], all).peers, [])
})
test('Unit orders match the selected unit on only the reported side', () => {
  const u = { user: a, roles: { commanders: [a, b] } }
  assert.equal(unitRole(u, b), 'Commander')
  assert.equal(unitRole(u, c), 'Member')
  const battle = [{ muOrders: [b] }, { muOrders: [c] }]
  assert.deepEqual(
    unitOrders([battle], b, (x) => x),
    [battle[0]]
  )
})
test('Source timestamps are UTC with unavailable dates explicitly marked', () => {
  assert.equal(utc('2026-12-17T06:30:00+05:30'), '2026-12-17 01:00 UTC')
  assert.equal(utc(null), 'Unavailable')
})
