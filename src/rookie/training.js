import { get, save } from '../api.js'
import { esc, fmt } from '../common.js'
import { hotspots } from '../guide-screens.js'
import { focusView, focusFrame, anchors } from '../screen-view.js'
import { topics } from '../guide-topics.js'
import { recipes } from '../seeds.js'
import { batchSize } from './model.js'

const stops = [
  [0, 'Your status bars', 'Look in the top right. These three bars tell you what you can do next.'],
  [
    5,
    'Country chat',
    'Open Chat on the left and pick your flag. Say hello and ask where your country posts orders.'
  ],
  [
    1,
    'Progression',
    'Select the chart on the right. Open Guides and choose Economy to start your first tutorial.'
  ],
  [
    2,
    'Companies',
    'Work earns production points (PP) at a company. Use Produce to turn those points into goods.'
  ],
  [
    9,
    'Inventory',
    'Check the number below each item. Keep enough ingredients for your next batch before you sell anything.'
  ],
  [
    7,
    'Military unit',
    'A military unit (MU) is a group of players who fight together. Check who leads it and when they fight.'
  ],
  [
    4,
    'Battles',
    'Crossed swords mark an active battle. Match the region and side to your orders before you spend Health.'
  ]
]
const bars = [
  ['health', 'Health', 'Fight', 'HeartPulse', '#70d694', 47.8, 110],
  ['hunger', 'Hunger', 'Eat', 'Utensils', '#ffa15f', 4, 4],
  ['energy', 'Energy', 'Work', 'Zap', '#64adff', 108, 180]
]

export function statusBars(icon, player) {
  const live = bars.every(([key]) => {
    const skill = player?.skills?.[key]
    return (
      Number.isFinite(skill?.currentBarValue) &&
      skill.currentBarValue >= 0 &&
      Number.isFinite(skill.total) &&
      skill.total > 0
    )
  })
  return `<div class="statusBars">${bars
    .map(([key, name, action, glyph, color, value, max]) => {
      const { currentBarValue: n, total } = live ? player.skills[key] : { currentBarValue: value, total: max }
      return `<div style="--bar:${color}">${icon(glyph)}<b>${name}</b><span>${action}</span>
      <small>${fmt(n, Number.isInteger(n) ? 0 : 1)} / ${fmt(total, 0)}</small>
      <div><i style="width:${Math.min(100, (100 * n) / total)}%"></i></div></div>`
    })
    .join(
      ''
    )}</div><small class="barSource">${live ? 'Public profile · ' + esc(player.username) + ' · ' + player.checkedAt + ' UTC' : 'Example from the map'}</small>`
}

