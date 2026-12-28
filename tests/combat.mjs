import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
const url = new URL(process.env.FIELDBOOK_URL || 'http://127.0.0.1:4173/')
assert.ok(['127.0.0.1', 'localhost'].includes(url.hostname))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 970 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(16000)
  const countries = ['India', 'Italy'].map((name, i) => ({
    _id: String(i).repeat(24),
    name,
    code: i ? 'it' : 'in',
    money: 1,
    income: { development: 10, total: 10 },
    warsWith: [],
    allianceId: 'a',
    rankings: {},
    taxes: {}
  }))
  const battle = {
    _id: 'a'.repeat(24),
    type: 'attack',
    attacker: {
      country: countries[0]._id,
      damages: 1000,
      moneyPool: 20,
      moneyPer1kDamages: 0.02,
      bountyEffectiveAt: '2020-01-01'
    },
    defender: { country: countries[1]._id, damages: 400 },
    currentRound: { number: 1, isActive: true }
  }
  await p.route('https://**/*', (r) => {
    const path = new URL(r.request().url()).pathname
    const data = path.endsWith('/country.getAllCountries')
      ? countries
      : path.endsWith('/battle.getBattles')
        ? { items: [battle] }
        : null
    return data ? r.fulfill({ json: { result: { data } } }) : r.abort()
  })
  const go = (hash) => p.goto(url.href + '#' + hash)
  await go('combat')
  await p.waitForSelector('#sync:enabled')
  await p.waitForSelector('.simHist')
  for (const width of [1440, 1190, 1024, 920, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 840 })
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
    assert.equal(
      await p.evaluate(() =>
        [...document.querySelectorAll('.simBox')].some((el) => el.scrollWidth > el.clientWidth + 2)
      ),
      false
    )
  }
  await p.click('[data-piece="0"]')
  await p.selectOption('#sim-tier', '5')
  await p.fill('#sim-roll0', '170')
  await p.click('#simPieceForm button.btn')
  assert.match(await p.innerText('[data-piece="0"]'), /170/)
  await p.click('[data-preset="min"]')
  assert.match(await p.innerText('[data-piece="0"]'), /141/)
  await p.click('[data-panel="1"]')
  await p.click('[data-step="-4"]')
  await p.fill('#sim-income', '250')
  await p.fill('#sim-target', '25')
  await p.click('[data-panel="2"]')
  const gun = await p.innerText('[data-piece="0"]')
  await p.click('#autoPack')
  assert.match(await p.innerText('.combatPlan'), /Auto supplies/)
  assert.equal(await p.innerText('[data-piece="0"]'), gun)
  await p.click('[data-window="1"]')
  assert.match(await p.innerText('.simWindow'), /eight hours/)
  assert.equal(await p.locator('.simBudget').count(), 0)
  await p.click('#stopAuto')
  await p.click('[data-window="2"]')
  await p.click('#simPin')
  await p.click('[data-window="2"]')
  await p.waitForSelector('#simRestore')
  await p.click('#simOptimize')
  assert.equal(await p.inputValue('#sim-budget'), '250')
  assert.equal(await p.inputValue('#sim-keep'), '25')
  await p.click('#simSearch button')
  const choice = p.locator('#simChoices button').last()
  await choice.waitFor()
  const damage = (await choice.innerText()).split(' dmg')[0].trim()
  await choice.click()
  assert.equal(await p.innerText('[data-window="2"] b'), damage)
  await p.click('#simBuilds')
  await p.fill('#simSave input', 'Fixture')
  await p.click('#simSave button')
  await p.click('#simReset')
  await p.click('#simBuilds')
  await p.click('[data-load="0"]')
  assert.equal(await p.innerText('[data-window="2"] b'), damage)
  await p.click('#simSend')
  await p.click('#confirmCombat')
  await p.waitForSelector('.readout')
  assert.ok(await p.isChecked('#lock'))
  assert.equal(await p.inputValue('#extra'), '250')
  await p.click('.scenarios [data-mode="1"]')
  await p.selectOption('#frontQuote', '1')
  assert.equal(await p.inputValue('#bountyRate'), '20')
  assert.equal(await p.inputValue('#pool'), '20')
  assert.equal(await p.inputValue('#bountyShare'), '0')
  await p.fill('#personal', '7')
  await p.fill('#bountyShare', '80')
  await p.click('#run')
  await p.waitForSelector('.readout:has-text("Open bounty")')
  await p.click('[data-pane-target="inputs"]')
  await p.selectOption('#incomeMode', 'work')
  await p.selectOption('#marginSource', 'steel')
  assert.ok(Number(await p.inputValue('#pp')) > 0)
  await p.fill('#pp', '0.09')
  assert.equal(await p.inputValue('#marginSource'), '')
  await p.fill('#ae', '192')
  await p.fill('#click', '20')
  await p.fill('#adjustment', '13')
  await p.waitForSelector('#budgetLine:has-text("G estimated")')
  await p.selectOption('#incomeMode', 'fixed')
  assert.equal(await p.inputValue('#extra'), '250')
  await go('battles')
  await p.waitForSelector('.simFront')
  assert.match(await p.innerText('#simFronts'), /Fixture/i)
  await p.fill('#simShare', '0')
  assert.match(await p.innerText('#simRanked'), /0.00 G pay/)
  await go('world')
  await p.waitForSelector('.simBloc')
  assert.match(await p.innerText('.simBloc'), /240.00 G/)
  await go('economy')
  await p.waitForSelector('#simIncome')
  await p.click('#simIncome')
  await p.click('#confirmIncome')
  await p.waitForSelector('#simLab')
  assert.notEqual(await p.inputValue('#sim-income'), '250')
  assert.deepEqual(errors, [])
  console.log(
    'Passed simulator, mobile editing, optimizer, build transfers, battle estimates and country revenue.'
  )
} finally {
  await browser.close()
}
