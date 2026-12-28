import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const url = new URL(process.env.FIELDBOOK_URL || 'http://127.0.0.1:4173/')
assert.ok(['localhost', '127.0.0.1'].includes(url.hostname))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('https://**/*', (route) => route.abort())
  await page.goto(url.href)
  const visible = (selector) => page.waitForSelector(selector)
  const visit = async (route, selector) => {
    await page.evaluate((r) => (location.hash = r), route)
    await visible(selector)
  }
  const select = async (code) => {
    await page.selectOption('#siteLanguage', code)
    await visible('html[lang=' + code + ']')
  }
  await visible('#resumeTasks')
  for (const [code, welcome, steel, title, term] of [
    ['es', 'Bienvenido a', 'Acero', 'Tu primera sesión', 'empresas'],
    ['fr', 'Bienvenue sur', 'Acier', 'Votre première session', 'entreprises'],
    ['de', 'Willkommen bei', 'Stahl', 'Deine erste Spielrunde', 'Unternehmen'],
    ['tr', 'hoş geldin', 'Çelik', 'İlk oturumunuz', 'ŞİRKET'],
    ['it', 'Benvenuto su', 'Acciaio', 'La tua prima sessione', 'aziende'],
    ['ar', 'مرحبًا بك في', 'الفولاذ', 'جلستك الأولى', 'شَرِكَات'],
    ['en', 'Welcome to', 'Steel', 'Your first session', 'companies']
  ]) {
    await select(code)
    assert.ok((await page.textContent('.welcomeCopy h1')).toLowerCase().includes(welcome.toLowerCase()))
    assert.ok((await page.title()).includes(welcome))
    await page.reload()
    await visible('#resumeTasks')
    assert.equal(await page.getAttribute('html', 'lang'), code)
    const direction = code === 'ar' ? 'rtl' : 'ltr'
    assert.equal(await page.getAttribute('html', 'dir'), direction)
    for (const width of [320, 390, 768, 1024, 1280, 1281, 1401, 1440, 1536]) {
      await page.setViewportSize({ width, height: 840 })
      assert.ok(
        await page.evaluate(async () => {
          await document.fonts.ready
          const box = (selector) => document.querySelector(selector).getBoundingClientRect()
          const tour = box('#startTour')
          const card = box('.dispatchGuide')
          const nav = box('#primary')
          const preview = box('#playGuide')
          const rtl = document.documentElement.dir === 'rtl'
          const brand = box('.wordmark')
          return (
            document.documentElement.scrollWidth <= innerWidth &&
            tour.right <= innerWidth &&
            preview.top >= box('#tour').bottom &&
            preview.bottom <= box('#practice').top &&
            preview.width >= Math.min(innerWidth * 0.8, 1160) &&
            preview.right <= innerWidth &&
            (card.top >= tour.bottom || (rtl ? tour.left >= card.right + 12 : card.left >= tour.right + 12)) &&
            (!nav.width || (rtl ? brand.left >= nav.right + 8 : nav.left >= brand.right + 8))
          )
        }),
        code + ' ' + width
      )
    }
    assert.equal(await page.locator('iframe').count(), 0)
    await page.setViewportSize({ width: 320, height: 680 })
    await page.locator('#playGuide').scrollIntoViewIfNeeded()
    await page.locator('#playGuide img').evaluate((img) => img.decode())
    await page.click('#playGuide')
    const player = await visible('#guideVideo iframe')
    const src = new URL(await player.getAttribute('src'))
    assert.equal(src.origin + src.pathname, 'https://www.youtube-nocookie.com/embed/SsVOYuOkDQY')
    assert.equal(await page.getAttribute('.videoGuide a', 'href'), 'https://youtu.be/SsVOYuOkDQY')
    assert.ok(await page.isHidden('#playGuide'))
    if (code === 'tr') assert.equal(await player.getAttribute('title'), 'WarEra başlangıç rehberi')
    await page.click('#closeVideo')
    assert.equal(await page.locator('iframe').count(), 0)
    assert.equal(await page.evaluate(() => document.activeElement.id), 'playGuide')
    await page.setViewportSize({ width: 844, height: 390 })
    assert.equal(await page.locator('#watchGuide').count(), 0)
    await page.click('#playGuide')
    await visible('#guideVideo iframe')
    await page.waitForFunction(() => {
      const player = document.querySelector('#guideVideo iframe').getBoundingClientRect()
      return player.bottom <= innerHeight && player.top >= document.querySelector('#masthead').getBoundingClientRect().bottom
    })
    assert.equal(await page.locator('iframe').count(), 1)
    await page.setViewportSize({ width: 1440, height: 840 })
    await visit('tools/batch', '#batchStock')
    assert.equal(await page.locator('iframe').count(), 0)
    await page.fill('#batchStock', '80')
    await page.fill('#batchPoints', '70')
    assert.ok((await page.textContent('#batchResult strong')).includes(steel))
    assert.ok((await page.textContent('#batchResult strong')).includes('7'))
    await select(code === 'en' ? 'fr' : 'en')
    assert.equal(await page.inputValue('#batchStock'), '80')
    await select(code)
    await visit('guides/All', '#guideQuery')
    await page.fill('#guideQuery', term)
    await visible('#books a[href="#guide/29"]')
    await visit('faq', '#rqSearch input')
    await page.fill('#rqSearch input', term)
    await visible('details[data-question="first"]')
    await visit('guide/9', '#guideLanguage')
    assert.equal(await page.textContent('#guideTitle'), title)
    assert.equal(await page.getAttribute('#guideText', 'lang'), code)
    await visit('guide/29', '#stock-steel')
    await page.fill('#stock-steel', '11')
    const other = code === 'it' ? 'ar' : code === 'fr' ? 'de' : 'fr'
    await page.selectOption('#guideLanguage', other)
    await visible('#guideText[lang=' + other + ']')
    for (const id of ['guideText', 'guideTitle', 'guideIntro', 'outline']) {
      assert.equal(await page.getAttribute('#' + id, 'dir'), other === 'ar' ? 'rtl' : 'ltr')
    }
    assert.equal(await page.getAttribute('#supplyPlan', 'dir'), direction)
    assert.equal(await page.inputValue('#stock-steel'), '11')
    assert.equal(await page.getAttribute('html', 'lang'), code)
    await select(code === 'de' ? 'es' : 'de')
    await visible('#guideText[lang=' + (code === 'de' ? 'es' : 'de') + ']')
    assert.equal(await page.inputValue('#stock-steel'), '11')
    await visit('rookie', '#resumeTasks')
    console.log('Passed', code)
  }
  await select('en')
  await visit('guide/3', '#guideLanguage')
  await page.selectOption('#guideLanguage', 'tr')
  await visible('#guideText[lang=tr] a[href="#guide/32"]')
  await page.reload()
  await visible('#guideText[lang=tr]')
  assert.equal(await page.inputValue('#siteLanguage'), 'en')
  assert.equal(await page.inputValue('#guideLanguage'), 'tr')
  assert.equal(await page.textContent('#guideTitle'), 'Bütçenize uygun en yüksek hasarı bulun')
  await page.click('#guideText a[href="#guide/32"]')
  await visible('#guideText[lang=tr] a[href="#guide/33"]')
  assert.equal(await page.textContent('#guideTitle'), 'Şirket üretimini savaş bütçesine dönüştürün')
  await visit('guide/34', '#guideText[lang=tr] a[href="#planner"]')
  await page.waitForFunction(() => document.querySelector('#guideIntro')?.textContent.startsWith('51. seviyede'))
  assert.equal(await page.locator('#guideIntro ol, #guideText ol[start]').count(), 0)
  await page.evaluate(() => localStorage.removeItem('fieldbook.language'))
  await page.reload()
  await visible('#guideText[lang=tr]')
  assert.equal(await page.inputValue('#siteLanguage'), 'tr')
  assert.equal(await page.getAttribute('#siteLanguage', 'aria-label'), 'Dil')
  console.log('Passed Turkish reader')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