const stages = [
  ['tour', 'helmet', 'Interface tour'],
  ['practice', 'pickaxe', 'Practice zone'],
  ['tasks', 'case1', 'Rookie checklist'],
  ['reading', 'paper', 'Written guides']
]
const num = (n) => String(n).padStart(2, '0')
export const welcome = (icon) => `
  <div class="welcomeBand">
    <div class="terrainLines" aria-hidden="true"></div>
    <div class="welcomeCopy">
      <div class="eyebrow"><i></i><span id="salutation">New player guide</span></div>
      <h1>Welcome to <span>WarEra</span></h1>
      <p>Learn the map, run your first company and prepare for your first battle.</p>
      <div class="welcomeActions">
        <a class="btn" href="#first-day">${icon('BookOpen')} First day guide</a>
        <button id="startTour" data-go="tour">Map tour ${icon('ArrowRight')}</button>
      </div>
      <button id="watchGuide" aria-controls="guideVideo"><i class="videoPlay" aria-hidden="true"></i> Watch video guide <small>9:25</small></button>
      <div data-personal></div>
    </div>
    <a class="dispatchGuide" href="#guide/29">
      <img src="/items/steel.png" alt="" width="94" height="94">
      <span><small>New guide</small>${topics[29][0]}</span>
      ${icon('ArrowUpRight')}
    </a>
  </div>
  <nav class="trainingPath" aria-label="Rookie training">
    ${stages
      .map(
        ([id, img, name], i) => `<button data-go="${id}"><img src="/items/${img}.png" alt="">
      <span><small>Step ${num(i + 1)}</small>${name}</span>${icon('ChevronRight')}</button>`
      )
      .join('')}
  </nav>
  <section class="trainingBlock" id="tour" tabindex="-1">
    <div class="trainingHeading"><h2><small>01</small>Explore the interface</h2>
      <span>${icon('MousePointerClick')} Select a number on the map</span></div>
    <div class="tourGrid">
      <div class="tourMap">
        <img src="/screens/dec-interface.webp" width="2880" height="1550" alt="WarEra map with the game controls along its edges">
        <svg class="pinLines" viewBox="0 0 2880 1550" aria-hidden="true">
          ${stops
            .map(([id]) => {
              const { x, y } = hotspots[id]
              const [a, b] = anchors[id]
              return `<g><line x1="${x * 28.8}" y1="${y * 15.5}" x2="${a}" y2="${b}"/><circle cx="${a}" cy="${b}" r="9"/></g>`
            })
            .join('')}
        </svg>
        ${stops
          .map(([id, title], i) => {
            const { x, y } = hotspots[id]
            return `<button data-stop="${i}" style="left:${x}%;top:${y}%" aria-label="${i + 1}. ${title}" title="${title}">${i + 1}</button>`
          })
          .join('')}
        <button id="enlargeTour" aria-label="Enlarge selected game control" title="Enlarge selected game control">${icon('Expand')}</button>
      </div>
      <div class="tourCard"><div id="tourNotes" aria-live="polite"></div>
        <div class="tourNav"><button id="tourPrev" aria-label="Previous stop">${icon('ArrowLeft')}</button>
          <a id="tourRead"></a><button id="tourNext"></button></div></div>
    </div>
  </section>
  <section class="trainingBlock videoGuide" id="guideVideo" aria-labelledby="videoTitle">
    <div class="trainingHeading">
      <h2 id="videoTitle"><small>${icon('CirclePlay')}</small> WarEra beginner’s guide</h2>
      <div class="videoLinks">
        <a href="https://youtu.be/SsVOYuOkDQY" target="_blank" rel="noopener noreferrer">Watch on YouTube ${icon('ArrowUpRight')}</a>
        <button id="closeVideo" aria-label="Close" title="Close" hidden>${icon('X')}</button>
      </div>
    </div>
    <div class="videoStage">
      <button id="playGuide" aria-label="Watch video guide">
        <img src="/screens/beginner-video.webp" width="1280" height="720" loading="lazy" alt="">
        <i class="videoPlay" aria-hidden="true"></i>
        <small>9:25</small>
      </button>
    </div>
  </section>
  <section class="trainingBlock" id="practice" tabindex="-1">
    <div class="trainingHeading"><h2><small>02</small>Practice zone</h2><span>${icon('Shield')} Practice only · No in-game changes</span></div>
    <div class="drill"><div class="drillList"></div><div id="exercise"></div></div>
  </section>
  <div id="tasks" class="trainingHeading" tabindex="-1"><h2><small>03</small>Rookie checklist</h2><button id="resumeTasks" class="btn"></button></div>`

export const readings = (icon) => `<section class="trainingBlock" id="reading" tabindex="-1">
  <div class="trainingHeading"><h2><small>04</small>Written guides</h2><a href="#guides/All">All ${Object.keys(topics).length} guides ${icon('ArrowRight')}</a></div>
  <div class="readGrid">${[
    [9, 'pickaxe'],
    [29, 'case2'],
    [21, 'chest'],
    [23, 'tank']
  ]
    .map(
      ([id, img]) =>
        `<a href="#guide/${id}/notes"><img loading="lazy" src="/items/${img}.png" alt=""><strong>${topics[id][0]}</strong>
    <span>${topics[id][1]}</span><b>Read guide ${icon('ArrowRight')}</b></a>`
    )
    .join('')}</div></section>`

