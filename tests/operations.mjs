import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { keys } from '../src/planner/profile.js'
import { route } from '../src/solver.js'
import { initial } from '../src/seeds.js'
const url = new URL(process.env.FIELDBOOK_URL || 'http://127.0.0.1:4173/')
assert.ok(['localhost', '127.0.0.1'].includes(url.hostname))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(6500)
  const id = '1'.repeat(24),
    other = '2'.repeat(24)
  const countries = [
    { _id: id, code: 'in', name: 'India' },
    { _id: other, code: 'it', name: 'Italy' }
  ]
  const profile = {
    _id: id,
    username: 'Tester',
    country: id,
    leveling: { level: 32 },
    rankings: { userDamages: { value: 40000, rank: 12, tier: 'silver' }, userCasesOpened: { value: 777 } },
    skills: Object.fromEntries(
      keys.map((k, i) => [k, { level: route(32, 2)[i], total: 2, currentBarValue: 0 }])
    )
  }
  const responses = {
    'country.getAllCountries': countries,
    'inventory.fetchCurrentEquipment': {
      weapon: { code: 'rifle', skills: { attack: 81, criticalChance: 13 }, state: 32, maxState: 100 }
    },
    'company.getCompanies': { items: ['hello'] },
    'company.getById': { itemCode: 'iron', activeUpgradeLevels: { automatedEngine: 4 } },
    'itemTrading.getPrices': initial,
    'battle.getBattles': {
      items: [
        {
          _id: 'a'.repeat(24),
          attacker: {
            country: id,
            damages: 1200,
            countryOrders: [id],
            moneyPool: 100,
            moneyPer1kDamages: 2,
            bountyEffectiveAt: '2020-01-01'
          },
          defender: { country: other, damages: 8400 },
          currentRound: { number: 1, isActive: true }
        }
      ]
    }
  }
  await p.addInitScript(
    ({ id }) => localStorage.setItem('fieldbook.myPlayer', JSON.stringify({ id, username: 'Tester' })),
    { id }
  )
  await p.route('https://**/*', (r) => {
    const u = new URL(r.request().url())
    let data = responses[u.pathname.split('/').pop()]
    if (u.pathname.endsWith('/user.getUserById'))
      data =
        JSON.parse(u.searchParams.get('input')).userId === id
          ? profile
          : { ...profile, _id: other, username: 'Rival', rankings: { userDamages: { value: 10000 } } }
    return data ? r.fulfill({ json: { result: { data } } }) : r.abort()
  })
  const go = async (path, selector) => {
    await p.goto(url.href + '#' + path)
    await p.waitForSelector(selector)
  }
  const fit = async () => {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 840 })
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        p.url() + ' at ' + width
      )
    }
  }
  await go('ops', '.opOwner:has-text("Tester")')
  await p.waitForSelector('#sync:enabled')
  await fit()
  assert.equal(await p.innerText('#feedStatus'), 'Partial data')
  await p.click('#feedStatus')
  assert.match(await p.innerText('#dialog'), /Gear averages/)
  await p.click('#close')
  const weapon = '#opGear [data-op-slot="0"]'
  assert.equal(await p.locator('#opGear button').count(), 6)
  assert.equal(await p.locator('#opGear .opEmpty').count(), 5)
  assert.match(await p.innerText(weapon), /Rifle/)
  const target = await p.inputValue('#op-target')
  const initialCost = await p.innerText('#opTotals')
  await p.selectOption('#opSet', '5')
  assert.equal(await p.locator('#opGear button[data-rarity="5"]').count(), 6)
  assert.equal(await p.inputValue('#op-target'), target)
  assert.notEqual(await p.innerText('#opTotals'), initialCost)
  await p.selectOption('#opSet', '0')
  assert.equal(await p.locator('#opGear .opEmpty').count(), 6)
  await p.click(weapon)
  await p.selectOption('#sim-tier', '3')
  await p.fill('#sim-roll0', '91')
  await p.click('#simPieceForm .btn')
  assert.ok(await p.isVisible('#simPieceForm'))
  await p.fill('#sim-roll0', '87')
  await p.click('#simPieceFields > details > summary')
  await p.fill('#simOffer', '19')
  await p.click('#simPieceForm .btn')
  await p.click('#sync')
  await p.waitForSelector('#sync:enabled')
  await p.click(weapon)
  assert.equal(await p.inputValue('#sim-roll0'), '87')
  assert.equal(await p.inputValue('#simOffer'), '19')
  await p.keyboard.press('Escape')
  await p.click('#opResetGear')
  assert.equal(await p.innerText('#opTotals'), initialCost)
  await p.click(weapon)
  assert.equal(await p.inputValue('#sim-roll0'), '81')
  await p.keyboard.press('Escape')
  await p.click('#opImport')
  await p.waitForSelector('#opImport:enabled')
  await p.selectOption('#op-win', '3')
  await p.waitForSelector('.opNotice')
  await p.selectOption('#op-win', '1')
  await p.fill('#op-target', '999999999')
  await p.waitForSelector('.opNotice:has-text("Target out of reach")')
  await p.fill('#op-target', '20000')
  await p.click('[data-ammo="3"]')
  assert.match(await p.innerText('.opItems'), /Heavy ammo/)
  await p.click('#sync')
  await p.waitForSelector('#sync:enabled')
  assert.equal(await p.inputValue('#op-target'), '20000')
  assert.equal(await p.getAttribute('[data-ammo="3"]', 'aria-pressed'), 'true')
  await p.click('[data-ammo="auto"]')
  assert.equal(await p.getAttribute('[data-ammo="auto"]', 'aria-pressed'), 'true')
  await p.selectOption('#op-mode', 'budget')
  await p.fill('#op-budget', '0')
  await p.waitForSelector('.opNotice')
  await p.fill('#op-budget', '100')
  await p.locator('#opSlide').press('ArrowRight')
  assert.equal(await p.inputValue('#op-budget'), '100.01')
  await go('ops/fronts', '.opFronts article')
  await fit()
  await p.selectOption('#op-filter', 'orders')
  assert.equal(await p.locator('.opFronts article').count(), 1)
  await p.click('.opAdvanced summary')
  await p.fill('#op-cap', '1')
  await p.waitForSelector('.opFronts:has-text("1.00 G pay")')
  await p.click('[data-quote]')
  await p.waitForSelector('#rateout')
  assert.equal(await p.inputValue('#left'), '1')
  assert.equal(await p.inputValue('#offer'), '2000')
  assert.ok(+(await p.inputValue('#cost')) <= 100.01)
  await p.selectOption('#calcSide', '1')
  assert.equal(await p.inputValue('#qual'), '0')
  await p.click('#allTools')
  await p.fill('#toolFilter', 'upgrade payback')
  assert.equal(await p.locator('#toolDirectory a:visible').count(), 1)
  await p.press('#toolFilter', 'Enter')
  await p.waitForSelector('#upgradeSource:has-text("From your companies")')
  assert.equal(await p.inputValue('#spr'), initial.steel.toFixed(6))
  assert.equal(await p.inputValue('#vv'), initial.iron.toFixed(6))
  await p.selectOption('#upgradeProduct', 'iron')
  assert.equal(await p.inputValue('#spr'), initial.steel.toFixed(6))
  assert.equal(await p.inputValue('#vv'), initial.iron.toFixed(6))
  await p.fill('#vv', '0.16')
  await p.click('#sync')
  await p.waitForSelector('#sync:enabled')
  assert.equal(await p.inputValue('#vv'), '0.16')
  await go('ops/fronts', '.opFronts article')
  await p.click('[data-gap]')
  await p.waitForSelector('#op-target')
  assert.equal(await p.inputValue('#op-target'), '7201')
  await go('ops/skills', '[data-try]')
  await fit()
  await p.click('[data-try="0"]')
  await p.waitForSelector('.opChanges')
  await p.click('.opEquipment summary')
  await p.selectOption('#opSet', '2')
  await p.click('#opUndo')
  assert.equal(await p.locator('#opGear button[data-rarity="2"]').count(), 6)
  await p.click('#opResetGear')
  assert.equal(await p.locator('.opChanges').count(), 0)
  await go('ops/supply', '#opHint:has-text("96 PP")')
  await fit()
  await p.click('.opAdvanced summary')
  await p.fill('#op-stress', '100')
  assert.equal(await p.locator('[data-fund]').count(), 0)
  await p.fill('#op-stress', '5')
  const funded = await p.getAttribute('.opFund button', 'data-fund')
  await p.click('.opFund button')
  await p.waitForSelector('#op-budget')
  assert.equal(await p.inputValue('#op-budget'), funded)
  await go('players/' + id, '#records summary')
  await p.fill('#searchUser', other)
  await p.click('#pform button')
  await p.waitForSelector('.opNames:has-text("Rival")')
  await fit()
  assert.match(await p.innerText('#records'), /777/)
  await p.fill('#duelGold', '123')
  await p.click('[data-strike="1"]')
  await p.waitForSelector('.opOwner:has-text("Rival")')
  assert.equal(await p.inputValue('#op-budget'), '123')
  await p.click('#opEdit')
  await p.waitForSelector('.combatStart:has-text("Rival")')
  await p.click('[data-edit="1"]')
  assert.ok(await p.isVisible('.simRanks'))
  assert.ok(await p.isHidden('.simPieces'))
  await p.setViewportSize({ width: 320, height: 720 })
  await go('tools/batch', '.calcPicker')
  await p.selectOption('.calcPicker', 'rate')
  await p.waitForSelector('#rateout')
  delete responses['inventory.fetchCurrentEquipment']
  await p.goto(url.href + '#ops')
  await p.reload()
  await p.waitForSelector('#opStatus:has-text("Equipment unavailable")')
  assert.match(await p.innerText('.opOwner'), /Tester/)
  assert.equal(await p.locator('#opGear .opEmpty').count(), 6)
  assert.equal(await p.isVisible('#opGear'), false)
  await p.click('.opEquipment summary')
  await p.selectOption('#opSet', '4')
  assert.match(await p.innerText(weapon), /Sniper/)
  assert.deepEqual(errors, [])
  console.log(
    'Passed strike, saved build, battle lead, skill undo, production funding, versus, editing and mobile tools.'
  )
} finally {
  await browser.close()
}
