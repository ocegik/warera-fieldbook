import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
const url = new URL(process.env.FIELDBOOK_URL || 'http://127.0.0.1:4173/')
assert.ok(['localhost', '127.0.0.1'].includes(url.hostname))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 970 } })
  p.setDefaultTimeout(6500)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const id = 'a'.repeat(24)
  const profile = {
    _id: id,
    username: 'Fixture',
    leveling: { level: 11 },
    stats: { wealth: { total: 1200, money: 5 } }
  }
  let privateCalls = 0
  await p.route('https://**/*', (r) => {
    const path = new URL(r.request().url()).pathname
    if (path.endsWith('/transaction.getPaginatedTransactions')) {
      privateCalls++
      assert.equal(r.request().headers()['x-api-key'], 'fixture-key')
      return r.fulfill({
        json: { result: { data: { items: [{ transactionType: 'trading', money: 3.2, itemCode: 'iron' }] } } }
      })
    }
    if (path.endsWith('/user.getUserById')) return r.fulfill({ json: { result: { data: profile } } })
    if (path.endsWith('/itemOffer.getById'))
      return r.fulfill({
        json: {
          result: {
            data: {
              itemCode: 'sniper',
              price: 88.98,
              item: { state: 100, skills: { attack: 127, criticalChance: 18 } }
            }
          }
        }
      })
    if (path.endsWith('/tradingOrder.getTopOrders'))
      return r.fulfill({ json: { result: { data: { sellOrders: [{ price: 1.1, quantity: 10000 }] } } } })
    return r.abort()
  })
  const go = (hash) => p.goto(url.href + '#' + hash)
  await go('levels/5')
  await p.fill('#xpCurrent', '450')
  assert.match(await p.innerText('#xpPath'), /50 XP to go/)
  await p.check('#levelTask0')
  await p.click('[href="#levels/7"]')
  await p.waitForSelector('.levelHeader:has-text("level 7")')
  assert.match(await p.innerText('#engineOut'), /3 steel/)
  await p.fill('#engineHours', '4')
  assert.match(await p.innerText('#engineOut'), /1 steel/)
  await go('levels/5')
  await p.waitForSelector('#levelTask0:checked')
  await go('levels/10')
  await p.click('.levelRanks a')
  await p.waitForSelector('#simLab')
  assert.equal(await p.inputValue('#sim-level'), '10')
  await p.click('#simCompareSets')
  assert.equal(await p.locator('[data-compare-set]').count(), 6)
  await p.click('[data-compare-set="2"]')
  assert.equal(await p.locator('[data-piece][data-rarity="3"]').count(), 6)
  await p.selectOption('#sim-set', '4')
  assert.equal(await p.locator('.simPieces [data-piece][data-rarity="4"]').count(), 6)
  await p.click('[data-piece="0"]')
  await p.click('#simPieceFields > details > summary')
  await p.fill('#sim-roll0', '104')
  const low = await p.innerText('#rollMarket')
  await p.fill('#sim-roll0', '127')
  assert.notEqual(await p.innerText('#rollMarket'), low)
  await p.click('summary:has-text("Check an offer")')
  await p.fill('#offerId', id)
  await p.click('#offerRead')
  await p.waitForSelector('#offerStatus:has-text("Matching")')
  await p.click('#simPieceForm .btn')
  assert.match(await p.innerText('[data-piece="0"]'), /88.98/)
  await p.click('#simRank')
  await p.fill('#rankDamage', '16585097')
  await p.click('#rankForm button')
  assert.equal(await p.inputValue('#sim-rank'), '46.5')
  await p.click('#simWork')
  await p.fill('#work-actions', '35')
  await p.click('#workPlan button')
  await p.click('[data-edit="1"]')
  const income = Number(await p.inputValue('#sim-income'))
  await p.click('[data-step="-0"]')
  assert.ok(Number(await p.inputValue('#sim-income')) < income)
  await p.click('[data-step="0"]')
  assert.equal(Number(await p.inputValue('#sim-income')), income)
  for (const n of [2, 3, 4]) {
    await p.click('#simRanksPlan')
    await p.click('[data-war-build="' + n + '"]')
    assert.equal(await p.innerText('[data-step="2"] >> xpath=.. >> strong'), String(n - 2))
  }
  await p.click('#simCap')
  await p.waitForSelector('.simBudget.within')
  await p.fill('#sim-income', '0')
  assert.equal(await p.locator('#simCap').count(), 1)
  await p.fill('#sim-income', '220')
  await p.click('#ordersNow')
  await p.waitForSelector('#supplyOrders:has-text("G total")')
  await p.keyboard.press('Escape')
  await p.click('#simSend')
  await p.click('#confirmCombat')
  await p.waitForSelector('.readout')
  assert.equal(await p.inputValue('#n'), '4')
  assert.equal(await p.inputValue('#stat0'), '127')
  assert.equal(await p.inputValue('#quote0'), '88.98')
  await p.evaluate(() => (document.querySelector('#gearPanel').open = true))
  await p.selectOption('#plannerSet', '4')
  assert.equal(await p.inputValue('#gear1'), '4')
  await p.fill('#stat0', '104')
  const cheap = await p.inputValue('#quote0')
  await p.fill('#stat0', '127')
  assert.notEqual(await p.inputValue('#quote0'), cheap)
  await go('log')
  await p.fill('#we1', '1020')
  await p.click('#weCompare .btn')
  await p.reload()
  await p.waitForSelector('#weHistory')
  assert.equal(await p.inputValue('#we1'), '1020')
  await p.click('[data-interval="7"]')
  await p.fill('#we0', '960')
  await p.click('#weCompare .btn')
  await p.click('[data-interval="1"]')
  assert.equal(await p.inputValue('#we0'), '')
  await p.fill('#we0', '1000')
  await p.fill('#we1', '1020')
  assert.match(await p.innerText('#weDelta'), /\+2.00%/)
  await p.click('#weCompare .btn')
  await p.reload()
  await p.waitForSelector('#weDelta:has-text("+20.00")')
  await p.click('[data-interval="7"]')
  assert.match(await p.innerText('#weDelta'), /\+60.00/)
  await p.click('[data-interval="30"]')
  assert.equal(await p.inputValue('#we0'), '')
  await p.evaluate(
    (id) => localStorage.setItem('fieldbook.myPlayer', JSON.stringify({ id, username: 'Fixture' })),
    id
  )
  await p.reload()
  await p.waitForSelector('#weTrack')
  assert.equal(await p.inputValue('#we1'), '1200')
  assert.equal(await p.inputValue('#we0'), '')
  await p.click('#weTrack')
  assert.match(await p.innerText('.weAssets'), /5.00 G/)
  assert.equal(await p.locator('#we1').isEditable(), false)
  assert.equal(await p.locator('#weHistory tbody tr').count(), 1)
  await p.click('#weDetails summary')
  await p.fill('#weKey', 'fixture-key')
  await p.click('#weActivity button')
  await p.waitForSelector('#weRows:has-text("iron")')
  assert.equal(await p.inputValue('#weKey'), '')
  assert.equal(await p.evaluate(() => JSON.stringify(localStorage).includes('fixture-key')), false)
  assert.equal(privateCalls, 1)
  for (const hash of ['log/activity', 'levels/7', 'levels/10', 'combat']) {
    await go(hash)
    await p.waitForSelector('#main h1:visible')
    for (const width of [320, 390, 768, 1024, 1360]) {
      await p.setViewportSize({ width, height: 850 })
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    'Passed level routes, PP, roll quotes, military rank, budget cap, daily wealth and private request isolation.'
  )
} finally {
  await browser.close()
}
