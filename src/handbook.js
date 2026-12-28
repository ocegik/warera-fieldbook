import { mountSupplyPlan } from './rookie/supply.js'
import { mountCheck, comparisons } from './guide-data.js'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import guides, { guideLanguage, loadGuides, preferGuides } from './guides.js'
import { searchText, searchable } from './i18n/messages.js'
import { languageName } from './guide-text.js'
import { questions } from './rookie/questions.js'
import { topics } from './guide-topics.js'
import { screen, focusView, interfaceGuide } from './screen-view.js'
import { tours, walkthrough } from './guide-screens.js'
import { siteName, $, put, esc } from './common.js'
import { get, save } from './api.js'

const subjects = {
  'First steps': ['Compass', '#54dfc2'],
  Combat: ['Swords', '#ff9186'],
  Industry: ['Factory', '#ffbd72'],
  Builds: ['Target', '#b5a2ff'],
  'Permanent war': ['Shield', '#84baff'],
  Countries: ['Globe', '#7bdbf6'],
  Reference: ['BookOpen', '#ced5e1']
}
// Starter cards, resume links and chapter navigation share the same order.
const starter = [
  [9, 'Your first session', 'pickaxe', '#ffbd54'],
  [11, 'Mission rewards', 'case1', '#8ecf72'],
  [12, 'Daily routine', 'bread', '#ffa25f'],
  [21, 'Gear up', 'helmet', '#74b7ff'],
  [22, 'Your first battle', 'tank', '#df907b']
]
// A plain-language goal precedes the illustrated steps. Keep the full notes below.
const starterGoals = {
  9: 'Start on the map. Follow the highlighted controls to make iron, check your inventory and claim your first mission reward.',
  11: 'Missions give you experience points (XP) to level up. Check which tasks overlap and claim the extra reward for finishing a set.',
  12: 'Check your three bars before each visit. Energy lets you work, Health lets you fight and Hunger lets you eat to recover Health.',
  21: 'Look at what you already own before buying gear. Check how long each piece will last, then choose ammunition and food for your fight.',
  22: 'Find the battle your country has marked. Check which side to join and when the next points for ground will be awarded.'
}
const featured = [
  [
    9,
    'New player guide',
    'Welcome to WarEra',
    'Learn to run a company, earn mission rewards and join your first battle in five short guides.',
    'dec-battlefield'
  ],
  [
    19,
    'Trading guide',
    'Learn the market',
    'Compare offers, check the available stock and price your first order.',
    'dec-exchange'
  ],
  [
    23,
    'Team play',
    'Find a military unit',
    'Compare units, find battle orders and learn how weekly leagues work.',
    'dec-fleet'
  ]
]
const browseOrder = [
  35, 36, 37, 38, 39, 40, 29, 30, 32, 31, 33, 34, 26, 19, 23, 9, 15, 22, 13, 21, 25, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 10, 14, 16, 17,
  18, 20, 24, 27, 28
]
const starterIds = starter.map(([n]) => n)
const readingOrder = [
  ...starterIds.map((n) => guides[n - 1]),
  ...[...guides.slice(8, 23), ...guides.slice(0, 8), ...guides.slice(23)].filter(
    (g) => !starterIds.includes(g.n)
  )
]

