import { toolNavigation, playerTools } from './operations/navigation.js'
import { calculatorShortcuts, fillProduction } from './operations/calculators.js'
import { operations, planPlayer } from './operations/index.js'
import { records } from './operations/records.js'
import { searchText, searchable, t } from './i18n/messages.js'
import { levels } from './rookie/levels.js'
import { wealthPage } from './rookie/wealth.js'
import { quote } from './combat/pricing.js'
import { createAccount, myPlayer, myUnit, playerId } from './account.js'
import { personalTools, unitStrip } from './personal.js'
import { desks, switcher, roster, useUnit } from './desks/index.js'
import '@fontsource-variable/ibm-plex-sans/index.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles/base.css'
import './styles/console.css'
import './styles/loadout.css'
import './styles/desks.css'
import '@fontsource/barlow-condensed/700.css'
import './styles/fieldbook.css'
import { item, avatar, identity, flagImage } from './media.js'
import { loadout, fighters } from './dashboard/overview.js'
import { getEquipmentPrices, alternatives, historyChart } from './market.js'
import { codeFor, limits } from './planner/profile.js'
import { parseProfile, keys } from './planner/profile.js'
import {
  createIcons,
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  ListChecks,
  CircleHelp,
  Calculator,
  Compass,
  House,
  Route,
  ChevronsUp,
  ExternalLink,
  CirclePlay,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  LayoutGrid,
  List,
  Expand,
  CircleCheck,
  LayoutDashboard,
  Crosshair,
  Swords,
  Coins,
  Landmark,
  Users,
  Globe,
  Newspaper,
  ChartNoAxesCombined,
  Wrench,
  BookOpen,
  Search,
  RefreshCw,
  UserRoundPlus,
  Menu,
  ChevronRight,
  Star,
  Target,
  CalendarDays,
  Radio,
  Shield,
  Factory,
  TrendingUp,
  Wallet,
  MapPin,
  Activity,
  Bookmark,
  Check,
  X,
  Flame,
  Medal,
  BarChart3,
  Scale,
  ScrollText,
  Clock3,
  TriangleAlert,
  ArrowDownUp,
  HeartPulse,
  Utensils,
  Zap,
  MousePointerClick,
  ScanLine,
  Database
} from 'lucide'
import { orderForm } from './guide-data.js'
import { createHandbook } from './handbook.js'
import './styles/handbook.css'
import './styles/starter.css'
import './styles/rookie.css'
import '@fontsource/barlow-condensed/800.css'
import './styles/edition.css'
import './styles/training.css'
import './styles/reading.css'
import './styles/combat.css'
import './styles/progress.css'
import './styles/first-day.css'
import './styles/decisions.css'
import './styles/operations.css'
import { companyPicker } from './planner/companies.js'
import { firstDay } from './rookie/first-day.js'
import { combat, currentForecast, useIncome, simulatePlayer } from './combat/lab.js'
import { projectedSide } from './combat/model.js'
import { mountBatch } from './rookie/batch.js'
import { checklist, chapters } from './rookie/checklist.js'
import { dashboard, publicCompanies } from './rookie/dashboard.js'
import { hub } from './rookie/hub.js'
import { searchQuestions } from './rookie/questions.js'
import { products } from './rookie/model.js'
import DOMPurify from 'dompurify'
import guides from './guides.js'
import { topics } from './guide-topics.js'
import { recipes, links } from './seeds.js'
import { siteName, $, put, val, fmt, int, esc, tbl, num, fs, btn, res, check } from './common.js'
import { read, fetchGame as game, save, get, snapshot, clear } from './api.js'
import { tier, guns, names } from './solver.js'
const icons = {
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  ListChecks,
  CircleHelp,
  Calculator,
  Compass,
  House,
  Route,
  ChevronsUp,
  ExternalLink,
  CirclePlay,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  LayoutGrid,
  List,
  Expand,
  CircleCheck,
  LayoutDashboard,
  Crosshair,
  Swords,
  Coins,
  Landmark,
  Users,
  Globe,
  Newspaper,
  ChartNoAxesCombined,
  Wrench,
  BookOpen,
  Search,
  RefreshCw,
  UserRoundPlus,
  Menu,
  ChevronRight,
  Star,
  Target,
  CalendarDays,
  Radio,
  Shield,
  Factory,
  TrendingUp,
  Wallet,
  MapPin,
  Activity,
  Bookmark,
  Check,
  X,
  Flame,
  Medal,
  BarChart3,
  Scale,
  ScrollText,
  Clock3,
  TriangleAlert,
  ArrowDownUp,
  HeartPulse,
  Utensils,
  Zap,
  MousePointerClick,
  ScanLine,
  Database
}
const icon = (k) => '<i data-lucide="' + k.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase() + '"></i>',
  paint = () => createIcons({ icons, attrs: { 'stroke-width': 1.8 } })
const nav = {
  rookie: ['Start here', 'Compass'],
  'first-day': ['First day guide', 'CirclePlay'],
  levels: ['Level guides', 'ChevronsUp'],
  checklist: ['Rookie checklist', 'ListChecks'],
  faq: ['FAQs', 'CircleHelp'],
  ops: ['Tools', 'Target'],
  tools: ['Calculators', 'Calculator'],
  intel: ['Live intel', 'Radio'],
  combat: ['Combat simulator', 'Crosshair'],
  guides: ['Starter lessons', 'Route'],
  'guides/All': ['Guide library', 'BookOpen'],
  screens: ['Screen tour', 'ScanLine'],
  'guides/Saved': ['Saved guides', 'Bookmark'],
  players: ['Player lookup', 'Users'],
  home: ['War room', 'LayoutDashboard'],
  desk: ['Role sections', 'Landmark'],
  planner: ['Build planner', 'Crosshair'],
  battles: ['Battles', 'Swords'],
  contracts: ['Contracts', 'ScrollText'],
  market: ['Market', 'ChartNoAxesCombined'],
  economy: ['Companies', 'Factory'],
  log: ['Daily wealth', 'Wallet'],
  world: ['Countries', 'Globe'],
  rank: ['Rankings', 'Medal'],
  newsfeed: ['News', 'Newspaper'],
  about: ['About & credits', 'BookOpen']
}
const link = (route, label, cls = '') => '<a class="' + cls + '" href="#' + route + '">' + label + '</a>'
const tag = (t, cls = '') => '<span class="tag ' + cls + '">' + t + '</span>'
const head = (t, d = '') =>
  '<div class="heading"><h1>' + t + '</h1>' + (d ? '<p>' + d + '</p>' : '') + '</div>'
const card = (t, body, act = '', c = '') =>
  '<div class="card ' + c + '"><div class="cardtitle"><h2>' + t + '</h2>' + act + '</div>' + body + '</div>'
const refs = (r) => link('guide/' + r, 'Read guide ' + icon('BookOpen'), 'quiet')
const idOk = (s) => /^[a-f0-9]{24}$/.test(s)
const ext = (type, id, title) =>
  idOk(id)
    ? '<a class="accent" href="https://app.warera.io/' +
      type +
      '/' +
      id +
      '" target="_blank" rel="noopener noreferrer">' +
      esc(title) +
      '</a>'
    : ''
const pretty = (s) => esc((s || '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase()))
const short = (v) => Number(v).toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 })
const label = (k) =>
  ({ coca: 'Mysterious plant', cocain: 'Pill', case1: 'Case', case2: 'Elite case' })[k] || pretty(k)
const money = (v) => fmt(v, 5)
const ttl = 300000
function notify(t) {
  $('toast').textContent = t
  $('toast').hidden = false
  clearTimeout(notify.t)
  notify.t = setTimeout(() => ($('toast').hidden = true), 3500)
}
function modal(body) {
  put('dialog', '<button id="close" class="icon" aria-label="Close">' + icon('X') + '</button>' + body)
  $('close').onclick = () => $('dialog').close()
  $('dialog').showModal()
  paint()
}
const bind = (id, fn) => {
  if ($(id)) $(id).onclick = fn
}
const input = (id, fn) => ($(id).oninput = fn)
const on = (id, event, attr, fn) =>
  (typeof id === 'string' ? $(id) : id).addEventListener(event, (e) => {
    const t = e.target.closest('[' + attr + ']')
    if (t) fn(t.getAttribute(attr), t)
  })
const primary = ['rookie', 'guides/All', 'faq', 'ops', 'intel', 'combat']
put(
  'primary',
  primary.map((k) => link(k, k === 'guides/All' ? 'Guides' : k === 'combat' ? 'Combat' : nav[k][0])).join('')
)
$('sidebar').querySelector('nav').innerHTML = Object.entries(nav)
  .map(([k, [title, symbol]]) => link(k, icon(symbol) + title, primary.includes(k) ? 'compactLink' : ''))
  .join('')
document.addEventListener(
  'error',
  (e) => {
    if (e.target.matches?.('.portrait img,.bannerFlag img,.itemArt')) e.target.remove()
  },
  true
)
$('sidebar').append(document.querySelector('.playGame'))
put('lookup', icon('Search') + '<kbd>⌘ K</kbd>')
put('menu', '<span>More</span>' + icon('ChevronDown') + icon('Menu') + icon('X'))
put('sync', icon('RefreshCw') + ' Refresh')
const labs = (ids) => ids.map((k) => '<div class="lab card" id="' + k + '"></div>').join('')
put(
  'planner',
  '<div class="pageTitle"><div><small class="overline">Permanent war</small><h1>Build planner</h1></div><div class="pageActions">' +
    '<button id="importPlayer" class="btn"></button>' +
    btn('saveplan', 'Save build') +
    btn('openplan', 'My builds') +
    '</div></div><div class="paneSwitch"><button data-pane-target="results">Loadout & results</button><button data-pane-target="inputs">Edit inputs</button></div><div class="dataLine"><b><span id="buildSource">Example</span> · <span id="buildLevel">L26 · 2 companies</span></b><span>Goods <span class="asof">snapshot · 17 Dec 2026 · 11:12 UTC</span> · <span class="gearStamp">Gear sample · 17 Dec 2026</span></span></div>' +
    labs(['war'])
)
const toolNames = {
  batch: 'First batch',
  rate: 'Bounty payout',
  shot: 'Damage & HP',
  tool: 'Hammer value',
  hire: 'Hiring',
  upgrade: 'Upgrade payback',
  build: 'Skill chart',
  market: 'Production value',
  live: 'Live rates',
  news: 'Patch check'
}
const calcGroups = [
  ['Production', ['batch', 'upgrade', 'hire', 'tool']],
  ['Combat', ['rate', 'shot', 'build']],
  ['Market', ['market', 'live', 'news']]
]
put(
  'toolkit',
  `<div class="calcHead"><h1>Calculators</h1>

<select class="calcPicker" aria-label="Calculators">${calcGroups
    .map(
      ([name, ids]) =>
        `<optgroup label="${name}">${ids.map((k) => `<option value="${k}">${toolNames[k]}</option>`).join('')}</optgroup>`
    )
    .join('')}</select></div>
<div class="calcLayout"><div class="calcList">${calcGroups
    .map(([name, ids]) => `<h3>${name}</h3>${ids.map((k) => link('tools/' + k, toolNames[k])).join('')}`)
    .join('')}</div>
<div class="calcBody">${labs(Object.keys(toolNames))}</div></div>`
)
$('toolkit').querySelector('select').onchange = (e) => (location.hash = 'tools/' + e.target.value)
const planner = await import('./planner.js')
await import('./calculators.js')
mountBatch(label, icon)
const explanations = {
  rate: 'Enter costs and income for the same fight. Check what share of your damage qualifies for payment before relying on a bounty.',
  shot: 'Enter your combat stats and how many times you plan to attack. The estimate includes misses, critical hits and dodges.',
  tool: 'Compare both tools over the same remaining work hours. PP means production points. Value each point after paying for the ingredients you need.',
  hire: 'Compare the coins your whole company keeps each day after wages and materials. Include the cost of finding the worker and opening a slot.',
  upgrade:
    'Enter the extra production points (PP) the upgrade adds each day. Uptime is the share of the day the company can produce before storage fills.',
  build:
    'Choose a level from 26 to 50 to see an example allocation of skill points (SP). Compare it with your current skills before considering a reset.',
  market:
    'Compare the coins per production point (PP) when you buy ingredients with the return when you make everything yourself. Wages and fees still come out of your earnings.'
}
for (const [id, text] of Object.entries(explanations))
  $(id)
    .querySelector('h3')
    .insertAdjacentHTML('afterend', '<p class="explanation">' + text + '</p>')
const { prices, run, setSkill, updatePrices } = planner
let state = { countries: [], country: {}, regions: {}, battles: [], offers: [], won: [], errors: [] },
  path = '',
  arg = '',
  generation = 0
