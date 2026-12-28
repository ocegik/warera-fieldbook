import { copyBounty } from './calculators.js'
import { $, esc, int, num } from '../common.js'
import { myPlayer } from '../account.js'
import { fetchGame } from '../api.js'
import { codeFor } from '../planner/profile.js'
import { item } from '../media.js'
import { combatDraft, useDraft } from '../combat/lab.js'
import { windows, fromPlayer, validBuild } from '../combat/model.js'
import { publicCompanies } from '../rookie/dashboard.js'
import { stamp, production } from '../combat/pricing.js'
import { t } from '../i18n/messages.js'
import { strikes, choose, windowOptions } from './model.js'
import { gold, briefing, strikeHTML } from './strike.js'
import { skillPanel, supplyPanel, frontsPanel } from './panels.js'

const pages = {
  strike: ['Strike planner', 'Crosshair'],
  fronts: ['Battle mode', 'Swords'],
  skills: ['Skill lab', 'Target'],
  supply: ['Supply', 'Factory']
}
const s = {
  mode: 'target',
  target: 100000,
  budget: 200,
  win: 1,
  kind: 'sp',
  objective: 'damage',
  swaps: true,
  cash: 200,
  points: 1200,
  wage: 0,
  overhead: 0,
  stress: 10,
  chain: 'buy',
  reserve: 10,
  share: 100,
  cap: 100,
  sort: 'swing',
  filter: 'all',
  query: ''
}
let draft,
  revision,
  history = [],
  owner,
  follow = true,
  customPoints = false
let companyPP,
  engines,
  linkedCost = true,
  manualTarget = false
function workPoints() {
  const eco = production(draft.sp.map((n, i) => n + draft.mp[i] + draft.extra[i]))
  return Math.floor((eco.energy * 2.4) / 10) * eco.work
}
function start(build, version, id, automatic = false) {
  follow = automatic
  owner = id
  engines = []
  companyPP = 0
  customPoints = false
  linkedCost = true
  draft = build
  s.points = workPoints()
  revision = version
  history = []
  if (!build.reading && s.win === 3) s.win = 1
}
export function planPlayer(p, gear, notify, budget, win) {
  try {
    const b = fromPlayer(p, gear)
    if (!validBuild(b)) throw Error('Check the imported ranks and equipment.')
    start(b, combatDraft().version, p._id)
    if (budget != null) {
      s.mode = 'budget'
      s.budget = budget
      s.win = win
    }
    location.hash = 'ops'
  } catch (e) {
    notify(e.message)
  }
}

const field = (key, label, min = 0, max = 1e10, step = 'any') =>
  `<label>${label}${num('op-' + key, s[key], min, max, step, label)}</label>`
const select = (key, label, entries) =>
  `<label>${label}<select id="op-${key}">${Object.entries(entries)
    .map(([k, v]) => `<option value="${k}" ${String(s[key]) === k ? 'selected' : ''}>${v}</option>`)
    .join('')}</select></label>`

function advanced(title, body) {
  return `<details class="opAdvanced"><summary>${title}</summary><div class="opFields">${body}</div></details>`
}
function controls(page) {
  switch (page) {
    case 'skills':
      return (
        field('cash', 'Gold limit') +
        select('kind', 'Points', { sp: 'SP', mp: 'Mastery' }) +
        select('objective', 'Optimize for', { damage: 'Damage', cases: 'Cases' }) +
        `<label class="opCheck"><input type="checkbox" id="op-swaps" ${s.swaps ? 'checked' : ''}>Include swaps</label>`
      )
    case 'supply':
      return (
        field('points', 'PP / day', 1, 1e8, 1) +
        select('chain', 'Inputs', { buy: 'Buy', make: 'Make' }) +
        field('reserve', 'Keep (G)') +
        advanced(
          'Costs & stress',
          field('wage', 'Cost / PP (G)') +
            field('overhead', 'Fixed costs (G)') +
            field('stress', 'Stress %', 0, 100)
        )
      )
    case 'fronts':
      return (
        `<label>Country or region<input id="op-query" type="search" value="${esc(s.query)}"></label>` +
        select('filter', 'Sides', {
          all: 'All',
          orders: 'My orders',
          paid: 'Funded',
          flip: 'Can take lead'
        }) +
        select('sort', 'Sort by', { swing: 'Largest shift', net: 'Highest net', gap: 'Closest deficit' }) +
        advanced('Bounty terms', field('share', 'Eligible %', 0, 100) + field('cap', 'Personal cap (G)'))
      )
    default:
      return (
        select('mode', 'Optimize for', { target: 'Lowest cost', budget: 'Damage' }) +
        (s.mode === 'target'
          ? field('target', 'Damage target', 1, 1e15, 1)
          : field('budget', 'Gold limit', 0, 1e10)) +
        `<label class="opCheck"><input type="checkbox" id="op-pill" ${draft.pill ? 'checked' : ''}>${item('cocain')} Pill</label>`
      )
  }
}

