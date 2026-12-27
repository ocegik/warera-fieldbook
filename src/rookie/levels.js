import { get, save } from '../api.js'
import { myPlayer } from '../account.js'
import { $, esc, int, num } from '../common.js'
import { item } from '../media.js'
import { route, total } from '../solver.js'
import { recipes } from '../seeds.js'
import { batchSize } from './model.js'

const goals = [
  [
    5,
    'First companies',
    'iron',
    'Unlock the market, military units and donations.',
    [
      [
        'Finish Economy first',
        'Open Progression → Guides. In Companies, work once in Iron for 10 Energy, then Produce. Check Inventory for the grey pile. Follow your starter product if it differs.',
        'guide/9'
      ],
      [
        'Complete the other four guides',
        'Resume Gear, Military, Progression and Social as they become available. Claim each finish. Five guide completions give 250 XP in total.',
        'screens'
      ],
      [
        'Claim the Starting board',
        'Check Missions → Starting. Finish the available steps, claim each 50 XP task and check the separate 500 XP set reward.',
        'guide/11'
      ],
      [
        'Use your remaining daily XP',
        'If your profile still shows action XP, work in a company with storage space. Recheck after each action. Then claim any finished Milestones.',
        'rookie/energy'
      ]
    ]
  ],
  [
    7,
    'Production shortcuts',
    'steel',
    'Unlock Produce All, crafting, bulk dismantling and opening cases in bulk.',
    [
      [
        'Join a military unit',
        'Check Country Chat for a recruiting unit. If Help 2 MU members appears, use the help buttons on two eligible requests.',
        'desk/mu'
      ],
      [
        'Buy only a missing ingredient',
        'If your mission asks for 4 G of purchases, buy iron you already need for steel. Check the spend counter before making a second purchase.',
        'market/iron'
      ],
      [
        'Check the donation milestone',
        'Open Milestones → Donate to MU or Country. The first targets shown are 2, 3, 5, 8, 13, 21, 34, 54 and 86 G. Read the active counter. Donate only spare coins to a group you support. Claim the reward before checking the next target.',
        'guide/11'
      ],
      [
        'Set up the next batch',
        'Check the Automated Engine level in your company. Compare the points it adds while you are away with the ingredients you own. At level 7 try Produce All after checking each recipe.',
        'guide/29'
      ]
    ]
  ],
  [
    10,
    'First war build',
    'rifle',
    'Unlock manager jobs and the full combat skill set.',
    [
      [
        'Stack three damage missions',
        'If offered, combine total damage, damage for your country or allies, and damage on orders. Pick an ordered front for the right side. Make one hit and check all three counters.',
        'intel'
      ],
      [
        'Finish a two-battle mission',
        'If the task says two battles, find a second approved battle. Another hit in the same one won’t increase the battle count. Check the cost before joining.',
        'battles'
      ],
      [
        'Recover and claim',
        'If Eat 1 steak or Eat 1 fish appears, wait for missing HP and a free hunger slot. Use the requested food once. Open two cases only if that task is active and you can forgo the sale.',
        'rookie/food'
      ],
      [
        'Collect the set before reset',
        'Seven daily tasks give 70 XP. If your set is ready at seven, claim another 100 XP and 25 G. Check the actual target, weekly progress and Milestones. Repeat cheap missions on the next board if you still need XP.',
        'guide/11'
      ]
    ]
  ],
  [
    15,
    'Steady income',
    'hammer',
    'Unlock the Workforce chart and political parties.',
    [
      [
        'Review manager jobs',
        'Compare the offered pay with what your own company earns per Work action. Count a shift once in your daily income.',
        'economy'
      ],
      [
        'Match work across boards',
        'Look for a Daily production goal that advances Weekly or Monthly. For a quantity target, iron needs only 1 PP each. Produce the requested item and check progress.',
        'tools/batch'
      ],
      [
        'Claim employee milestones',
        'Resolve pending employee events first. Check Milestones for the next event target and collect completed tiers before hiring more workers.',
        'guide/17'
      ],
      [
        'Fund a practice fight',
        'Enter income after ingredients and payroll in Combat. Start with no bounty, no pill and no ammo. Set aside 10 G and compare Optimize results.',
        'combat'
      ]
    ]
  ],
  [
    20,
    'Repeatable war days',
    'helmet',
    'Keep earning XP while protecting your payroll and replacement money.',
    [
      [
        'Finish the cheapest weekly tasks',
        'Each weekly mission gives 50 XP. Check the 500 XP set reward before paying for a reroll. Look for the same Work or damage goal on Monthly.',
        'guide/11'
      ],
      [
        'Price two loadouts',
        'Pick Full set → Rare and pin the forecast. Switch to Epic, edit your weapon’s attack and crit, then compare cost per million and daily balance.',
        'combat'
      ],
      [
        'Compare the next day',
        'Save today’s total wealth. Tomorrow, check what changed. If it fell, look for missing wages, purchases or equipment wear before buying another upgrade.',
        'log'
      ]
    ]
  ],
  [
    50,
    'Long-term builds',
    'tank',
    'Plan the last ordinary skill ranks and prepare for Mastery.',
    [
      [
        'Collect monthly rewards',
        'Each Monthly task pays 100 XP. Check the 1,000 XP set separately. Save a free reroll for an expensive goal you cannot meet during normal play.',
        'guide/11'
      ],
      [
        'Protect the income behind your build',
        'Check how many companies are active. Keep enough economic ranks to run them. Test spare points before spending coins on a reset.',
        'guide/2'
      ],
      [
        'Test an unpaid day',
        'Use the planner to compare self-funded, bounty, contract and bad-day outcomes. Buy upgrades only after setting aside cash for the next kit.',
        'planner'
      ]
    ]
  ],
  [
    70,
    'Mastery',
    'jet',
    'Use levels 51–70 to improve your build with Mastery points.',
    [
      [
        'Check your point balance',
        'At level 50 you have 200 ordinary points. Each level above 50 adds one Mastery point. The next rank in one skill costs 1, 2, 4 then 8 MP.',
        'guide/13'
      ],
      [
        'Spend one point on paper',
        'Switch to MP in Combat. Try Attack and pin the result. Undo that point, test Precision and compare daily damage at the same budget.',
        'combat'
      ],
      [
        'Review your weekly plan',
        'Keep claiming Daily, Weekly and Monthly sets. Reprice exact replacements and check military rank after a large fight. Keep uncertain rewards outside the daily budget.',
        'log'
      ]
    ]
  ]
]
export function engineBatch(recipe, level, hours, stored, stock) {
  const generated = Math.floor(level * hours)
  const result = batchSize(recipe, stored + generated, stock)
  return { ...result, generated }
}
const name = (k) =>
  ({ cocain: 'Pill', coca: 'Mysterious plant' })[k] || k.replace(/([A-Z])/g, ' $1').toLowerCase()
