import { get, save, url } from '../api.js'
import { myPlayer } from '../account.js'
import { $, fmt, esc, tbl } from '../common.js'
import { day, ago, wealthPoint, appendPoint } from './model.js'

export function changeInWealth(yesterday, today) {
  if (![today, yesterday].every((x) => Number.isFinite(x) && x >= 0)) return null
  const delta = today - yesterday
  return { delta, percent: yesterday ? (100 * delta) / yesterday : null }
}

// A one-time, direct read. Keep secrets out of the URL, public API cache and storage.
export async function recentTransactions(userId, key, signal) {
  if (!/^[a-f0-9]{24}$/.test(userId) || !key.trim()) throw Error('Choose a player and enter an API token.')
  const response = await fetch(url('transaction.getPaginatedTransactions', { userId, limit: 20 }), {
    headers: { 'X-API-Key': key.trim() },
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)])
  }).catch(() => null)
  if (response?.status === 401 || response?.status === 403)
    throw Error('WarEra declined the token. Check your API key and permissions.')
  if (response?.status === 429) throw Error('Rate limit reached. Try again in a minute.')
  const result = response?.ok ? await response.json().catch(() => null) : null
  const rows = result?.result?.data?.items
  if (!Array.isArray(rows)) throw Error('Transactions unavailable. Try again later.')
  return rows
    .slice(0, 20)
    .map((t) => [
      Number.isFinite(Date.parse(t?.createdAt))
        ? new Date(t.createdAt).toISOString().slice(5, 16).replace('T', ' ')
        : '—',
      esc(t?.transactionType || 'Activity'),
      esc(t?.itemCode || t?.item?.code || '—'),
      Number.isFinite(t?.quantity) ? fmt(t.quantity, 0) : '—',
      Number.isFinite(t?.money) ? fmt(t.money) : '—'
    ])
}
function activity(me, signal) {
  const form = $('weActivity')
  if (!form) return
  const output = $('weRows')
  form.onsubmit = async (e) => {
    e.preventDefault()
    const field = $('weKey'),
      button = form.querySelector('button')
    const task = recentTransactions(me.id, field.value, signal)
    field.value = ''
    button.disabled = true
    output.textContent = 'Reading recent activity…'
    try {
      const rows = await task
      if (!output.isConnected || signal.aborted || myPlayer()?.id !== me.id) return
      output.innerHTML = rows.length
        ? tbl(['UTC', 'Activity', 'Item', 'Qty', 'Amount · G'], rows) +
          '<small>Amounts as reported. These entries cover recent activity only.</small><button id="weHide">Clear activity</button>'
        : 'No transactions returned.'
      if ($('weHide')) $('weHide').onclick = () => output.replaceChildren()
    } catch (err) {
      output.textContent = err.message
    } finally {
      button.disabled = false
    }
  }
}
export function wealthPage(root, account, signal, open = false) {
  let owner
  function render() {
    const me = myPlayer(),
      p = account.current(),
      key = 'balances.' + me?.id
    const now = day(),
      prev = ago(now, 1)
    const hist = get(key, [])
    const tracked = !!me && Array.isArray(hist) && hist.length > 0
    const manualKey = 'manualWealth.' + (me?.id || 'guest')
    const saved = get(manualKey, {})
    const today = p && p._id === me?.id && day(p.observedAt) === now ? wealthPoint(p, p.observedAt) : null
    const reading = (d) => (tracked ? hist.find((r) => r.date === d)?.total : null) ?? saved[d] ?? ''
    const values = [reading(prev), today?.total ?? reading(now)]
    const field = (d, i) =>
      `<label>${i ? 'Today' : 'Yesterday'} <small>${d} UTC</small><input type="number" id="we${i}" min="0" step="any" placeholder="Total wealth" value="${esc(values[i])}" required></label>`
    owner = me?.id
    root.innerHTML = `<div class="wealthPage"><div class="eyebrow"><i></i>${me ? esc(me.username) : 'Manual comparison'}</div><h1>Daily wealth</h1>
    <p>Use the total under Profile → Wealth. It includes cash, inventory, equipment and companies.</p>
    <section class="card"><form id="weCompare"><div class="wePair">${field(prev, 0)}${field(now, 1)}<div id="weDelta" aria-live="polite"></div></div>
    <div class="weActions"><button class="btn">Save readings</button><button type="button" id="wePlayer">${me ? 'Refresh player' : 'Use my player'}</button>
    ${me && !tracked && today ? '<button type="button" id="weTrack">Start daily tracking</button>' : ''}</div>
    <p id="weStatus" role="status">${today ? 'Today’s profile reading at ' + new Date(today.time).toISOString().slice(11, 16) + ' UTC. ' : me ? 'No fresh profile reading. ' : ''}${tracked ? 'Tracking is on. Each profile refresh saves the latest total for that UTC date.' : me ? 'Start tracking to keep a reading when you visit each day.' : 'Enter both totals or save your player to fill today’s value.'}</p>
    ${me ? `<a href="#players/${me.id}" class="accent">View breakdown &amp; manage tracking →</a>` : ''}</form></section>
    <p>Changes include gifts and market price moves. <a href="#combat" class="accent">Check your daily fighting budget →</a></p>
    <details class="card" id="weDetails" ${open ? 'open' : ''}><summary>Optional API token · Recent transactions</summary>
    <p>To see up to 20 transactions for your saved player, enter your WarEra API key from Profile → Settings. It goes directly to WarEra once. Fieldbook does not save it. Never enter a password or session cookie.</p>
    ${me ? `<form autocomplete="off" id="weActivity"><input type="password" id="weKey" autocomplete="off" maxlength="512" required placeholder="WarEra API key" aria-label="WarEra API key"><button class="btn">Show transactions</button></form><div id="weRows" aria-live="polite"></div>` : '<button id="weSelect">Save player first</button>'}</details></div>`
    const fields = [$('we0'), $('we1')]
    const calc = () => {
      const change = changeInWealth(...fields.map((el) => el.valueAsNumber))
      const signed = (x) => (x > 0 ? '+' : '') + fmt(x)
      $('weDelta').innerHTML = change
        ? `<small>Wealth change</small><strong class="${change.delta < 0 ? 'dashNegative' : 'dashPositive'}">${signed(change.delta)} G</strong>${change.percent == null ? '' : signed(change.percent) + '%'}`
        : '<small>Enter both totals to see the change.</small>'
    }
    calc()
    $('weCompare').oninput = calc
    $('weCompare').onsubmit = (e) => {
      e.preventDefault()
      if (now !== day()) return render()
      const numbers = fields.map((el) => el.valueAsNumber)
      $('weStatus').textContent = save(manualKey, { [prev]: numbers[0], [now]: numbers[1] })
        ? 'Saved on this device. Profile readings take priority when available.'
        : 'Could not save on this device.'
    }
    $('wePlayer').onclick = () => (me ? account.refresh(true) : account.open())
    if ($('weSelect')) $('weSelect').onclick = account.open
    if ($('weTrack'))
      $('weTrack').onclick = () => {
        if (save(key, appendPoint([], today))) render()
        else $('weStatus').textContent = 'Could not save on this device.'
      }
    activity(me, signal)
  }
  render()
  let previous = account.current()
  account.onChange((p) => {
    if (owner !== myPlayer()?.id || previous !== p) {
      previous = p
      render()
    }
  }, signal)
  signal.addEventListener('abort', () => root.replaceChildren(), { once: true })
}
