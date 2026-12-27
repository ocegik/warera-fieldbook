import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import guides from '../src/guides.json' with { type: 'json' }
import { tours, walkthrough, screenshotSource } from '../src/guide-screens.js'

test('Every handbook chapter has a local cover and a sourced walkthrough', () => {
  const imageExists = (name) => existsSync(new URL('../public/screens/' + name + '.webp', import.meta.url))
  assert.equal(guides.length, 29)
  for (const { n } of guides) {
    assert.ok(imageExists(tours[n][0]))
    assert.ok(walkthrough(n).length >= 2)
    for (const [name, [x, y, w, h], label, description] of walkthrough(n)) {
      assert.ok(imageExists(name))
      assert.ok(label && description)
      assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 100 && y + h <= 100, label)
      assert.match(screenshotSource(name)[1], /^https:\/\/(app\.)?warera\.io\//)
    }
  }
})

import { topics } from '../src/guide-topics.js'
import { hotspots } from '../src/guide-screens.js'
test('Each card explains an outcome and all ten map controls lead to a guide', () => {
  for (const { n } of guides) {
    assert.ok(topics[n][0] && topics[n][1])
    assert.ok(walkthrough(n).some(([name]) => name.startsWith('dec-')))
  }
  assert.equal(hotspots.length, 10)
  for (const { x, y, guide, step } of hotspots) {
    assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
    assert.ok(topics[guide] && step[3])
  }
})

import { read, url, clear } from '../src/api.js'
test('An explicit refresh bypasses both the cached preview and browser cache', async (t) => {
  clear()
  let count = 0
  const request = t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({ result: { data: ++count } })
  }))
  const endpoint = url('itemTrading.getPrices')
  assert.equal(await read(endpoint), 1)
  assert.equal(await read(endpoint), 1)
  assert.equal(await read(endpoint, 0), 2)
  assert.equal(request.mock.calls[1].arguments[1].cache, 'no-store')
  clear()
})
