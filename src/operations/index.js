import { copyBounty } from './calculators.js'
import { $, esc, int, num } from '../common.js'
import { myPlayer } from '../account.js'
import { fetchGame } from '../api.js'
import { codeFor } from '../planner/profile.js'
import { item } from '../media.js'
import { tier, guns, names } from '../solver.js'
import { editPiece } from '../combat/equipment.js'
import { combatDraft, useDraft } from '../combat/lab.js'
import { example, changeGear, windows, fromPlayer, validBuild } from '../combat/model.js'
import { publicCompanies } from '../rookie/dashboard.js'
import { stamp, production } from '../combat/pricing.js'
import { t } from '../i18n/messages.js'
import { strikes, choose, windowOptions } from './model.js'
import { gold, briefing, strikeHTML, stat } from './strike.js'
import { skillPanel, supplyPanel, frontsPanel } from './panels.js'

import { pages } from './navigation.js'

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
  original,
  revision,
  history = [],
  owner,
  follow = true,
  customPoints = false,
  loadedAt = 0
let companyPP,
  engines,
  linkedCost = true
function workPoints() {
  const eco = production(draft.sp.map((n, i) => n + draft.mp[i] + draft.extra[i]))
  return Math.floor((eco.energy * 2.4) / 10) * eco.work
}
function start(build, version, id, automatic = false) {
  follow = automatic
  owner = id
  loadedAt = Date.now()
  engines = []
  companyPP = 0
  customPoints = false
  linkedCost = true
  original = structuredClone(build)
  draft = build
  s.ammo = null
  if (build.level <= 50) s.kind = 'sp'
  s.points = workPoints()
  revision = version
  history = []
  if (!build.reading && s.win === 3) s.win = 1
}
export function planPlayer(p, gear, notify, budget, win) {
  try {
    const b = fromPlayer(p, gear, { allowEmptyGear: true })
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
        field('cash', 'Gold budget') +
        (draft.level > 50 ? select('kind', 'Point type', { sp: 'Skill points', mp: 'Mastery points' }) : '') +
        select('objective', 'Improve', { damage: 'Damage', cases: 'Case drops' }) +
        `<label class="opCheck"><input type="checkbox" id="op-swaps" ${s.swaps ? 'checked' : ''}>Allow skill swaps</label>`
      )
    case 'supply':
      return (
        field('points', 'Production points / day', 1, 1e8, 1) +
        select('chain', 'Raw materials', { buy: 'Buy on market', make: 'Produce myself' }) +
        field('reserve', 'Gold to keep') +
        advanced(
          'Costs & price changes',
          field('wage', 'Wages per point (G)') +
            field('overhead', 'Daily fixed costs (G)') +
            field('stress', 'Adverse price change (%)', 0, 100)
        )
      )
    case 'fronts':
      return (
        `<label>Country or region<input id="op-query" type="search" value="${esc(s.query)}"></label>` +
        select('filter', 'Show', {
          all: 'All battle sides',
          orders: 'My orders',
          paid: 'With bounties',
          flip: 'Can take lead'
        }) +
        select('sort', 'Sort by', {
          swing: 'Biggest impact',
          net: 'Highest profit',
          gap: 'Least damage to lead'
        }) +
        advanced(
          'Bounty terms',
          field('share', 'Eligible damage (%)', 0, 100) + field('cap', 'Payout limit (G)')
        )
      )
    default:
      return (
        select('mode', 'Goal', { target: 'Minimize cost', budget: 'Maximize damage' }) +
        (s.mode === 'target'
          ? field('target', 'Damage target', 1, 1e15, 1)
          : field('budget', 'Gold budget', 0, 1e10, 0.01)) +
        `<label class="opCheck"><input type="checkbox" id="op-pill" ${draft.pill ? 'checked' : ''}>${item('cocain')} Use pill (+60%)</label>`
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
  host.replaceChildren()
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
  async function importSaved(automatic, refresh = false) {
    const id = myPlayer()?.id
    if (!id) return
    const token = ++importToken
    const previous = draft
    const current = () => !signal.aborted && token === importToken && myPlayer()?.id === id
    $('opImport').disabled = true
    $('opStatus').textContent = 'Loading player…'
    try {
      const [p, gear] = await Promise.all([
        fetchGame('user.getUserById', { userId: id }, automatic ? 60000 : 0),
        fetchGame('inventory.fetchCurrentEquipment', { userId: id }, automatic ? 60000 : 0).catch(() => null)
      ])
      if (!current()) return
      if (
        previous !== draft ||
        (automatic && (!follow || history.length || ($('dialog').open && $('simPieceForm'))))
      ) {
        showGear()
        paint()
        return
      }
      if (p._id !== id) throw Error('Couldn’t load this player.')
      const b = fromPlayer(p, gear, { allowEmptyGear: true })
      if (!validBuild(b)) throw Error('Check the imported ranks and equipment.')
      if (refresh && owner === id) {
        // Keep the user's budget, supply settings and selected ammo on a data refresh.
        if (b.missingGear && !draft.missingGear) throw Error('Equipment unavailable. Kept your last build.')
        original = structuredClone(b)
        draft = b
        loadedAt = Date.now()
        engines = []
        companyPP = 0
        if (!customPoints) s.points = workPoints()
        if (!b.reading && s.win === 3) s.win = 1
        if (b.level <= 50) s.kind = 'sp'
      } else start(b, source.version, id, true)
      render()
      loadCompanies()
    } catch (e) {
      if (current()) {
        $('opStatus').textContent = owner ? 'Could not refresh player' : 'Player unavailable · Using example'
        notify(e.message)
      }
    } finally {
      if (current() && $('opImport')) $('opImport').disabled = false
    }
  }
  function showGear() {
    const changed =
      draft.gear.some((t, i) => t !== original.gear[i] || draft.offers?.[i] != original.offers?.[i]) ||
      draft.rolls.some((v, i) => v !== original.rolls[i])
    $('opResetGear').disabled = !changed
    $('opOwnerName').textContent = draft.name + ' · Level ' + draft.level
    $('opStatus').textContent =
      changed || history.length || draft.pill !== original.pill
        ? 'Custom build'
        : draft.missingGear
          ? 'Equipment unavailable · Slots left empty'
          : owner
            ? 'Imported from WarEra'
            : source.edited
              ? 'Combat build'
              : 'Save a player to load your stats'
    $('opGear').innerHTML = draft.gear
      .map(
        (t, i) =>
          `<button data-op-slot="${i}" data-rarity="${t}" aria-haspopup="dialog" title="Edit ${names[i].toLowerCase()}">
        ${t ? item(codeFor(i, t)) : '<span class="opEmpty">+</span>'}
        <span><small>${names[i]}</small><b>${!t ? 'Empty' : i ? tier[t] : guns[t]}</b></span>${icon('ChevronDown')}
      </button>`
      )
      .join('')
  }
  function applyGear(next, focus) {
    follow = false
    draft = next
    showGear()
    calculate()
    if (focus) $('opGear').parentElement.querySelector(focus)?.focus({ preventScroll: true })
  }
  function render() {
    const expanded =
      $('opEquipment')?.open ?? (page === 'strike' && !matchMedia('(max-width: 720px)').matches)
    host.innerHTML = `<div id="operations">
      <div class="opHead"><div><h1>${pages[page][2]}</h1><p class="opIntro">${pages[page][3]}</p></div>
      ${page === 'strike' ? '<div id="opTotals" class="opNumbers" aria-live="polite"></div>' : '<div id="opSummary"></div>'}</div>
      <details class="opEquipment" id="opEquipment" ${expanded ? 'open' : ''}>
      <summary><span class="opOwner"><strong translate="no" id="opOwnerName"></strong> <small id="opStatus" role="status"></small></span>
      <span>Edit gear ${icon('ChevronDown')}</span></summary>
      <div class="opKit">
        <div class="opBulk">
          ${!owner && !source.edited ? `<label>Level ${num('opLevel', draft.level, 10, 70, 1, 'Example level')}</label>` : ''}
          <select id="opSet" aria-label="Change full equipment set">
            <option value="">Full set</option>
            ${tier.map((name, t) => `<option value="${t}">${t ? name + ' · ' + guns[t] : 'Unequip all'}</option>`).join('')}
          </select><button id="opResetGear">Reset gear</button>
        </div>
        <div class="opActions"><a href="#players">Player lookup</a>${myPlayer() ? '<button id="opImport">Load my build</button>' : '<button id="opSave">Save player</button>'}
        <button id="opEdit">Open in Combat ${icon('ArrowUpRight')}</button></div>
        <div class="opGear" id="opGear" role="group" aria-label="Edit equipment"></div>
      </div>
      </details>
      <div class="opFields" id="opControls">
      ${['strike', 'skills'].includes(page) ? select('win', 'Fight duration', ['Full bars', '8 hours', 'Daily recovery', 'Current HP'].slice(0, draft.reading ? 4 : 3)) : ''}
      ${controls(page)}</div>
      <div id="opHint"></div>
      ${page === 'strike' ? `<div class="opScale"><label for="opSlide">${s.mode === 'target' ? 'Damage' : 'Gold'}</label><input id="opSlide" type="range"><span></span></div>` : ''}
      <div id="opResults"></div>
      <details class="opExplain"><summary>How estimates work <small id="opPrices"></small></summary><div id="opSource"></div></details>
      <div class="opsLinks"><a href="#tools"><span>Calculators</span> →</a><a href="#players"><span>Player records &amp; versus</span> →</a><a href="#planner"><span>Build planner</span> →</a><a href="#market"><span>Market</span> →</a></div>
    </div>`
    showGear()
    if ($('opLevel'))
      $('opLevel').onchange = (e) => {
        const el = e.target
        if (!el.reportValidity()) {
          el.value = draft.level
          return
        }
        const { level, sp, mp } = example(+el.value)
        draft = { ...draft, level, sp, mp }
        history = []
        follow = false
        if (level <= 50) s.kind = 'sp'
        if (!customPoints) s.points = workPoints()
        render()
        notify('Applied example skills for level ' + level)
      }
    $('opGear').onclick = (e) => {
      const slot = e.target.closest('[data-op-slot]')?.dataset.opSlot
      if (slot == null) return
      const current = draft
      editPiece(current, +slot, ctx, (next) => {
        if (current === draft) applyGear(next, `[data-op-slot="${slot}"]`)
      })
    }
    $('opSet').onchange = (e) => {
      if (!e.target.value) return
      const next = structuredClone(draft)
      next.gear.forEach((_, i) => changeGear(next, i, +e.target.value))
      e.target.value = ''
      applyGear(next)
    }
    $('opResetGear').onclick = () => {
      const { gear, rolls, offers } = structuredClone(original)
      applyGear({ ...draft, gear, rolls, offers }, '#opSet')
    }
    $('opControls').oninput = (e) => {
      const el = e.target
      if (!el.checkValidity()) return calculate()
      const key = el.id.slice(3)
      if (['target', 'budget', 'mode'].includes(key)) linkedCost = true
      if (key === 'points') customPoints = true
      if (key === 'cash') linkedCost = false
      if (key === 'pill') {
        draft.pill = el.checked
        follow = false
        showGear()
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
      if ($('opSlide')) $('opSlide').disabled = true
      $('opTotals')?.replaceChildren()
      output.innerHTML = `<p class="opNotice">${esc(invalid.validationMessage)}</p>`
      return
    }
    const lines = strikes(windowOptions(draft, planner, s.win))
    result = { lines, ...choose(lines, s.mode, s[s.mode]) }
    if (s.ammo != null) {
      if (result.picks[s.ammo]) result.plan = result.picks[s.ammo]
      else {
        s.ammo = null
        result.ammoReset = true
      }
    }
    const { plan, best } = result
    if ($('opSummary'))
      $('opSummary').innerHTML = `<a href="#ops">${icon('Crosshair')} ${windows[s.win]} ·
      ${plan ? `${int(plan.damage)} <span>damage</span> · ${gold(plan.spent)} ${!best ? ' · Maximum damage' : ''}` : 'Check your damage plan'} ${icon('ArrowRight')}</a>`
    if (page === 'skills' && linkedCost && !history.length) {
      s.cash = s.mode === 'budget' ? s.budget : Math.ceil((plan?.spent ?? 0) * 100) / 100
      $('op-cash').value = s.cash
    }
    const info = [
      'Start with full health and hunger.',
      'Start full and recover health and hunger for 8 hours.',
      draft.pill
        ? 'Uses 1.7 bars of daily recovery during the pill bonus.'
        : 'Uses 24 hours of recovery without a full start.',
      draft.reading
        ? `${int(draft.reading.health)} HP · ${Math.floor(draft.reading.hunger)} meals available at ${esc(draft.reading.time)} UTC`
        : ''
    ][s.win]
    $('opHint').innerHTML =
      page === 'supply'
        ? (customPoints
            ? 'Custom production'
            : `Work · ${int(workPoints())} PP · Engines · ${int(companyPP)} PP`) +
          ` · ${gold(s.wage)} / PP · ${gold(s.overhead)} fixed · Sales −${s.stress}% · Materials +${s.stress}%`
        : page === 'fronts'
          ? `Bounty estimate assumes ${s.share}% of damage qualifies and pays up to ${gold(s.cap)}.`
          : info
    if (page === 'skills') output.innerHTML = skillPanel(draft, s, ctx, preview, history)
    else if (!plan && page !== 'strike')
      output.innerHTML =
        '<p class="opNotice">No attacks available. <a href="#ops">Review your damage plan →</a></p>'
    else if (page === 'strike') {
      $('opTotals').innerHTML = plan
        ? stat('Expected damage', int(plan.damage)) +
          stat('Total cost', gold(plan.spent)) +
          stat('Attacks', int(plan.hits))
        : ''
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
        slider.nextElementSibling.textContent = 'Max ' + (target ? int(ceiling) : gold(ceiling))
      }
    } else
      output.innerHTML =
        page === 'fronts' ? frontsPanel(plan, s, ctx, preview) : supplyPanel(plan, s, ctx, engines)
    $('opPrices').textContent = !ctx.state.loaded
      ? 'Checking prices…'
      : !ctx.state.livePrice
        ? 'Using saved prices'
        : ctx.state.errors.includes('Gear averages')
          ? 'Using saved gear prices'
          : 'Market prices updated'
    $('opSource').innerHTML =
      `<p>Attacks include misses. The estimate uses the cheapest food mix and one ammo type. Gear wear sets aside 1% of each item’s replacement price per attack. Loot and bounties are excluded.</p>
      <p>Goods · ${esc(document.querySelector('#planner .asof').textContent)} · Equipment sales · ${stamp} · ${esc(document.querySelector('#planner .gearStamp').textContent)}</p>`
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
    if (button.dataset.ammo != null) {
      s.ammo = button.dataset.ammo === 'auto' ? null : +button.dataset.ammo
      calculate()
      document.querySelector(`[data-ammo="${button.dataset.ammo}"]`)?.focus({ preventScroll: true })
    } else if (button.id === 'opMore') {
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
      s.mode = 'target'
      s.ammo = null
      linkedCost = true
      s.target = preview.list[+button.dataset.gap].gap
      location.hash = 'ops'
    } else if (button.dataset.try != null) {
      const move = preview.list[+button.dataset.try]
      history.push({ ranks: draft[s.kind], from: move.from, to: move.to, kind: s.kind })
      follow = false
      draft = move.next
      showGear()
      calculate()
      $('opControls').scrollIntoView({ block: 'center' })
    } else if (button.id === 'opUndo') {
      const { ranks, kind } = history.pop()
      draft[kind] = ranks
      showGear()
      calculate()
    } else if (button.id === 'opApply') {
      editCombat()
    }
  }
  render()
  document.addEventListener('fieldbook:operations', calculate, { signal })
  let player = myPlayer()?.id
  document.addEventListener(
    'fieldbook:refresh',
    () => {
      if (player && follow) importSaved(true, true)
      else if (page === 'supply' && !customPoints) {
        engines = []
        companyPP = 0
        s.points = workPoints()
        $('op-points').value = s.points
        loadCompanies()
      }
    },
    { signal }
  )
  if (player && follow && (!owner || Date.now() - loadedAt > 300000)) importSaved(true, !!owner)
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
