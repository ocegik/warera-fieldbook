import { recipes } from '../seeds.js'
import { steps } from '../guide-screens.js'
import { screen } from '../screen-view.js'

// Crop the supplied captures around the same controls highlighted in the handbook.
const lessons = [
  {
    title: 'Ask for help',
    lines: [
      'On the map, tap <b>Chat</b> on the left.',
      'Tap <b>your country’s flag</b>.',
      'Say “I’m new. Can you help me start a company?”'
    ],
    shot: 'chat',
    crop: [0, 0, 596, 150],
    caption: 'India is just an example.'
  },
  {
    title: 'Know your bars',
    lines: [
      '<b>Health</b> lets you fight.',
      '<b>Hunger</b> lets you eat to heal.',
      '<b>Energy</b> lets you work.'
    ],
    shot: 'bars',
    crop: [2209, 0, 431, 88],
    caption: 'Every hour, each bar fills a little until it’s full.'
  },
  {
    title: 'Pick a mission',
    lines: [
      'Open your profile. Tap <b>Missions</b>.',
      'Check <b>Starting</b>, then <b>Daily</b>.',
      'Look for a task you can do in a company.'
    ],
    shot: 'starting',
    crop: [0, 0, 476, 160],
    caption: 'Missions give you XP to level up faster.'
  },
  {
    title: 'Limestone first',
    lines: [
      'Tap <b>Companies</b> below the map.',
      'When you can choose, start a <b>Limestone</b> company.',
      'Already have a different one? Keep it.'
    ],
    shot: 'company',
    crop: [2450, 1360, 430, 190],
    caption: 'Look for the factory next to Market.'
  },
  {
    title: 'Make limestone',
    lines: [
      'Open your <b>Limestone</b> company.',
      'Tap <b>Work</b> to get points.',
      'Tap <b>Produce</b> to make limestone.'
    ],
    shot: 'workAndProduce',
    crop: [0, 594, 794, 158],
    caption: 'Keep the limestone. You’ll need it next.'
  },
  {
    title: 'Concrete next',
    lines: [
      'Build a <b>Concrete</b> company when you can afford it.',
      'Tap <b>Work</b> there to get points.',
      'Tap <b>Produce</b> to make concrete.'
    ],
    shot: 'recipe',
    caption: 'Save concrete to build more companies.'
  },
  {
    title: 'Claim your XP',
    lines: [
      'Go back to <b>Missions</b>.',
      'Tap <b>Claim</b> on each finished task.',
      'Claim the bonus when the set is ready.'
    ],
    shot: 'claim',
    crop: [0, 164, 476, 139],
    caption: 'Finish more missions to level up faster.'
  },
  {
    title: 'Economy skills',
    lines: [
      '<b>Energy</b> lets you work more.',
      '<b>Production</b> gives more points per shift.',
      '<b>Companies limit</b> adds more slots.'
    ],
    shot: 'profile',
    crop: [0, 186, 574, 169],
    caption: 'Level up to get skill points. Pick these three in Profile → Skills.'
  }
]

const sizes = {
  'dec-chat': [596, 150],
  'dec-interface': [2880, 1550],
  'dec-workshop': [794, 1166],
  'dec-economy': [790, 1340],
  missions: [476, 800]
}

function example({ shot, crop, caption }) {
  if (shot === 'recipe') {
    const [, points, , limestone] = recipes.find(([key]) => key === 'concrete')
    return `<figure>
      <div class="dayRecipe">
        <div><img src="/items/limestone.png" alt="">${limestone} limestone</div>
        <b>+</b><div><img src="/items/pickaxe.png" alt="">${points} points</div>
        <b>=</b><div><img src="/items/concrete.png" alt="">1 concrete</div>
      </div>
      <figcaption>${caption}</figcaption>
    </figure>`
  }
  const [file, [x, y, w, h], label] = steps[shot]
  const [width, height] = sizes[file]
  const [left, top, cw, ch] = crop
  return `<figure>
    <div class="dayCrop" style="aspect-ratio:${cw}/${ch}">
      <div style="width:${(100 * width) / cw}%;left:${(-100 * left) / cw}%;top:${(-100 * top) / ch}%">
        <img src="${screen(file)}" alt="WarEra example · ${label}" width="${width}" height="${height}">
        ${shot === 'bars' ? '' : `<span style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span>`}
      </div>
    </div>
    <figcaption>${caption}</figcaption>
  </figure>`
}

const recap = [
  [
    'Do',
    'Check',
    ['Ask for help in country chat.', 'Make limestone, then concrete.', 'Finish missions and claim XP.']
  ],
  [
    'Don’t',
    'X',
    [
      'Don’t sell all your limestone.',
      'Don’t rush into battles.',
      'Don’t fight in armor above <strong>green</strong>.'
    ]
  ]
]