export function training(root, context, target) {
  const { icon, paint, notify, profile } = context
  const find = (s) => root.querySelector(s)
  const stage = find('.videoStage')
  const poster = find('#playGuide')
  const closeVideo = find('#closeVideo')
  function stopVideo() {
    stage.querySelector('iframe')?.remove()
    poster.hidden = false
    closeVideo.hidden = true
  }
  function playVideo() {
    if (!stage.querySelector('iframe')) {
      poster.hidden = true
      closeVideo.hidden = false
      stage.insertAdjacentHTML('beforeend', `<iframe title="WarEra beginner’s guide"
        src="https://www.youtube-nocookie.com/embed/SsVOYuOkDQY?autoplay=1&amp;playsinline=1"
        referrerpolicy="strict-origin" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`)
    }
    stage.querySelector('iframe').focus({ preventScroll: true })
    const section = find('#guideVideo')
    const target = section.offsetHeight + 96 <= innerHeight ? section : stage
    target.scrollIntoView({ block: 'center' })
  }
  find('#watchGuide').onclick = poster.onclick = playVideo
  closeVideo.onclick = () => {
    stopVideo()
    poster.focus({ preventScroll: true })
  }
  context.signal.addEventListener('abort', stopVideo, { once: true })
  function go(id) {
    const el = find('#' + id)
    el.focus({ preventScroll: true })
    el.scrollIntoView({
      block: 'start',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    })
  }
  root.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(b.dataset.go)))
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) selectStage(e.target.id)
    },
    { rootMargin: '-15% 0px -65% 0px' }
  )
  function selectStage(id) {
    root
      .querySelectorAll('.trainingPath button')
      .forEach((b) => b.setAttribute('aria-current', b.dataset.go === id ? 'step' : 'false'))
  }
  selectStage(target ? 'tasks' : 'tour')
  stages.forEach(([id]) => observer.observe(find('#' + id)))
  context.signal.addEventListener('abort', () => observer.disconnect(), { once: true })

  let active = 0
  const last = get('tourStop', 0)
  let player = profile.current()
  function show(i) {
    active = i
    const [key, title, text] = stops[i]
    const { step, guide } = hotspots[key]
    root.querySelectorAll('[data-stop]').forEach((b, j) => b.setAttribute('aria-pressed', i === j))
    root.querySelectorAll('.pinLines g').forEach((line, j) => line.classList.toggle('active', i === j))
    find('#tourNotes').innerHTML = `<div class="stopCount">Stop ${num(i + 1)} / ${num(stops.length)}
      <div>${stops.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div></div>
      <h3>${title}</h3><p>${text}</p>
      ${i === 0 ? statusBars(icon, player) : '<div class="tourFocus"></div>'}`
    if (i) {
      find('.tourFocus').innerHTML =
        `<button class="shotPreview" aria-label="Expand ${title} screenshot">${focusFrame(step)}</button>`
      find('.tourFocus .shotPreview').onclick = () => focusView(null, step, context)
    }
    find('#tourRead').href = '#guide/' + guide
    find('#tourRead').innerHTML = icon('BookOpen') + ' Read guide'
    find('#tourPrev').disabled = !i
    find('#tourNext').innerHTML = (i === stops.length - 1 ? 'Practice' : 'Next') + icon('ArrowRight')
    find('#enlargeTour').onclick = () => focusView(null, step, context)
    paint()
  }
  function move(i) {
    if (i >= stops.length) return go('practice')
    show(i)
    if (!save('tourStop', i)) notify('Tour progress could not be saved on this device.')
    find('#startTour').innerHTML = (i ? 'Resume tour' : 'Map tour') + icon('ArrowRight')
    paint()
  }
  find('#tourPrev').onclick = () => move(active - 1)
  find('#tourNext').onclick = () => move(active + 1)
  root.querySelectorAll('[data-stop]').forEach((b, i) => (b.onclick = () => move(i)))
  if (Number.isInteger(last) && stops[last] && last) {
    find('#startTour').innerHTML = 'Resume tour' + icon('ArrowRight')
    active = last
  }
  show(active)
  profile.onChange((p) => {
    player = p
    if (!active) show(0)
  }, context.signal)
  practice(root, context, go)
}