export function operations(ctx) {
  const { arg, icon, paint, signal, account, planner, notify } = ctx
  const page = Object.hasOwn(pages, arg) ? arg : 'strike'
  const source = combatDraft()
  if (!draft || revision !== source.version || (follow && (myPlayer()?.id ?? null) !== owner))
    start(source.build, source.version, source.playerId, !source.edited)
  const host = $('view')
  const preview = {}
  let result,
    importToken = 0
  async function loadCompanies() {
    if (page !== 'supply' || !owner || engines.length || customPoints) return
    const id = owner
    try {
      const { ids, valid } = await publicCompanies(id, planner.prices)
      if (signal.aborted || owner !== id || customPoints || ids.length !== valid.length) return
      const active = valid.filter((c) => !c.isDisabled && !c.disabled)
      if (!active.length || active.length > 2 + draft.sp[2] + draft.mp[2] + draft.extra[2]) return
      engines = active
      companyPP = active.reduce((v, c) => v + 24 * c.activeUpgradeLevels.automatedEngine, 0)
      s.points = workPoints() + companyPP
      $('op-points').value = s.points
      calculate()
    } catch {
      /* Work-only estimate stays labelled. */
    }
  }
  async function importSaved(automatic) {
    const id = myPlayer()?.id
    if (!id) return
    const token = ++importToken
    const current = () => !signal.aborted && token === importToken && myPlayer()?.id === id
    $('opImport').disabled = true
    try {
      const [p, gear] = await Promise.all([
        fetchGame('user.getUserById', { userId: id }, automatic ? 60000 : 0),
        fetchGame('inventory.fetchCurrentEquipment', { userId: id }, automatic ? 60000 : 0)
      ])
      if (!current() || (automatic && (!follow || history.length))) return
      if (p._id !== id) throw Error('Couldn’t load this player.')
      const b = fromPlayer(p, gear)
      if (!validBuild(b)) throw Error('Check the imported ranks and equipment.')
      start(b, source.version, id, true)
      render()
      loadCompanies()
    } catch (e) {
      if (current()) notify(e.message)
    } finally {
      if (current() && $('opImport')) $('opImport').disabled = false
    }
  }
  function render() {
    host.innerHTML = `<div id="operations">
      <div class="opHead"><h1>Player tools</h1>
      <div class="opPages">${Object.entries(pages)
        .map(
          ([key, [name, symbol]]) =>
            `<a href="#ops${key === 'strike' ? '' : '/' + key}" ${key === page ? 'aria-current="page"' : ''}>${icon(symbol)}${name}</a>`
        )
        .join('')}</div></div>
      <div class="opKit">
        <div class="opOwner"><div><small>Active build</small><strong translate="no">${esc(draft.name)} · L${draft.level}</strong></div>
          <div class="opGear">${draft.gear.map((tier, i) => item(codeFor(i, tier))).join('')}</div></div>
        <div class="opActions"><a href="#players">Player lookup</a>${myPlayer() ? '<button id="opImport">Load my build</button>' : '<button id="opSave">Save player</button>'}
        <button id="opEdit">Edit kit ${icon('ArrowUpRight')}</button></div>
      </div>
      ${page !== 'strike' ? '<div id="opSummary"></div>' : ''}
      <div class="opFields" id="opControls">
      ${['strike', 'skills'].includes(page) ? select('win', 'Window', windows.slice(0, draft.reading ? 4 : 3)) : ''}
      ${controls(page)}</div>
      <div id="opHint"></div>
      ${page === 'strike' ? '<div class="opScale"><label for="opSlide">Adjust</label><input id="opSlide" type="range"><span></span></div>' : ''}
      <div id="opResults"></div>
      <div id="opSource"></div>
      <div class="opsLinks"><a href="#tools"><span>Calculators</span> →</a><a href="#players"><span>Player records &amp; versus</span> →</a><a href="#planner"><span>Build planner</span> →</a><a href="#market"><span>Market</span> →</a></div>
    </div>`
    $('opControls').oninput = (e) => {
      const el = e.target
      if (!el.checkValidity()) return calculate()
      const key = el.id.slice(3)
      if (['target', 'budget', 'mode'].includes(key)) linkedCost = true
      if (key === 'points') customPoints = true
      if (key === 'target') manualTarget = true
      if (key === 'cash') linkedCost = false
      if (key === 'pill') {
        draft.pill = el.checked
        follow = false
      } else if (Object.hasOwn(s, key))
        s[key] = typeof s[key] === 'number' ? +el.value : el.type === 'checkbox' ? el.checked : el.value
      if (key === 'mode') {
        render()
        $('op-mode').focus()
      } else calculate()
    }
    if ($('opImport')) $('opImport').onclick = () => importSaved(false)
    if ($('opSave')) $('opSave').onclick = account.open
    $('opEdit').onclick = editCombat
    if ($('opSlide'))
      $('opSlide').oninput = (e) => {
        $('op-' + s.mode).value = e.target.value
        linkedCost = true
        if (s.mode === 'target') manualTarget = true
        s[s.mode] = +e.target.value
        calculate()
      }
    $('opResults').onclick = action
    calculate()
  }

  function calculate() {
    if (signal.aborted) return
    const output = $('opResults')
    const invalid = $('opControls').querySelector(':invalid')
    if (invalid) {
      if (invalid.closest('details')) invalid.closest('details').open = true
      output.innerHTML = '<p class="opNotice">Check the highlighted inputs.</p>'
      return
    }
    const lines = strikes(windowOptions(draft, planner, s.win))
    if (!manualTarget && s.mode === 'target' && lines[3].length) {
      s.target = Math.max(1, Math.floor(lines[3].at(-1).damage * 0.5))
      if ($('op-target')) $('op-target').value = s.target
    }
    result = { lines, ...choose(lines, s.mode, s[s.mode]) }
    const { plan, best } = result
    if ($('opSummary'))
      $('opSummary').innerHTML = `<a href="#ops">${icon('Crosshair')} ${windows[s.win]} ·
      ${plan ? `${int(plan.damage)} <span>damage</span> · ${gold(plan.spent)} ${!best ? ' · Maximum damage' : ''}` : 'No fit'} ${icon('ArrowRight')}</a>`
    if (page === 'skills' && linkedCost && !history.length) {
      s.cash = s.mode === 'budget' ? s.budget : Math.ceil((plan?.spent ?? 0) * 100) / 100
      $('op-cash').value = s.cash
    }
    $('opHint').innerHTML =
      page === 'supply'
        ? (customPoints
            ? 'Custom inputs'
            : `<span>Full daily work</span> · ${int(workPoints())} PP · <span>Engines</span> · ${int(companyPP)} PP
      <span>${engines.length ? 'Check active engines and payroll.' : 'Work only. No engines included.'}</span>`) +
          ` · ${gold(s.wage)} / PP · ${gold(s.overhead)} <span>fixed</span> · ${s.stress}% <span>stress</span>`
        : page === 'strike' && s.mode === 'target' && !manualTarget
          ? 'Starting target · 50% of maximum damage'
          : page === 'fronts'
            ? `<span>Eligible %</span> · ${s.share}% · <span>Personal cap (G)</span> · ${gold(s.cap)}`
            : ''
    if (page === 'skills') output.innerHTML = skillPanel(draft, s, ctx, preview, history)
    else if (!plan && page !== 'strike')
      output.innerHTML = '<p class="opNotice">No attempts fit. <a href="#ops">Edit strike →</a></p>'
    else if (page === 'strike') {
      output.innerHTML = strikeHTML(result, s, ctx)
      const slider = $('opSlide')
      if (slider) {
        const target = s.mode === 'target'
        const ceiling = target
          ? Math.floor(result.max?.damage || 0)
          : Math.ceil(Math.max(...lines.map((l) => l.at(-1)?.spent || 0)))
        slider.disabled = !ceiling
        slider.min = target ? 1 : 0
        slider.max = Math.max(1, ceiling)
        slider.step = target ? 1 : 0.01
        slider.value = s[s.mode]
        slider.nextElementSibling.textContent = target ? int(ceiling) : gold(ceiling)
      }
    } else
      output.innerHTML =
        page === 'fronts' ? frontsPanel(plan, s, ctx, preview) : supplyPanel(plan, s, ctx, engines)
    const info = [
      'Full bars at start.',
      'Full bars plus eight hours of recovery.',
      'Daily recovery only.',
      'Using recorded bars.'
    ][s.win]
    $('opSource').innerHTML = `<span>${info}</span> ${s.win === 3 ? esc(draft.reading.time) + ' UTC · ' : ''}
      <span>Full wear, one ammo type, mixed meals. No loot or bounty income.</span>
      <br>Goods · ${esc(document.querySelector('#planner .asof').textContent)} · <span>Roll medians</span> · ${stamp} · ${esc(document.querySelector('#planner .gearStamp').textContent)}`
    if (page === 'supply') {
      for (const row of output.querySelectorAll('[data-product]'))
        row.ontoggle = () => {
          if (!row.isConnected) return
          if (row.open) s.product = row.dataset.product
          else if (s.product === row.dataset.product) s.product = null
        }
    }
    paint()
  }

  function editCombat() {
    if (
      source.edited &&
      JSON.stringify(source.build) !== JSON.stringify(draft) &&
      !confirm(t('Replace the current simulator build? Named saves will stay unchanged.'))
    )
      return
    useDraft(draft, owner)
    location.hash = 'combat'
  }
  async function action(e) {
    const button = e.target.closest('button')
    if (!button) return
    if (button.id === 'opMore') {
      s.allMoves = !s.allMoves
      calculate()
    } else if (button.id === 'opCopy') {
      const text = briefing(draft, windows[s.win], result.plan)
      try {
        await navigator.clipboard.writeText(text)
        notify('Plan copied')
      } catch {
        window.prompt('Copy plan', text)
      }
    } else if (button.dataset.fund != null) {
      s.mode = 'budget'
      s.budget = +button.dataset.fund
      linkedCost = true
      location.hash = 'ops'
    } else if (button.dataset.quote != null) {
      copyBounty(preview.list[+button.dataset.quote], result.plan, s, ctx.state.battleTime)
    } else if (button.dataset.gap != null) {
      manualTarget = true
      s.mode = 'target'
      s.target = preview.list[+button.dataset.gap].gap
      location.hash = 'ops'
    } else if (button.dataset.try != null) {
      const move = preview.list[+button.dataset.try]
      history.push({ before: draft, from: move.from, to: move.to, kind: s.kind })
      follow = false
      draft = move.next
      calculate()
      $('opControls').scrollIntoView({ block: 'center' })
    } else if (button.id === 'opUndo') {
      draft = history.pop().before
      calculate()
    } else if (button.id === 'opApply') {
      editCombat()
    }
  }
  render()
  document.addEventListener('fieldbook:operations', calculate, { signal })
  let player = myPlayer()?.id
  if (player && follow && !owner) importSaved(true)
  else loadCompanies()
  account.onChange(() => {
    if (player !== myPlayer()?.id) {
      player = myPlayer()?.id
      if (follow) start(source.build, source.version, null, true)
      render()
      if (player && follow) importSaved(true)
    } else if (page === 'fronts') calculate()
  }, signal)
}
