import { myPlayer, pinUnit } from '../account.js'
import { item, identity } from '../media.js'
import { siteName, $, put, esc, int, fmt, btn } from '../common.js'
import { fetchGame as game, get, save } from '../api.js'
import { validId, diplomacy, unitRole, unitOrders, offices, utc } from './data.js'

const roles = {
  war: ['War', 'Crosshair'],
  mu: ['Military unit', 'Shield'],
  government: ['Government', 'Landmark'],
  economy: ['Economy', 'Factory'],
  writers: ['Writers', 'Newspaper'],
  politics: ['Politics', 'Users']
}
export function switcher(role, icon) {
  return (
    '<div class="desks" role="navigation" aria-label="Sections by role">' +
    Object.entries(roles)
      .map(
        ([key, [name, i]]) =>
          '<a ' +
          (role === key ? 'aria-current="page"' : '') +
          ' href="#' +
          (key === 'war' ? 'home' : 'desk/' + key) +
          '">' +
          icon(i) +
          name +
          '</a>'
      )
      .join('') +
    '</div>'
  )
}
const actions = (links, extra = '') =>
  '<div class="deskLinks">' +
  links.map(([path, label]) => '<a href="#' + path + '">' + label + ' ↗</a>').join('') +
  extra +
  '</div>'
const player = (id, person) =>
  '<a class="accent" href="#players/' + id + '">' + (person ? identity(person) : 'View player') + '</a>'
const list = (ids, nation) => (ids?.length ? ids.map((i) => nation(i, true)).join(' · ') : 'None listed')
const lite = (userId) => game('user.getUserLite', { userId }, 300000).catch(() => null)
function people(node, items, { rows, unit }) {
  const ids = items.filter(([id]) => validId(id))
  let count = 0,
    people = []
  const load = async () => {
    if (!node.isConnected || node.closest('[hidden]')) return
    const page = ids.slice(count, count + 6)
    const answer = await Promise.all(page.map(([id]) => lite(id)))
    if (!node.isConnected || node.closest('[hidden]')) return
    people.push(...answer.map((x, i) => [...page[i], x]))
    count += page.length
    draw()
  }
  function draw() {
    node.innerHTML =
      '<small>' +
      count +
      ' / ' +
      ids.length +
      ' profiles · ' +
      people.filter(([, , x]) => !x).length +
      ' unavailable</small>' +
      rows(
        ['Player', 'Role', unit ? 'Weekly damage' : 'Level'],
        people.map(([id, title, x]) => [
          player(id, x),
          esc(title),
          unit
            ? Number.isFinite(x?.rankings?.weeklyUserDamages?.value)
              ? int(x.rankings.weeklyUserDamages.value)
              : '—'
            : (x?.leveling?.level ?? '—')
        ])
      ) +
      (count < ids.length ? '<button>Next members</button>' : '')
    const next = node.querySelector('button')
    if (next)
      next.onclick = () => {
        next.disabled = true
        load()
      }
  }
  node.textContent = 'Reading profiles…'
  load()
}

export function roster(node, unit, rows) {
  const members = unit.members || []
  const ids = [...members].sort(
    (a, b) => Number(unitRole(unit, a) === 'Member') - Number(unitRole(unit, b) === 'Member')
  )
  people(
    node,
    ids.map((id) => [id, unitRole(unit, id)]),
    { rows, unit }
  )
}
export function useUnit(unit) {
  if (!validId(unit?._id)) return
  return pinUnit(unit)
}

