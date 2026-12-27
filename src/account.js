import { wealthPoint, appendPoint } from './rookie/model.js'
import { get, save, fetchGame } from './api.js'
import { validId } from './desks/data.js'
import { avatar } from './media.js'
import { $, esc } from './common.js'

export function playerId(value) {
  const match = value.trim().match(/^(?:https:\/\/app\.warera\.io\/user\/)?([a-f\d]{24})\/?(?:[?#].*)?$/i)
  return match?.[1].toLowerCase()
}
export function myPlayer() {
  const p = get('myPlayer')
  return validId(p?.id) && typeof p.username === 'string' ? p : null
}
export function myUnit() {
  const pin = get('myUnit')
  return validId(pin?.id) ? pin : null
}
export function pinUnit(unit) {
  if (unit && !validId(unit._id)) return false
  const ok = save('myUnit', unit ? { id: unit._id, name: unit.name, avatarUrl: unit.avatarUrl } : null)
  if (ok) window.dispatchEvent(new Event('fieldbook:unit'))
  return ok
}

// A manual pin always takes priority. A unit followed via a player can change with membership.
export function unitFor(player, pin, previous) {
  if (pin && !pin.following) return pin
  if (!player || !validId(player.mu)) return null
  if (previous?.id === player._id && previous.mu === player.mu && !pin) return null
  return {
    id: player.mu,
    name: pin?.id === player.mu ? pin.name : 'My military unit',
    avatarUrl: pin?.id === player.mu ? pin.avatarUrl : undefined,
    following: player._id
  }
}

export function createAccount({ icon, paint, modal, notify, changed }) {
  let current = null
  let version = 0
  const changes = new EventTarget()
  function update() {
    const me = myPlayer()
    const unit = myUnit()
    const label = me?.username || (unit ? 'My MU' : 'Save player')
    $('account').innerHTML =
      (me ? avatar(me) : icon(unit ? 'Shield' : 'UserRoundPlus')) +
      '<span class="accountName">' +
      esc(label) +
      '</span>' +
      (me ? icon('ChevronDown') : '')
    $('account').setAttribute(
      'aria-label',
      me ? 'Manage ' + label : unit ? 'Manage player and military unit' : 'Save player'
    )
    const lookup = document.querySelector('#sidebar a[href="#players"]')
    lookup.innerHTML = (me ? avatar(me) : icon('Users')) + esc(me?.username || 'Player lookup')
    changes.dispatchEvent(new Event('change'))
    if ($('accountPanel') && $('dialog').open) drawSaved()
    changed()
    paint()
  }

  async function follow(unit) {
    if (!unit?.following) return
    try {
      const u = await fetchGame('mu.getById', { muId: unit.id }, 300000)
      const active = myUnit()
      if (active?.following !== unit.following || active.id !== unit.id || u._id !== unit.id || !u.name)
        return
      if (
        (active.name !== u.name || active.avatarUrl !== u.avatarUrl) &&
        save('myUnit', { ...unit, name: u.name, avatarUrl: u.avatarUrl })
      )
        update()
    } catch {
      /* Keep the ID shortcut while unit details are offline. */
    }
  }

  function accept(p, select = false) {
    const previous = myPlayer()
    if (!validId(p?._id) || typeof p.username !== 'string' || (!select && previous?.id !== p._id))
      return false
    const { _id: id, username, avatarUrl, country, mu } = p
    const unit = unitFor(p, myUnit(), previous)
    if (
      !save('myPlayer', {
        id,
        username,
        avatarUrl,
        country: validId(country) ? country : null,
        mu: validId(mu) ? mu : null,
        level: Number.isInteger(p.leveling?.level) ? p.leveling.level : null
      })
    ) {
      notify('Allow browser storage to save a player.')
      return false
    }
    if (!save('myUnit', unit)) notify('Could not save the military unit.')
    if (get('playerName')) {
      save('playerName', null)
      save('playerAvatar', null)
    }
    const observedAt = Date.now()
    const point = wealthPoint(p, observedAt),
      history = get('balances.' + id, [])
    if (
      point &&
      Array.isArray(history) &&
      history.length &&
      !save('balances.' + id, appendPoint(history, point))
    )
      notify('Could not save today’s wealth.')
    current = { ...p, observedAt, checkedAt: new Date().toISOString().slice(11, 16) }
    version++
    update()
    follow(unit)
    return true
  }

  async function refresh(force = false) {
    const me = myPlayer()
    if (!me) return
    const token = ++version
    try {
      const p = await fetchGame('user.getUserById', { userId: me.id }, force ? 0 : 60000)
      if (token === version && (me.id !== p?._id || !accept(p))) throw Error()
    } catch {
      if (token === version) {
        current = null
        update()
        notify('Player unavailable. Your shortcut is still saved.')
      }
    }
    return current
  }

  function drawSaved() {
    const me = myPlayer(),
      unit = myUnit()
    const area = $('savedIdentity')
    area.innerHTML = `${
      me
        ? `<div class="savedEntry">${avatar(me)}<a href="#players/${me.id}"><b>${esc(me.username)}</b>
      <small>${me.level ? 'Level ' + me.level + ' · ' : ''}${current ? 'View dashboard' : 'Saved shortcut'}</small></a>
      <button data-refresh aria-label="Refresh saved player">${icon('RefreshCw')}</button><button data-forget>Remove</button></div>
      <div class="savedLinks"><a href="#planner">${icon('Crosshair')} Build</a><a href="#tools/shot">${icon('Swords')} Damage</a>
      ${me.country ? `<a href="#world/${me.country}">${icon('Globe')} Country</a>` : ''}</div>`
        : ''
    }
      ${unit ? `<div class="savedEntry">${avatar(unit)}<a href="#desk/mu"><b>${esc(unit.name)}</b><small>${unit.following ? 'From player' : 'Pinned MU'} · View orders</small></a><button data-unpin>Unpin</button></div>` : ''}
      <div class="savedLinks">
      ${me?.mu && validId(me.mu) && !unit?.following ? `<button data-follow>Follow player’s MU</button>` : ''}
      <a href="#desk/mu">${icon('Shield')} ${unit ? 'Change' : 'Find'} military unit</a></div>`
    const bind = (attr, fn) => {
      const b = area.querySelector('[' + attr + ']')
      if (b) b.onclick = fn
    }
    bind('data-refresh', async (e) => {
      e.currentTarget.disabled = true
      await refresh(true)
    })
    bind('data-forget', () => {
      if (!save('myPlayer', null)) return notify('Could not remove player.')
      if (unit?.following) save('myUnit', null)
      current = null
      version++
      update()
      open()
    })
    bind('data-unpin', () => pinUnit(null))
    bind('data-follow', () => {
      const next = { id: me.mu, name: 'My military unit', following: me.id }
      if (save('myUnit', next)) {
        update()
        follow(next)
      }
    })
    paint()
  }

  function open() {
    modal(`<div id="accountPanel"><div class="accountKicker">Saved on this device</div>
      <h2>My player &amp; unit</h2><div id="savedIdentity"></div>
      <form id="accountSearch"><label for="accountQuery">${myPlayer() ? 'Switch player' : 'Save your player'}</label>
        <p>Choose your public profile once to refresh your stats, find your military unit and fill in your tools automatically. A pinned unit stays pinned.</p>
        <div><input id="accountQuery" required minlength="2" maxlength="180" autocomplete="off" placeholder="Name, ID or profile link"><button class="btn">Find</button></div>
      </form>
      <div id="playerMatches" aria-live="polite"></div>
      <div class="savedLinks"><a href="#log">Daily wealth</a><a href="#log/activity">Optional API token · Transactions</a></div>
      <small>Read-only · No game password needed</small></div>`)
    drawSaved()
    const field = $('accountQuery'),
      matches = $('playerMatches')
    let seq = 0
    const valid = (token) => seq === token && matches.isConnected && $('dialog').open
    function choices(people) {
      matches.innerHTML = people
        .map(
          (p, i) =>
            `<button>${avatar(p)}<span>${esc(p.username)}${Number.isInteger(p.leveling?.level) ? '<small>Level ' + p.leveling.level + '</small>' : ''}</span><b>Use player ${icon('ArrowRight')}</b></button>`
        )
        .join('')
      matches.querySelectorAll('button').forEach((b, i) => (b.onclick = () => select(people[i]._id)))
      paint()
    }
    async function select(userId) {
      const token = ++seq
      matches.textContent = 'Reading public profile…'
      try {
        const p = await fetchGame('user.getUserById', { userId }, 0)
        if (!valid(token)) return
        if (p._id !== userId || !accept(p, true)) throw Error()
        open()
      } catch {
        if (valid(token))
          matches.textContent =
            'Couldn’t save this player. Check the profile and browser storage, then retry.'
      }
    }
    const shortcuts = Object.entries(get('watch', {})).filter(
      ([id, name]) => validId(id) && typeof name === 'string' && id !== myPlayer()?.id
    )
    if (shortcuts.length) choices(shortcuts.slice(-5).map(([_id, username]) => ({ _id, username })))
    field.oninput = () => {
      seq++
      matches.textContent = ''
    }
    $('accountSearch').onsubmit = async (e) => {
      e.preventDefault()
      const q = field.value.trim()
      if (q.length < 2) return
      const id = playerId(q)
      if (id) return select(id)
      const token = ++seq
      matches.textContent = 'Finding players…'
      try {
        const { userIds } = await fetchGame('search.searchAnything', { searchText: q })
        if (!valid(token)) return
        const found = (
          await Promise.all(
            userIds
              .filter(validId)
              .slice(0, 6)
              .map((userId) => fetchGame('user.getUserLite', { userId }, 300000).catch(() => null))
          )
        ).filter((p) => validId(p?._id) && p.username)
        if (!valid(token)) return
        if (found.length) choices(found)
        else matches.textContent = 'No matching player. Try a profile link or player ID.'
      } catch {
        if (valid(token)) matches.textContent = 'Search unavailable. Try again in a minute.'
      }
    }
    if (!myPlayer()) {
      const legacy = get('playerName')
      if (!shortcuts.length && typeof legacy === 'string') field.value = legacy
      field.focus()
      field.select()
    }
  }

  $('account').onclick = open
  window.addEventListener('fieldbook:unit', update)
  window.addEventListener('storage', (e) => {
    if (e.key === 'fieldbook.myPlayer' || e.key === null) {
      version++
      current = null
      update()
      if (myPlayer()) refresh()
    } else if (e.key === 'fieldbook.myUnit') update()
  })
  return {
    open,
    accept,
    refresh,
    update,
    current: () => current,
    onChange(fn, signal) {
      changes.addEventListener('change', () => fn(current), { signal })
    }
  }
}