const handbook = createHandbook({ icon, paint, notify, modal, toolNames })
function find() {
  modal(
    '<h2>Search ' +
      siteName +
      '</h2><input id="find" type="search" placeholder="Try armor, markets or Mastery" aria-label="Search"><div id="found"></div>'
  )
  const draw = () => {
    let q = searchText($('find').value).trim()
    let pages = Object.entries(nav)
      .filter(([k, [t]]) => searchable([k, t]).includes(q))
      .map(([k, [t, i]]) => link(k, icon(i) + t))
    pages.push(
      ...['mu', 'government', 'politics', 'economy', 'writers']
        .filter((k) => k.includes(q))
        .map((k) => link('desk/' + k, icon('Landmark') + pretty(k) + ' section'))
    )
    if (q) {
      for (const level of [5, 7, 10, 15, 20, 50, 70]) {
        if (
          (
            'level ' +
            level +
            ' lvl ' +
            level +
            ' missions xp leveling' +
            (level === 7 ? ' production points automation automated engine' : '')
          ).includes(q)
        )
          pages.push(link('levels/' + level, icon('ChevronsUp') + 'Reach level ' + level))
      }
      for (const [id, , symbol, title, help] of playerTools)
        if (searchable([title, help]).includes(q)) pages.push(link(id, icon(symbol) + title))
      for (const [id, name] of Object.entries(toolNames))
        if (searchable([name, id === 'batch' ? 'steel iron recipe production' : '']).includes(q))
          pages.push(link('tools/' + id, icon('Calculator') + name))
      chapters.forEach((chapter, i) => {
        if (searchable([chapter.title, ...chapter.tasks.map((t) => t[2])]).includes(q))
          pages.push(link('checklist/' + (i + 1), icon('ListChecks') + chapter.title))
      })
    }
    let books = guides
      .filter((c) =>
        (
          searchable([...topics[c.n], c.title]) +
          ' ' +
          searchText(c.md) +
          ' ' +
          searchText(c.languages.get('en').md)
        ).includes(q)
      )
      .sort((a, b) => Number(searchText(b.title).includes(q)) - Number(searchText(a.title).includes(q)))
      .map((c) => link('guide/' + c.n, icon('BookOpen') + esc(topics[c.n][0])))
    const rookieHits = q
      ? searchQuestions(q)
          .slice(0, 6)
          .map((x) => link('rookie/' + x.id, icon('Compass') + esc(x.title)))
      : []
    put('found', pages.concat(rookieHits, books).join('') || '<p>No match. Try a shorter term.</p>')
    paint()
  }
  input('find', draw)
  draw()
  $('find').focus()
}
bind('lookup', find)
document.onkeydown = (e) => {
  if (path === 'first-day') return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    setMenu(false)
    if (!$('dialog').open) find()
  }
}
function setMenu(open) {
  $('sidebar').classList.toggle('open', open)
  $('menu').setAttribute('aria-expanded', String(open))
}
bind('menu', () => setMenu(!$('sidebar').classList.contains('open')))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('sidebar').classList.contains('open')) {
    setMenu(false)
    $('menu').focus()
  }
})
document.addEventListener('click', (e) => {
  const anchor = e.target.closest('a')
  if (anchor && !anchor.target) $('dialog').close()
  // Return to the start when the current section is selected again.
  if (anchor?.hash === location.hash && ['guides', 'rookie', 'players', 'faq', 'checklist'].includes(path)) {
    navigate()
  }
  if (e.target.closest('a') || !e.target.closest('#sidebar,#menu')) setMenu(false)
})
function country(id) {
  return state.country[id] || {}
}
const flag = (c) =>
  c?.code && /^[a-z]{2}$/i.test(c.code)
    ? String.fromCodePoint(
        ...c.code
          .toUpperCase()
          .split('')
          .map((ch) => 127397 + ch.charCodeAt(0))
      )
    : '⚑'
function nation(id, asLink = false) {
  let c = country(id)
  let t = '<span class="flag">' + flagImage(c, flag(c)) + '</span> ' + esc(c.name || 'Unknown country')
  return asLink ? link('world/' + id, t) : t
}
const dataNote = () =>
  state.errors.length
    ? '<p class="warning">Couldn’t update ' +
      state.errors.join(', ') +
      '. Check the dates on example prices or refresh to try again.</p>'
    : ''
const guideIcon = {
  'Permanent war': 'Crosshair',
  Combat: 'Shield',
  'First steps': 'BookOpen',
  Industry: 'Factory',
  Countries: 'Globe',
  Builds: 'Target',
  Reference: 'Bookmark'
}
function guideCard(g) {
  return link(
    'guide/' + g.n,
    '<div class="bookicon">' +
      icon(guideIcon[g.group]) +
      '</div><div><small>' +
      g.group +
      ' · ' +
      Math.ceil(g.md.split(/\s+/).length / 190) +
      ' min</small><h3>' +
      esc(topics[g.n][0]) +
      '</h3></div>' +
      icon('ChevronRight'),
    'book'
  )
}
function sides(b) {
  return ['attacker', 'defender'].map((k) => {
    let x = { ...b[k], ...b.currentRound?.[k] }
    let pool = Math.max(0, x.moneyPool || 0),
      active = pool > 0 && x.moneyPer1kDamages > 0 && Date.parse(x.bountyEffectiveAt) <= Date.now()
    return {
      ...x,
      bid: b._id,
      side: k,
      pool,
      rate: active ? x.moneyPer1kDamages * 1000 : 0,
      damage: x.damages || 0
    }
  })
}
function bounties() {
  return state.battles
    .flatMap(sides)
    .filter((s) => s.rate > 0)
    .sort((a, b) => b.rate - a.rate)
}
const updateShortcuts = calculatorShortcuts({ planner, label, state })
function updateBountyChoices() {
  const selector = $('frontQuote')
  const fronts = state.battles
    .filter((b) => b.currentRound?.isActive !== false)
    .flatMap(sides)
    .filter((s) => s.country && s.rate > 0 && Number.isFinite(s.rate) && Number.isFinite(s.pool))
    .sort((a, b) => b.rate - a.rate)
  selector.replaceChildren(new Option(fronts.length ? 'Use a funded side…' : 'No funded sides available', ''))
  for (const [i, s] of fronts.entries()) {
    const battle = state.battles.find((b) => b._id === s.bid)
    const region = state.regions[battle.defender?.region]?.name || s.bid.slice(-6)
    selector.add(
      new Option(
        (state.country[s.country]?.name || 'Country') +
          ' · ' +
          s.side +
          ' · ' +
          region +
          ' · ' +
          fmt(s.rate) +
          ' G/M · ' +
          fmt(s.pool) +
          ' G left',
        i + 1
      )
    )
  }
  updateShortcuts(fronts)
  const checked = state.battleTime?.slice(0, 16).replace('T', ' ')
  selector.onchange = () => {
    const side = fronts[selector.selectedIndex - 1]
    if (!side) return
    $('bountyRate').value = side.rate
    $('pool').value = side.pool
    $('personal').value = $('bountyShare').value = 0
    $('quoteTime').textContent =
      'Copied ' + selector.selectedOptions[0].text + ' · ' + checked + ' UTC. Select again to update.'
    markCustom()
    run()
  }
}
for (const field of ['pool', 'bountyRate'])
  $(field).oninput = () => {
    $('frontQuote').selectedIndex = 0
    put('quoteTime', '')
  }
function fightrow(b, details = false) {
  let [a, d] = sides(b),
    r = b.currentRound || {},
    share = (100 * a.damage) / (a.damage + d.damage || 1),
    p = Math.max(a.rate, d.rate)
  return (
    '<a href="#battle/' +
    b._id +
    '" class="fight"><div class="between"><b>' +
    (a.tournamentTeam ? 'Tournament · Team ' + esc(a.tournamentTeam.slice(-5)) : nation(a.country)) +
    (a.muOrders?.includes(myUnit()?.id) ? ' <em>MU order</em>' : '') +
    '</b><small>VS</small><b>' +
    (d.tournamentTeam ? 'Team ' + esc(d.tournamentTeam.slice(-5)) : nation(d.country)) +
    (d.muOrders?.includes(myUnit()?.id) ? ' <em>MU order</em>' : '') +
    '</b></div><div class="track"><span style="width:' +
    share +
    '%"></span></div><div class="between"><small>' +
    short(a.damage) +
    '</small><small>Round ' +
    (r.number || 1) +
    (p ? ' <em>· ' + fmt(p, 1).replace(/\.0$/, '') + '/M</em>' : '') +
    '</small><small>' +
    short(d.damage) +
    '</small></div>' +
    (details
      ? '<div class="between"><small>' +
        pretty(b.type) +
        ' · ' +
        esc(state.regions[b.defender.region]?.name || 'Region') +
        '</small><small>Ground ' +
        (a.points || 0) +
        ' / ' +
        (d.points || 0) +
        '</small></div>'
      : '') +
    '</a>'
  )
}
function metrics(items) {
  return (
    '<div class="metrics">' +
    items
      .map(
        ([i, t, n, d]) =>
          '<div class="metric"><span>' +
          icon(i) +
          t +
          '</span><strong>' +
          n +
          '</strong><small>' +
          d +
          '</small></div>'
      )
      .join('') +
    '</div>'
  )
}
function goods() {
  return products(prices)
}
function showKit() {
  if (path !== 'home') return
  loadout($('quickKit'), planner.latestKit, $('buildSource').textContent, $('lv').value, icon)
  paint()
}
document.addEventListener('fieldbook:kit', showKit)
function intel() {
  const loading = !state.loaded
  const missing = state.errors.includes('Battles')
  const fronts = state.battles.slice().sort((a, b) => {
    const damage = (battle) => sides(battle).reduce((sum, side) => sum + side.damage, 0)
    return damage(b) - damage(a)
  })
  const wait = '<p>Checking WarEra…</p>'
  const watch = ['iron', 'steel', 'concrete', 'bread', 'ammo', 'steak']
  const pricesList = watch
    .map((code) =>
      link(
        'market/' + code,
        item(code) + label(code) + '<b>' + fmt(prices[code], 4) + '</b>' + icon('ChevronRight'),
        'watchPrice'
      )
    )
    .join('')
  const payout = bounties()
    .slice(0, 4)
    .map((side) => {
      const battle = fronts.find((b) => b._id === side.bid)
      const region = state.regions[battle?.defender?.region]?.name
      return link(
        'battle/' + side.bid,
        nation(side.country) +
          '<span>' +
          pretty(side.side) +
          (region ? ' · ' + esc(region) : '') +
          ' · ' +
          fmt(side.pool) +
          ' coins left</span><b>' +
          fmt(side.rate) +
          ' coins / million</b>' +
          icon('ChevronRight'),
        'watchPrice'
      )
    })
    .join('')
  put(
    'view',
    `<div class="intelPage">
    <div class="eyebrow"><i></i>WarEra world</div>
    ${head('Live intel', 'Check what supplies cost and where players are fighting. Refresh for the latest numbers before you spend coins or Health.')}
    <div class="intelLinks">${[
      ['ops/fronts', 'Battle finder'],
      ['home', 'Battle map'],
      ['players', 'Player lookup'],
      ['world', 'Countries'],
      ['rank', 'Rankings'],
      ['newsfeed', 'News']
    ]
      .map(([r, t]) => link(r, t + icon('ArrowUpRight')))
      .join('')}</div>
    <div data-unit-strip></div>
    <div class="intelColumns"><section>
      <h2>Active battles</h2><p>Top three by damage this round. Open a front to check each side’s orders.</p>
      ${
        loading
          ? wait
          : missing
            ? '<p>Battle details are unavailable. Try refreshing in a minute.</p>'
            : fronts
                .slice(0, 3)
                .map((x) => fightrow(x, true))
                .join('') || '<p>No active battles right now.</p>'
      }
      ${link('battles', 'All battles ' + icon('ArrowRight'), 'accent')}
    </section><section>
      <h2>Supply prices</h2><p>Coins per item. Select an item to compare buy and sell orders.</p>
      ${loading ? wait : state.livePrice ? pricesList : '<p>Current prices are unavailable. The market page has dated examples for planning.</p>'}
      ${link('market', 'Open market ' + icon('ArrowRight'), 'accent')}
    </section></div>
    <section><h2>Open bounties</h2><p>Highest rates per million eligible damage. Check the remaining pool and your side before fighting.</p>
      ${loading ? wait : missing ? '<p>Current bounties are unavailable.</p>' : payout || '<p>No funded sides found.</p>'}
      ${link('contracts', 'Compare contracts ' + icon('ArrowRight'), 'accent')}
    </section>
  </div>`
  )
}
function home() {
  const rates = bounties(),
    top = goods()
  const damage = (b) => sides(b).reduce((s, i) => s + i.damage, 0)
  const fronts = state.battles.slice().sort((a, b) => damage(b) - damage(a))
  const loading = !state.loaded
  const unavailable = loading || state.errors.includes('Battles')
  const waits = '<p>Connecting to WarEra…</p>'
  const more = (route, t) => link(route, t + icon('ChevronRight'), 'quiet')
  const stat = (i, title, value, route) =>
    link(route, icon(i) + '<span>' + title + '</span><b>' + value + '</b>', 'intelStat')
  put(
    'home',
    `
    <div class="roomTop">
      <h1>War room</h1>${switcher('war', icon)}
    </div>
    <div class="intelBar">
      ${stat('Swords', 'Active battles', unavailable ? '—' : fronts.length, 'battles')}
      ${stat('Target', 'Paying sides', unavailable ? '—' : rates.length, 'contracts')}
      ${stat('Coins', 'Best bounty', rates.length ? fmt(rates[0].rate, 1).replace(/\.0$/, '') + '<small> / M</small>' : '—', 'contracts')}
      ${stat('Factory', 'Best coins / PP', item(top[0].k) + fmt(top[0].v, 4), 'market/' + top[0].k)}
    </div>
    ${dataNote()}
    <div data-unit-strip></div>
    <div class="commandGrid">
      <section class="card radar">
        <div class="between"><h2>${icon('ScanLine')} Battle radar</h2>
        <select id="mapFilter" aria-label="Mapped battles"><option value="all">All fronts</option><option value="paid">Bounties</option></select></div>
        <div id="map"></div>
      </section>
      <section class="card" id="quickKit"><p>Calculating loadout…</p></section>
    </div>
    <div class="dispatch">
    ${card(
      icon('Swords') + 'Live battles',
      loading
        ? waits
        : fronts
            .slice(0, 3)
            .map((f) => fightrow(f))
            .join('') || '<p>No active battles available.</p>',
      more('battles', 'View all')
    )}
    ${card(icon('Medal') + 'Top fighters', '<small>Weekly damage</small><div id="fighters">' + waits + '</div>', more('rank', 'Rankings'))}
    ${card(
      icon('Factory') + 'Production',
      '<small>Coins per PP' +
        (state.livePrice ? '' : ' · snapshot') +
        '</small>' +
        top
          .slice(0, 5)
          .map((x) =>
            link(
              'market/' + x.k,
              '<div class="good">' +
                item(x.k) +
                label(x.k) +
                '</div><span class="mono">' +
                fmt(x.v, 4) +
                '</span>',
              'priceRow'
            )
          )
          .join(''),
      more('market', 'Market')
    )}
    </div>
    <div class="between sectionTitle"><h2>Field guides</h2>${more('guides/All', `All ${guides.length} guides`)}</div>
    <div class="books">${[2, 4, 6, 9].map((i) => guideCard(guides[i - 1])).join('')}</div>
  `
  )
  const map = $('map')
  import('./dashboard/map.js')
    .then(({ mountMap }) => {
      if (map.isConnected && path === 'home')
        mountMap(map, state.regions, fronts, country, sides, nation, loading)
    })
    .catch(() => {
      map.textContent = 'Map unavailable. Use the live battle list below.'
    })
  fighters($('fighters'), short)
  if (!$('answer').textContent) run()
  else showKit()
}
const rows = (cols, arr) => (arr.length ? tbl(cols, arr) : '<p>No results for this selection.</p>')
const field = (k, h) => '<input type="search" id="' + k + '" aria-label="' + h + '" placeholder="' + h + '">'
const select = (k, list, cur) =>
  '<select aria-label="' +
  k +
  '" id="' +
  k +
  '">' +
  list
    .map(
      ([id, t]) =>
        '<option value="' + esc(id) + '" ' + (id === cur ? 'selected' : '') + '>' + esc(t) + '</option>'
    )
    .join('') +
  '</select>'
