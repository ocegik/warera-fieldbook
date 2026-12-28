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

const signed = (n) => (n > 0 ? '+' : '') + fmt(n)
const amount = (n) => (Number.isFinite(n) ? fmt(n) + ' G' : '—')
const periodName = (n) => (n === 1 ? 'Yesterday' : n + ' days ago')

// Keep manual totals separate from opt-in profile history, including when tracking is cleared.
export function manualHistory(saved, updates) {
  return Object.fromEntries(
    Object.entries({ ...saved, ...updates })
      .filter(([d, n]) => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(n) && n >= 0)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 90)
  )
}
function breakdown(start, end) {
  if (!end || !Number.isFinite(end.money)) return ''
  const labels = {
    money: 'Cash',
    items: 'Inventory',
    weapons: 'Weapons',
    equipments: 'Equipment',
    companies: 'Companies'
  }
  return (
    '<div class="weAssets">' +
    Object.entries(labels)
      .map(([k, label]) => {
        const delta = end[k] - start?.[k]
        return (
          '<div><small>' +
          label +
          '</small><b>' +
          amount(end[k]) +
          '</b>' +
          (Number.isFinite(start?.[k]) && Number.isFinite(end[k])
            ? '<small class="' +
              (delta < 0 ? 'dashNegative' : 'dashPositive') +
              '">' +
              signed(delta) +
              ' G</small>'
            : '') +
          '</div>'
        )
      })
      .join('') +
    '</div><small>Today’s profile values. Only cash is spendable. Changes need profile readings on both dates.</small>'
  )
}
export function wealthPage(root, account, signal, open = false) {
  let owner,
    period = 1
  const drafts = new Map()
  function render() {
    const me = myPlayer(),
      p = account.current()
    if (owner !== me?.id) {
      drafts.clear()
      period = 1
      owner = me?.id
    }
    const now = day(),
      prev = ago(now, period)
    const key = 'balances.' + owner
    const hist = owner && get(key, [])
    const tracked = Array.isArray(hist) && hist.length > 0
    const manualKey = 'manualWealth.' + (owner || 'guest')
    const saved = manualHistory(get(manualKey, {}), {})
    const records = new Map(
      Object.entries(saved).map(([date, total]) => [date, { date, total, manual: true }])
    )
    if (tracked) for (const r of hist) records.set(r.date, r)
    const fresh = p && p._id === owner && day(p.observedAt) === now ? wealthPoint(p, p.observedAt) : null
    if (fresh) records.set(now, fresh)
    const today = records.get(now)
    const dates = [prev, now]
    const field = (date, i) => {
      const row = records.get(date)
      const source = !row ? 'Enter total' : row.manual ? 'Saved here' : 'Profile'
      const value = row && !row.manual ? row.total : (drafts.get(date) ?? row?.total ?? '')
      return `<label>${i ? 'Today' : periodName(period)} · G<small>${date} UTC · ${source}</small>
        <input type="number" id="we${i}" min="0" step="any" placeholder="Total wealth" value="${esc(value)}" ${row && !row.manual ? 'readonly' : ''}></label>`
    }
    const history = [...records.values()]
      .filter((r) => r !== fresh || tracked)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 90)
    const table = history.length
      ? tbl(
          ['Date · UTC', 'Total · G', 'Cash · G', 'Day change · G', 'Source'],
          history.map((r) => {
            const diff = changeInWealth(records.get(ago(r.date, 1))?.total, r.total)
            return [
              esc(r.date),
              fmt(r.total),
              Number.isFinite(r.money) ? fmt(r.money) : '—',
              diff ? signed(diff.delta) : '—',
              r.manual ? 'Manual' : 'Profile'
            ]
          })
        )
      : ''
    const trackText = tracked ? 'Tracking on' : 'Tracking off'
    root.innerHTML = `<div class="wealthPage">
    <div class="eyebrow"><i></i>${me ? esc(me.username) + ' · ' + trackText : 'Manual comparison'}</div>
    <div class="taskHead"><h1>Daily wealth</h1><a href="#guide/31">Where did my coins go? →</a></div>
    <div class="weIntro"><div><b>${me ? (tracked ? 'Keep your history up to date' : 'Save a reading on each visit') : 'Fill today’s total from your player'}</b>
    <p>${me ? (fresh ? 'Profile checked at ' + new Date(fresh.time).toISOString().slice(11, 16) + ' UTC. ' : 'No fresh reading. ') + 'Tracking keeps the latest reading on up to 90 UTC dates in this browser. Refresh or visit each day.' : 'Use your public profile without an API key, or type the totals from Profile → Wealth below.'}</p></div>
    <div class="weActions"><button class="${me && !tracked && fresh ? '' : 'btn'}" id="wePlayer">${me ? 'Refresh player' : 'Use my player'}</button>
    ${me && !tracked && fresh ? '<button class="btn" id="weTrack">Start daily tracking</button>' : ''}
    ${me && tracked ? '<a class="accent" href="#players/' + owner + '">Manage tracking →</a>' : ''}</div></div>
    <section class="card"><div class="taskHead"><h2>Change in total wealth</h2>
    <div class="taskSwitch">${[1, 7, 30].map((n) => `<button data-interval="${n}" aria-pressed="${period === n}">${n} day${n === 1 ? '' : 's'}</button>`).join('')}</div></div>
    <form id="weCompare"><div class="wePair">${dates.map(field).join('')}<div id="weDelta" aria-live="polite"></div></div>
    <div class="weActions"><button class="btn">Save readings</button><small id="weStatus" role="status"></small></div></form>
    ${breakdown(records.get(prev), today)}</section>
    <p>Wealth includes cash and assets. Gifts and market prices can change it even when you earn nothing. <a href="#combat" class="accent">Plan combat spending →</a></p>
    ${table ? '<details class="card" id="weHistory" open><summary>Saved readings · ' + history.length + '</summary>' + table + '<small>A dash means there is no comparison for that date. Profile values take priority over manual entries.</small></details>' : ''}
    <details class="card" id="weDetails" ${open ? 'open' : ''}><summary>Optional API token · Recent transactions</summary>
    <p>To see up to 20 transactions for your saved player, enter your WarEra API key from Profile → Settings. It goes directly to WarEra once. Fieldbook does not save it. Never enter a password or session cookie.</p>
    ${me ? `<form autocomplete="off" id="weActivity"><input type="password" id="weKey" autocomplete="off" maxlength="512" required placeholder="WarEra API key" aria-label="WarEra API key"><button class="btn">Show transactions</button></form><div id="weRows" aria-live="polite"></div>` : '<button id="weSelect">Save player first</button>'}</details></div>`
    const fields = [$('we0'), $('we1')]
    const calc = () => {
      const change = changeInWealth(...fields.map((el) => el.valueAsNumber))
      $('weDelta').innerHTML = change
        ? `<small>${period}-day change</small><strong class="${change.delta < 0 ? 'dashNegative' : 'dashPositive'}">${signed(change.delta)} G</strong>${change.percent == null ? 'Started at zero' : signed(change.percent) + '%'}`
        : '<small>' +
          (!fields[1].value ? 'Start with today’s total.' : 'Add the earlier total to compare.') +
          '</small>'
      const button = $('weCompare').querySelector('button')
      const manual = fields.filter((el) => !el.readOnly)
      button.hidden = !manual.length
      button.disabled = !manual.some((el) => el.value !== '')
      $('weStatus').textContent = !manual.length
        ? 'Both dates come from profile readings.'
        : 'Save one or both totals here. Missing dates stay blank.'
    }
    calc()
    fields.forEach(
      (el, i) =>
        (el.oninput = () => {
          drafts.set(dates[i], el.value)
          calc()
        })
    )
    for (const el of root.querySelectorAll('[data-interval]'))
      el.onclick = () => {
        period = Number(el.dataset.interval)
        render()
      }
    $('weCompare').onsubmit = (e) => {
      e.preventDefault()
      if (now !== day() || owner !== myPlayer()?.id) return render()
      const updates = {}
      fields.forEach((el, i) => {
        if (!el.readOnly && el.value !== '') updates[dates[i]] = el.valueAsNumber
      })
      if (!save(manualKey, manualHistory(get(manualKey, {}), updates))) {
        $('weStatus').textContent = 'Could not save on this device.'
        return
      }
      dates.forEach((d) => drafts.delete(d))
      render()
      $('weStatus').textContent = 'Saved on this device.'
    }
    $('wePlayer').onclick = () => (me ? account.refresh(true) : account.open())
    if ($('weSelect')) $('weSelect').onclick = account.open
    if ($('weTrack'))
      $('weTrack').onclick = () => {
        if (now !== day() || owner !== myPlayer()?.id) return render()
        if (save(key, appendPoint(get(key, []), fresh))) render()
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
