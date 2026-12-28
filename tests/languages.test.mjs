import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import guides from '../src/guides.json' with { type: 'json' }
import { t, useMessages } from '../src/i18n/messages.js'

const read = (name) => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8')
const catalog = (code) => JSON.parse(read('i18n/' + code + '.json'))
const keys = Object.keys(catalog('es')).sort()
const fields = (text) => (text.match(/\{\w+\}/g) || []).sort()
const numbers = (text) => text.match(/\d+(?:[.,]\d+)*/g)
for (const code of ['es', 'fr', 'de']) {
  test(code + ' includes all chapters with original numbers and table structure', () => {
    for (const { n } of guides) {
      const original = read('guides/en/' + n + '.md')
      const translated = read('guides/' + code + '/' + n + '.md')
      assert.deepEqual(numbers(translated), numbers(original), 'chapter ' + n)
      const columns = (text) =>
        text
          .split('\n')
          .filter((line) => line.startsWith('|'))
          .map((line) => line.split('|').length)
      assert.deepEqual(columns(translated), columns(original), 'chapter ' + n)
    }
  })
  test(code + ' preserves message fields, unknown names and calculator data', () => {
    const messages = catalog(code)
    assert.deepEqual(Object.keys(messages).sort(), keys)
    for (const [key, value] of Object.entries(messages)) {
      assert.ok(value.trim(), key)
      assert.deepEqual(fields(key), fields(value), key)
    }
    useMessages(messages)
    try {
      assert.equal(t('Zymora 1234'), 'Zymora 1234')
      assert.ok(t('18 Steel ready to produce').includes(messages.Steel))
      const sample = 'You’ll have 15 Iron and 3 PP left. For one more unit, you need 7 PP.'
      assert.deepEqual(numbers(t(sample)), numbers(sample))
      assert.ok(t(sample).includes(messages.Iron))
    } finally {
      useMessages({})
    }
  })
}