const options = (items) => items.map((x) => [x, x])
const choose = (k, cur) =>
  select(
    k,
    state.countries
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((x) => [x._id, x.name]),
    cur
  )
const poolTable = () =>
  rows(
    ['Side', 'Bounty / M', 'Remaining', 'Max funded damage', ''],
    bounties().map((x) => [
      nation(x.country) + ' · ' + x.side,
      fmt(x.rate),
      fmt(x.pool),
      int((x.pool * 1e6) / x.rate),
      link('battle/' + x.bid, 'Battle', 'accent')
    ])
  )
function frontEstimates() {
  const { kit, name, window } = currentForecast(planner)
  if (!$('simFronts')) return
  if (!kit) return put('simFronts', link('combat', 'Check your combat budget to compare fronts →', 'accent'))
  const fronts = state.battles.filter(
    (b) => b.attacker?.country && b.defender?.country && b.currentRound?.isActive !== false
  )
  if (!fronts.length) return
  put(
    'simFronts',
    `<section class="simBox">
    <div class="simTitle"><h2>${icon('Crosshair')} Fronts for ${esc(name)}</h2>${link('combat', 'Edit build →', 'accent')}</div>
    <div class="simInset"><div class="row wrap"><b>${window} · ${int(kit.damage)} damage · ${fmt(kit.spent)} G cost</b>
      <label>Eligible % ${num('simShare', 100, 0, 100, 1, 'Eligible damage percent')}</label>
      <select id="simSort" aria-label="Rank battle sides"><option value="net">Highest payout</option><option value="swing">Largest shift</option><option value="orders">My orders</option></select></div>
      <div id="simRanked"></div><p>Top five country sides. Gross payout assumes your eligible share settles first, capped by the remaining pool. Net subtracts this build’s combat costs. Shift is the change in damage share in percentage points. Check bonuses, timers, caps and eligibility in game.</p></div></section>`
  )
  const rank = () => {
    if (!$('simShare').checkValidity()) return put('simRanked', 'Use a percentage from 0 to 100.')
    const sort = $('simSort').value
    const list = fronts
      .flatMap((b) => {
        const pair = sides(b)
        return pair.map((s, i) => ({
          ...s,
          ...projectedSide(s, pair[1 - i], kit, val('simShare')),
          ordered: s.muOrders?.includes(myUnit()?.id) || s.countryOrders?.includes(myPlayer()?.country),
          region: state.regions[b.defender.region]?.name || 'Battle'
        }))
      })
      .filter((s) => sort !== 'orders' || s.ordered)
      .sort((a, b) => (sort === 'swing' ? b.swing - a.swing : b.pay - a.pay || b.swing - a.swing))
    put(
      'simRanked',
      list
        .slice(0, 5)
        .map(
          (s) =>
            `<a class="simFront" href="#battle/${s.bid}"><b>${nation(s.country)} ${s.ordered ? ' · Order' : ''}</b><span>${esc(s.region)} · ${pretty(s.side)}</span><span>+${fmt(s.swing, 3)} pp</span><span>${s.rate ? fmt(s.pay) + ' G pay' : 'Unfunded'}</span><strong class="${s.net >= 0 ? 'gain' : 'loss'}">${fmt(s.net)} G net</strong></a>`
        )
        .join('') || '<p>No country fronts match your saved player or unit orders.</p>'
    )
  }
  input('simSort', rank)
  input('simShare', rank)
  rank()
}
function battles() {
  put(
    'view',
    head('Battle radar', 'Choose a front to see the live round, orders, bounty and top contributors.') +
      dataNote() +
      '<div class="opsLinks"><a href="#ops/fronts">Battle finder →</a></div><div data-unit-strip></div><div id="simFronts"></div><div class="row wrap">' +
      field('bf', 'Country or region') +
      select('mode', options(['Most damage', 'Highest bounty', 'Closest ground', 'Newest'])) +
      check('paidOnly', 'Bounties only') +
      (myUnit() ? check('muOnly', 'My MU orders') : '') +
      '</div><div id="matches" class="books"></div>'
  )
  function draw() {
    let q = $('bf').value.toLowerCase(),
      s = $('mode').value
    let a = state.battles.filter(
      (b) =>
        (
          sides(b)
            .map((x) => country(x.country).name)
            .join(' ') +
          ' ' +
          (state.regions[b.defender.region]?.name || '')
        )
          .toLowerCase()
          .includes(q) &&
        (!$('paidOnly').checked || sides(b).some((x) => x.rate)) &&
        (!$('muOnly')?.checked || sides(b).some((x) => x.muOrders?.includes(myUnit()?.id)))
    )
    function score(b) {
      let [x, y] = sides(b)
      return s === 'Newest'
        ? Date.parse(b.createdAt)
        : s === 'Closest ground'
          ? -Math.abs(x.points - y.points)
          : s === 'Highest bounty'
            ? Math.max(x.rate, y.rate)
            : x.damage + y.damage
    }
    put(
      'matches',
      a
        .sort((a, b) => score(b) - score(a))
        .map((b) => '<div class="card">' + fightrow(b, true) + '</div>')
        .join('') || '<p>No matching battles.</p>'
    )
  }
  frontEstimates()
  if ($('muOnly')) input('muOnly', draw)
  for (let k of ['bf', 'mode', 'paidOnly']) input(k, draw)
  draw()
}
const lite = (id) => game('user.getUserLite', { userId: id }, ttl)
async function rankings(target, endpoint, query) {
  const box = $(target)
  if (!box) return
  box.innerHTML = '<small>Loading standings…</small>'
  try {
    let a = (await game(endpoint, query)).items.slice(0, 10)
    const built = await Promise.all(
      a.map(async (x) => {
        let name = 'Name unavailable'
        try {
          if (x.user) name = link('players/' + x.user, identity(await lite(x.user)), 'accent')
          else if (x.mu)
            name = link('mu/' + x.mu, identity(await game('mu.getById', { muId: x.mu }, ttl)), 'accent')
          else if (x.country) name = nation(x.country, true)
        } catch {}
        return [x.rank, name, int(x.value), item(x.lootItem?.code) + esc(x.lootItem?.code || x.tier || '—')]
      })
    )
    box.innerHTML = rows(['Rank', 'Name', 'Score', 'Tier / loot'], built)
  } catch (e) {
    box.textContent = 'Rankings are unavailable right now.'
  }
}
async function battle() {
  const id = arg,
    gen = generation
  if (!idOk(id)) return battles()
  let b = state.battles.find((x) => x._id === id) || (await game('battle.getById', { battleId: id }, 15000))
  if (gen !== generation) return
  const r = b.currentRound || {},
    s = sides(b),
    reg = state.regions[b.defender.region]
  put(
    'view',
    head(
      reg?.name || 'Battle details',
      pretty(b.type) + ' · ' + (b.isActive ? 'Active' : 'Ended') + ' · ' + ext('battle', id, 'Open in WarEra')
    ) +
      card(
        'Round ' + (r.number || 1),
        fightrow(b) +
          tbl(
            ['Side', 'Ground', 'Rounds won', 'Orders', 'Bounty / M', 'Remaining'],
            s.map((x) => [
              nation(x.country, true),
              x.points ?? 0,
              x.wonRoundsCount ?? 0,
              (x.countryOrders?.length || 0) + ' national · ' + (x.muOrders?.length || 0) + ' MU',
              x.rate ? fmt(x.rate) : x.pool ? 'Check cooldown' : '—',
              fmt(x.pool)
            ])
          ) +
          '<div class="row wrap">' +
          s
            .map((x) =>
              x.rate
                ? '<button data-pay="' +
                  x.rate +
                  '" data-pool="' +
                  x.pool +
                  '">Test ' +
                  fmt(x.rate) +
                  ' / M</button>'
                : ''
            )
            .join('') +
          refs(22) +
          '</div>',
        tag('Next tick · ' + (r.live?.actualTickPoints ?? '—') + ' ground')
      ) +
      card(
        'Battle rankings',
        '<div class="row wrap">' +
          select('entity', options(['user', 'mu', 'country', 'alliance'])) +
          select('unit', options(['damage', 'points', 'money'])) +
          select('side', options(['merged', 'attacker', 'defender'])) +
          '</div><div id="leaders"></div>'
      ) +
      card(
        'Last reported hits',
        rows(
          ['Time UTC', 'Side', 'Weapon', 'Damage', 'Result'],
          s
            .flatMap((x) => (x.lastHits || []).map((h) => ({ ...h, c: x.country })))
            .sort((a, b) => Date.parse(b.hitAt) - Date.parse(a.hitAt))
            .map((h) => [
              esc(h.hitAt?.slice(11, 19)),
              nation(h.c),
              item(h.weapon?.code) + pretty(h.weapon?.code || 'Unarmed'),
              int(h.damages),
              h.isMissed ? 'Miss' : h.isCriticalHit ? 'Critical' : 'Hit'
            ])
        )
      )
  )
  let board = () =>
    rankings('leaders', 'battleRanking.getRanking', {
      battleId: id,
      type: $('entity').value,
      dataType: $('unit').value,
      side: $('side').value,
      limit: 10
    })
  for (let k of ['entity', 'unit', 'side']) input(k, board)
  board()
}
on($('view'), 'click', 'data-pay', (v, t) => {
  planner.showPane('inputs')
  $('payments').open = true
  $('bountyRate').value = Number(v)
  $('pool').value = Number(t.dataset.pool)
  $('bountyShare').value = 0
  $('personal').value = 0
  run()
  location.hash = 'planner'
  setTimeout(() => $('payments').scrollIntoView(), 100)
  notify('Bounty loaded. Enter eligible share and personal cap.')
})
function contracts() {
  let v = state.won.map((x) => x.currentPerK * 1000).sort((a, b) => a - b),
    n = v.length
  function auction(a) {
    return rows(
      ['Paying country', 'Target', 'Coins / M', 'Payout', 'Bids', 'Expires UTC', ''],
      a.map((x) => [
        nation(x.country),
        short(x.minimumDamage),
        fmt(x.currentPerK * 1000),
        fmt(x.currentPayout ?? x.budget),
        x.bids?.length || 0,
        esc(x.expiresAt?.slice(5, 16).replace('T', ' ')),
        link('battle/' + x.battle, 'Inspect', 'accent')
      ])
    )
  }
  put(
    'view',
    head(
      'Contracts & bounties',
      'Compare payment per million. Auction wins do not establish completed payouts.'
    ) +
      dataNote() +
      metrics([
        ['ScrollText', 'Open auctions', state.offers.length, 'Latest 50'],
        [
          'Coins',
          'Median winning bid',
          n ? fmt((v[(n - 1) >> 1] + v[n >> 1]) / 2) : '—',
          'Per million · ' + n + ' bids'
        ],
        ['Target', 'Funded sides', bounties().length, 'Open to competition'],
        ['Shield', 'Acceptance fee', '10%', 'MU treasury']
      ]) +
      card(
        'Can the unit finish?',
        fs([
          ['dm', 'Target in millions', 5],
          ['earned', 'Credited millions', 1.8],
          ['minutes', 'Minutes left', 8, 1],
          ['rate2', 'Coins per million', 50],
          ['my', 'My final damage in M', 0.4],
          ['fee', 'My extra cost', 15]
        ]) + '<div id="paycalc"></div>',
        refs(5)
      ) +
      card('Live auctions', auction(state.offers)) +
      card('Open bounties', poolTable(), refs(4)) +
      card('Recent winning bids', auction(state.won))
  )
  let draw = () => {
    let pay = Math.min(val('dm'), val('my')) * val('rate2'),
      left = Math.max(0, val('dm') - val('earned'))
    put(
      'paycalc',
      res(
        'Needed ' +
          int((left * 1e6) / Math.max(1, val('minutes'))) +
          '/min · MU deposit ' +
          fmt(val('dm') * val('rate2') * 0.1) +
          ' · Your share ' +
          fmt(pay) +
          ' · After costs ' +
          fmt(pay - val('fee')) +
          '<br>Assumes exact target completion. Failure leaves your costs unpaid.'
      )
    )
  }
  for (let k of ['dm', 'earned', 'minutes', 'rate2', 'my', 'fee']) input(k, draw)
  draw()
}
function marketPage() {
  const items = Object.keys(prices).filter((k) => k !== 'woodenCase')
  let k = items.includes(arg) ? arg : 'steel'
  put(
    'view',
    head('Market', 'Reference prices and best public orders. Select any good to check its spread.') +
      dataNote() +
      card(
        icon('Shield') + 'Equipment prices',
        '<div class="profileKit" id="priceTiles"></div><p class="tiny">' +
          esc(document.querySelector('.gearStamp').textContent) +
          ' · Coins per full item. Ranges show possible rolls. <a class="accent" href="#combat">Price exact rolls in Combat →</a></p>',
        select(
          'priceSlot',
          names.map((n, i) => [String(i), n]),
          '0'
        )
      ) +
      '<div class="row wrap marketToolbar">' +
      select(
        'goodSelect',
        items.map((k) => [k, label(k)]),
        k
      ) +
      tag(state.livePrice ? 'Market prices' : 'Last known prices') +
      refs(19) +
      '</div><div id="orders"></div>' +
      card(
        'Goods & processing value',
        rows(
          ['Good', 'Price', 'PP', 'Inputs', 'Coins / PP', 'Change¹'],
          goods()
            .concat(
              items.filter((x) => !recipes.some(([key]) => key === x)).map((k) => ({ k, price: prices[k] }))
            )
            .map((x) => {
              let past = get('history', []).at(-1),
                prev = past?.values?.[x.k]
              return [
                link('market/' + x.k, item(x.k) + label(x.k), 'accent'),
                money(x.price),
                x.c || '—',
                x.a ? item(x.a) + x.n + ' ' + label(x.a) : '—',
                x.v != null ? fmt(x.v, 5) : '—',
                prev && get('history', []).length > 1 ? fmt((x.price / prev - 1) * 100) + '%' : '—'
              ]
            })
        ) +
          '<small>¹ Compared with the earliest price saved on this device. No changes shown until there are two samples at least ten minutes apart.</small>'
      ) +
      card(
        'Equipment & crafting',
        tbl(
          ['Tier', 'Weapon', 'Helmet', 'Chest', 'Pants', 'Boots', 'Gloves'],
          planner.gearCosts
            .slice(1)
            .map((a, i) => [
              '<b data-rarity="' + (i + 1) + '">' + tier[i + 1] + '</b>',
              ...a.map((v, j) => item(codeFor(j, i + 1)) + fmt(v))
            ])
        ) +
          '<small>' +
          esc(document.querySelector('.gearStamp').textContent) +
          ' · Full-item prices in coins. Confirm the roll and condition before buying.</small>' +
          fs([
            ['sc', 'Scraps required', 20],
            ['st', 'Steel required', 2],
            ['ask', 'Likely sale', 10],
            ['sellfee', 'Other costs', 0]
          ]) +
          '<div id="craftout"></div>'
      )
  )
  const showPrices = () => {
    const i = val('priceSlot')
    put(
      'priceTiles',
      tier
        .slice(1)
        .map((rarity, k) => {
          const t = k + 1
          return `<div data-rarity="${t}"><small>${rarity}</small>${item(codeFor(i, t))}<b>${i ? names[i] : guns[t]}</b><span>${limits(i, t).join('–')} ${['ATK', 'Crit dmg', 'Armor', 'Armor', 'Dodge', 'Precision'][i]}</span><strong>${fmt(planner.gearCosts[t][i])}</strong></div>`
        })
        .join('')
    )
  }
  showPrices()
  input('priceSlot', showPrices)
  input('goodSelect', () => (location.hash = 'market/' + $('goodSelect').value))
  let calc = () => {
    let c = val('sc') * prices.scraps + val('st') * prices.steel + val('sellfee')
    put(
      'craftout',
      res(
        'Materials and costs ' +
          fmt(c) +
          ' · Margin ' +
          fmt(val('ask') - c) +
          ' coins. Use the recipe shown in game.'
      )
    )
  }
  for (let x of ['sc', 'st', 'ask', 'sellfee']) input(x, calc)
  calc()
  const node = $('orders')
  node.textContent = 'Loading orders…'
  game('tradingOrder.getTopOrders', { itemCode: k, limit: 8 }, 30000)
    .then((d) => {
      let bids = d.buyOrders.slice().sort((a, b) => b.price - a.price),
        asks = d.sellOrders.slice().sort((a, b) => a.price - b.price)
      let book = (a) =>
        rows(
          ['Coins', 'Units', 'Total'],
          a.map((x) => [money(x.price), int(x.quantity), fmt(x.price * x.quantity)])
        )
      let hist = get('history', []).filter((x) => x.values[k]),
        ys = hist.map((x) => x.values[k]),
        min = Math.min(...ys),
        max = Math.max(...ys)
      node.innerHTML = card(
        item(k) + label(k) + ' order book',
        '<div class="marketQuote"></div>' +
          historyChart(hist, k) +
          '<div class="books"><div><h3>Buy orders</h3>' +
          book(bids) +
          '</div><div><h3>Sell orders</h3>' +
          book(asks) +
          '</div></div>' +
          (hist.length > 1
            ? '<details><summary>Price history on this device</summary>' +
              tbl(
                ['UTC', 'Price', 'Relative price'],
                hist.map((x) => [
                  new Date(x.time).toISOString().slice(0, 16),
                  money(x.values[k]),
                  '<meter min="' + min + '" max="' + (max || 1) + '" value="' + x.values[k] + '"></meter>'
                ])
              ) +
              '</details>'
            : ''),
        tag('Spread ' + (bids.length && asks.length ? money(asks[0].price - bids[0].price) : '—'))
      )
      orderForm(node.querySelector('.marketQuote'), d, label(k))
    })
    .catch((e) => (node.textContent = 'No current orders available. Try another item or refresh.'))
}
let incomingCompanies = null
function economy() {
  let fleet = get('fleet', [
    ['iron', 4, 20, 0, 0],
    ['steel', 4, 0, 0, 0]
  ])
  put(
    'view',
    head('Company planner', 'Compare production, ingredients and wages across your active companies.') +
      '<div class="row wrap rqNext"><a href="#ops/supply">Production profit →</a><a href="#rookie/engine">Compare AE and new company costs →</a><a href="#rookie/chain">Buy or make the input? →</a><a href="#rookie/move">Check a move →</a></div>' +
      '<div id="incoming"></div>' +
      card(
        'Your fleet',
        '<div id="fleet"></div><div class="row wrap">' +
          btn('add', 'Add company') +
          btn('best', 'Compare products') +
          (myPlayer()
            ? btn('myCompanies', 'Load my companies')
            : link('players', 'Import via player', 'quiet')) +
          link('tools/upgrade', 'Upgrade calculator', 'quiet') +
          '</div><div id="benchmarks" class="tiny"></div><div id="econout"></div>',
        refs(16)
      ) +
      card(
        'Production opportunities',
        '<div id="opportunities"></div><small>Same PP and payroll, ranked by daily gain at current reference prices. Verify demand, local bonuses, switching costs and downtime before changing production.</small>'
      ) +
      card(
        'Staff & tools',
        '<div class="row wrap">' +
          link('tools/hire', 'Hire or skip', 'btn') +
          link('tools/tool', 'Compare hammers', 'ghost') +
          refs(17) +
          '</div>'
      )
  )
  bind('myCompanies', async (event) => {
    const me = myPlayer()
    const button = event.currentTarget
    button.disabled = true
    try {
      const { valid } = await publicCompanies(me.id, prices)
      if (!button.isConnected || myPlayer()?.id !== me.id || path !== 'economy') return
      const rows = valid
        .filter((c) => !c.disabled && !c.isDisabled)
        .map((c) => [c.itemCode, c.activeUpgradeLevels.automatedEngine, 0, 0, 0])
      if (!rows.length) throw Error()
      incomingCompanies = { player: me.username, rows }
      economy()
      $('incoming').scrollIntoView({ block: 'center' })
    } catch {
      notify('Company data unavailable. Try again later.')
    } finally {
      button.disabled = false
    }
  })
  const bench = $('benchmarks')
  bench.textContent = 'Checking PP and wages…'
  read(
    'https://api2.warera.io/trpc/gameStat.getPpMoneyValue,managerOffer.getWageStats?batch=1&input=' +
      encodeURIComponent(JSON.stringify({ 1: {} })),
    300000
  )
    .then(([pp, wages]) => {
      const w = wages?.allowedRange
      if (![pp, w?.min, w?.max].every(Number.isFinite)) throw Error()
      bench.textContent =
        'WarEra reference · ' +
        fmt(pp, 4) +
        ' coins / PP · Manager wage range ' +
        fmt(w.min, 5) +
        '–' +
        fmt(w.max, 5) +
        ' · Payroll stays manual'
    })
    .catch(() => (bench.textContent = 'PP and wage references unavailable. Enter actual payroll.'))
  if (incomingCompanies) {
    const { player, rows: companies } = incomingCompanies
    put(
      'incoming',
      card(
        'Review ' + esc(player) + '’s companies',
        '<p>Keep or replace the existing fleet. Check active engines, additional points and wages.</p>' +
          companies
            .map(([k, l, x, , w], i) =>
              check(
                'inc' + i,
                item(k) +
                  label(k) +
                  ' · Engine ' +
                  l +
                  ' · ' +
                  (24 * l + x) +
                  ' PP/day · ' +
                  fmt(w) +
                  ' costs/day',
                true
              )
            )
            .join('') +
          btn('merge', 'Add selected') +
          btn('replaceFleet', 'Replace fleet') +
          btn('skipFleet', 'Dismiss')
      )
    )
    bind('merge', () => {
      const chosen = companies.filter((_, i) => $('inc' + i).checked)
      if (!chosen.length || fleet.length + chosen.length > 12)
        return notify('Select at least one company and keep the fleet at 12 or fewer.')
      fleet.push(...chosen)
      incomingCompanies = null
      put('incoming', '')
      draw()
    })
    bind('replaceFleet', () => {
      const chosen = companies.filter((_, i) => $('inc' + i).checked)
      if (!chosen.length) return notify('Choose at least one company.')
      if (
        fleet.length &&
        !confirm(t('Replace the saved fleet on this device with these selected companies?'))
      )
        return
      fleet = chosen
      incomingCompanies = null
      put('incoming', '')
      draw()
    })
    bind('skipFleet', () => {
      incomingCompanies = null
      put('incoming', '')
    })
  }
  function draw() {
    put(
      'fleet',
      tbl(
        ['Product', 'Engine', 'Extra PP/day¹', 'Employee PP/day', 'Payroll/day', 'Daily net', ''],
        fleet.map(([k, l, x, y, w], i) => [
          '<div class="productPick"><span id="prodIcon' +
            i +
            '">' +
            item(k) +
            '</span>' +
            select(
              'p' + i,
              goods().map((x) => [x.k, label(x.k)]),
              k
            ) +
            '</div>',
          num('e' + i, l, 1, 7, 1, 'Engine level'),
          num('x' + i, x),
          num('y' + i, y),
          num('w' + i, w),
          '<span id="v' + i + '"></span>',
          '<button class="icon" aria-label="Remove company" data-del="' + i + '">' + icon('X') + '</button>'
        ])
      )
    )
    calc()
    paint()
  }
  function calc() {
    let total = 0,
      pp = 0,
      flow = {},
      daily = 0,
      revenue = 0,
      ingredients = 0,
      payroll = 0
    fleet = fleet.map((_, i) => {
      const k = $('p' + i).value,
        [e, x, y, w] = ['e', 'x', 'y', 'w'].map((z) => val(z + i)),
        g = goods().find((a) => a.k === k),
        units = e * 24 + x + y,
        n = Math.floor(units / g.c),
        net = units * g.v - w
      total += net
      revenue += (units * prices[k]) / g.c
      ingredients += (units * (prices[g.a] || 0) * g.n) / g.c
      payroll += w
      pp += units
      daily += 24 * e
      flow[k] = (flow[k] || 0) + n
      if (g.a) flow[g.a] = (flow[g.a] || 0) - n * g.n
      put('prodIcon' + i, item(k))
      put('v' + i, fmt(net))
      return [k, e, x, y, w]
    })
    if ($('fleet').querySelector(':invalid')) {
      put('opportunities', 'Check fleet inputs before comparing production.')
      put('econout', '')
      return
    }
    save('fleet', fleet)
    const ideas = alternatives(fleet, goods()).filter((x) => x.gain > 0.005)
    put(
      'opportunities',
      ideas.length
        ? ideas
            .map(
              (x) =>
                `<div class="opportunity"><span>#${x.index + 1} ${item(x.k)}${label(x.k)} → ${item(x.next)}${label(x.next)}</span><b>+${fmt(x.gain)} / day</b><button data-preview="${x.index}">Compare</button></div>`
            )
            .join('')
        : '<p>No higher-return product for the current inputs.</p>'
    )
    put(
      'econout',
      res(fmt(total) + ' projected coins/day · ' + fmt(pp, 1) + ' PP · ' + daily + ' engine PP') +
        `<div class="simKpis fleetKpis">${[
          ['Revenue', revenue],
          ['Ingredients', ingredients],
          ['Payroll', payroll],
          ['Net / day', total],
          ['Margin', revenue ? (100 * total) / revenue : null],
          ['Net / PP', pp ? total / pp : null]
        ]
          .map(
            ([key, n], i) =>
              `<div><small>${key}</small><strong class="${i === 3 ? (total >= 0 ? 'gain' : 'loss') : ''}">${n === null ? '—' : fmt(n, i === 5 ? 4 : 1) + (i === 4 ? '%' : '')}</strong></div>`
          )
          .join('')}</div>` +
        btn('simIncome', 'Use net income in combat') +
        '<p>¹ Self-work and other additional PP. Return uses continuous output and replacement value for inputs. Whole batches from empty storage today</p>' +
        rows(
          ['Good', 'Surplus / shortfall'],
          Object.entries(flow).map(([k, v]) => [item(k) + label(k), int(v)])
        ) +
        '<small>Keep payroll separate from ingredient cost. Compare the remaining inputs with your inventory before buying.</small>'
    )
    bind('simIncome', () => {
      const amount = Math.floor(total * 100) / 100
      if (amount < -1e6 || amount > 1e10 || !Number.isFinite(amount))
        return notify('Fleet net is outside the simulator range.')
      modal(
        '<h2>Use ' +
          fmt(amount) +
          ' G per day?</h2><p>Replace the simulator’s entire income with this fleet estimate, including the work and payroll entered here. Check wages, active engines and expected sales. This amount stays fixed until edited.</p>' +
          btn('confirmIncome', 'Use this estimate')
      )
      bind('confirmIncome', () => {
        useIncome(amount)
        $('dialog').close()
        location.hash = 'combat'
      })
    })
  }
  on('opportunities', 'click', 'data-preview', (idx) => {
    const x = alternatives(fleet, goods()).find((x) => x.index === +idx)
    modal(
      '<h2>Company ' +
        (+idx + 1) +
        ' · ' +
        fmt(x.pp, 1) +
        ' PP / day</h2>' +
        tbl(
          ['Good', 'Coins / day'],
          [
            [item(x.k) + label(x.k), fmt(x.net)],
            [item(x.next) + label(x.next), fmt(x.net + x.gain)]
          ]
        ) +
        fs([['switchCost', 'One-time switch cost', 0]]) +
        '<div id="payback"></div>' +
        btn('tryProduct', 'Use in local fleet')
    )
    const payback = () =>
      put(
        'payback',
        res(
          'Daily gain ' +
            fmt(x.gain) +
            ' · Payback ' +
            fmt(val('switchCost') / x.gain, 1) +
            ' days before downtime'
        )
      )
    input('switchCost', payback)
    payback()
    bind('tryProduct', () => {
      $('p' + idx).value = x.next
      calc()
      $('dialog').close()
    })
  })
  input('fleet', calc)
  on($('fleet'), 'click', 'data-del', (i) => {
    fleet.splice(+i, 1)
    draw()
  })
  bind('add', () => {
    if (fleet.length >= 12) return notify('Twelve companies already listed')
    fleet.push([goods()[0].k, 1, 0, 0, 0])
    draw()
  })
  bind('best', () =>
    modal(
      '<h2>Alternative output</h2><p>Estimated returns if all current PP moved to one product. Excludes transition costs and downtime.</p>' +
        tbl(
          ['Good', 'Net / day'],
          goods().map((x) => [
            item(x.k) + label(x.k),
            fmt(fleet.reduce((s, [k, e, a, b, c]) => s + (24 * e + a + b) * x.v - c, 0))
          ])
        )
    )
  )
  draw()
}
function profileStats(p) {
  return [
    p.leveling?.level,
    p.skills?.attack?.militaryRankPercent || 0,
    p.rankings?.weeklyUserDamages?.value || 0,
    p.rankings?.userDamages?.value || 0,
    ...keys.map((k) => p.skills?.[k]?.total ?? 0)
  ]
}
function sendCombat(b) {
  modal(
    '<h2>Copy into the planner?</h2><p>This replaces the working planner inputs. Saved builds stay on this device. The planner keeps your ranks, bonuses, gear and daily budget, then recalculates meals and ammo up to the selected limit for maximum daily damage.</p>' +
      btn('confirmCombat', 'Copy build')
  )
  $('confirmCombat').onclick = () => {
    $('dialog').close()
    $('start').click()
    $('lv').value = b.level
    const slots = 2 + b.sp[2] + b.mp[2] + b.extra[2]
    $('n').value = Math.max(2, Math.min(4, slots, b.workPlan?.active ?? b.companyCount ?? slots))
    setSkill()
    keys.forEach((_, i) => {
      $('s' + i).value = b.sp[i]
      $('mp' + i).value = b.mp[i]
      $('ex' + i).value = b.extra[i]
    })
    for (const k of ['ae', 'click', 'pp', 'reward']) $(k).value = 0
    planner.fixedIncome(b.income)
    $('goal').value = b.target
    $('rank').value = b.rank
    $('bon').value = b.bonus
    $('ammo').value = b.ammo
    $('pill').checked = b.pill
    b.gear.forEach((t, i) => {
      $('gear' + i).value = t
      $('gear' + i).onchange()
      $('stat' + i).value = b.rolls[i]
      $('quote' + i).value = quote(b, i, planner.gearCosts).price
    })
    $('guncrit').value = b.rolls[6]
    $('lock').checked = true
    markCustom()
    planner.sourceLabel(b.name + ' · Simulator')
    planner.preserveSkills()
    planner.showPane('results')
    run()
    location.hash = 'planner'
  }
}
function loadBuild(p, gear, budget) {
  let profile
  try {
    profile = parseProfile(p, gear)
  } catch (e) {
    return notify(e.message)
  }
  const { level, n, rank, sp, mp, extra, warnings, kit } = profile
  $('start').click()
  $('lv').value = level
  $('n').value = n
  setSkill()
  keys.forEach((_, i) => {
    $('s' + i).value = sp[i]
    $('mp' + i).value = mp[i]
    $('ex' + i).value = extra[i]
  })
  $('rank').value = rank
  for (const k of ['ae', 'reward', 'click', 'pp', 'extra', 'rateM', 'coverPct', 'cap']) $(k).value = 0
  planner.fixedIncome(budget?.income ?? 0)
  if (budget) {
    $('goal').value = budget.target
    $('bon').value = budget.bonus
    $('ammo').value = budget.ammo
    $('pill').checked = budget.pill
    $('limit').value = 50
  }
  if (kit) {
    kit.gear.forEach((t, i) => {
      $('gear' + i).value = t
      $('gear' + i).onchange()
      $('stat' + i).value = kit.rolls[i]
      $('quote' + i).value = quote(kit, i, planner.gearCosts).price
    })
    $('guncrit').value = kit.rolls[6]
    $('lock').checked = true
  }
  planner.sourceLabel(p.username)
  planner.preserveSkills()
  editVersion++
  buildOwner = p._id
  put(
    'profileNote',
    '<p class="notice"><b>' +
      esc(p.username) +
      '</b> · ' +
      (kit
        ? 'Equipped rolls locked. Check the replacement estimates.'
        : 'Kit unavailable or invalid. Using auto search.') +
      (budget
        ? ' Your income is a fixed daily amount. The planner models 2–4 companies. Check that this income still fits your active slots and temporary bonuses.'
        : ' Enter income and check active companies. Verify temporary bonuses.') +
      (warnings.length ? ' Unsupported bonuses omitted · ' + warnings.join(', ') : '') +
      '</p>'
  )
  planner.showPane('inputs')
  run()
  location.hash = 'planner'
}
function profileKit(gear) {
  return (
    '<div class="profileKit">' +
    names
      .map((name, i) => {
        const x = gear[name.toLowerCase()]
        const t = tier.findIndex((_, t) => t && codeFor(i, t) === x?.code)
        if (!x) return '<div><small>' + name + '</small>Empty</div>'
        return (
          '<div data-rarity="' +
          Math.max(0, t) +
          '"><small>' +
          esc(tier[t] || '') +
          '</small>' +
          item(x.code) +
          '<b>' +
          esc(!i && guns[t] ? guns[t] : name) +
          '</b>' +
          Object.entries(x.skills || {})
            .map(([k, v]) => '<span>' + pretty(k) + ' +' + fmt(v, 0) + '</span>')
            .join('') +
          '<small>Condition ' +
          esc(x.state) +
          ' / ' +
          esc(x.maxState) +
          '</small></div>'
        )
      })
      .join('') +
    '</div>' +
    (gear.ammo ? '<p>' + item(gear.ammo) + pretty(gear.ammo) + '</p>' : '')
  )
}
let refreshDashboard
function players() {
  const id = idOk(arg) ? arg : !arg ? myPlayer()?.id : ''
  put(
    'view',
    '<div class="playerPage">' +
      head(
        'Player lookup',
        'Search by player name or ID to check wealth, compare gear or bring a build into the planner.'
      ) +
      card(
        'Find a player',
        '<form class="row wrap" id="pform">' +
          field('searchUser', 'Name, ID or profile link') +
          '<button class="btn">Search</button></form><div id="results"></div>'
      ) +
      '<div id="profiles"></div><div id="compare"></div>' +
      card(
        'Military units',
        '<form class="row wrap" id="muSearch">' +
          field('unitName', 'Search units') +
          '<button>Search units</button></form><div id="muList"></div>'
      ) +
      '</div>'
  )
  let one,
    two,
    profileRequest = 0,
    searchRequest = 0
  const stage = $('profiles'),
    results = $('results'),
    compare = $('compare')
  async function show(pid, other = false) {
    const req = ++profileRequest
    stage.textContent = 'Reading public profile…'
    try {
      const p = await game('user.getUserById', { userId: pid }, 0)
      if (req !== profileRequest || !stage.isConnected || path !== 'players') return
      if (p._id !== pid || !idOk(p._id)) throw Error()
      if (!other && myPlayer()?.id === pid) account.accept(p)
      if (other && one) two = p
      else {
        one = p
        two = null
      }
      const [gear, secondGear] = await Promise.all(
        [one, two].map((profile) =>
          profile ? game('inventory.fetchCurrentEquipment', { userId: profile._id }).catch(() => null) : null
        )
      )
      if (req !== profileRequest || !stage.isConnected || path !== 'players') return
      if (!other) history.replaceState(null, '', '#players/' + one._id)
      const ps = [one, two].filter(Boolean)
      stage.innerHTML = card(
        identity(one) + ' · <span id="profileNation">' + nation(one.country) + '</span>',
        '<div class="row wrap">' +
          btn('planStrike', 'Calculate damage') +
          btn('makePrimary', myPlayer()?.id === one._id ? 'My player' : 'Set as my player') +
          btn('watch', 'Add to watchlist') +
          '<details class="profileActions"><summary>More</summary><div>' +
          btn('useSim', 'Simulate combat') +
          btn('useKit', 'Load into planner') +
          btn('reloadProfile', 'Reload profile') +
          (one.mu ? link('mu/' + one.mu, 'Military unit', 'quiet') : '') +
          ext('user', one._id, 'Game profile') +
          '</div></details></div><small>Profile checked ' +
          new Date().toISOString().slice(0, 16).replace('T', ' ') +
          ' UTC · Reloading resets the estimates below.</small><div id="records"></div><div id="playerStats"></div><details class="dashGear" ' +
          (two ? 'open' : '') +
          '><summary>Gear, skills &amp; comparison</summary><p>Search again and choose Compare to add another player.</p>' +
          (gear ? profileKit(gear) : '<p>Equipment unavailable.</p>') +
          (two
            ? '<h3 class="compareKit">' +
              identity(two) +
              ' · ' +
              nation(two.country) +
              '</h3>' +
              (secondGear ? profileKit(secondGear) : '<p>Equipment unavailable.</p>')
            : '') +
          tbl(
            ['Stat', ...ps.map(identity)],
            ['Level', 'Rank bonus %', 'Weekly damage', 'Total damage', ...planner.skills].map((k, i) => [
              k,
              ...ps.map((p) => int(profileStats(p)[i]))
            ])
          ) +
          '</details>'
      )
      const refreshRecords = records($('records'), ps, [gear, secondGear], planner, notify)
      bind('planStrike', () => planPlayer(one, gear, notify))
      const refresh = dashboard($('playerStats'), one, gear, planner, {
        load: (budget) => loadBuild(one, gear, budget),
        import: (rows) => {
          incomingCompanies = { player: one.username, rows }
          location.hash = 'economy'
        },
        watch: () => $('watch').click()
      })
      refreshDashboard = () => {
        refreshRecords()
        refresh()
        if ($('profileNation')) put('profileNation', nation(one.country))
      }
      bind('reloadProfile', () => {
        clear()
        show(one._id)
      })
      bind('makePrimary', () => {
        if (myPlayer()?.id === one._id || account.accept(one, true)) account.open()
      })
      bind('watch', () => {
        let a = get('watch', {})
        a[one._id] = one.username
        save('watch', a)
        notify('Saved on this device')
        list()
      })
      bind('useSim', () => {
        try {
          simulatePlayer(one, gear)
          location.hash = 'combat'
          notify('Check supplies, bonuses and daily income.')
        } catch (e) {
          notify(e.message)
        }
      })
      bind('useKit', () => loadBuild(one, gear))
      paint()
    } catch (e) {
      if (req === profileRequest)
        stage.textContent = 'Couldn’t load this player. Check the name or ID and try again.'
    }
  }
  function list() {
    let a = Object.entries(get('watch', {}))
    compare.innerHTML = a.length
      ? card(
          'Watchlist',
          tbl(
            ['Name', ''],
            a.map(([id, s]) => [
              link('players/' + id, esc(s), 'accent'),
              '<button data-remove="' + id + '">Remove</button>'
            ])
          )
        )
      : ''
  }
  on(compare, 'click', 'data-remove', (k) => {
    let a = get('watch', {})
    delete a[k]
    save('watch', a)
    list()
  })
  list()
  $('pform').onsubmit = async (e) => {
    e.preventDefault()
    const seq = ++searchRequest
    const q = $('searchUser').value.trim()
    const pid = playerId(q)
    if (pid) {
      await show(pid, !!one && pid !== one._id)
      return
    }
    if (q.length < 2) return notify('Enter at least two characters.')
    results.textContent = 'Searching…'
    try {
      let ids = (await game('search.searchAnything', { searchText: q })).userIds.slice(0, 7)
      let found = (
        await Promise.all(ids.map((i) => game('user.getUserLite', { userId: i }, ttl).catch(() => null)))
      ).filter(Boolean)
      if (seq !== searchRequest) return
      if (!found.length) {
        results.textContent = 'No matches. Try the exact username or the 24-character player ID.'
        return
      }
      const exact = found.find((x) => x.username.toLowerCase() === q.toLowerCase())
      if (exact && !one) {
        results.innerHTML = ''
        show(exact._id)
        return
      }
      results.innerHTML = rows(
        ['Player', 'Level', 'Country', ''],
        found.map((x) => [
          identity(x),
          x.leveling?.level,
          nation(x.country),
          '<button data-choose="' +
            x._id +
            '">View</button> ' +
            (one ? '<button data-vs="' + x._id + '">Compare</button>' : '')
        ])
      )
    } catch (e) {
      if (seq === searchRequest) results.textContent = 'Couldn’t search players. Try again in a minute.'
    }
  }
  on(results, 'click', 'data-choose', (id) => {
    results.innerHTML = ''
    show(id)
  })
  on(results, 'click', 'data-vs', (id) => {
    results.innerHTML = ''
    show(id, true)
  })
  $('muSearch').onsubmit = async (e) => {
    e.preventDefault()
    let n = $('muList')
    n.textContent = 'Searching…'
    try {
      let x = await game('mu.getManyPaginated', { search: $('unitName').value.trim(), limit: 15 })
      n.innerHTML = rows(
        ['Unit', 'Members', 'Nation', 'Reputation'],
        x.items.map((m) => [
          link('mu/' + m._id, identity(m), 'accent'),
          m.members?.length,
          nation(m.country),
          fmt(m.mercenaryReputation || 0)
        ])
      )
    } catch (e) {
      n.textContent = 'Couldn’t load military units. Try again in a minute.'
    }
  }
  if (id) show(id)
  else if (arg) {
    $('searchUser').value = arg
    $('pform').requestSubmit()
  }
}
async function mu() {
  const g = generation,
    a = await game('mu.getById', { muId: arg }, ttl)
  if (g !== generation) return
  put(
    'view',
    head(identity(a), nation(a.country, true) + ' · ' + ext('mu', a._id, 'Unit in game')) +
      metrics([
        ['Users', 'Members', a.members.length, 'Current roster'],
        ['Shield', 'HQ level', a.activeUpgradeLevels?.headquarters || 0, 'Check activation'],
        ['Star', 'Reputation', fmt(a.mercenaryReputation || 0), 'Mercenary'],
        ['Medal', 'Division', a.leagueDivision ?? '—', 'Unit league']
      ]) +
      card(
        'Rankings',
        tbl(
          ['Category', 'Rank', 'Value'],
          Object.entries(a.rankings || {}).map(([k, v]) => [pretty(k), v.rank, int(v.value)])
        )
      ) +
      card('Members', '<div id="members">Reading roster…</div>', refs(23))
  )
  $('members').insertAdjacentHTML(
    'beforebegin',
    '<div class="row wrap">' +
      btn('pinHere', get('myUnit')?.id === a._id ? 'Open my MU' : 'Pin as my MU') +
      link('desk/mu', 'Orders & bounties ↗', 'quiet') +
      '</div>'
  )
  bind('pinHere', () => {
    if (myUnit()?.id === a._id || useUnit(a)) location.hash = 'desk/mu'
    else notify('Storage unavailable')
  })
  roster($('members'), a, rows)
}
function incomeLedger(a, b) {
  const gross = (c) => (Number.isFinite(c.income?.total) ? c.income.total * 24 : null)
  if (gross(a) == null) return ''
  const group = a.allianceId ? state.countries.filter((c) => c.allianceId === a.allianceId) : []
  const known = group.filter((c) => gross(c) != null).sort((a, b) => gross(b) - gross(a))
  const sum = known.reduce((sum, c) => sum + gross(c), 0)
  const entries = [
    ['Development', 'development'],
    ['Resources', 'strategicResourcesBonus'],
    ['Employee tax', 'employeeIncomeTax'],
    ['Manager tax', 'managerIncomeTax'],
    ['Government', 'govType'],
    ['Daily gross', 'total']
  ]
  const amount = (c, key) => (Number.isFinite(c.income?.[key]) ? fmt(c.income[key] * 24) + ' G' : '—')
  return (
    '<div class="dual">' +
    card(
      'Projected revenue / day',
      tbl(
        ['Income', nation(a._id), nation(b._id)],
        entries.map(([title, key]) => [title, amount(a, key), amount(b, key)])
      ) + '<small>Hourly income × 24 at current rates. Excludes upkeep, bounties and orders.</small>'
    ) +
    card(
      'Alliance income',
      sum > 0
        ? `<p>${fmt(sum)} G/day · ${known.length} of ${group.length} members reporting</p><div class="simBloc">${known.map((c) => `<a href="#world/${c._id}"><span>${nation(c._id)}</span><b>${fmt(gross(c))} G · ${fmt((100 * gross(c)) / sum, 1)}%</b><i style="width:${Math.min(100, Math.max(0, (100 * gross(c)) / sum))}%"></i></a>`).join('')}</div>`
        : 'No alliance income reported.'
    ) +
    '</div>'
  )
}
function world() {
  let india = state.countries.find((c) => c.code === 'in') || state.countries[0]
  if (!india) return put('view', head('Countries', 'Country data unavailable. Try refreshing.'))
  let c = country(arg)._id ? country(arg) : state.country[myPlayer()?.country] || india
  put(
    'view',
    head(
      'Countries & diplomacy',
      'Inspect control, economic bonuses and treaties. Choose two countries to compare.'
    ) +
      '<div class="row wrap">' +
      choose('coun', c._id) +
      ' vs ' +
      choose('vs', state.countries.find((a) => a.code === 'us')?._id) +
      '</div><div id="intel"></div>'
  )
  function draw() {
    let [a, b] = ['coun', 'vs'].map((k) => country($(k).value)),
      regs = Object.values(state.regions)
    const display = (n, d = 2) => (Number.isFinite(n) ? fmt(n, d) : '—')
    let stats = (x) => [
      pretty(x.govType) || '—',
      display(x.currentPopulation, 0),
      display(x.money),
      display(x.currentDevelopment),
      display(x.averageDevelopment),
      x.taxes?.income == null ? '—' : x.taxes.income + '%',
      x.taxes?.manager == null ? '—' : x.taxes.manager + '%',
      state.errors.includes('Regions') ? '—' : regs.filter((z) => z.country === x._id).length,
      short(x.rankings?.weeklyCountryDamages?.value || 0),
      x.warsWith?.length ?? '—'
    ]
    const connected = state.countries.filter((x) => a.allianceId && x.allianceId === a.allianceId && a !== x)
    const chain = (lst) => (lst?.length ? lst.map((i) => nation(i, true)).join(' · ') : 'None listed')
    put(
      'intel',
      incomeLedger(a, b) +
        '<div class="dual">' +
        card(
          'Side by side',
          tbl(
            ['Measure', nation(a._id), nation(b._id)],
            [
              'Government',
              'Population',
              'Treasury',
              'Development',
              'Average dev.',
              'Income tax',
              'Manager tax',
              'Regions',
              'Weekly damage',
              'Wars'
            ].map((t, i) => [t, stats(a)[i], stats(b)[i]])
          )
        ) +
        card(
          nation(a._id),
          Object.entries({
            'At war': a.warsWith,
            'Alliance peers': connected.map((x) => x._id),
            'Defensive pacts': a.defensivePacts,
            'Sworn enemy': a.enemy ? [a.enemy] : []
          })
            .map(([k, l]) => '<h4>' + k + '</h4><p>' + chain(l) + '</p>')
            .join(''),
          refs(27)
        ) +
        '</div>' +
        card(
          'Strategic resources',
          tbl(
            ['Resource', 'Held', 'Incl. allies', 'Potential bonus'],
            Object.entries({
              rareEarths: [3, 'Production'],
              gold: [1, 'Management'],
              lithium: [10, 'Energy'],
              coal: [5, 'Precision'],
              diamonds: [10, 'Health'],
              uranium: [2, 'Loot']
            }).map(([k, [v, t]]) => {
              let ct = (c) => regs.filter((x) => x.country === c._id && x.strategicResource === k).length
              let n = [a, ...connected].reduce((s, c) => s + ct(c), 0)
              return [pretty(k), ct(a), n, '+' + v * [1, 4, 9].filter((x) => n >= x).length + ' ' + t]
            })
          ) + '<small>Includes alliance peers before suspension or MU restrictions.</small>'
        ) +
        card(
          'Controlled regions',
          rows(
            ['Region', 'Core of', 'Development', 'Resource', 'Companies', 'Employees', 'Link'],
            regs
              .filter((r) => r.country === a._id)
              .map((r) => [
                esc(r.name),
                nation(r.initialCountry),
                fmt(r.development),
                pretty(r.strategicResource || '—'),
                r.companyCount || 0,
                r.employeeCount || 0,
                r.isLinkedToCapital ? 'Connected' : 'Cut off'
              ])
          ),
          refs(26)
        )
    )
    paint()
  }
  input('coun', () => (location.hash = 'world/' + $('coun').value))
  input('vs', draw)
  draw()
}
function rank() {
  put(
    'view',
    head('Rankings', 'Top ten results for the selected category.') +
      card(
        'Leaderboard',
        select(
          'rankingType',
          [
            'weeklyUserDamages',
            'userDamages',
            'userWealth',
            'userLevel',
            'userMercenaryEarnings',
            'userBounty',
            'userCasesOpened',
            'weeklyCountryDamages',
            'countryDevelopment',
            'countryWealth',
            'countryActivePopulation',
            'countryBounty',
            'muWeeklyDamages',
            'muMercenaryEarnings',
            'muReputation',
            'muWealth',
            'allianceWeeklyDamages'
          ].map((k) => [k, pretty(k)])
        ) + '<div id="board"></div>'
      )
  )
  const draw = () =>
    rankings('board', 'ranking.getRankingPage', { rankingType: $('rankingType').value, limit: 10 })
  input('rankingType', draw)
  draw()
}
async function newsfeed() {
  put(
    'view',
    head('News & updates', 'Read recent posts in WarEra. Player guides are community opinions.') +
      select('category', options(['Official', 'Guides', 'All articles', 'World events'])) +
      '<div id="articles"></div>'
  )
  async function draw() {
    let dest = $('articles'),
      i = $('category').selectedIndex
    dest.textContent = 'Loading…'
    try {
      if (i === 3) {
        let d = await game('event.getEventsPaginated', { limit: 30 })
        dest.innerHTML = rows(
          ['Time UTC', 'Event', 'Countries', ''],
          d.items.map((x) => [
            esc(x.createdAt.slice(0, 16).replace('T', ' ')),
            pretty(x.data.type),
            x.countries.map((c) => nation(c, true)).join(' · '),
            ext('battle', x.data.battle, 'Open')
          ])
        )
      } else {
        let d = await game(
          'article.getArticlesPaginated',
          { type: 'last', limit: 16, ...(i < 2 ? { categories: [i ? 'guide' : 'official'] } : {}) },
          ttl
        )
        dest.innerHTML =
          '<div class="books">' +
          d.items
            .map(
              (x) =>
                '<div class="card"><small>' +
                esc((x.publishedAt || x.createdAt).slice(0, 10)) +
                ' · ' +
                pretty(x.category) +
                '</small><h3>' +
                esc(x.title) +
                '</h3><p>' +
                esc(DOMPurify.sanitize(x.content, { ALLOWED_TAGS: [] }).slice(0, 175)) +
                '…</p>' +
                ext('article', x._id, 'Read in WarEra') +
                '</div>'
            )
            .join('') +
          '</div>'
      }
    } catch (e) {
      dest.textContent = 'News is unavailable right now. Please try again shortly.'
    }
  }
  input('category', draw)
  await draw()
}
function about() {
  put(
    'view',
    head(
      'About & credits',
      'Independent community tools for WarEra India. No game login or automated game actions.'
    ) +
      card(
        'What updates',
        '<p>Refresh to check prices and battles in WarEra. If current equipment prices are missing, the planner uses examples from 17 December 2026. A price you enter stays fixed until you apply averages. Check orders and eligibility in the game before spending.</p><p>The handbook and example screens are from December 2026. Your controls and balances may differ. Your checklist, saved builds, bookmarks and wealth readings stay in this browser.</p>' +
          link('tools/news', 'Check for rule changes', 'btn')
      ) +
      card(
        'FAQs & player stats',
        '<p>The <a class="accent" href="#faq">FAQ section</a> groups recurring questions in a WarEra India community review of 30 Nov–20 Dec 2026. The sample identifies common problems. Recommendations are worked examples, with mechanics and sources linked through each chapter.</p><p>Cash and assets come from the public profile. <a class="accent" href="https://warera.io/en/articles/v0-28-3-beta-mu-types-league-b10133">Wealth history is private</a>. You can opt in to store one balance per day you open a profile here. Stop tracking in that profile to clear the readings. Removing a player from the saved list only removes the shortcut.</p><p>Daily damage is the change between two days of lifetime damage totals. Combat estimates use the planner model. Company projections use ingredient costs, base engines and the expenses you supply. Verify real sales and payroll in game.</p>'
      ) +
      card(
        'Specialist tools',
        tbl(
          ['Tool', 'Use'],
          [
            ['polko', 'Polko14 · daily damage and burst'],
            ['intel', 'Warera Intel · build search'],
            ['market', 'Intel · equipment prices'],
            ['spy', 'SpyWarEra · market history'],
            ['intelEconomy', 'Warera Intel · company growth'],
            ['arcana', 'Arcana Era · employees and production'],
            ['combat', 'WarEra Simulator · combat'],
            ['economy', 'WarEra Simulator · economy']
          ].map(([k, v]) => [
            '<a class="accent" target="_blank" rel="noopener" href="' +
              links[k] +
              '">' +
              new URL(links[k]).hostname +
              '</a>',
            v
          ])
        )
      ) +
      card(
        'Credits',
        'Item art, flags and public avatars come from WarEra’s media host. Map geography uses Natural Earth via world-atlas and shows reference coastlines and borders. Battle positions come from WarEra. Based on the WarEra India handbook by @DepreciatedAss, the supplied community tool and War Mode guides, RealMarijn’s combat analysis, HiThere’s beginner guide and official patch notes. Each guide links to its own sources.'
      )
  )
}
function desk() {
  desks(arg, {
    icon,
    state,
    card,
    rows,
    nation,
    link,
    choose,
    pretty,
    bounties,
    sides,
    country,
    goods,
    label
  })
}
const pages = {
  intel,
  desk,
  battles,
  battle,
  contracts,
  market: marketPage,
  economy,
  players,
  world,
  rank,
  newsfeed,
  about,
  mu
}

