import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import chapters from '../src/guides.json' with { type: 'json' }
import { parseGuide, languageName } from '../src/guide-text.js'

const root = new URL('../src/guides/', import.meta.url)
const filenames = chapters.map(({ n }) => n + '.md').sort()
const read = (path) => parseGuide(readFileSync(new URL(path, root), 'utf8')).md
const matches = (md, pattern) => Array.from(md.matchAll(pattern), (m) => m[1]).sort()

test('English has a file for every chapter', () => {
  assert.deepEqual(readdirSync(new URL('en/', root)).filter((name) => name.endsWith('.md')).sort(), filenames)
})

for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const code = entry.name
  test('Guide language folder ' + code, () => {
    assert.equal(Intl.getCanonicalLocales(code)[0], code, 'Use a canonical language tag such as fr or pt-BR')
    assert.ok(languageName(code))
  })
  for (const name of readdirSync(new URL(code + '/', root)).filter((name) => name.endsWith('.md'))) {
    const path = code + '/' + name
    test(path + ' has a chapter, headings, links and working tool markers', () => {
      assert.ok(filenames.includes(name), 'Use the English chapter number')
      const source = read('en/' + name)
      const md = read(path)
      assert.match(md, /\n\n## .+/)
      assert.deepEqual(matches(md, /\]\(([^)]+)\)/g), matches(source, /\]\(([^)]+)\)/g), 'Keep link targets')
      assert.deepEqual(
        matches(md, /(?:^|\n\n)(\[\[\w+\]\])(?=\n\n|$)/g),
        matches(source, /(\[\[\w+\]\])/g),
        'Keep each tool marker in a separate paragraph'
      )
    })
  }
}
