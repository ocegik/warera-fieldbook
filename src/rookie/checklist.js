import { welcome, readings, training } from './training.js'
import { get, save } from '../api.js'
import { walkthrough } from '../guide-screens.js'
import { focusView, focusFrame } from '../screen-view.js'

// Stable task keys are independent of whether the player has finished reading a chapter.
export const chapters = [
  {
    title: 'First steps',
    icon: 'Compass',
    tasks: [
      [
        'flag',
        'helmet',
        'Join your country chat',
        'Open your portrait and look for the flag beside your name.',
        'Back on the map, open Chat on the left and choose that flag. Ask where your country posts orders for new players. That’s where you’ll find out which battles to join later.',
        10,
        2
      ],
      [
        'bars',
        'bread',
        'Check your three bars',
        'Find Health, Hunger and Energy at the top of the map.',
        'Green Health lets you fight. Orange Hunger tells you how much you can eat to recover Health. Blue Energy pays for work, recruiting and training. At zero Health you can wait for recovery. If Work is unavailable, check Energy before buying food.',
        12,
        0
      ],
      [
        'tutorial',
        'case1',
        'Start the Economy tutorial',
        'Open Progression → Guides and select Economy.',
        'Look for the rising chart on the right edge of the map. Follow the highlighted action in WarEra, then return to Guides to see what’s left. If you’ve already started, resume at the first unfinished step.',
        9,
        0
      ],
      [
        'iron',
        'pickaxe',
        'Work at your first company',
        'Open Companies on the bottom bar and choose a company.',
        'Use Iron if you have it, or follow the same steps with your starter product. Check your stored production points (PP), then press Work once. The blue Energy bar drops and your company gains points. These points are what you spend to make goods.',
        9,
        2
      ],
      [
        'produce',
        'iron',
        'Produce your first batch',
        'Select Produce next to Work and check the batch size.',
        'Confirm the batch and open Inventory. For iron, look for the grey pile and read the number below it. If you have a steel company, keep some iron for the next step.',
        9,
        3
      ]
    ]
  },
  {
    title: 'Work & trade',
    icon: 'Factory',
    tasks: [
      [
        'steel',
        'steel',
        'Check what steel costs to make',
        'Look for the required ingredients and production points.',
        'When the tutorial offers Steel, open it in Companies. If you produce a different item, follow its recipe instead. Preview Produce. One steel takes 10 iron and 10 points in Steel. If iron is missing, make more in Iron. If points are missing, use Work in Steel. After making steel, look for the beam in Inventory.',
        9,
        4
      ],
      [
        'stock',
        'toolbox',
        'Separate spare goods from supplies',
        'Open Inventory and decide how much you can afford to sell.',
        'Reserve what you need for the next batch first. For example, if you have 30 iron and want to keep 20 for production, only price the other 10 for sale.',
        16,
        0
      ],
      [
        'price',
        'concrete',
        'Compare buy and sell orders',
        'Open Market → Trading and choose a product you own.',
        'The top buyer’s price is what you could receive now. The cheapest seller’s price is what you would pay to buy. Check the quantity beside each offer. A small order may only cover part of your stock.',
        19,
        1
      ],
      [
        'wallet',
        'case2',
        'Check your spendable coins',
        'Open your profile and find Money under Wealth.',
        'Total wealth includes your equipment, stock and companies. Only the Money line tells you what you can spend today. Leave enough for your next production batch before shopping for gear.',
        7,
        0
      ]
    ]
  },
  {
    title: 'Missions & skills',
    icon: 'Medal',
    tasks: [
      [
        'daily',
        'woodenCase',
        'Pick a daily mission',
        'Check the daily, weekly and monthly boards in Missions.',
        'Look for a work task that appears on several boards. Daily missions reset at midnight UTC, weekly on Monday and monthly on the first. Check the reset timers, complete the action in WarEra and come back to see which counters moved.',
        11,
        0
      ],
      [
        'claim',
        'case1',
        'Collect your rewards',
        'Press Claim beside a finished task, then check the set reward.',
        'Individual tasks and the whole set have separate rewards. The example shows the daily set claimed at seven tasks. Check your own set target above the list and claim the bonus when it’s ready.',
        11,
        1
      ],
      [
        'milestones',
        'case2',
        'Find your next milestone',
        'Open Milestones beside Missions and look for a nearly full bar.',
        'Read how many actions remain and choose one that fits your normal routine. Check each finished milestone for a reward before spending more Energy.',
        11,
        3
      ],
      [
        'skills',
        'hammer',
        'Review your skill points',
        'Open Profile → Skills and check how many points you have left.',
        'Look at the filled ranks before spending. If you regularly run out of Energy while working, compare the next Energy rank with the extra points you’d earn per Work action. You can complete this step without resetting anything.',
        13,
        1
      ]
    ]
  },
  {
    title: 'Your first battle',
    icon: 'Swords',
    tasks: [
      [
        'gear',
        'chest',
        'Inspect your equipment',
        'Check your equipped items and their remaining durability.',
        'Open Equipment from your profile. A nearly worn-out item may need replacing during a long battle. Check its price and how many coins you can spare before committing to a fight.',
        21,
        1
      ],
      [
        'supplies',
        'ammo',
        'Pack ammunition and food',
        'Match your ammo to your weapon and count the food in Inventory.',
        'Check what you already have before opening the market. Compare the cost of a small refill with your spare coins. Food can restore Health only when you have Hunger available.',
        21,
        3
      ],
      [
        'orders',
        'tank',
        'Find your country’s battle order',
        'Open Battles → Active and look for the flag and priority number.',
        'Check the region against the latest message in country chat. Open that battle and check both flags. If the orders disagree, ask your group where to fight before spending any Health.',
        22,
        0
      ],
      [
        'fight',
        'rifle',
        'Fight on the right side',
        'Match the ordered flag to Attack or Defend and check the timer.',
        'Read any timing instructions from your group. When it’s time, make one hit for the ordered side. Look at your Health, ammunition and durability afterward so you know the cost of another hit.',
        22,
        3
      ]
    ]
  }
]

