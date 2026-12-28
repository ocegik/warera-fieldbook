import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import guides from '../src/guides.json' with { type: 'json' }
import { searchQuestions } from '../src/rookie/questions.js'
import { t, useMessages } from '../src/i18n/messages.js'

const read = (name) => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8')
const catalog = (code) => JSON.parse(read('i18n/' + code + '.json'))
const keys = Object.keys(catalog('es')).sort()
const fields = (text) => (text.match(/\{\w+\}/g) || []).sort()
const numbers = (text) => text.match(/\d+(?:[.,]\d+)*/g)

// Turkish prose can put the same figures in a different order. Compare each
// paragraph separately and keep the order of table cells and their values.
const turkishFigures = (text) =>
  text.trim().split(/\n\s*\n/).map((block) =>
    block.startsWith('|')
      ? block.split('\n').map((row) => row.split('|').map(numbers))
      : (numbers(block) || []).sort()
  )

for (const code of ['es', 'fr', 'de', 'tr', 'it', 'ar']) {
  test(code + ' includes all chapters with original numbers and table structure', () => {
    for (const { n } of guides) {
      const original = read('guides/en/' + n + '.md')
      const translated = read('guides/' + code + '/' + n + '.md')
      const figures = code === 'tr' ? turkishFigures : numbers
      assert.deepEqual(figures(translated), figures(original), 'chapter ' + n)
      const columns = (text) =>
        text
          .split('\n')
          .filter((line) => line.startsWith('|'))
          .map((line) => line.split('|').length)
      assert.deepEqual(columns(translated), columns(original), 'chapter ' + n)
    }
  })
}

for (const code of ['es', 'fr', 'de', 'tr', 'it', 'ar']) {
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

test('Arabic FAQ search matches optional vowel marks and filters unrelated questions', () => {
  useMessages(catalog('ar'))
  try {
    assert.deepEqual(searchQuestions('شَـرِكات'), searchQuestions('شركات'))
    assert.equal(searchQuestions('ما الشركات التي ينبغي ان انشئها اولا؟')[0]?.id, 'first')
    assert.deepEqual(searchQuestions('كلمةغيرموجودة'), [])
  } finally {
    useMessages({})
  }
})
