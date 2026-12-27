import test from 'node:test'
import assert from 'node:assert/strict'
import { playerId, unitFor } from '../src/account.js'
import { shotInputs } from '../src/personal.js'

const id = 'a'.repeat(24),
  mu = 'b'.repeat(24)
test('Accept player IDs and official profile links only', () => {
  assert.equal(playerId(id), id)
  assert.equal(playerId(' https://app.warera.io/user/' + id + '?ref=x '), id)
  assert.equal(playerId('https://example.com/user/' + id), undefined)
  assert.equal(playerId('https://app.warera.io/mu/' + id), undefined)
  assert.equal(playerId('a'.repeat(23)), undefined)
})
test('Automatic MU follows changes and leaves explicit pins and unpins intact', () => {
  const p = { _id: id, mu }
  const auto = unitFor(p, null, null)
  assert.equal(auto.id, mu)
  assert.equal(auto.following, id)
  assert.equal(unitFor({ _id: id }, auto, { id, mu }), null)
  const manual = { id: 'c'.repeat(24), name: 'Manual' }
  assert.deepEqual(unitFor(p, manual, null), manual)
  assert.equal(unitFor(p, null, { id, mu }), null)
  assert.equal(unitFor({ ...p, mu: manual.id }, auto, { id, mu }).id, manual.id)
})
test('Only import complete, nonnegative combat totals within calculator bounds', () => {
  const p = {
    skills: Object.fromEntries(
      ['attack', 'precision', 'criticalChance', 'criticalDamages', 'armor', 'dodge'].map((k, i) => [
        k,
        { total: i + 1 }
      ])
    )
  }
  assert.deepEqual(shotInputs(p), [1, 2, 3, 4, 5, 6])
  p.skills.precision.total = 101
  assert.equal(shotInputs(p), null)
  delete p.skills.precision
  assert.equal(shotInputs(p), null)
})