const readForm = () =>
  Object.fromEntries(
    [...$('war').querySelectorAll('input[id],select[id]')].map((x) => [
      x.id,
      x.type === 'checkbox' ? x.checked : x.value
    ])
  )
function loadForm(obj) {
  // Older saves used a single adjustment field alongside production income.
  if (!Object.hasOwn(obj, 'incomeMode'))
    obj = { ...obj, incomeMode: 'work', adjustment: obj.extra ?? 0, extra: 0 }
  put('profileNote', '')
  $('frontQuote').selectedIndex = 0
  put('quoteTime', '')
  $('lv').value = obj.lv
  $('n').value = obj.n
  setSkill()
  for (let el of $('war').querySelectorAll('input,select')) {
    if (el.id === 'frontQuote' || !Object.hasOwn(obj, el.id)) continue
    if (el.type === 'checkbox') el.checked = !!obj[el.id]
    else el.value = obj[el.id]
  }
  planner.showPane('results', true)
  editVersion++
  planner.resetScenario()
  buildOwner = 'saved'
  planner.sourceLabel('Saved')
  planner.preserveSkills()
  put('profileNote', '<small>Saved build loaded. Prices may have changed.</small>')
  run()
}
bind('saveplan', () => {
  if ($('war').querySelector(':invalid') || $('allocation').querySelector('.warn'))
    return notify('Review the inputs before saving.')
  modal(
    '<h2>Save build</h2><form id="storeBuild" class="row wrap"><input id="buildName" placeholder="Name this build" required maxlength="60"><button class="btn">Save on device</button></form>'
  )
  $('storeBuild').onsubmit = (e) => {
    e.preventDefault()
    let v = $('buildName').value.trim()
    if (!v) return
    let ok = save('sets', [{ name: v, form: readForm() }, ...get('sets', [])])
    $('dialog').close()
    notify(ok ? 'Build saved' : 'Storage unavailable')
  }
})
bind('openplan', () => {
  const sets = get('sets', [])
  modal(
    '<h2>My builds</h2>' +
      rows(
        ['Name', 'Level', 'Goal', 'Actions'],
        sets.map(({ name, form }, i) => [
          esc(name),
          esc(form.lv),
          esc(form.goal),
          '<button data-set="' + i + '">Load</button> <button data-drop="' + i + '">Delete</button>'
        ])
      )
  )
})
on($('dialog'), 'click', 'data-set', (i) => {
  loadForm(get('sets', [])[+i].form)
  $('dialog').close()
})
on($('dialog'), 'click', 'data-drop', (i) => {
  let a = get('sets', [])
  a.splice(+i, 1)
  save('sets', a)
  $('dialog').close()
  $('openplan').click()
})
const showTools = toolNavigation({ nav, icon, modal, paint, calcGroups, toolNames })
function paintView() {
  let known = ['home', 'planner', 'log'].includes(path)
    ? path
    : ['guides', 'guide', 'screens'].includes(path)
      ? 'handbook'
      : path === 'tools'
        ? 'toolkit'
        : 'view'
  for (let c of $('main').children) c.hidden = c.id !== known
  const current = { guide: 'guides', battle: 'battles', mu: 'players' }[path] || path
  const active =
    path === 'guides' && arg === 'Saved'
      ? 'guides/Saved'
      : path === 'guide' || (path === 'guides' && arg)
        ? 'guides/All'
        : current
  const landing = path === 'checklist' || (path === 'rookie' && !arg)
  const section = landing
    ? 'rookie'
    : path === 'rookie'
      ? 'faq'
      : ['guides', 'guide', 'screens'].includes(path)
        ? 'guides/All'
        : path
  document.body.dataset.section = section
  const needsRefresh =
    section === 'tools'
      ? ['market', 'upgrade', 'tool', 'rate'].includes(arg)
      : !['guides/All', 'rookie', 'first-day', 'faq', 'about', 'levels'].includes(section)
  showTools(path === 'battle' ? 'battles' : path, arg, needsRefresh)
  document.querySelectorAll('#primary a,#sidebar nav a').forEach((a) => {
    const selected =
      (a.closest('#primary') && section === 'tools' && a.hash === '#ops') ||
      a.hash === '#' + (a.closest('#primary') || landing || section === 'faq' ? section : active)
    a.classList.toggle('selected', selected)
    if (selected) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })
  let name = nav[active]?.[0] || 'About & credits'
  if (current === 'desk' && ['mu', 'economy', 'government', 'politics', 'writers'].includes(arg))
    name = arg === 'mu' ? 'Military unit' : pretty(arg)
  if (landing) name = path === 'checklist' ? 'Rookie checklist' : 'Welcome to WarEra'
  if (section === 'faq') name = 'FAQs'
  if (path === 'ops') name = (playerTools.find(([key]) => key === 'ops/' + arg) || playerTools[0])[3]
  if (path === 'tools' && Object.hasOwn(toolNames, arg)) name = toolNames[arg]
  document.title = name + ' | ' + siteName
  if (!landing && $('view').querySelector('.checklist')) $('view').replaceChildren()
  if (landing)
    checklist(
      $('view'),
      { icon, paint, modal, notify, profile: account, signal: routeEvents.signal },
      path === 'checklist' ? arg || '1' : ''
    )
  else if (path === 'first-day') firstDay($('view'), { icon, paint, signal: routeEvents.signal })
  else if (section === 'faq') hub($('view'), arg, { icon, paint, modal, profile: account })
  else if (path === 'levels') {
    let owner = myPlayer()?.id
    const drawLevels = () => levels($('view'), arg, { icon, paint, player: account.current() })
    drawLevels()
    account.onChange((player) => {
      if (owner !== myPlayer()?.id) {
        owner = myPlayer()?.id
        drawLevels()
      } else if (
        $('xpCurrent') &&
        $('xpCurrent').value === $('xpCurrent').defaultValue &&
        Number.isFinite(player?.leveling?.totalXp)
      ) {
        $('xpCurrent').value = player.leveling.totalXp
        $('xpGuide').oninput()
      }
    }, routeEvents.signal)
  } else if (path === 'ops')
    operations({
      arg,
      modal,
      icon,
      paint,
      planner,
      notify,
      state,
      nation,
      country,
      sides,
      label,
      short,
      account,
      signal: routeEvents.signal
    })
  else if (path === 'combat')
    combat({
      exampleLevel: /^example-(10|15|20|50|70)$/.test(arg) ? Number(arg.slice(8)) : null,
      icon,
      paint,
      modal,
      notify,
      account,
      planner,
      signal: routeEvents.signal,
      send: sendCombat
    })
  else if (path === 'home') home()
  else if (path === 'planner') {
    if (!$('answer').textContent) run()
  } else if (path === 'guides') handbook.library(arg)
  else if (path === 'guide') handbook.reader(arg)
  else if (path === 'screens') handbook.screens()
  else if (path === 'tools') {
    let id = Object.keys(toolNames).includes(arg) ? arg : 'batch'
    $('toolkit').querySelector('.calcPicker').value = id
    const check = { batch: 'batchPrices', live: 'scan', news: 'patch' }[id]
    if (check && !$(check).disabled && Date.now() - Number($(check).dataset.checked || 0) > 60000) {
      $(check).dataset.checked = Date.now()
      $(check).click()
    }
    for (let el of $('toolkit').querySelectorAll('.lab')) el.hidden = el.id !== id
    $('toolkit')
      .querySelectorAll('a')
      .forEach((a) => a.classList.toggle('selected', a.hash === '#tools/' + id))
  } else if (path === 'log') wealthPage($('log'), account, routeEvents.signal, arg === 'activity')
  else {
    let fn = pages[path] || pages.about
    const gen = generation
    put('view', '<p>Loading…</p>')
    Promise.resolve()
      .then(fn)
      .then(updateStrips)
      .then(paint)
      .catch((e) => {
        if (gen === generation)
          put(
            'view',
            head(name) +
              '<p class="warning">We couldn’t open this page. Try refreshing or return to the checklist.</p>' +
              link('rookie', 'Checklist')
          )
      })
  }
  updateStrips()
  paint()
}
let routeEvents = new AbortController()
function navigate(event) {
  routeEvents.abort()
  routeEvents = new AbortController()
  refreshDashboard = null
  generation++
  let parts = location.hash.slice(1).split('/')
  path = parts[0] || 'rookie'
  try {
    arg = decodeURIComponent(parts[1] || '')
  } catch {
    arg = ''
  }
  paintView()
  personalize()
  const notes =
    path === 'guide' && (parts[2] === 'supplies' ? $('supplyPlan') : parts[2] === 'notes' && $('guideText'))
  if (notes)
    requestAnimationFrame(() => {
      if (!notes.isConnected) return
      notes.tabIndex = -1
      notes.focus({ preventScroll: true })
      notes.scrollIntoView({ block: 'start' })
    })
  const previous = event?.oldURL && new URL(event.oldURL).hash
  const returnLink = path === 'guide' && $('handbook').querySelector('.readerTop a')
  if (returnLink && previous?.startsWith('#checklist/')) {
    returnLink.setAttribute('href', previous)
    returnLink.innerHTML = icon('ArrowLeft') + ' Back to checklist'
    paint()
  }
  window.scrollTo(0, 0)
  const needsData = path !== 'log' && !$('sync').hidden
  if (needsData && !$('sync').disabled && (!state.loaded || (['ops', 'tools'].includes(path) && Date.now() - state.checkedAt > 300000))) sync()
}
async function sync() {
  $('sync').disabled = true
  put('feedStatus', '<i></i>Checking…')
  $('feedStatus').disabled = true
  const equipment = getEquipmentPrices()
    .then((matrix) => planner.setGearCosts(matrix, new Date().toISOString().slice(11, 16) + ' UTC'))
    .catch(() => {
      planner.setGearCosts(null)
      state.errors.push('Gear averages')
    })
  state.errors = []
  let jobs = [
    ['Countries', 'country.getAllCountries', undefined, 'countries'],
    ['Regions', 'region.getRegionsObject', undefined, 'regions'],
    ['Battles', 'battle.getBattles', { isActive: true, limit: 100 }, 'battles'],
    ['Auctions', 'mercenaryContractAuction.getPaginatedAuctions', { status: 'active', limit: 50 }, 'offers'],
    ['Won auctions', 'mercenaryContractAuction.getPaginatedAuctions', { status: 'won', limit: 50 }, 'won'],
    ['Prices', 'itemTrading.getPrices', undefined, 'price']
  ]
  await Promise.all(
    jobs.map(async ([k, p, q, t]) => {
      try {
        let x = await game(p, q)
        if (['countries', 'battles', 'offers', 'won'].includes(t) && !Array.isArray(x.items || x))
          throw Error()
        if (t === 'battles') state.battleTime = new Date().toISOString()
        if (t === 'price') {
          updatePrices(x)
          snapshot(x)
          state.livePrice = true
        } else state[t] = x.items || x
      } catch {
        state.errors.push(k)
        if (t === 'price') {
          state.livePrice = false
          planner.stalePrices()
        } else state[t] = t === 'regions' ? {} : []
      }
    })
  )
  await equipment
  document.dispatchEvent(new Event('fieldbook:prices'))
  state.country = Object.fromEntries(state.countries.map((c) => [c._id, c]))
  updateBountyChoices()
  if (path === 'tools') fillProduction(arg, myPlayer(), planner, label, routeEvents.signal)
  state.loaded = true
  state.checkedAt = Date.now()
  state.time =
    (state.errors.length === jobs.length + 1
      ? 'Game data unavailable · '
      : state.errors.length
        ? 'Some updates unavailable · '
        : 'Updated ') +
    new Date().toISOString().slice(0, 16).replace('T', ' ') +
    ' UTC'
  $('sync').disabled = false
  $('feedStatus').classList.toggle('partial', !!state.errors.length)
  const status = state.errors.length === jobs.length + 1 ? 'Offline' : state.errors.length ? 'Partial data' : 'Live'
  $('feedStatus').disabled = false
  $('feedStatus').title = state.time
  put('feedStatus', '<i></i>' + status)
  $('feedStatus').onclick = () => {
    modal(`<h2>Game data</h2><p>${esc(state.time)}</p>
      ${state.errors.length ? `<p>Couldn’t update ${esc(state.errors.join(', '))}. Calculators use saved prices when live prices are unavailable.</p>` : '<p>Market prices, equipment averages and battle data are up to date.</p>'}
      <button class="btn" id="refreshData">${icon('RefreshCw')} Refresh game data</button>`)
    $('refreshData').onclick = () => {
      $('dialog').close()
      $('sync').click()
    }
  }
  if (
    [
      'home',
      'intel',
      'desk',
      'battles',
      'battle',
      'contracts',
      'world',
      'rank',
      'market',
      'economy',
      'mu'
    ].includes(path)
  )
    paintView()
  if (path === 'ops') document.dispatchEvent(new Event('fieldbook:operations'))
  if (path === 'players') refreshDashboard?.()
  updateEstimate?.()
  if ($('answer').textContent) run()
  paint()
}
bind('sync', () => {
  clear()
  document.dispatchEvent(new Event('fieldbook:refresh'))
  account.refresh(true)
  sync().then(() => notify(state.errors.length ? 'Some game data is unavailable' : 'Game data refreshed'))
})
const fillTools = personalTools(prices)
let lastUnit = '',
  buildOwner = null,
  loadingBuild = null,
  editVersion = 0
