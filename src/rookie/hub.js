import { walkthrough } from '../guide-screens.js'
import { focusView, focusFrame } from '../screen-view.js'
import { esc } from '../common.js'
import { get } from '../api.js'
import { item } from '../media.js'
import { groups, questions, searchQuestions } from './questions.js'
import { mountTool } from './tools.js'
import { topics } from '../guide-topics.js'
const screens = {
  energy: [12, 0],
  pp: [9, 2],
  rewards: [11, 1],
  side: [22, 3],
  first: [9, 4],
  profit: [15, 1],
  chain: [16, 3],
  engine: [15, 0],
  concrete: [19, 0],
  wealth: [7, 0],
  hire: [17, 2],
  happy: [17, 1],
  traits: [17, 0],
  hammer: [18, 1],
  ready: [7, 3],
  reset: [13, 3],
  three: [2, 0],
  level: [13, 1],
  million: [4, 1],
  burst: [20, 0],
  armor: [20, 2],
  tank: [21, 2],
  food: [21, 4],
  pill: [12, 0],
  bonus: [22, 0],
  connection: [26, 3],
  move: [24, 3],
  merc: [23, 0],
  contract: [5, 0],
  unit: [23, 0],
  president: [24, 1],
  conflict: [26, 4],
  start: [9, 1],
  verify: [10, 2],
  slow: [28, 0],
  update: [12, 3],
  help: [28, 2]
}
const order = [
  'start',
  'energy',
  'pp',
  'first',
  'rewards',
  'side',
  'profit',
  'ready',
  'hire',
  'engine',
  'burst',
  'happy',
  'three',
  'hammer',
  'reset',
  'food',
  'contract',
  'move',
  'wealth'
]
const actions = {
  'tools/batch': 'Calculate your first batch',
  economy: 'Company planner',
  market: 'Check orders',
  players: 'Player lookup',
  log: 'Daily wealth',
  levels: 'Level guides',
  'tools/tool': 'Compare hammers',
  'tools/hire': 'Hiring calculator',
  planner: 'Build planner',
  world: 'Countries',
  battles: 'Battles',
  'desk/mu': 'Military units',
  contracts: 'Contracts',
  'desk/politics': 'Politics',
  screens: 'Screen tour',
  guides: 'Starter lessons',
  'tools/news': 'Check updates'
}
const academy = 'https://discord.com/channels/1371015178610802809/'
export function hub(root, arg, { icon, paint, modal, profile }) {
  const match = questions.find((q) => q.id === arg)
  const saved = Object.entries(get('watch', {}))
    .filter(([id]) => /^[a-f0-9]{24}$/.test(id))
    .slice(-3)
  let group = match?.group ?? -1
  const route = (k) => `<a href="#${k}">${actions[k]} ${icon('ArrowRight')}</a>`
  root.innerHTML = `<div class="rookie">
 <div class="rqHero">
 <div class="eyebrow"><i></i>Player FAQs</div>
 <h1>Common questions</h1>
 <form id="rqSearch">${icon('Search')}<input aria-label="Search rookie questions" type="search" maxlength="125" autocomplete="off" placeholder="Search missions, food or company upgrades"><button class="btn" aria-label="Find answers">${icon('ArrowRight')}</button></form>
 <div class="rqQuick">New to the game? <a href="#rookie">Start the map tour ${icon('ArrowRight')}</a></div>
 </div>
 <div class="rqGrid"><div class="rqLeft">
 <div class="rqHead"><h2>Questions</h2><span id="rqCount" aria-live="polite"></span></div>
 <div id="rqTabs">${['All topics', ...groups.map((x) => x[0])].map((t, i) => `<button data-topic="${i - 1}">${t}</button>`).join('')}</div>
 <div id="rqList"></div>
 </div><div class="rqRight">
 <div class="rqPlayer"><div class="rqArt">${item('helmet')}${item('rifle')}${item('ammo')}</div>
 <div class="rqKicker">${icon('ScanLine')} Player lookup</div>
 <h2>Check your stats</h2>
 <p>See your cash, damage potential and company returns.</p>
 <div data-personal></div>
 <form id="rqPlayerForm"><input required minlength="2" maxlength="80" aria-label="Player name or ID" placeholder="Player name or ID"><button class="btn" aria-label="Look up player">${icon('ArrowRight')}</button></form>
 ${saved.map(([id, s]) => `<a href="#players/${id}">${icon('Star')} ${esc(s)}</a>`).join('')}
 <small>Public profiles · No sign-in needed</small></div>
 <div class="rqLinks"><h3>Quick tools</h3>
 ${[
   ['steel', 'economy', 'Plan your companies'],
   ['hammer', 'tools/hire', 'Check a hire'],
   ['tank', 'planner', 'Build a war loadout'],
   ['case1', 'log', 'Track daily profit']
 ]
   .map(([img, href, t]) => `<a href="#${href}">${item(img)}${t}${icon('ChevronRight')}</a>`)
   .join('')}</div>
 <details class="rqCredits"><summary>Where these questions came from</summary>
 <p>These questions come from the WarEra India community’s <a href="${academy}1484936242603753542">rookie chat</a>. Each answer links to a guide with sources and examples.</p>
 <a href="${academy}1446912826617761888">Visit the Academy ${icon('ExternalLink')}</a></details>
 </div></div></div>`
  const input = root.querySelector('#rqSearch input'),
    list = root.querySelector('#rqList'),
    tabs = root.querySelector('#rqTabs')
  function draw(open) {
    const q = input.value.trim()
    let results = searchQuestions(q, group)
    if (!q && group === -1)
      results.sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99))
    for (const b of tabs.children) b.setAttribute('aria-pressed', Number(b.dataset.topic) === group)
    root.querySelector('#rqCount').textContent = results.length + ' of ' + questions.length
    list.innerHTML =
      results
        .map(
          ({
            id,
            title,
            group: g,
            lead,
            steps,
            guide,
            action,
            tool
          }) => `<details data-question="${id}" name="rookies">
 <summary>${item(groups[g][1])}<span>${title}</span>${icon('ChevronRight')}</summary>
 <div class="rqAnswer"><p>${lead}</p>
 <button class="shotPreview" data-shot="${id}" aria-label="Expand screenshot"></button><ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>
 ${tool ? `<div class="rqTool" data-calc="${tool}"></div>` : ''}
 <div class="rqNext">${route(action)}<a href="#guide/${guide}">${icon('BookOpen')} ${topics[guide][0]}</a></div></div>
 </details>`
        )
        .join('') ||
      `<p>No matching question. Try a shorter search, <a href="#guides/All">browse the guides</a> or <button id="rqClear">show all questions</button>.</p>`
    for (const d of list.querySelectorAll('details')) {
      d.querySelector('[data-shot]').onclick = () => {
        const [guide, index] = screens[d.dataset.question]
        focusView(null, walkthrough(guide)[index], { icon, paint, modal })
      }
      const select = (expanded) => {
        d.open = expanded
        if (expanded) {
          const [guide, index] = screens[d.dataset.question]
          const shot = d.querySelector('[data-shot]')
          if (!shot.children.length) {
            shot.innerHTML = focusFrame(walkthrough(guide)[index]) + icon('Expand')
            paint()
          }
          const el = d.querySelector('[data-calc]')
          if (el && !el.children.length) mountTool(el, el.dataset.calc, profile.current())
        }
        history.replaceState(null, '', expanded ? '#rookie/' + d.dataset.question : '#faq')
        if (d.getBoundingClientRect().top < 68) d.scrollIntoView({ block: 'start' })
      }
      d.querySelector('summary').onclick = (e) => {
        e.preventDefault()
        select(!d.open)
      }
      if (open === d.dataset.question) {
        select(true)
        requestAnimationFrame(() => {
          if (d.isConnected && d.open) d.scrollIntoView({ block: 'start' })
        })
      }
    }
    if (!results.length)
      root.querySelector('#rqClear').onclick = () => {
        input.value = ''
        group = -1
        draw()
      }
    paint()
  }
  tabs.onclick = (e) => {
    if (e.target.matches('button')) {
      if (+e.target.dataset.topic === -1) input.value = ''
      group = +e.target.dataset.topic
      history.replaceState(null, '', '#faq')
      draw()
    }
  }
  input.oninput = () => {
    group = -1
    history.replaceState(null, '', '#faq')
    draw()
  }
  input.form.onsubmit = (e) => {
    e.preventDefault()
    const d = list.querySelector('details')
    if (d) {
      if (!d.open) d.querySelector('summary').click()
      d.scrollIntoView()
      d.querySelector('summary').focus({ preventScroll: true })
    }
  }
  root.querySelector('#rqPlayerForm').onsubmit = (e) => {
    e.preventDefault()
    const value = e.target.querySelector('input').value.trim()
    if (value.length >= 2) location.hash = 'players/' + encodeURIComponent(value)
  }
  draw(match?.id)
}