const drills = [
  [
    'bars',
    'bread',
    'Read the bars',
    'Which bar do you need to work?',
    'Choose the resource you spend when you press Work at a company.',
    ['Health', 'Hunger', 'Energy'],
    2,
    [
      'Health lets you fight. Try another bar.',
      'Hunger lets you eat food to recover Health.',
      'Right! The blue Energy bar powers work.'
    ]
  ],
  [
    'batch',
    'steel',
    'Make steel',
    'How much steel can you make?',
    'You have 30 iron and 20 production points (PP) in your steel company.',
    ['1 steel', '2 steel', '3 steel'],
    1,
    [
      'You still have enough iron and points for one more.',
      'You used 20 iron and all 20 PP. You have 10 iron left.',
      'Check your points. You need 30 PP for three.'
    ]
  ],
  [
    'order',
    'rifle',
    'Follow orders',
    'Which side has both orders?',
    'Find the country flag and the military unit emblem in this battle screenshot.',
    ['Attack', 'Defend'],
    1,
    [
      'Look below the buttons. Both symbols are on the other side.',
      'Both orders point to Defend. In the game, check the timing before you hit.'
    ]
  ]
]

function practice(root, { icon, paint, notify }, go) {
  const saved = get('drills', [])
  const solved = new Set(drills.map((d) => d[0]).filter((k) => Array.isArray(saved) && saved.includes(k)))
  const list = root.querySelector('.drillList')
  const panel = root.querySelector('#exercise')
  function open(i) {
    list.innerHTML = drills
      .map(
        (
          [key, img, title],
          j
        ) => `<button aria-pressed="${i === j}" data-drill="${j}"><img src="/items/${img}.png" alt="">${title}
       ${icon(solved.has(key) ? 'CircleCheck' : 'ChevronRight')}</button>`
      )
      .join('')
    list.querySelectorAll('button').forEach((b, j) => (b.onclick = () => open(j)))
    const [key, , , question, explanation, choices, correct, feedback] = drills[i]
    const recipe = recipes.find((r) => r[0] === 'steel')
    const visual =
      i === 0
        ? statusBars(icon)
        : i === 1
          ? `<div class="recipeDemo"><img src="/items/iron.png" alt="">${recipe[3]} iron + ${recipe[1]} PP → <img src="/items/steel.png" alt="">1 steel</div>`
          : '<img class="battleDemo" src="/screens/dec-20-defense.webp" alt="Example battle. A flag and a unit emblem appear beneath Defend.">'
    panel.innerHTML = `<div>${visual}</div><div><small>Challenge ${num(i + 1)} / 03</small><h3>${question}</h3><p>${explanation}</p>
      <div class="answers">${choices.map((label, j) => `<button data-answer="${j}">${label}</button>`).join('')}</div>
      <div role="status"></div><button class="advance" hidden></button></div>`
    const next = panel.querySelector('.advance')
    const buttons = panel.querySelectorAll('[data-answer]')
    buttons.forEach(
      (b, j) =>
        (b.onclick = () => {
          const right = i === 1 ? j + 1 === batchSize(recipe, 20, 30).count : j === correct
          buttons.forEach((x) => x.removeAttribute('data-right'))
          b.dataset.right = right
          panel.querySelector('[role=status]').textContent = feedback[j]
          if (!right) return
          solved.add(key)
          if (!save('drills', [...solved])) notify('Practice progress could not be saved on this device.')
          list.children[i].querySelector('svg').outerHTML = icon('CircleCheck')
          const dest = drills.findIndex(([k]) => !solved.has(k))
          next.hidden = false
          next.innerHTML = (dest < 0 ? 'Open checklist' : 'Next challenge') + icon('ArrowRight')
          next.onclick = () => (dest < 0 ? go('tasks') : open(dest))
          buttons.forEach((x) => (x.disabled = true))
          paint()
        })
    )
    paint()
  }
  open(
    Math.max(
      0,
      drills.findIndex(([k]) => !solved.has(k))
    )
  )
}