const markCustom = () => {
  buildOwner = 'custom'
  editVersion++
}
$('war').addEventListener('input', markCustom)
$('war').addEventListener('click', (e) => {
  if (e.isTrusted && e.target.closest('button')) markCustom()
})
function updateStrips() {
  for (const node of document.querySelectorAll('[data-unit-strip]'))
    node.innerHTML = unitStrip(myUnit(), state, sides, icon)
}
async function importMine() {
  const me = myPlayer()
  if (!me) return account.open()
  if (loadingBuild === me.id) return
  const previous = editVersion
  loadingBuild = me.id
  const request = generation
  try {
    const [player, gear] = await Promise.all([
      account.current() || game('user.getUserById', { userId: me.id }),
      game('inventory.fetchCurrentEquipment', { userId: me.id }).catch(() => null)
    ])
    if (request !== generation || path !== 'planner' || myPlayer()?.id !== me.id || previous !== editVersion)
      return
    if (player?._id !== me.id) throw Error()
    loadBuild(player, gear)
    if (buildOwner === player._id) offerCompanies(player)
  } catch {
    if (request === generation) notify('Couldn’t finish the profile import. Check your build inputs.')
  } finally {
    if (loadingBuild === me.id) loadingBuild = null
  }
}
async function offerCompanies(player) {
  const host = $('profileNote')
  const panel = document.createElement('div')
  panel.className = 'baseEstimate'
  host.append(panel)
  const update = await companyPicker(
    panel,
    player._id,
    prices,
    () => val('n'),
    (total) => {
      planner.fixedIncome(total)
      notify('Daily net income set to ' + fmt(total) + ' G. Review it after price changes.')
      run()
    }
  )
  if (panel.isConnected)
    updateEstimate = () => {
      if (panel.isConnected) update?.()
      else updateEstimate = null
    }
}
let updateEstimate = null
$('n').addEventListener('input', () => updateEstimate?.())
function personalize() {
  const me = myPlayer()
  const player = account.current()
  const unit = myUnit()
  const activeUnit = unit?.id || ''
  if (activeUnit !== lastUnit) {
    lastUnit = activeUnit
    if (path === 'desk' && arg === 'mu' && $('accountPanel') && $('dialog').open) desk()
    if (path === 'battles' && $('matches')) battles()
    if (path === 'intel' && document.querySelector('.intelPage')) intel()
  }
  if (buildOwner && idOk(buildOwner) && me?.id !== buildOwner)
    $('profileNote').querySelector('.baseEstimate')?.remove()
  if ($('salutation')) $('salutation').textContent = me ? 'Welcome back, ' + me.username : 'New player guide'
  put('importPlayer', icon('UserRoundPlus') + (me ? 'Load my build' : 'Import'))
  $('importPlayer').onclick = () => (me ? importMine() : (location.hash = 'players'))
  if ($('makePrimary'))
    $('makePrimary').textContent =
      me && location.hash === '#players/' + me.id ? 'My player' : 'Set as my player'
  if (path === 'planner' && player && !buildOwner && $('buildSource').textContent === 'Example') importMine()
  if ($('personalGuide')) {
    const n = Number(arg)
    const target =
      [5, 22, 23].includes(n) && unit
        ? ['desk/mu', unit.name + ' · Orders']
        : me && [24, 25, 26, 27].includes(n) && me.country
          ? ['world/' + me.country, 'My country']
          : me
            ? ['players/' + me.id, me.username + ' · My dashboard']
            : null
    $('personalGuide').innerHTML = target
      ? link(
          target[0],
          icon(target[0] === 'desk/mu' ? 'Shield' : 'ArrowRight') + esc(target[1]),
          'savedPlayerLink'
        )
      : ''
  }
  fillTools(player, path === 'tools' ? arg || 'batch' : '')
  if (path === 'tools' && state.loaded) fillProduction(arg, me, planner, label, routeEvents.signal)
  updateStrips()
  for (const node of document.querySelectorAll('[data-personal]')) {
    node.innerHTML =
      (me ? link('players/' + me.id, avatar(me) + esc(me.username), 'savedPlayerLink') : '') +
      (unit ? link('desk/mu', icon('Shield') + esc(unit.name), 'savedPlayerLink') : '')
  }
  paint()
}
const account = createAccount({ icon, paint, modal, notify, changed: personalize })
account.update()
window.onhashchange = navigate
navigate()
if (path !== 'players' || (arg && arg !== myPlayer()?.id)) account.refresh()
