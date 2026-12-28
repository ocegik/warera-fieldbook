import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { keys } from '../src/planner/profile.js'
import { route } from '../src/solver.js'
import { initial } from '../src/seeds.js'
const url = new URL(process.env.FIELDBOOK_URL || 'http://127.0.0.1:4173/')
assert.ok(['localhost', '127.0.0.1'].includes(url.hostname))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 860 } })
  const errors = []
  p.on('pageerror', (e) => {
    console.log(e)
    errors.push(e.message)
  })
  p.setDefaultTimeout(6500)
  const id = 'a'.repeat(24),
    mu = 'b'.repeat(24),
    country = 'c'.repeat(24)
  const profile = {
    _id: id,
    username: 'Player One',
    mu,
    country,
    leveling: { level: 31 },
    skills: Object.fromEntries(
      keys.map((k, i) => [k, { level: route(31, 2)[i], total: k === 'attack' ? 310 : 5, currentBarValue: 4 }])
    ),
    stats: { wealth: { money: 105, total: 520 } }
  }
  const mocks = {
    'search.searchAnything': { userIds: [id] },
    'user.getUserLite': profile,
    'user.getUserById': profile,
    'inventory.fetchCurrentEquipment': {
      weapon: { code: 'rifle', state: 50, maxState: 100, skills: { attack: 81, criticalChance: 13 } }
    },
    'mu.getById': { _id: mu, name: 'Unit One', members: [], country },
    'company.getCompanies': { items: ['one'] },
    'company.getById': { itemCode: 'steel', production: 43.5, activeUpgradeLevels: { automatedEngine: 5 } },
    'country.getAllCountries': [{ _id: country, name: 'Country One' }],
    'battle.getBattles': {
      items: [
        { _id: 'e'.repeat(24), type: 'war', attacker: { country }, defender: { country, muOrders: [mu] } }
      ]
    },
    'itemTrading.getPrices': initial
  }
  await p.route(/^https:/, (r) => {
    const key = new URL(r.request().url()).pathname.split('/').pop()
    return mocks[key] ? r.fulfill({ json: { result: { data: mocks[key] } } }) : r.abort()
  })
  const visible = (s) => p.waitForSelector(s)
  const goto = (hash) => p.goto(url.href + '#' + hash)
  await goto('rookie')
  await p.click('#account')
  await p.fill('#accountQuery', 'Player One')
  await p.click('#accountSearch button')
  await p.click('#playerMatches button')
  await visible('.savedEntry:has-text("Unit One")')
  for (const width of [320, 390, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 870 })
    assert.ok(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth === innerWidth &&
          document.querySelector('dialog').scrollWidth <= document.querySelector('dialog').clientWidth
      )
    )
  }
  await p.keyboard.press('Escape')
  await p.reload()
  await visible('#tourNotes .barSource:has-text("Player One")')
  assert.match(await p.innerText('.welcomeCopy'), /Unit One/)
  assert.equal(await p.evaluate(() => localStorage.getItem('fieldbook.balances.' + 'a'.repeat(24))), null)
  await goto('tools/shot')
  await visible('#normal')
  assert.equal(await p.inputValue('#normal'), '310')
  await p.fill('#normal', '999')
  await goto('tools/build')
  await visible('#chartlv')
  assert.equal(await p.inputValue('#chartlv'), '31')
  await goto('tools/batch')
  await visible('#batch .fromPlayer:has-text("whole points")')
  assert.equal(await p.inputValue('#batchPoints'), '43')
  await goto('tools/shot')
  await visible('#normal')
  assert.equal(await p.inputValue('#normal'), '999')
  await goto('combat')
  await p.waitForSelector('.simReading', { state: 'attached' })
  await p.click('#simCompanies')
  await visible('#combatCompanies button:enabled')
  await p.fill('#combatCompanies input[type=number]', '2')
  await p.click('#combatCompanies button')
  const engine = Math.floor(((120 * (initial.steel - 10 * initial.iron)) / 10 - 2) * 100) / 100
  assert.equal(Number(await p.inputValue('#sim-income')), engine)
  await goto('planner')
  await visible('#buildSource:has-text("Player One")')
  assert.equal(await p.inputValue('#stat0'), '81')
  await visible('.baseEstimate button:enabled')
  await p.click('.baseEstimate button')
  assert.ok(Number(await p.inputValue('#extra')) > 0)
  assert.equal(await p.inputValue('#ae'), '0')
  await p.fill('#extra', '15')
  await goto('intel')
  await visible('.intelPage .unitStrip:has-text("1 active order")')
  await goto('battles')
  await p.check('#muOnly')
  await visible('#matches:has-text("MU order")')
  await goto('planner')
  await visible('#extra')
  assert.equal(await p.inputValue('#extra'), '15')
  await goto('economy')
  await p.click('#myCompanies')
  await visible('#incoming:has-text("Player One")')
  await goto('players')
  await visible('#makePrimary:has-text("My player")')
  await goto('desk/mu')
  await visible('#unitSummary:has-text("Unit One")')
  await p.click('#account')
  await p.click('[data-unpin]')
  await visible('[data-follow]')
  await p.reload()
  await visible('#unitSummary:has-text("Find and pin")')
  await p.click('#account')
  await p.click('[data-follow]')
  await visible('.savedEntry:has-text("Unit One")')
  await p.click('[data-forget]')
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('fieldbook.myPlayer'))), null)
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('fieldbook.myUnit'))), null)
  assert.deepEqual(errors, [])
  console.log(
    'Passed player save, automatic MU, profile tools, build, manual edits, order filters and removal.'
  )
} finally {
  await browser.close()
}