function bountyBoard(ctx) {
  if (ctx.state.errors.includes('Battles')) return '<p>Battles are unavailable right now.</p>'
  const { rows, nation, link, bounties } = ctx
  return (
    '<p class="tiny">Open pools · coins per million. Eligibility, cooldown and payment must be checked in game.</p>' +
    rows(
      ['Side', 'Rate / M', 'Pool'],
      bounties()
        .slice(0, 8)
        .map((x) => [link('battle/' + x.bid, nation(x.country) + ' ↗', 'accent'), fmt(x.rate), fmt(x.pool)])
    )
  )
}
function military(root, ctx) {
  const { card, rows, state, sides, link, nation } = ctx
  const pin = get('myUnit')
  root.innerHTML =
    actions(
      [
        ['contracts', 'MU auctions'],
        ['battles', 'Battle radar'],
        ['tools/rate', 'Check pay'],
        ['players', 'Player lookup']
      ],
      '<button class="jumpPool">Open bounties ↓</button>'
    ) +
    '<div class="dual"><div>' +
    card(
      'My military unit',
      '<form id="unitForm" class="row"><input aria-label="Unit name or ID" placeholder="Unit name or ID" required maxlength="90"><button>Find MU</button></form><div id="unitMatches"></div><div id="unitSummary"></div>'
    ) +
    '<div id="unitDetails"></div></div>' +
    card('Open bounties', bountyBoard(ctx)) +
    '</div>'
  root.querySelector('.jumpPool').onclick = () =>
    root.querySelector('.dual > .card').scrollIntoView({ block: 'start' })
  const summary = $('unitSummary'),
    more = $('unitDetails'),
    matches = $('unitMatches')
  let revision = 0
  async function show(muId) {
    const rev = ++revision
    summary.textContent = 'Reading unit…'
    more.replaceChildren()
    try {
      const a = await game('mu.getById', { muId }, 300000)
      if (rev !== revision || !root.isConnected) return
      const orders = unitOrders(state.battles, muId, sides)
      summary.innerHTML =
        '<h3>' +
        link('mu/' + muId, identity(a) + ' ↗', 'accent') +
        '</h3><p>' +
        nation(a.country, true) +
        ' · ' +
        (a.members?.length ?? '—') +
        ' members · Division ' +
        esc(a.leagueDivision ?? '—') +
        '</p>' +
        (get('myUnit')?.id === muId ? btn('forgetUnit', 'Unpin MU') : btn('pinUnit', 'Pin this MU')) +
        '<h4>Unit orders</h4>' +
        (state.errors.includes('Battles')
          ? 'Battles are unavailable right now.'
          : orders.length
            ? rows(
                ['Side', 'Bounty / M', 'Pool'],
                orders.map((x) => [
                  link('battle/' + x.bid, nation(x.country) + ' ↗', 'accent'),
                  x.rate ? fmt(x.rate) : '—',
                  fmt(x.pool)
                ])
              )
            : '<p>No current orders for this unit.</p>')
      more.innerHTML = card(
        'Member roster',
        '<div id="deskRoster"></div>',
        link('mu/' + muId, 'Unit details ↗', 'quiet')
      )
      roster($('deskRoster'), a, rows)
      if ($('pinUnit'))
        $('pinUnit').onclick = (e) => {
          if (useUnit(a)) show(muId)
          else e.target.textContent = 'Storage unavailable'
        }
      if ($('forgetUnit'))
        $('forgetUnit').onclick = () => {
          if (!pinUnit(null)) return
          show(muId)
        }
    } catch (e) {
      if (rev === revision)
        summary.textContent = 'These details are unavailable. Please try again in a minute.'
    }
  }
  $('unitForm').onsubmit = async (e) => {
    e.preventDefault()
    const q = e.target.querySelector('input').value.trim()
    const rev = ++revision
    matches.textContent = ''
    if (validId(q)) return show(q)
    matches.textContent = 'Searching…'
    try {
      const d = await game('mu.getManyPaginated', { search: q, limit: 12 })
      if (rev !== revision) return
      matches.innerHTML =
        d.items
          .filter((a) => validId(a._id))
          .map((a) => '<button data-unit="' + a._id + '">' + identity(a) + '</button>')
          .join('') || '<p>No matching MU.</p>'
      for (const el of matches.querySelectorAll('button'))
        el.onclick = () => {
          matches.textContent = ''
          show(el.dataset.unit)
        }
    } catch (e) {
      if (rev === revision)
        matches.textContent = 'These details are unavailable. Please try again in a minute.'
    }
  }
  if (validId(pin?.id)) show(pin.id)
  else summary.innerHTML = '<p>Find and pin your unit to see its orders and members here.</p>'
}