function engine() {
  return `<section class="card engine"><h2>Work while away</h2><p>Work adds production points (PP) to one company. Its Automated Engine also adds 1 PP per hour per level before bonuses. Produce spends those points and the recipe ingredients.</p>
  <div id="engineInputs"><label>Product<select id="engineRecipe">${recipes
    .filter((r) => r[2])
    .map(([k]) => `<option ${k === 'steel' ? 'selected' : ''} value="${k}">${name(k)}</option>`)
    .join('')}</select></label>
  <label>Engine level${num('engineLevel', 4, 1, 7, 1, 'Engine level')}</label>
  <label>Hours away${num('engineHours', 8, 0, 168, 1, 'Hours away')}</label>
  <label>Stored PP${num('engineStored', 0, 0, 1e8, 1, 'Stored PP')}</label>
  <label id="rawLabel"><span>Iron owned</span>${num('engineStock', 30, 0, 1e8, 1, 'Raw stock')}</label></div>
  <div id="engineOut" aria-live="polite"></div><small>Assumes free storage and an active company. Check inventory, then use Produce. At level 7, Produce All saves clicks.</small>
  <a href="#rookie/engine">When to upgrade the engine →</a></section>`
}
function showEngine() {
  const recipe = recipes.find((r) => r[0] === $('engineRecipe').value)
  const [product, pp, raw, qty] = recipe
  $('rawLabel').firstElementChild.textContent = name(raw) + ' owned'
  if ($('engineInputs').querySelector(':invalid'))
    return ($('engineOut').textContent = 'Enter whole numbers in range.')
  const x = engineBatch(recipe, ...['Level', 'Hours', 'Stored', 'Stock'].map((k) => +$('engine' + k).value))
  $('engineOut').innerHTML =
    `<div>${item(product)}<b>+${int(x.generated)} PP → ${int(x.count)} ${name(product)}</b></div>
  Each needs ${pp} PP and ${qty} ${name(raw)}. After production you have ${int(x.remaining)} PP and ${int(x.spare)} ${name(raw)} left. For one more, add ${[x.needPoints ? int(x.needPoints) + ' PP' : '', x.needStock ? int(x.needStock) + ' ' + name(raw) : ''].filter(Boolean).join(' and ')}.`
}
const tools = [
  ['Beginner', 'WarEra Wiki', 'Look up ranks and game terms', 'https://warera.wiki/'],
  ['Intermediate', 'OptiLuz', 'Compare staffing and production', 'https://optiluz.warera.tools/'],
  ['Intermediate', 'WealthRate', 'Review order depth and trade history', 'https://wealthrate.warera.app/'],
  ['Advanced', 'Warera Simulator', 'Compare damage over eight hours', 'https://sim.warera.app/combat'],
  ['Advanced', 'Warera Intel', 'Check builds, battles and markets', 'https://intel.warera.app/'],
  ['Advanced', 'SPYWarera', 'Study military unit and country trends', 'https://spywarera.com/']
]
// Earlier community checkpoints are editable because no live XP curve is published in gameConfig.
const checkpoints = { 5: 500, 7: 900, 10: 2100 }
function xpGuide(level, xp) {
  const target = checkpoints[level]
  if (!target) return ''
  return `<div id="xpGuide"><div><label>Your total XP${num('xpCurrent', Number.isFinite(xp) ? xp : 0, 0, 1e9, 1, 'Total XP')}</label>
  <label>Target XP · L${level}${num('xpTarget', target, 1, 1e9, 1, 'Target XP')}</label></div>
  <p id="xpPath" aria-live="polite"></p><small>Targets estimated from a <a href="https://warera.io/en/articles/warera-complete-game-guide-so-far-6c68c4" target="_blank" rel="noopener noreferrer">June guide</a>. Use the totals on your profile if they differ. Only count unclaimed rewards.</small></div>`
}
export function xpRoute(gap) {
  if (gap <= 0) return 'Target reached. Check your level in WarEra and choose your next guide.'
  const actions = []
  let remaining = gap
  // Examples start with unfinished guides and Starting missions. Set bonuses require the in-game threshold.
  for (const [label, each, max] of [
    ['guide finish', 50, 5],
    ['Starting task', 50, 10],
    ['Starting set', 500, 1],
    ['daily task', 10, 7],
    ['daily set', 100, 1],
    ['weekly task', 50, 7],
    ['weekly set', 500, 1]
  ]) {
    if (remaining <= 0) break
    const n = Math.min(max, Math.ceil(remaining / each))
    actions.push(
      n + ' ' + label + (n > 1 ? (label.endsWith('finish') ? 'es' : 's') : '') + ' (+' + n * each + ')'
    )
    remaining -= n * each
  }
  return (
    int(gap) +
    ' XP to go. One example with fresh boards and eligible set bonuses — ' +
    actions.join(', ') +
    '.' +
    (remaining > 0 ? ' Earn another ' + int(remaining) + ' XP from later boards.' : '')
  )
}
export function levels(root, arg, { icon, paint, player }) {
  const me = myPlayer()
  const [level, title, pic, unlock, tasks] =
    goals.find((g) => g[0] === +arg) || goals.find((g) => g[0] > (me?.level || 0)) || goals.at(-1)
  const key = 'levelTasks.' + (me?.id || 'guest') + '.' + level
  const done = get(key, [])
  const checked = new Set(Array.isArray(done) ? done : [])
  const next = goals.find((g) => g[0] > level)
  const labels = {
    'desk/mu': 'Find a military unit',
    'market/iron': 'View iron orders',
    'tools/batch': 'Calculate a batch',
    screens: 'Open screen tour',
    intel: 'Check live fronts',
    battles: 'Compare battles',
    combat: 'Open Combat',
    log: 'Compare wealth',
    economy: 'Plan companies',
    planner: 'Open planner'
  }
  const ranks = level >= 10 ? route(level, 2) : null
  root.innerHTML = `<div class="levelPage"><div class="eyebrow"><i></i>${me ? esc(me.username) + ' · Level ' + esc(me.level || '—') : 'Rookie guide'}</div>
  <h1>Level guides</h1><nav class="levelNav" aria-label="Target level">${goals.map(([v]) => `<a href="#levels/${v}" ${v === level ? 'aria-current="page"' : ''}>Lvl ${v}</a>`).join('')}</nav>
  <div class="levelColumns"><div><section class="card levelPlan"><div class="levelHeader">${item(pic)}<div><small>Reach level ${level}</small><h2>${title}</h2></div><b id="levelCount"></b></div>
  <p>${unlock} Mission lists vary. Follow the tasks on your board and claim rewards in WarEra.</p>
  ${xpGuide(level, player?.leveling?.totalXp)}
  ${tasks.map(([heading, copy, link], i) => `<article><input type="checkbox" id="levelTask${i}" ${checked.has(i) ? 'checked' : ''}><div><label for="levelTask${i}">${heading}</label><p>${copy}</p><a href="#${link}">${labels[link] ?? (link.startsWith('guide/') ? 'Open walkthrough' : 'Open FAQ')} →</a></div></article>`).join('')}
  <div class="levelEnd"><small>Checklist saved on this device</small>${next ? `<a href="#levels/${next[0]}">Next · Level ${next[0]} →</a>` : '<a href="#combat">Test a build →</a>'}</div></section>
  ${
    ranks
      ? `<section class="card levelRanks"><h2>Two-company war build</h2><p>Example at level ${level} · ${total(ranks)} of ${Math.min(50, level) * 4} SP. Numbers below are ranks. Each next rank costs one more point.</p>
  <div>${ranks.map((v, i) => `<span>${['Energy', 'Production', 'Companies', 'Management', 'Attack', 'Precision', 'Crit chance', 'Crit damage', 'Armor', 'Dodge', 'Health', 'Hunger', 'Loot'][i]} <b>${v}</b></span>`).join('')}</div>
  <a href="#combat/example-${level}">Try this example in Combat →</a></section>`
      : ''
  }</div>
  <div class="levelSide">${engine()}<section class="card xpBox"><h2>Mission rewards</h2><small>Claim tasks and sets separately.</small>
  ${[
    ['Board', 'Task', 'Set'],
    ['Starting', '50', '500'],
    ['Daily', '10', '100'],
    ['Weekly', '50', '500'],
    ['Monthly', '100', '1,000']
  ]
    .map(
      ([n, a, b], i) => `<div><span>${n}</span><b>${a}${i ? ' XP' : ''}</b><b>${b}${i ? ' XP' : ''}</b></div>`
    )
    .join('')}
  <a href="#guide/11">See mission examples →</a></section></div></div>
  <section class="levelTools"><h2>Community tools</h2><div>${tools.map(([group, title, text, href]) => `<a href="${href}" target="_blank" rel="noopener noreferrer"><small>${group}</small><b>${title} ${icon('ArrowUpRight')}</b><span>${text}</span></a>`).join('')}</div>
  <a href="https://warera.tools/" target="_blank" rel="noopener noreferrer">All community tools ↗</a> · <a href="https://api2.warera.io/trpc/gameConfig.getGameConfig" target="_blank" rel="noopener noreferrer">Game settings ↗</a></section></div>`
  const count = () => ($('levelCount').textContent = checked.size + ' / ' + tasks.length)
  tasks.forEach(
    (_, i) =>
      ($('levelTask' + i).onchange = (e) => {
        if (e.target.checked) checked.add(i)
        else checked.delete(i)
        if (!save(key, [...checked]))
          root.querySelector('.levelEnd small').textContent = 'Progress could not be saved.'
        count()
      })
  )
  count()
  $('engineInputs').oninput = (e) => {
    if (e.target.id === 'engineRecipe') $('engineStock').value = 0
    showEngine()
  }
  showEngine()
  if ($('xpGuide')) {
    const explain = () => {
      $('xpPath').textContent = $('xpGuide').querySelector(':invalid')
        ? 'Enter whole XP amounts.'
        : xpRoute(+$('xpTarget').value - +$('xpCurrent').value)
    }
    $('xpGuide').oninput = explain
    explain()
  }
  paint()
}
