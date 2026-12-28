import { esc, fmt, int, num } from '../common.js'
import { fromPlayer, validBuild, windows } from '../combat/model.js'
import { solve } from '../solver.js'
import { windowOptions } from './model.js'
import { planPlayer } from './index.js'

const ranks = [
  ['weeklyUserDamages', 'Weekly damage'],
  ['userDamages', 'Total damage'],
  ['userWealth', 'Wealth', 2],
  ['userBounty', 'Bounty earnings', 2],
  ['userMercenaryEarnings', 'Mercenary earnings', 2],
  ['userLevel', 'XP'],
  ['userTerrain', 'Terrain'],
  ['userCasesOpened', 'Cases opened'],
  ['userMissionsClaimed', 'Missions claimed'],
  ['userMilestoneTiers', 'Milestones'],
  ['userSkinsOwned', 'Skins'],
  ['userReferrals', 'Referrals'],
  ['userSubscribers', 'Subscribers'],
  ['userWelcomeGifts', 'Welcome gifts']
]

function comparison(label, entries, digits = 0) {
  const max = Math.max(1, ...entries.map((r) => (Number.isFinite(r?.value) ? r.value : 0)))
  return `<div class="opStat"><span>${label}</span>${entries
    .map((r) =>
      Number.isFinite(r?.value)
        ? `<div><b>${fmt(r.value, digits)}</b>
    ${Number.isInteger(r.rank) ? `<small>#${int(r.rank)} ${esc(r.tier ?? '')}</small>` : ''}
    <i style="width:${Math.max(0, (r.value / max) * 100)}%"></i></div>`
        : '<div>—</div>'
    )
    .join('')}</div>`
}

export function records(host, players, gear, planner, notify) {
  const builds = players.map((p, i) => {
    try {
      const b = fromPlayer(p, gear[i])
      if (validBuild(b)) return b
    } catch {
      /* Public rankings remain useful without gear. */
    }
  })
  host.innerHTML = `<details class="opRecords" ${players.length === 2 ? 'open' : ''}>
    <summary>Player records &amp; versus</summary>
    <p>${players.length === 1 ? 'Search again to compare two players.' : 'Each bar uses the larger value on that row.'}</p>
    <section style="--players:${players.length}">
    <div class="opStat opNames"><span>Public rankings</span>${players.map((p) => `<b translate="no">${esc(p.username)}</b>`).join('')}</div>
    ${ranks
      .filter(([key]) => players.some((p) => Number.isFinite(p.rankings?.[key]?.value)))
      .map(([key, label, d]) =>
        comparison(
          label,
          players.map((p) => p.rankings?.[key]),
          d
        )
      )
      .join('')}
    ${[
      ['health', 'Health'],
      ['hunger', 'Hunger'],
      ['energy', 'Energy']
    ]
      .map(([k, l]) =>
        comparison(
          l,
          players.map((p) => ({ value: p.skills?.[k]?.currentBarValue })),
          1
        )
      )
      .join('')}
    <h3>Equal budget</h3>
    <div class="opFields"><label>Gold budget ${num('duelGold', 150, 0, 1e8, 'any', 'Gold budget')}</label>
    <label>Fight duration<select id="duelWindow">${windows
      .slice(0, 3)
      .map((w, i) => `<option value="${i}" ${i === 1 ? 'selected' : ''}>${w}</option>`)
      .join('')}</select></label></div>
    <p>Equipped gear and rank, automatic food and ammo, full wear. No pill or battle bonus. Missing kits and unaffordable plans show a dash.</p>
    <div class="opStat opNames"><span>Forecast</span>${players.map((p, i) => `<div><b translate="no">${esc(p.username)}</b>${builds[i] ? `<button data-strike="${i}">Calculate damage</button>` : ''}</div>`).join('')}</div>
    <div data-duel></div>
    </section></details>`
  const amount = host.querySelector('#duelGold'),
    win = host.querySelector('#duelWindow')
  const update = () => {
    const outcomes = builds.map((b) =>
      b && amount.checkValidity()
        ? solve({ ...windowOptions(b, planner, +win.value), income: +amount.value })
        : null
    )
    host.querySelector('[data-duel]').innerHTML = [
      ['damage', 'Damage', 0],
      ['hits', 'Attacks', 0],
      ['spent', 'Cost (G)', 2],
      ['cases', 'Expected cases', 2]
    ]
      .map(([key, label, d]) =>
        comparison(
          label,
          outcomes.map((x) => ({ value: x?.[key] })),
          d
        )
      )
      .join('')
  }
  amount.oninput = win.onchange = update
  for (const button of host.querySelectorAll('[data-strike]'))
    button.onclick = () => {
      const i = +button.dataset.strike
      if (amount.reportValidity()) planPlayer(players[i], gear[i], notify, +amount.value, +win.value)
    }
  update()
  return update
}