const shortcuts = {
  iron: ['guide/29', 'Plan your first companies'],
  daily: ['guide/29', 'Check mission resets'],
  steel: ['tools/batch', 'Calculate a batch'],
  price: ['market/steel', 'Compare orders'],
  wallet: ['players', 'Look up a player'],
  skills: ['planner', 'Plan a build'],
  orders: ['intel', 'View live battles']
}
const tasks = chapters.flatMap((c) => c.tasks)
const storageKey = 'checkpoints'
const num = (n) => String(n).padStart(2, '0')
export function checklist(root, context, target) {
  const { icon, paint, modal, notify } = context
  const saved = get(storageKey, [])
  const done = new Set(tasks.map((t) => t[0]).filter((id) => Array.isArray(saved) && saved.includes(id)))
  const remaining = () => chapters.findIndex((c) => c.tasks.some(([id]) => !done.has(id)))
  let current = Math.max(0, remaining())
  const find = (s) => root.querySelector(s)
  root.innerHTML = `<div class="checklist">
    ${welcome(icon)}
    <div class="taskLayout">
      <div class="progressRail">
        <div class="progressTitle"><h2>Your progress</h2><strong></strong></div>
        <div class="segments" aria-hidden="true">${tasks.map(() => '<i></i>').join('')}</div>
        <div id="progressText" role="status"></div>
        <div class="phaseList">${chapters
          .map(
            ({ title, icon: k }, i) =>
              `<button data-phase="${i}">${icon(k)}<span>${title}</span><small></small></button>`
          )
          .join('')}
        </div>
        <select aria-label="Checklist chapter"></select>
        <div class="saveLine">${icon('Bookmark')}<span>Saved in this browser</span><button id="resetTasks">Reset</button></div>
      </div>
      <div id="phaseContent"></div>
    </div>
    ${readings(icon)}
    <div class="nextReads">
      <div class="eyebrow"><i></i>Beyond the checklist</div>
      <h2>Keep exploring</h2>
      <div>${[
        ['levels', 'paper', 'Level guides', 'See what to do at your next level.'],
        ['faq', 'case1', 'FAQs', 'Get answers about companies, gear and combat.'],
        ['ops', 'hammer', 'Player tools', 'Plan a strike, compare skills and fund supplies.'],
        ['intel', 'tank', 'Live intel', 'Check prices, active battles and bounties.']
      ]
        .map(
          ([route, img, name, text]) =>
            `<a href="#${route}"><img src="/items/${img}.png" alt=""><strong>${name} ${icon('ArrowUpRight')}</strong><span>${text}</span></a>`
        )
        .join('')}</div>
    </div>
  </div>`

  training(root, context, target)
  const phase = find('#phaseContent')
  const scrollTo = (el) => {
    el.scrollIntoView({
      block: 'start',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    })
  }
  function progress() {
    const complete = done.size === tasks.length
    find('.progressTitle strong').textContent = Math.round((done.size / tasks.length) * 100) + '%'
    find('#progressText').textContent = done.size + ' of ' + tasks.length + ' checkpoints complete'
    find('.segments')
      .querySelectorAll('i')
      .forEach((s, i) => s.classList.toggle('filled', i < done.size))
    root.querySelectorAll('[data-phase]').forEach((b, i) => {
      const list = chapters[i].tasks
      const count = list.filter(([k]) => done.has(k)).length
      b.querySelector('small').textContent = count + '/' + list.length
      b.setAttribute('aria-pressed', current === i)
      b.classList.toggle('finished', count === list.length)
    })
    const select = find('.progressRail select')
    select.innerHTML = chapters
      .map((group, i) => {
        const count = group.tasks.filter(([id]) => done.has(id)).length
        return `<option value="${i}">${num(i + 1)} · ${group.title} (${count}/${group.tasks.length})</option>`
      })
      .join('')
    select.value = current
    find('#resumeTasks').innerHTML =
      (complete ? 'Review checklist' : done.size ? 'Continue checklist' : 'Start checklist') +
      icon('ArrowDown')
    find('#resetTasks').hidden = !done.size
    const next = current + 1 < chapters.length ? current + 1 : remaining()
    find('.phaseFooter').innerHTML = complete
      ? `<strong>${icon('CircleCheck')} All checkpoints complete</strong><a href="#desk">Explore player roles ${icon('ArrowRight')}</a>`
      : next === current
        ? `<button data-resume>Go to next unchecked step ${icon('ArrowRight')}</button>`
        : `<button data-next="${next}">${next > current ? 'Next' : 'Continue'} · ${chapters[next].title} ${icon('ArrowRight')}</button>`
    paint()
  }
  function show(i) {
    current = i
    const group = chapters[i]
    phase.innerHTML = `<div class="phaseHeading"><span>${num(i + 1)}</span><h2 tabindex="-1">${group.title}</h2>
      <button id="expandTasks" aria-expanded="false">Expand all ${icon('ChevronsUp')}</button></div>
      <div class="taskRows">${group.tasks
        .map(
          ([key, img, title, summary, detail, guide, step], index) =>
            `<div class="taskRow">
          <label><input type="checkbox" aria-label="${title}" value="${key}" ${done.has(key) ? 'checked' : ''}><span>${icon('Check')}</span></label>
          <details><summary><img src="/items/${img}.png" alt=""><span><strong>${title}</strong><span class="taskSummary">${summary}</span></span>${icon('ChevronDown')}</summary>
            <div class="taskHelp"><div class="taskVisual">
            <button class="shotPreview" data-see="${index}" aria-label="Expand screenshot · ${title}">${focusFrame(walkthrough(guide)[step], true, true)}${icon('Expand')}</button>
            <p>${detail}</p></div>
            <a href="#guide/${guide}">Read guide ${icon('ArrowUpRight')}</a>
            ${shortcuts[key] ? `<a href="#${shortcuts[key][0]}">${shortcuts[key][1]} ${icon('ArrowRight')}</a>` : ''}</div>
          </details>
        </div>`
        )
        .join('')}</div><div class="phaseFooter"></div>`
    const rows = [...phase.querySelectorAll('details')]
    const expand = find('#expandTasks')
    const update = () => {
      const open = rows.every((r) => r.open)
      expand.firstChild.textContent = open ? 'Collapse all ' : 'Expand all '
      expand.setAttribute('aria-expanded', open)
    }
    rows.forEach((d) => (d.ontoggle = update))
    expand.onclick = () => {
      const open = !rows.every((r) => r.open)
      rows.forEach((d) => (d.open = open))
      update()
    }
    progress()
  }
  function changePhase(i) {
    show(i)
    find('.phaseHeading h2').focus({ preventScroll: true })
    scrollTo(phase)
  }
  root.querySelectorAll('[data-phase]').forEach((b, i) => (b.onclick = () => changePhase(i)))
  find('.progressRail select').onchange = (e) => show(+e.target.value)
  phase.onclick = (e) => {
    // A browser Back from a guide or tool should reopen the exact instructions.
    const outbound = e.target.closest('.taskHelp a')
    if (outbound && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      const id = outbound.closest('.taskRow').querySelector('input').value
      history.replaceState(null, '', '#checklist/' + id)
    }
    const button = e.target.closest('button')
    if (!button) return
    if (button.hasAttribute('data-see')) {
      const [, , , , , guide, step] = chapters[current].tasks[+button.dataset.see]
      focusView(null, walkthrough(guide)[step], context)
    }
    if (button.hasAttribute('data-resume')) find('#resumeTasks').click()
    if (button.hasAttribute('data-next')) changePhase(+button.dataset.next)
  }
  function persist() {
    if (!save(storageKey, [...done])) {
      find('.saveLine span').textContent = 'Progress won’t survive a reload'
      notify('Allow browser storage to keep your checklist.')
    }
    progress()
  }
  phase.onchange = (e) => {
    const box = e.target
    if (box.checked) done.add(box.value)
    else done.delete(box.value)
    persist()
  }
  find('#resumeTasks').onclick = () => {
    show(Math.max(0, remaining()))
    const first = phase.querySelector('input:not(:checked)')
    if (first) {
      first.closest('.taskRow').querySelector('details').open = true
      first.focus({ preventScroll: true })
    }
    scrollTo(first && first !== phase.querySelector('input') ? first.closest('.taskRow') : phase)
  }
  find('#resetTasks').onclick = () => {
    modal(
      `<h2>Reset your checklist?</h2><p>This clears all your checked steps in this browser. Your guides and saved builds will stay as they are.</p><div class="row"><button id="cancelReset">Cancel</button><button class="btn" id="confirmReset">Reset checklist</button></div>`
    )
    const dialog = document.querySelector('#dialog')
    dialog.querySelector('#cancelReset').onclick = () => dialog.close()
    dialog.querySelector('#confirmReset').onclick = () => {
      dialog.close()
      done.clear()
      show(0)
      persist()
    }
  }
  const taskChapter = chapters.findIndex((group) => group.tasks.some(([id]) => id === target))
  const chapter = taskChapter >= 0 ? taskChapter : Number(target) - 1
  if (chapters[chapter]) {
    show(chapter)
    const row = taskChapter >= 0 ? find(`.taskRow input[value="${target}"]`).closest('.taskRow') : null
    if (row) row.querySelector('details').open = true
    requestAnimationFrame(() => {
      if (!phase.isConnected) return
      scrollTo(row || phase)
    })
  } else show(current)
}
