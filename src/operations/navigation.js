import { $ } from '../common.js'
import { searchable, searchText } from '../i18n/messages.js'

export const pages = {
  strike: [
    'Damage',
    'Crosshair',
    'Damage calculator',
    'Find the cheapest way to reach a damage target or the most damage you can deal for your gold.'
  ],
  fronts: [
    'Battles',
    'Swords',
    'Battle finder',
    'Compare bounties and see where your damage could put a side in the lead.'
  ],
  skills: [
    'Skills',
    'Target',
    'Skill planner',
    'Try an upgrade to see how much damage or loot you gain before spending points in game.'
  ],
  supply: [
    'Production',
    'Factory',
    'Production profit',
    'Compare daily profit by product and use your earnings as a combat budget.'
  ]
}

export const playerTools = Object.entries(pages).map(([key, [label, icon, title, help]]) => [
  key === 'strike' ? 'ops' : 'ops/' + key,
  label,
  icon,
  title,
  help
])
const shortcuts = [...playerTools, ['tools', 'Calculators', 'Calculator']]

export function toolNavigation({ nav, icon, modal, paint, calcGroups, toolNames }) {
  const groups = [
    ['Player tools', playerTools.map(([path, , symbol, name, help]) => [path, name, symbol, help])],
    [
      'Combat',
      [
        ['combat', 'Build and compare loadouts'],
        ['planner', 'Balance daily damage and income'],
        ['battles', 'Follow active battles and orders'],
        ['contracts', 'Check military unit contracts']
      ]
    ],
    [
      'Players & economy',
      [
        ['players', 'Look up a player or compare two builds'],
        ['log', 'Track your daily wealth'],
        ['economy', 'Compare companies and wages'],
        ['market', 'Check prices and orders']
      ]
    ],
    [
      'Live intel',
      [
        ['world', 'Explore countries and regions'],
        ['rank', 'Browse leaderboards'],
        ['intel', 'Check battles and market updates']
      ]
    ],
    ...calcGroups.map(([group, ids]) => [
      group + ' calculators',
      ids.map((id) => ['tools/' + id, toolNames[id], 'Calculator', ''])
    ])
  ].map(([group, links]) => [
    group,
    links.map(([path, label, symbol, help]) =>
      symbol ? [path, label, symbol, help] : [path, ...nav[path], label]
    )
  ])
  const bar = document.querySelector('.refreshBar')
  const tools = document.createElement('nav')
  tools.id = 'toolsNav'
  tools.setAttribute('aria-label', 'Player tools')
  tools.innerHTML = `<button id="allTools" aria-haspopup="dialog">${icon('LayoutGrid')} All tools</button>
    <div class="opPages">${shortcuts
      .map(
        ([path, name, symbol]) =>
          `<a href="#${path}" aria-label="${name}" title="${name}">${icon(symbol)}<span>${name}</span></a>`
      )
      .join('')}</div>`
  bar.prepend(tools)
  $('allTools').onclick = () => {
    modal(
      `<h2>All tools</h2><input type="search" id="toolFilter" placeholder="Search tools" aria-label="Search tools"><div id="toolDirectory"></div>`
    )
    $('toolDirectory').innerHTML =
      groups
        .map(
          ([name, links]) =>
            `<section><h3>${name}</h3>${links
              .map(
                ([path, label, symbol, help]) =>
                  `<a href="#${path}">${icon(symbol)}<span><b>${label}</b>${help ? `<small>${help}</small>` : ''}</span></a>`
              )
              .join('')}</section>`
        )
        .join('') + '<p hidden>No matching tools.</p>'
    paint()
    const input = $('toolFilter')
    input.oninput = () => {
      const q = searchText(input.value.trim())
      const directory = $('toolDirectory')
      for (const section of directory.querySelectorAll('section')) {
        for (const link of section.querySelectorAll('a'))
          link.hidden = !searchable([section.firstChild.textContent, link.textContent]).includes(q)
        section.hidden = !section.querySelector('a:not([hidden])')
      }
      directory.lastElementChild.hidden = !!directory.querySelector('section:not([hidden])')
    }
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault()
        $('toolDirectory').querySelector('a:not([hidden])')?.click()
      }
    }
    input.focus()
  }
  return (path, arg, refresh) => {
    const hub = path === 'ops' || path === 'tools'
    tools.hidden = !groups.some(([, links]) => links.some(([id]) => path === id.split('/')[0]))
    tools.querySelector('.opPages').hidden = !hub
    const selected = path === 'ops' && Object.hasOwn(pages, arg) && arg !== 'strike' ? 'ops/' + arg : path
    for (const a of tools.querySelectorAll('a')) {
      if (a.hash === '#' + selected) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    }
    bar.hidden = !refresh && !hub
    $('sync').hidden = $('feedStatus').hidden = !refresh
  }
}