export function firstDay(root, { icon, paint, signal }) {
  root.innerHTML = `<div class="firstDay">
    <div class="dayBackdrop" aria-hidden="true"></div>
    <div class="dayTop">
      <div class="dayBrand"><img src="/mark.svg" width="33" height="33" alt="">WarEra <span>First day guide</span></div>
      <button class="dayExpand" aria-label="Full screen" title="Full screen">${icon('Expand')}</button>
      <a href="#rookie" aria-label="Exit guide">Exit ${icon('X')}</a>
    </div>
    <div class="dayStage"></div>
  </div>`
  const guide = root.firstElementChild
  const stage = guide.querySelector('.dayStage')
  const expand = guide.querySelector('.dayExpand')
  const end = lessons.length + 1
  let current = 0
  let back = 0

  function intro() {
    return `<div class="dayIntro">
      <p class="dayWelcome">Welcome to the WarEra community</p>
      <h1>Survive your <em>first day</em></h1>
      <p>Focus on just two things today. Build companies and finish missions.</p>
      <div class="dayActions">
        <button class="btn" data-day="1">Start guide ${icon('ArrowRight')}</button>
        <button data-day="${end}">${icon('ListChecks')} Do’s &amp; don’ts</button>
      </div>
    </div>`
  }

  function summary() {
    return `<div class="dayRecap">
      <h1>Do’s <em>&amp;</em> don’ts</h1>
      <div>${recap
        .map(
          ([title, glyph, items]) => `<section>
        <h2>${title}</h2>
        <ul>${items.map((item) => `<li>${icon(glyph)}<div>${item}</div></li>`).join('')}</ul>
      </section>`
        )
        .join('')}</div>
    </div>`
  }

  function lesson(step) {
    const bars = ['HeartPulse', 'Utensils', 'Zap']
    return `<div class="dayLesson">
      <div>
        <p class="dayStep">Step ${current} of ${lessons.length}</p>
        <h1>${step.title}</h1>
        <ol>${step.lines
          .map(
            (line, i) =>
              `<li>${step.shot === 'bars' ? icon(bars[i]) : `<span>${i + 1}</span>`}<div>${line}</div></li>`
          )
          .join('')}</ol>
      </div>
      ${example(step)}
    </div>`
  }

  function controls() {
    return `<div class="dayControls">
      <button data-day="${back}">${icon('ArrowLeft')} Back</button>
      <div class="dayProgress" role="group" aria-label="Jump to a step">
        ${[...lessons.map((l) => l.title), 'Do’s &amp; don’ts']
          .map(
            (title, i) =>
              `<button data-day="${i + 1}" title="${title}" aria-label="${title}" ${current === i + 1 ? 'aria-current="step"' : ''}>${i === lessons.length ? icon('ListChecks') : ''}</button>`
          )
          .join('')}
      </div>
      ${
        current === end
          ? `<a class="btn" href="#checklist">Checklist ${icon('ArrowRight')}</a>`
          : `<button class="btn" data-day="${current + 1}">${current === lessons.length ? 'Do’s &amp; don’ts' : 'Next'} ${icon('ArrowRight')}</button>`
      }
    </div>`
  }

  function show(index) {
    if (index > end || (index && index === current)) return
    back = index === end ? current : Math.max(0, index - 1)
    current = index
    guide.dataset.scene = index === 0 ? 'intro' : index === end ? 'recap' : 'lesson'
    stage.innerHTML =
      index === 0 ? intro() : (index === end ? summary() : lesson(lessons[index - 1])) + controls()
    paint()
    const heading = stage.querySelector('h1')
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
    guide.scrollTop = 0
    window.scrollTo(0, 0)
  }

  stage.onclick = (e) => {
    const button = e.target.closest('[data-day]')
    if (button) show(Number(button.dataset.day))
  }
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
      if (e.key === 'Escape' && !document.fullscreenElement) location.hash = 'rookie'
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        show(e.key === 'ArrowRight' ? current + 1 : back)
      }
    },
    { signal }
  )

  expand.hidden = !document.fullscreenEnabled
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement === guide) await document.exitFullscreen()
      else await guide.requestFullscreen()
    } catch {
      // Embedded previews may block native fullscreen. Keep the page-wide guide available.
      expand.hidden = true
    }
  }
  document.addEventListener(
    'fullscreenchange',
    () => {
      const label = document.fullscreenElement === guide ? 'Exit full screen' : 'Full screen'
      expand.title = label
      expand.setAttribute('aria-label', label)
    },
    { signal }
  )
  signal.addEventListener(
    'abort',
    () => {
      if (document.fullscreenElement === guide) document.exitFullscreen().catch(() => {})
      guide.remove()
    },
    { once: true }
  )
  show(0)
}