async function countryDesk(root, ctx, politics, chosen) {
  const { choose, card, rows, state, nation, link, pretty } = ctx
  const c =
    state.country[chosen || get('deskCountry')] ||
    state.country[myPlayer()?.country] ||
    state.countries.find((x) => x.code === 'in') ||
    state.countries[0]
  if (!c) {
    root.textContent = 'Country details are unavailable. Refresh to retry.'
    return
  }
  const id = c._id
  const { peers, active } = diplomacy(c, state.countries)
  const links = actions([
    ['players', 'Check a player'],
    ['world/' + id, 'Compare countries'],
    [politics ? 'desk/government' : 'desk/politics', politics ? 'Diplomacy' : 'Congress & elections']
  ])
  const select = choose('deskCountry', id)
  const relations = card(
    'Diplomacy',
    Object.entries({
      'Alliance peers': peers,
      'At war': c.warsWith,
      'Defensive pacts': c.defensivePacts,
      'Sworn enemy': c.enemy ? [c.enemy] : []
    })
      .map(([k, v]) => '<h4>' + k + '</h4><p>' + list(v, nation) + '</p>')
      .join('') +
      '<h4>Active non-aggression periods</h4>' +
      (active.length
        ? rows(
            ['Country', 'Until'],
            active.map(([i, t]) => [nation(i, true), utc(t)])
          )
        : '<p>None listed</p>')
  )
  const elections = card(
    'Election calendar',
    '<p>' +
      nation(id) +
      ' · ' +
      pretty(c.govType) +
      '</p><div id="dates">Reading dates…</div><small>Global schedule. Confirm local rules and eligibility in game.</small>'
  )
  root.innerHTML =
    '<div class="deskTools">' +
    select +
    links +
    '</div><div class="dual"><div>' +
    (politics ? elections : relations) +
    '<div id="directory"></div></div>' +
    card(politics ? 'Congress' : 'Government', '<div id="offices">Reading public records…</div>') +
    '</div>'
  $('deskCountry').onchange = (e) => {
    save('deskCountry', e.target.value)
    const fresh = root.cloneNode(false)
    root.replaceWith(fresh)
    countryDesk(fresh, ctx, politics, e.target.value)
  }
  if (politics) {
    const dates = $('dates')
    game('gameConfig.getDates')
      .then(
        (x) =>
          (dates.innerHTML = rows(
            ['Election', 'Next date'],
            [
              ['Presidential', utc(x.nextPresidentialElectionsAt)],
              ['Congress', utc(x.nextCongressElectionsAt)]
            ]
          ))
      )
      .catch((e) => (dates.textContent = 'These details are unavailable. Please try again in a minute.'))
  } else {
    put(
      'directory',
      card(
        'Citizen directory',
        '<p>Read six public profiles at a time for ' +
          esc(c.name) +
          '.</p><div id="citizens"></div>' +
          btn('citizenPage', 'Read profiles')
      )
    )
    const dest = $('citizens')
    let cursor
    $('citizenPage').onclick = async (e) => {
      const button = e.target
      button.disabled = true
      try {
        const page = await game('user.getUsersByCountry', {
          countryId: id,
          limit: 6,
          ...(cursor ? { cursor } : {})
        })
        const ids = page.items.map((x) => x._id).filter(validId)
        const data = await Promise.all(ids.map(lite))
        dest.innerHTML = rows(
          ['Player', 'Level', 'Unit'],
          data.map((x, i) => [
            player(ids[i], x),
            x?.leveling?.level ?? '—',
            validId(x?.mu) ? link('mu/' + x.mu, 'MU ↗', 'accent') : '—'
          ])
        )
        cursor = page.nextCursor
        button.hidden = !cursor
        button.textContent = 'Next profiles'
      } catch (e) {
        dest.textContent = 'These details are unavailable. Please try again in a minute.'
      } finally {
        button.disabled = false
      }
    }
  }
  const node = $('offices')
  try {
    const g = await game('government.getByCountryId', { countryId: id }, 300000)
    if (!node.isConnected || node.closest('[hidden]')) return
    const group = politics ? (g.congressMembers || []).map((x) => [x, 'Congress']) : offices(g)
    people(node, group, { rows })
  } catch (e) {
    node.textContent = 'These details are unavailable. Please try again in a minute.'
  }
}
function writers(root, ctx) {
  const { state, card, sides, country, link, rows } = ctx
  const draft = get('draft', {}),
    fronts = state.battles.filter((x) => validId(x._id))
  const title = (b) =>
    sides(b)
      .map((s) => country(s.country).name || 'Unknown')
      .join(' vs ') +
    ' · ' +
    (state.regions[b.defender.region]?.name || 'Region unavailable')
  root.innerHTML =
    actions([
      ['newsfeed', 'News & updates'],
      ['battles', 'Check fronts'],
      ['world', 'Country data']
    ]) +
    '<div class="dual">' +
    card(
      'Article draft',
      '<label>Headline<input id="headline" maxlength="250"></label><label>Body<textarea id="draft" rows="11"></textarea></label><p id="wordCount" class="tiny"></p>' +
        btn('downloadDraft', 'Download text')
    ) +
    card(
      'Battle sources',
      '<p>Select a front to insert the reported round damage, UTC check time and game link.</p>' +
        (fronts.length
          ? '<select aria-label="Battle source" id="story">' +
            fronts.map((b, i) => '<option value="' + i + '">' + esc(title(b)) + '</option>').join('') +
            '</select><div id="storyPreview"></div>' +
            btn('addSource', 'Insert source')
          : '<p>No active fronts available.</p>') +
        '<p class="tiny">Recheck the round before publishing. Drafts stay on this device.</p>'
    ) +
    '</div>'
  const h = $('headline'),
    d = $('draft')
  h.value = draft.title || ''
  d.value = draft.body || ''
  function update() {
    const ok = save('draft', { title: h.value, body: d.value })
    $('wordCount').textContent =
      (d.value.match(/\S+/g) || []).length +
      ' words · ' +
      (ok ? 'Saved on this device' : 'Storage unavailable. Download your draft.')
  }
  h.oninput = d.oninput = update
  update()
  $('downloadDraft').onclick = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([h.value + '\n\n' + d.value], { type: 'text/plain' }))
    a.download = 'WarEra-article.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  if (!fronts.length) return
  const battle = () => fronts[+$('story').value]
  const stats = (b) =>
    sides(b).map((x) => [
      country(x.country).name || 'Unknown',
      Number.isFinite(b.currentRound?.[x.side]?.damages) ? int(b.currentRound[x.side].damages) : 'Unavailable'
    ])
  const preview = () => {
    const b = battle()
    put(
      'storyPreview',
      rows(
        ['Side', 'Round damage'],
        stats(b).map(([n, v]) => [esc(n), v])
      ) + link('battle/' + b._id, 'Review battle ↗', 'quiet')
    )
  }
  $('story').onchange = preview
  preview()
  $('addSource').onclick = () => {
    const b = battle()
    const snippet = [
      title(b),
      'Round ' + (b.currentRound?.number ?? '—') + ' · checked ' + utc(state.battleTime),
      ...stats(b).map(([n, v]) => n + ' — ' + v + ' damage'),
      'https://app.warera.io/battle/' + b._id
    ].join('\n')
    d.value += (d.value ? '\n\n' : '') + snippet
    update()
    d.focus()
    d.setSelectionRange(d.value.length, d.value.length)
  }
}
function economy(root, ctx) {
  const { card, goods, label, link, rows, state } = ctx
  const top = goods()
  root.innerHTML =
    actions([
      ['economy', 'Active companies'],
      ['tools/hire', 'Hiring test'],
      ['tools/upgrade', 'Upgrade payback'],
      ['log', 'Daily wealth']
    ]) +
    '<div class="dual">' +
    card(
      'Processing returns',
      '<p class="tiny">' +
        (state.livePrice ? 'Market prices · ' + state.time : 'Example prices') +
        ' · before payroll and downtime</p>' +
        rows(
          ['Product', 'Coins / PP', 'Coins / item'],
          top
            .slice(0, 10)
            .map((x) => [
              link('market/' + x.k, item(x.k) + label(x.k), 'accent'),
              fmt(x.v, 5),
              fmt(x.price, 4)
            ])
        )
    ) +
    card(
      'Production estimate',
      '<label>Product<select id="product">' +
        top.map((x, i) => '<option value="' + i + '">' + label(x.k) + '</option>').join('') +
        '</select></label><label>Combined PP / day<input id="outputPP" type="number" min="0" step="any" placeholder="Across active companies"></label><label>Daily payroll<input id="wages" type="number" min="0" step="any" value="0"></label><div id="dailyNet"></div><p class="tiny">Continuous output after material costs. Enter actual PP and wages. Check demand before switching production.</p>'
    ) +
    '</div>'
  const draw = () => {
    const pp = $('outputPP').valueAsNumber,
      w = $('wages').valueAsNumber
    const x = top[+$('product').value]
    put(
      'dailyNet',
      pp >= 0 && w >= 0
        ? '<p class="result">' +
            fmt(pp * x.v - w) +
            ' projected coins/day · ' +
            int(Math.floor(pp / x.c)) +
            ' whole items</p>'
        : ''
    )
  }
  for (const k of ['product', 'outputPP', 'wages']) $(k).oninput = draw
}
export function desks(role, ctx) {
  if (!Object.hasOwn(roles, role)) {
    const descriptions = {
      war: 'Plan a sustainable loadout and follow live fronts.',
      mu: 'Find your unit, review orders and check bounties.',
      government: 'Check public profiles, offices and diplomatic relations.',
      economy: 'Compare production returns and account for payroll.',
      writers: 'Draft a report with dated battle sources.',
      politics: 'Look up Congress members and election dates.'
    }
    put(
      'view',
      '<div class="heading"><h1>Role sections</h1></div><div class="books">' +
        Object.entries(roles)
          .map(
            ([k, [name, i]]) =>
              '<a class="card roleCard" href="#' +
              (k === 'war' ? 'home' : 'desk/' + k) +
              '"><h2>' +
              ctx.icon(i) +
              name +
              ' ↗</h2><p>' +
              descriptions[k] +
              '</p></a>'
          )
          .join('') +
        '</div>'
    )
    return
  }
  if (role === 'war') {
    location.hash = 'home'
    return
  }
  const { icon, state } = ctx
  put(
    'view',
    '<div class="homehead between"><div><small class="overline">' + siteName + '</small><h1>' +
      roles[role][0] +
      '</h1></div></div>' +
      switcher(role, icon) +
      '<div id="deskBody" class="desk"></div>'
  )
  document.title = roles[role][0] + ' | ' + siteName
  const root = $('deskBody')
  if (!state.loaded) {
    root.textContent = 'Checking WarEra…'
    return
  }
  if (role === 'mu') military(root, ctx)
  if (role === 'government' || role === 'politics') countryDesk(root, ctx, role === 'politics')
  if (role === 'writers') writers(root, ctx)
  if (role === 'economy') economy(root, ctx)
}
