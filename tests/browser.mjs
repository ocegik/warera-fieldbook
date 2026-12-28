// Exercise the built client without making any requests to WarEra.
import { initial } from '../src/seeds.js'
import { baseOptions, solve } from '../src/solver.js'
import { quoteMatrix } from '../src/market.js'
import assert from 'node:assert/strict'
import chapters from '../src/guides.json' with { type: 'json' }
import { chromium } from 'playwright-core'
const url = new URL(process.env.FIELDBOOK_URL || 'http://127.0.0.1:4173/')
assert.ok(['127.0.0.1', 'localhost'].includes(url.hostname), 'Run against a local preview.')
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('https://api2.warera.io/**', (r) => r.abort())
  const visible = (selector) => page.waitForSelector(selector)
  async function fit() {
    for (const width of [320, 390, 768, 901, 1440]) {
      await page.setViewportSize({ width, height: 840 })
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    }
  }

  // Rookie desk and the handbook start without any game requests.
  const gameRequests = []
  page.on('request', (req) => {
    if (req.url().includes('api2.warera.io')) gameRequests.push(req.url())
  })
  await page.goto(url.href)
  await visible('#resumeTasks')
  assert.equal(await page.textContent('.wordmark'), 'ocegik.warera.tools')
  assert.ok((await page.title()).endsWith(' | ocegik.warera.tools'))
  await fit()
  await page.click('.welcomeActions a[href="#first-day"]')
  await visible('.dayIntro')
  for (const selector of ['#masthead', '#foot', '.refreshBar']) assert.ok(await page.isHidden(selector))
  await page.click('.dayActions button:last-child')
  await visible('.dayRecap')
  await page.click('.dayControls > button:first-child')
  await visible('.dayIntro')
  await page.click('.dayExpand')
  await visible('.firstDay:fullscreen')
  await page.click('.dayActions .btn')
  await page.keyboard.press('ArrowRight')
  await visible('.dayLesson .lucide-zap')
  await page.keyboard.press('ArrowLeft')
  await visible('.dayLesson img[src$="dec-chat.webp"]')
  await page.click('.dayTop a')
  await visible('#masthead')
  await page.waitForFunction(() => !document.fullscreenElement)
  await page.goto(url.href + '#first-day')
  await visible('.dayIntro')
  await page.keyboard.press('Escape')
  await visible('.welcomeActions')
  await page.click('.welcomeActions a[href="#first-day"]')
  await page.click('.dayActions .btn')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const topics = [
    /help/i,
    /every hour/i,
    /starting/i,
    /limestone/i,
    /produce/i,
    /10 limestone/i,
    /claim/i,
    /companies limit/i
  ]
  for (let step = 1; step <= topics.length; step++) {
    assert.equal(await page.textContent('.dayStep'), 'Step ' + step + ' of ' + topics.length)
    assert.match(await page.innerText('.dayLesson'), topics[step - 1])
    await page
      .locator('.dayLesson img')
      .evaluateAll((images) => Promise.all(images.map((img) => img.decode())))
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [768, 1024],
      [1440, 900]
    ]) {
      await page.setViewportSize({ width, height })
      assert.ok(
        await page.evaluate(() => {
          const crop = document.querySelector('.dayCrop, .dayRecipe').getBoundingClientRect()
          const target = document.querySelector('.dayCrop span')?.getBoundingClientRect()
          return (
            document.documentElement.scrollWidth === innerWidth &&
            document.documentElement.scrollHeight <= innerHeight + 1 &&
            (!target ||
              (target.left >= crop.left - 1 &&
                target.right <= crop.right + 1 &&
                target.top >= crop.top - 1 &&
                target.bottom <= crop.bottom + 1))
          )
        }),
        'Check first day step ' + step + ' at ' + width
      )
    }
    await page.click('.dayControls .btn')
  }
  assert.equal(await page.locator('.dayRecap li').count(), 6)
  assert.match(await page.innerText('.dayRecap'), /fight in armor above green/)
  await page.click('.dayProgress [data-day="3"]')
  await visible('.dayProgress [data-day="3"][aria-current]')
  await page.click('.dayProgress button:last-child')
  await page.click('.dayControls a[href="#checklist"]')
  await visible('.taskRow')
  await page.goto(url.href + '#rookie')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 320, height: 810 })
  await page.click('.dispatchGuide')
  await visible('#fav[data-save="29"]')
  assert.equal(
    await page.getAttribute('.lead a', 'href'),
    'https://app.warera.io/article/6b25f710a050ad744f9d5cc6'
  )
  await page.click('[data-jump="supplyPlan"]')
  const plan = page.locator('#supplyPlan')
  const output = plan.locator('output')
  await page.fill('#stock-steel', '8')
  await page.fill('#stock-iron', '17')
  assert.match(await output.innerText(), /103 iron/)
  await plan.locator('select').selectOption('5')
  assert.match(await output.innerText(), /2,000 limestone/)
  await page.fill('#stock-concrete', '200')
  assert.match(await output.innerText(), /covers all 200 concrete/)
  await page.fill('#stock-concrete', '-1')
  assert.match(await output.innerText(), /whole inventory counts/)
  await plan.locator('select').selectOption('0')
  assert.equal(await page.inputValue('#stock-steel'), '8')
  await fit()
  await page.setViewportSize({ width: 320, height: 810 })
  await page.goto(url.href + '#rookie')
  await page.click('#startTour')
  await visible('#tourNotes .statusBars')
  for (let i = 1; i < 7; i++) {
    await page.click('[data-stop="' + i + '"]')
    assert.ok(
      await page.locator('.tourFocus img').evaluate(async (img) => {
        await img.decode()
        const parent = img.closest('button').getBoundingClientRect()
        const box = img.nextElementSibling.getBoundingClientRect()
        return box.bottom <= parent.bottom + 1 && box.top >= parent.top - 1
      }),
      'Check cropped tour stop ' + i
    )
    assert.match(await page.getAttribute('#tourRead', 'href'), /^#guide\/\d+$/)
  }
  await page.reload()
  await visible('[data-stop="6"][aria-pressed="true"]')
  await page.click('#tourNext')
  await page.click('[data-answer="0"]')
  await visible('[data-right="false"]')
  for (const answer of [2, 1, 1]) {
    await page.click('[data-answer="' + answer + '"]')
    await visible('[data-right="true"]')
    await page.click('.advance')
  }
  await page.reload()
  await page.waitForSelector('.drillList .lucide-circle-check', { state: 'attached' })
  assert.equal(await page.locator('.drillList .lucide-circle-check').count(), 3)
  await page.click('[data-stop="0"]')
  await page.click('#reading .readGrid a:first-child')
  await visible('#guideText .writtenHead')
  await page.waitForFunction(
    () => Math.abs(document.querySelector('#guideText').getBoundingClientRect().top - 100) < 5
  )
  await page.goto(url.href + '#rookie')
  await page.setViewportSize({ width: 1440, height: 840 })
  await page.click('#resumeTasks')
  await visible('.taskRow details[open]')
  await page.click('[data-see="0"]')
  await visible('.zoomScreen')
  await page.keyboard.press('Escape')
  await page.click('.taskRow details[open] .taskHelp a')
  await visible('.readerTop a[href="#checklist/flag"]')
  await page.click('.readerTop a')
  await visible('.taskRow:has(input[value=flag]) details[open]')
  await page.check('.taskRow input[value=flag]')
  await page.reload()
  await visible('#progressText:text-is("1 of 17 checkpoints complete")')
  assert.ok(await page.isChecked('.taskRow input[value=flag]'))
  await page.click('#resumeTasks')
  await visible('.taskRow:has(input[value=bars]) details[open]')
  await page.setViewportSize({ width: 390, height: 844 })
  for (const i of [0, 1, 2, 3]) {
    await page.selectOption('.progressRail select', String(i))
    await page.click('#expandTasks')
    await page.waitForFunction(() => !document.querySelector('.taskRow details:not([open])'))
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
    for (const t of await page.locator('.taskRow input').all()) await t.check()
  }
  await visible('.phaseFooter strong:text-is("All checkpoints complete")')
  await page.click('#resetTasks')
  await page.click('#cancelReset')
  assert.match(await page.innerText('#progressText'), /17 of 17/)
  await page.click('#resetTasks')
  await page.click('#confirmReset')
  assert.match(await page.innerText('#progressText'), /0 of 17/)
  await page.click('#menu')
  await page.click('#sidebar a[href="#faq"]')
  await visible('#rqList')
  assert.equal(await page.locator('[data-question]').count(), 37)
  await fit()
  await page.fill('#rqSearch input', 'ae6')
  await page.click('[data-question="engine"] summary')
  await visible('#engine-rqEngine')
  await page.click('[data-shot=engine]')
  await visible('.zoomScreen')
  await page.keyboard.press('Escape')
  await page.fill('#engine-rqEngine', '6')
  assert.match(await page.innerText('.rqOutput'), /640 steel/)
  await fit()
  await page.goto(url.href + '#rookie/three')
  await visible('[data-question="three"][open] .rqOutput')
  await page.click('.rqQuick a')
  await visible('#resumeTasks')
  await page.goto(url.href + '#guides')
  await visible('#guideQuery')
  assert.equal(await page.locator('.chapter').count(), chapters.length)
  assert.equal(
    new Set(await page.locator('.chapter>a').evaluateAll((links) => links.map((a) => a.hash))).size,
    chapters.length
  )
  // The landing page reuses the chapter state. Check completion and undo at phone size.
  assert.deepEqual(await page.locator('.pathCards a').evaluateAll((as) => as.map((a) => a.hash)), [
    '#guide/9',
    '#guide/11',
    '#guide/12',
    '#guide/21',
    '#guide/22'
  ])
  assert.equal(
    await page.locator('.pathCards img').evaluateAll((imgs) => imgs.every((img) => img.naturalWidth > 0)),
    true
  )
  await page.setViewportSize({ width: 390, height: 844 })
  await page.fill('#guideQuery', 'orders')
  await page.fill('#guideQuery', '')
  const position = await page.locator('#guideQuery').boundingBox()
  assert.ok(position.y >= 56 && position.y < 300)
  await page.click('[data-check="9"]')
  await page.reload()
  await visible('.pathProgress progress[value="1"]')
  assert.equal(await page.getAttribute('.featureText a', 'href'), '#guide/11')
  await page.click('.featureText a')
  await visible('#fav[data-save="11"]')
  await page.click('#finishStep')
  assert.equal(await page.getAttribute('#completeGuide', 'aria-pressed'), 'true')
  assert.equal(await page.getAttribute('#nextStarter', 'href'), '#guide/12')
  await page.click('.readerTop a')
  await visible('.pathProgress progress[value="2"]')
  for (const n of [12, 21, 22]) await page.click('[data-check="' + n + '"]')
  assert.equal(await page.getAttribute('.featureText a', 'href'), '#guides/All')
  await page.click('.featureText a')
  await visible('#books')
  await page.locator('#feature').waitFor({ state: 'hidden' })
  await page.goto(url.href + '#guides')
  await visible('.pathProgress progress[value="5"]')
  for (const n of [9, 11, 12, 21, 22]) await page.click('[data-check="' + n + '"]')
  await visible('.pathProgress progress[value="0"]')
  await page.click('#nextFeature')
  assert.equal(await page.getAttribute('.featureText a', 'href'), '#guide/19')
  await page.click('#prevFeature')
  await fit()
  await page.click('.featureText a')
  await visible('#fav[data-save="9"]')
  await fit()
  await page.setViewportSize({ width: 320, height: 800 })
  assert.ok(
    await page
      .locator('.stepList button')
      .evaluateAll((bs) => bs.every((b) => b.scrollWidth <= b.clientWidth))
  )
  await page.click('#nextStep')
  await page.click('[data-step="2"]')
  assert.match(await page.textContent('#stepDetail'), /Use Work/)
  await page.click('[data-step="4"]')
  await visible('#stepFocus .credit:has-text("20 Dec 2026")')
  assert.match(await page.textContent('#stepDetail'), /iron and 17 steel/)
  await page.click('#expandScreen')
  await page.click('.zoomScreen')
  await visible('.zoomed')
  await page.keyboard.press('Escape')
  await page.click('#fav')
  await page.click('#completeGuide')
  await page.reload()
  await visible('#completeGuide[aria-pressed="true"]')
  await visible('#fav[aria-pressed="true"]')
  await page.goto(url.href + '#guides/Saved')
  await visible('.readBadge')
  assert.equal(await page.locator('.chapter').count(), 1)
  await page.click('.saveGuide')
  await page.click('#resetLibrary')
  await visible('#feature')
  await page.click('#listChoice')
  await page.fill('#guideQuery', 'bounties')
  await page.click('#books a[href="#guide/4"]')
  await visible('#fav[data-save="4"]')
  await page.click('.readerTop a')
  await visible('#books.list')
  assert.equal(await page.inputValue('#guideQuery'), 'bounties')
  await page.click('.subjects [href="#guides/Builds"]')
  await page.waitForSelector('#guideCount:text-is("5")')
  await page.click('#gridChoice')
  for (const { n } of chapters) {
    await page.goto(url.href + '#guide/' + n)
    await visible('#fav[data-save="' + n + '"]')
    assert.equal(await page.locator('#handbook a[href*="api2.warera.io"]').count(), 0)
    assert.doesNotMatch(await page.innerText('#guideText'), /\[\[\w+\]\]|Open undefined/)
    assert.ok(await page.locator('#outline button').count())
    const valid = await page.evaluate(async () => {
      if (document.documentElement.scrollWidth > innerWidth) return false
      for (const btn of document.querySelectorAll('[data-step]')) {
        btn.click()
        await document.querySelector('.focusFrame img').decode()
        const r = document.querySelector('.highlight').getBoundingClientRect()
        const frame = document.querySelector('#expandScreen').getBoundingClientRect()
        if (r.width < 1 || r.top < frame.top - 1 || r.bottom > frame.bottom + 1) return false
      }
      return true
    })
    assert.ok(valid, 'Check mobile walkthrough ' + n)
  }
  await page.goto(url.href + '#screens')
  await visible('.mapGuide')
  await fit()
  await page.setViewportSize({ width: 320, height: 780 })
  for (let i = 0; i < 10; i++) {
    await page.click('.screenKeys [data-point="' + i + '"]')
    await page.locator('#screenFocus img').evaluate((img) => img.decode())
    assert.equal(await page.getAttribute('.mapGuide [data-point="' + i + '"]', 'aria-pressed'), 'true')
    assert.match(await page.getAttribute('.screenChapter', 'href'), /^#guide\/\d+$/)
  }
  await page.click('#nextPoint')
  assert.match(await page.innerText('#screenHelp h2'), /bars/)
  assert.deepEqual(gameRequests, [])
  await page.goto(url.href + '#guide/19')
  await page.click('#fetchCheck')
  await visible('#gameCheck [role=status]:has-text("unavailable")')
  await page.route('**/trpc/tradingOrder.getTopOrders*', (r) =>
    r.fulfill({
      json: {
        result: {
          data: {
            sellOrders: [
              { price: 1.924, quantity: 12 },
              { price: 1.925, quantity: 13 }
            ],
            buyOrders: [{ price: 1.917, quantity: 5 }]
          }
        }
      }
    })
  )
  await page.click('#fetchCheck')
  await visible('.quoteResults')
  assert.match(await page.innerText('.quoteResults'), /25\.0130/)
  await page.selectOption('.tradeSide', 'sell')
  await page.fill('.tradeQty', '9')
  await page.click('#fetchCheck')
  await visible('.quoteResults')
  assert.match(await page.innerText('.quoteResults'), /4 units have no quote/)
  await fit()
  await page.goto(url.href + '#guide/39')
  await visible('#fav[data-save="39"]')
  await page.click('#fetchCheck')
  await visible('.quoteResults')
  assert.equal(await page.inputValue('.tradeQty'), '22')
  assert.match(await page.innerText('.quoteResults'), /42\.3380/)
  await fit()
  console.log('Passed guide library, bookmarks, mobile walkthroughs, zoom, map tour and order controls.')
  await page.setViewportSize({ width: 1280, height: 840 })

  await page.goto(url.href + '#tools')
  await visible('#batchResult')
  assert.match(await page.innerText('#batchResult'), /2 Steel ready/)
  await page.fill('#batchStock', '9')
  assert.match(await page.innerText('#batchResult'), /need 1 Iron/)
  await page.click('#batchPrices')
  await visible('#batchResult:has-text("unavailable")')
  await fit()
  await page.click('#toolkit a[href="#tools/rate"]')
  await visible('#rateout')
  assert.match(await page.innerText('#rateout'), /Goal gap\s+25\.00 G/)
  await page.fill('#cost', '220')
  assert.match(await page.innerText('#rateout'), /Goal gap\s+85\.00 G/)
  await fit()
  await page.goto(url.href + '#intel')
  await visible('.intelPage')
  await visible('#sync:enabled')
  assert.match(await page.innerText('.intelPage'), /Current prices are unavailable/)
  await fit()
  await page.goto(url.href + '#planner')
  await visible('#sync:enabled')
  await visible('.readout')
  assert.match(await page.textContent('.asof'), /snapshot/)
  assert.match(await page.textContent('.readout'), /97,795/)
  await fit()
  await page.setViewportSize({ width: 320, height: 780 })
  assert.equal(await page.locator('.slot img').count(), 6)
  await page.click('[data-slot="1"]')
  await page.click('#swap summary')
  assert.equal(await page.locator('#swapList button').count(), 7)
  assert.match(await page.innerText('#swapName'), /helmet/)
  await page.click('#pin')
  await page.click('.scenarios [data-mode="3"]')
  assert.match(await page.innerText('#pinComparison'), /Current change/)
  await page.click('.scenarios [data-mode="0"]')
  await page.click('#useLoadout')
  await visible('#geargrid')
  await page.click('[data-roll="max"]')
  assert.equal(await page.inputValue('#stat0'), '90')
  await page.click('[data-roll="mid"]')
  assert.equal(await page.inputValue('#stat0'), '80')
  await page.fill('#stat0', '1')
  await visible('#allocation .warn')
  await page.fill('#stat0', '80')
  await page.click('#run')
  await visible('.readout')
  await page.click('#saveplan')
  await page.fill('#buildName', 'Browser test')
  await page.click('#storeBuild button')
  await page.reload()
  await visible('.readout')
  await page.click('#openplan')
  await page.click('[data-set="0"]')
  assert.equal(await page.isChecked('#lock'), true)
  await page.goto(url.href + '#desk/writers')
  await page.fill('#headline', 'Saved locally')
  await page.fill('#draft', 'A draft that must survive an offline reload.')
  await page.reload()
  await visible('#draft')
  assert.equal(await page.inputValue('#headline'), 'Saved locally')
  assert.match(await page.inputValue('#draft'), /offline reload/)
  await fit()
  await page.goto(url.href + '#home')
  await visible('.gearTile img')
  await fit()
  await page.goto(url.href + '#market')
  await visible('#priceSlot')
  await visible('.marketQuote .tradeQty')
  await page.fill('.marketQuote .tradeQty', '13')
  assert.match(await page.innerText('.marketQuote .quoteResults'), /25\.0130/)
  await page.selectOption('#priceSlot', '1')
  await page.waitForFunction(() => document.querySelectorAll('#priceTiles img').length === 6)
  await fit()
  // Mirror the public responses with deliberately different goods and gear values.
  const changed = { ...initial, bread: 0.1, steak: 0.2, cookedFish: 0.4 }
  const averages = Array.from({ length: 36 }, (_, i) => 2 + i)
  await page.route('**/trpc/itemTrading.getPrices', (r) => r.fulfill({ json: { result: { data: changed } } }))
  await page.route('**/trpc/gameStat.getEquipmentAvgByCode,**', (r) =>
    r.fulfill({ json: averages.map((data) => ({ result: { data } })) })
  )
  await page.goto(url.href + '#planner')
  await page.reload()
  await visible('#sync:enabled')
  await visible('.readout')
  const expected = solve({ ...baseOptions(), price: changed, gearCosts: quoteMatrix(averages) })
  assert.equal(
    await page.locator('.readout strong').first().innerText(),
    Math.round(expected.damage).toLocaleString('en-US')
  )
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('.slot img')).every((img) => img.naturalWidth > 0)
  )
  assert.deepEqual(errors, [])
  console.log('Passed offline layout, comparisons, gear, saved build and draft checks.')
} finally {
  await browser.close()
}
