import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { keys } from '../src/planner/profile.js'
import { route } from '../src/solver.js'
import { day, ago } from '../src/rookie/model.js'
import { initial } from '../src/seeds.js'
const url = new URL(process.env.FIELDBOOK_URL || 'http://127.0.0.1:4173/')
assert.ok(['localhost', '127.0.0.1'].includes(url.hostname))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 375, height: 812 } })
  p.setDefaultTimeout(10000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const id = '1'.repeat(24)
  const profile = {
    _id: id,
    username: 'Player One',
    leveling: { level: 26 },
    skills: Object.fromEntries(keys.map((k, i) => [k, { level: route(26, 2)[i], total: 2 }])),
    stats: { wealth: { money: 110, total: 700, items: 90, companies: 500 } }
  }
  const mocks = {
    'search.searchAnything': { userIds: [id] },
    'user.getUserLite': profile,
    'user.getUserById': profile,
    'inventory.fetchCurrentEquipment': {
      weapon: { code: 'rifle', state: 50, maxState: 100, skills: { attack: 81, criticalChance: 13 } }
    },
    'company.getCompanies': { items: ['test'] },
    'company.getById': { itemCode: 'iron', activeUpgradeLevels: { automatedEngine: 5 } },
    'itemTrading.getPrices': { ...initial, iron: 0.1 },
    'rankingSnapshot.getHistory': Array.from({ length: 8 }, (_, i) => ({
      day: ago(day(), 8 - i),
      value: i * 1234
    }))
  }
  await p.route('https://api2.warera.io/**', (r) => {
    const key = new URL(r.request().url()).pathname.split('/').pop()
    return mocks[key] ? r.fulfill({ json: { result: { data: mocks[key] } } }) : r.abort()
  })
  await p.goto(url.href + '#faq')
  await p.fill('#rqPlayerForm input', 'Player One')
  await p.click('#rqPlayerForm button')
  await p.waitForSelector('[data-use]')
  await p.waitForSelector('.dashBars')
  await p.waitForSelector('#sync:enabled')
  assert.match(await p.innerText('[data-summary]'), /12.00 coins/)
  assert.match(await p.innerText('[data-wallet]'), /110.00/)
  assert.equal(await p.evaluate((id) => localStorage.getItem('fieldbook.balances.' + id), id), null)
  await p.click('[data-balance]')
  const k = 'fieldbook.balances.' + id
  await p.evaluate(
    ({ k, date }) => {
      const h = JSON.parse(localStorage.getItem(k))
      h.unshift({ ...h[0], time: Date.now() - 7 * 86400000, money: 66, date })
      localStorage.setItem(k, JSON.stringify(h))
    },
    { k, date: ago(day(), 7) }
  )
  await p.reload()
  await p.waitForSelector('[data-use]')
  await p.click('[data-period="1"]')
  assert.match(await p.innerText('[data-comparison]'), /\+44.00/)
  assert.equal(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).length, k), 2)
  await p.fill('#dWork0', '100')
  await p.fill('#dWage0', '2')
  assert.match(await p.innerText('[data-summary]'), /20.00 coins/)
  await p.click('[data-use]')
  assert.equal(await p.inputValue('#dashIncome'), '20.00')
  assert.match(await p.innerText('[data-potential]'), /funded hits/)
  await p.click('[data-jump=".dashGear"]')
  for (const width of [320, 375, 768, 901, 1440]) {
    await p.setViewportSize({ width, height: 840 })
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
  }
  await p.click('[data-load]')
  await p.waitForSelector('#planner:not([hidden])')
  assert.equal(await p.inputValue('#extra'), '20')
  assert.equal(await p.inputValue('#stat0'), '81')
  await p.goto(url.href + '#players/' + id)
  await p.waitForSelector('[data-use]')
  p.once('dialog', (d) => d.accept())
  await p.click('[data-balance]')
  assert.deepEqual(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), k), [])
  await p.click('#planCompanies')
  await p.waitForSelector('#merge')
  assert.equal(await p.isChecked('#inc0'), true)
  await p.click('#merge')
  assert.equal(await p.inputValue('#e2'), '5')
  assert.deepEqual(errors, [])
  console.log('Passed player lookup, opt-in UTC history, companies, combat budget, gear and fleet imports.')
} finally {
  await browser.close()
}