const duration = (g) => Math.ceil(g.md.split(/\s+/).length / 190) + ' min read'
const saved = () => get('fav', [])
const finished = () => get('completedGuides', [])
const checked = (g) => finished().includes(g.n)
const route = (group) => (group === 'Start' ? '#guides' : '#guides/' + encodeURIComponent(group))
const related = {
  'First steps': ['desk', 'Explore roles'],
  Combat: ['battles', 'View battles'],
  Industry: ['economy', 'Open companies'],
  Builds: ['planner', 'Open build planner'],
  'Permanent war': ['planner', 'Open build planner'],
  Countries: ['world', 'Compare countries'],
  Reference: ['newsfeed', 'Read the news']
}
export function createHandbook({ icon, paint, notify, modal, toolNames }) {
  const context = { icon, paint, modal }
  let slide = 0
  let lastGroup = 'All'
  let query = ''
  let libraryOffset = 0
  let returnTo = ''
  let layout = get('guideLayout') === 'list' ? 'list' : 'grid'

  const meta = (
    g
  ) => `<span class="topic" style="--topic:${subjects[g.group][1]}">${icon(subjects[g.group][0])}${g.group}</span>
    <span class="readingTime">${icon('Clock3')}${duration(g)}</span>`
  function bookmark(g, label = false) {
    const isSaved = saved().includes(g.n)
    const action = isSaved ? 'Remove from saved guides' : 'Save guide'
    return `<button class="saveGuide" data-save="${g.n}" aria-pressed="${isSaved}" title="${action}" aria-label="${action} · ${esc(topics[g.n][0])}" ${label ? 'id="fav"' : ''}>${icon('Bookmark')}${label ? (isSaved ? 'Saved' : 'Save guide') : ''}</button>`
  }
  function toggle(key, n) {
    const list = get(key, [])
    const add = !list.includes(n)
    if (!save(key, add ? [...list, n] : list.filter((id) => id !== n))) {
      notify('Storage unavailable. Enable site storage to save changes.')
      return false
    }
    return true
  }
  function bindSaves(redraw) {
    $('handbook')
      .querySelectorAll('[data-save]')
      .forEach((button) => {
        button.onclick = () => {
          const n = Number(button.dataset.save)
          if (!toggle('fav', n)) return
          notify(saved().includes(n) ? 'Guide saved on this device' : 'Removed from saved guides')
          if (redraw) {
            redraw()
            $('guideQuery').focus({ preventScroll: true })
          } else {
            button.outerHTML = bookmark(guides[n - 1], button.id === 'fav')
            bindSaves()
            paint()
            $('handbook').querySelector(`[data-save="${n}"]`).focus({ preventScroll: true })
          }
        }
      })
  }

  function firstSteps() {
    const done = starterIds.filter((n) => checked(guides[n - 1])).length
    const next = starterIds.find((n) => !checked(guides[n - 1]))
    return `<section class="starter" aria-labelledby="starterTitle">
      <div class="starterHeading">
        <h2 id="starterTitle">${icon('Route')}Your first steps</h2>
        <div class="pathProgress" aria-live="polite"><span><b>${done}</b> of ${starter.length} complete</span>
        <progress value="${done}" max="${starter.length}" aria-label="Starter guides complete"></progress></div>
      </div>
      <ol class="pathCards">${starter
        .map(([n, title, art, tint], i) => {
          const g = guides[n - 1]
          const done = checked(g)
          return `<li style="--tint:${tint}" class="${done ? 'done' : n === next ? 'upNext' : ''}">
          <a href="#guide/${n}"><span class="stepNumber">0${i + 1}</span>
          <img src="/items/${art}.png" alt="" width="86" height="86">
          <strong>${title}</strong><small>${done ? 'Completed' : icon('Clock3') + duration(g)}</small></a>
          <button data-check="${n}" aria-label="Mark ${title} complete" title="${done ? 'Mark incomplete' : 'Mark complete'}" aria-pressed="${done}">${icon('Check')}</button>
        </li>`
        })
        .join('')}</ol>
    </section>`
  }

  function feature() {
    const [n, label, title, description, image] = featured[slide]
    const next = starterIds.find((id) => !checked(guides[id - 1]))
    const started = starterIds.some((id) => checked(guides[id - 1]))
    const action = slide ? 'Read guide' : !next ? 'Browse guides' : started ? 'Continue' : 'Get started'
    const href = slide ? '#guide/' + n : next ? '#guide/' + next : route('All')
    put(
      'featureBody',
      `<img alt="" src="${screen(image)}" class="scene${slide}" fetchpriority="high">
      <div class="featureText"><div class="startHere">${icon(['ChevronsUp', 'TrendingUp', 'Shield'][slide])} ${label}<span></span></div>
      <h1>${title.replace('WarEra', '<em>WarEra</em>')}</h1><p>${description}</p>
      <div class="heroActions"><a class="btn" href="${href}">${action} ${icon('ArrowRight')}</a>
      <a href="#screens" class="ghost">${icon('CirclePlay')} Screen tour</a></div></div>`
    )
    $('feature')
      .querySelectorAll('[data-feature]')
      .forEach((button, i) => button.setAttribute('aria-pressed', String(slide === i)))
    paint()
  }
  function guideCard(g, i) {
    const [image, y] = tours[g.n]
    return `<div class="chapter"><a href="#guide/${g.n}">
      ${
        g.n === 29
          ? '<div class="cover supplyCover"><span class="newGuide">New guide</span><img src="/items/steel.png" alt=""><img src="/items/pickaxe.png" alt=""></div>'
          : `<div class="cover">${g.n >= 30 ? '<span class="newGuide">New guide</span>' : ''}<img src="${screen(image)}" alt="" style="object-position:50% ${y}%" loading="${i < 3 ? 'eager' : 'lazy'}"></div>`
      }
      <div class="chapterBody"><div class="chapterMeta">${meta(g)}</div><h3>${esc(topics[g.n][0])}</h3><p>${topics[g.n][1]}</p>
      ${checked(g) ? `<span class="readBadge">${icon('CircleCheck')} Completed</span>` : ''}
      </div></a>${bookmark(g)}</div>`
  }
  function library(arg) {
    const landing = !arg
    const group = landing ? 'Start' : ['Saved', ...Object.keys(subjects)].includes(arg) ? arg : 'All'
    const unfiltered = landing || group === 'All'
    if (landing && !returnTo) slide = 0
    if (lastGroup !== group || !returnTo) query = ''
    lastGroup = group
    const favorites = group === 'Saved'
    put(
      'handbook',
      `<div class="library">
      <div id="feature" role="region" aria-label="Featured guides" ${!landing ? 'hidden' : ''}>
        <div id="featureBody" aria-live="polite"></div>
        <div class="featureNav">
          ${featured.map((item, i) => `<button data-feature="${i}" aria-label="${item[2]}"></button>`).join('')}
          <button id="prevFeature" aria-label="Previous featured guide">${icon('ChevronLeft')}</button>
          <button id="nextFeature" aria-label="Next featured guide">${icon('ChevronRight')}</button>
        </div>
      </div>
      <div id="starterPath" ${!landing ? 'hidden' : ''}>${landing ? firstSteps() : ''}</div>
      <div class="guideShortcuts"><a href="#levels/5">${icon('ChevronsUp')} Reach level 5</a><a href="#levels/10">Level 10</a><a href="#levels/7">Production &amp; automation</a><a href="#combat">Plan a war build</a><a href="#log">Daily wealth</a></div>
      <div class="libraryBar">
        <h2>${icon(favorites ? 'Bookmark' : 'BookOpen')}${favorites ? 'Saved guides' : 'Guide library'} <span id="guideCount" aria-live="polite"></span></h2>
        <label class="guideSearch">${icon('Search')}<input type="search" id="guideQuery" value="${esc(query)}" placeholder="Search guides…" aria-label="Search guides"></label>
        <div class="layoutChoice"><button id="gridChoice" aria-label="Grid view" title="Grid view">${icon('LayoutGrid')}</button><button id="listChoice" aria-label="List view" title="List view">${icon('List')}</button></div>
      </div>
      <div class="subjects" role="group" aria-label="Guide topics">
      ${['All', ...Object.keys(subjects), 'Saved'].map((topic) => `<a href="${route(topic)}" ${(landing ? 'All' : group) === topic ? 'aria-current="page"' : ''}>${topic === 'Saved' ? icon('Bookmark') : ''}${topic === 'All' ? 'All guides' : topic}</a>`).join('')}
      </div>
      <div id="books"></div></div>`
    )
    const subjectsBar = $('handbook').querySelector('.subjects')
    const current = subjectsBar.querySelector('[aria-current]')
    subjectsBar.scrollLeft = current.offsetLeft - (subjectsBar.clientWidth - current.offsetWidth) / 2
    function draw() {
      const terms = searchText(query).trim().split(/\s+/)
      const ids = unfiltered ? browseOrder : guides.map((g) => g.n)
      const bookmarks = saved()
      const matches = ids
        .map((n) => guides[n - 1])
        .filter((g) => {
          if (favorites ? !bookmarks.includes(g.n) : !unfiltered && group !== g.group) return false
          const text =
            searchable([
              ...topics[g.n],
              g.title,
              g.group,
              ...walkthrough(g.n).flatMap((s) => s.slice(2, 4))
            ]) +
            ' ' +
            searchText(g.md) +
            ' ' +
            searchText(g.languages.get('en').md)
          return terms.every((term) => text.includes(term))
        })
      if (query.trim()) {
        const score = (g) =>
          terms.filter((term) => searchable([...topics[g.n], g.title]).includes(term)).length
        matches.sort((a, b) => score(b) - score(a))
      }
      $('guideCount').textContent = matches.length
      $('books').className = 'chapterGrid ' + layout
      for (const mode of ['grid', 'list'])
        $(mode + 'Choice').setAttribute('aria-pressed', String(layout === mode))
      const emptySaved = favorites && !saved().length
      put(
        'books',
        matches.map(guideCard).join('') ||
          `<div class="noGuides">
        ${icon(emptySaved ? 'Bookmark' : 'Search')}<h3>${emptySaved ? 'No saved guides yet' : 'No matching guides'}</h3>
        <p>${emptySaved ? 'Use the bookmark on any guide to keep it here on this device.' : 'Try fewer words or look in all topics.'}</p>
        <button id="resetLibrary">Show all guides</button></div>`
      )
      if ($('resetLibrary'))
        $('resetLibrary').onclick = () => {
          query = ''
          $('guideQuery').value = ''
          if (unfiltered) draw()
          else location.hash = 'guides'
        }
      bindSaves(favorites ? draw : null)
      paint()
    }
    $('guideQuery').oninput = (e) => {
      const firstTerm = !query && e.target.value
      query = e.target.value
      draw()
      if (landing && firstTerm) e.target.closest('.libraryBar').scrollIntoView({ block: 'start' })
    }
    for (const mode of ['grid', 'list'])
      $(mode + 'Choice').onclick = () => {
        layout = mode
        save('guideLayout', layout)
        draw()
      }
    const change = (n) => {
      slide = (n + featured.length) % featured.length
      feature()
    }
    $('prevFeature').onclick = () => change(slide - 1)
    $('nextFeature').onclick = () => change(slide + 1)
    $('feature')
      .querySelectorAll('[data-feature]')
      .forEach((b, i) => (b.onclick = () => change(i)))
    if (landing) {
      feature()
      $('starterPath').onclick = (e) => {
        const button = e.target.closest('[data-check]')
        if (!button || !toggle('completedGuides', Number(button.dataset.check))) return
        put('starterPath', firstSteps())
        feature()
        $('starterPath')
          .querySelector(`[data-check="${button.dataset.check}"]`)
          .focus({ preventScroll: true })
        draw()
      }
    }
    draw()
    if (returnTo === group) {
      const library = $('books')
      requestAnimationFrame(() => {
        if (library.isConnected && !$('handbook').hidden) window.scrollTo(0, libraryOffset)
      })
    }
    returnTo = ''
    $('handbook').querySelector('.library').onclick = (e) => {
      if (e.target.closest('a[href^="#guide/"]')) {
        returnTo = group
        libraryOffset = window.scrollY
      }
    }
  }

  function tour(n) {
    const steps = walkthrough(n)
    const panel = $('screenTour')
    const inGame = starterIds.includes(n)
      ? `<a class="gameLink" href="https://app.warera.io/" target="_blank" rel="noopener noreferrer">Open WarEra ${icon('ExternalLink')}</a>`
      : ''
    panel.innerHTML = `<div class="tourHeading"><h2>Step-by-step guide</h2>
      <div><span id="tourCount"></span><button id="backStep" aria-label="Previous step">${icon('ChevronLeft')}</button>
      <button id="nextStep" aria-label="Next step">${icon('ChevronRight')}</button></div></div>
      <div class="tourContent">
      <div class="stepList">${steps.map((s, i) => `<button data-step="${i}" aria-label="Step ${i + 1} · ${esc(s[2])}"><b>${i + 1}</b><span>${s[2]}</span></button>`).join('')}</div>
      <div><div id="stepDetail" aria-live="polite"></div>${inGame}</div></div>`
    let active = 0
    function show(i) {
      active = i
      const label = steps[i][2]
      $('tourCount').textContent = `${i + 1} / ${steps.length}`
      $('backStep').disabled = !i
      $('nextStep').disabled = i === steps.length - 1
      panel.querySelectorAll('[data-step]').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
      put('stepDetail', `<strong class="stepTitle">${i + 1}. ${label}</strong><div id="stepFocus"></div>`)
      focusView($('stepFocus'), steps[i], context)
    }
    panel.querySelectorAll('[data-step]').forEach((b, i) => (b.onclick = () => show(i)))
    $('backStep').onclick = () => show(active - 1)
    $('nextStep').onclick = () => show(active + 1)
    show(0)
  }
  function reader(arg) {
    const g = guides.find((g) => String(g.n) === arg)
    if (!returnTo) lastGroup = starterIds.includes(g?.n) ? 'Start' : 'All'
    if (!g) {
      put(
        'handbook',
        '<div class="noGuides"><h1>Guide unavailable</h1><a class="btn" href="#guides">Browse all guides</a></div>'
      )
      return
    }
    // Keep technical references in the source notes. Readers get playable links.
    const render = (md) =>
      DOMPurify.sanitize(
        marked.parse(
          md
            .replace(
              /\[([^\]]+)\]\(https:\/\/api2\.warera\.io\/trpc\/itemTrading\.getPrices\)/g,
              '[$1](#market)'
            )
            .replace(/^- \[[^\]]+\]\(https:\/\/api2\.warera\.io.*$\n?/gm, '')
            .replace('official public API data displays', 'displaying public game information')
            .replaceAll('configuration', 'ruleset')
        )
      )
        .replaceAll('<table>', '<div class="scroll" tabindex="0"><table>')
        .replaceAll('</table>', '</table></div>')
        .replace(/<p>\[\[(\w+)\]\]<\/p>/g, (_, k) => {
          if (k === 'supplyPlan') return '<div id="supplyPlan"></div>'
          const [route, title] = { war: ['planner', 'Build planner'], ledger: ['log', 'Daily wealth'] }[
            k
          ] || ['tools/' + k, toolNames[k]]
          return `<a class="btn" href="#${route}">Open ${title} ${icon('ArrowRight')}</a>`
        })
    const languages = [...g.available].sort()
    const relatedAnswers = questions.filter((q) => q.guide === g.n)
    const index = readingOrder.indexOf(g)
    const stage = starterIds.indexOf(g.n)
    const [tool, action] =
      {
        9: ['screens', 'Take the screen tour'],
        4: ['contracts', 'Compare payouts'],
        5: ['contracts', 'View contracts'],
        7: ['log', 'Compare daily wealth'],
        16: ['market', 'Compare goods'],
        19: ['market/concrete', 'Open concrete orders'],
        23: ['desk/mu', 'Find a unit'],
        24: ['desk/politics', 'Explore politics'],
        25: ['desk/government', 'View government'],
        29: ['tools/batch', 'Calculate a batch'],
        30: ['combat', 'Open combat'],
        31: ['log', 'Compare wealth'],
        32: ['planner', 'Plan your budget'],
        33: ['planner', 'Compare payouts'],
        34: ['combat', 'Try Mastery ranks'],
        36: ['combat', 'Open combat'],
        38: ['battles', 'View battles'],
        39: ['market/concrete', 'Open concrete orders'],
        40: ['desk/mu', 'Find a unit']
      }[g.n] || related[g.group]
    const neighbor = (other, forward) =>
      other
        ? `<a href="#guide/${other.n}"><small>${forward ? 'Next guide' : 'Previous guide'}</small>${esc(topics[other.n][0])}</a>`
        : '<span></span>'
    put(
      'handbook',
      `<div class="reader${g.n === 29 ? ' industryReader' : ''}">
      <div class="readerTop"><a href="${route(lastGroup)}">${icon('ArrowLeft')} ${lastGroup === 'Start' ? 'Start here' : lastGroup === 'All' ? 'All guides' : lastGroup === 'Saved' ? 'Saved guides' : lastGroup}</a>
      ${bookmark(g, true)}</div>
      <div class="chapterMeta">${meta(g)}<span>${stage < 0 ? 'Handbook · ' + (g.edition || '17 Dec 2026') : `Starter guide ${stage + 1} of ${starter.length}`}</span></div>
      <h1 id="guideTitle"></h1><div class="lead" id="guideIntro"></div>
      <div class="readerShortcuts">
        ${languages.length > 1 ? '<select id="guideLanguage" aria-label="Written guide language"></select>' : ''}
        <button data-jump="guideText">${icon('BookOpen')} Written guide</button>
        ${g.n === 29 ? `<button data-jump="supplyPlan">${icon('Calculator')} Plan supplies</button>` : ''}
      </div>
      <div id="screenTour"></div>
      ${stage < 0 ? '' : '<div class="starterFooter"><button id="finishStep"></button><a id="nextStarter"></a></div>'}
      <div id="gameCheck"></div><div class="readerBody">
      <div class="contents"><div id="personalGuide"></div><h2>In this guide</h2><div id="outline"></div>${stage < 0 ? '' : `<a href="#guide/28">${icon('BookOpen')} Glossary & quick fixes</a>`}<a href="#${tool}">${action} ${icon('ArrowRight')}</a>${comparisons(g.n)}</div>
      <article class="article"><div id="guideText"></div>
      ${relatedAnswers.length ? `<div class="relatedAnswers"><h3>Rookie questions</h3>${relatedAnswers.map((q) => `<a href="#rookie/${q.id}">${esc(q.title)} ${icon('ArrowRight')}</a>`).join('')}</div>` : ''}
      <details><summary>Sources & further reading</summary>${render(g.refs)}</details>
      <button id="completeGuide"></button>
      <div class="neighbors">${neighbor(readingOrder[index - 1], false)}${neighbor(readingOrder[index + 1], true)}</div>
      </article></div></div>`
    )
    function jumpTo(el) {
      el.tabIndex = -1
      el.focus({ preventScroll: true })
      el.scrollIntoView({ block: 'start' })
    }
    for (const button of $('handbook').querySelectorAll('[data-jump]')) {
      button.onclick = () => jumpTo($(button.dataset.jump))
    }
    function showText(language) {
      const { title, md } = g.languages.get(language)
      const [intro, ...rest] = md.split('\n\n')
      const goal = language === 'en' && starterGoals[g.n]
      const notice = {
        ar: 'ترجمة آلية روجعت جزئيًا. تُستخدم الفاصلة لفصل الآلاف والنقطة للفصل العشري. عند الشك راجع النص الإنجليزي.',
        it: 'Traduzione automatica con revisione parziale. La virgola separa le migliaia e il punto indica i decimali. In caso di dubbi consulta il testo inglese.',
        es: 'Traducción automática con revisión parcial. Si tienes dudas, consulta la versión en inglés.',
        fr: 'Traduction automatique partiellement relue. En cas de doute, consultez la version anglaise.',
        de: 'Maschinell übersetzt und teilweise geprüft. Im Zweifel gilt die englische Fassung.',
        tr: 'Bu çeviri yapay zekâ desteğiyle hazırlandı ve gözden geçirildi. Sayılarda virgül binlik, nokta ondalık ayırıcıdır. Emin değilseniz İngilizce metne bakın.'
      }[language]
      const supply = $('supplyPlan')
      $('guideTitle').textContent = language === 'en' ? topics[g.n][0] : title
      document.title = $('guideTitle').textContent + ' | ' + siteName
      put('guideIntro', render(goal || intro))
      put(
        'guideText',
        `<div class="writtenHead">${icon('BookOpen')} Written guide</div>${notice ? '<p class="translationNote">' + notice + '</p>' : ''}${render(goal ? md : rest.join('\n\n'))}`
      )
      for (const id of ['guideTitle', 'guideIntro', 'guideText', 'outline']) {
        $(id).lang = language
        $(id).dir = language === 'ar' ? 'rtl' : 'ltr'
      }
      if ($('supplyPlan')) {
        if (supply) $('supplyPlan').replaceWith(supply)
        else mountSupplyPlan($('supplyPlan'), icon)
      }
      // Controls keep the interface language even when the reader overrides the chapter.
      for (const control of $('guideText').querySelectorAll(':scope > :is(.writtenHead, #supplyPlan, .btn)')) {
        control.lang = document.documentElement.lang
        control.dir = document.documentElement.dir
      }
      $('outline').replaceChildren()
      for (const heading of $('guideText').querySelectorAll('h2')) {
        const jump = document.createElement('button')
        jump.textContent = heading.textContent
        jump.onclick = () => jumpTo(heading)
        $('outline').appendChild(jump)
      }
    }
    const preferred = guideLanguage()
    const current = g.languages.has(preferred) ? preferred : 'en'
    showText(current)
    const picker = $('guideLanguage')
    if (picker) {
      for (const code of languages) picker.add(new Option(languageName(code), code))
      picker.value = current
      picker.onchange = async () => {
        const language = picker.value
        try {
          await loadGuides(language)
        } catch {
          picker.value = $('guideTitle').lang
          notify('Could not load this language. Please try again.')
          return
        }
        if (!picker.isConnected || picker.value !== language) return
        preferGuides(language)
        save('guideLanguage', language)
        showText(language)
        paint()
      }
    }
    const mark = () => {
      $('completeGuide').setAttribute('aria-pressed', String(checked(g)))
      put(
        'completeGuide',
        icon(checked(g) ? 'CircleCheck' : 'Check') + (checked(g) ? 'Completed' : 'Mark as complete')
      )
      if (stage >= 0) {
        const next = starter
          .slice(stage + 1)
          .concat(starter.slice(0, stage))
          .find(([n]) => !checked(guides[n - 1]))
        $('finishStep').setAttribute('aria-pressed', String(checked(g)))
        put('finishStep', $('completeGuide').innerHTML)
        $('nextStarter').href = next ? '#guide/' + next[0] : '#guides'
        put('nextStarter', (next ? 'Next · ' + next[1] : 'Back to first steps') + icon('ArrowRight'))
      }
      paint()
    }
    $('completeGuide').onclick = () => {
      if (toggle('completedGuides', g.n)) mark()
    }
    if (stage >= 0) $('finishStep').onclick = $('completeGuide').onclick
    mark()
    tour(g.n)
    mountCheck($('gameCheck'), g.n, icon)
    paint()
    bindSaves()
  }
  return { library, reader, screens: () => interfaceGuide(context) }
}
