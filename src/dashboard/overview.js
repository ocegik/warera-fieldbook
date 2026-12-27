import { esc, int, fmt } from '../common.js'
import { item, identity } from '../media.js'
import { codeFor } from '../planner/profile.js'
import { tier, guns, names } from '../solver.js'
import { fetchGame } from '../api.js'

export function loadout(host, x, source, level, icon) {
  if (!host) return
  const labels = ['ATK', 'Crit dmg', 'Armor', 'Armor', 'Dodge', 'Precision']
  const gear = x?.gear
    .map((t, i) => {
      const name = i ? names[i] : guns[t]
      const detail = t
        ? tier[t] +
          ' ' +
          name +
          ' · +' +
          x.rolls[i] +
          ' ' +
          labels[i] +
          (i ? '' : ' · +' + x.rolls[6] + '% crit') +
          ' · ' +
          fmt(x.prices[i]) +
          ' coins'
        : names[i] + ' · Empty'
      return `<button class="gearTile" data-rarity="${t}" aria-label="${detail}" title="${detail}" aria-pressed="false">${item(codeFor(i, t)) || '—'}<span>${name}</span></button>`
    })
    .join('')
  host.innerHTML = `<div class="between"><h2>${icon('Shield')} Daily loadout</h2><small>${esc(source)} · Lv. ${esc(level)}</small></div>
  ${
    x
      ? `<div class="gearRack">${gear}</div>
  <div class="kitTip">Self-funded · ${x.hits} hits · ${fmt(x.spent)} coins spent</div>
  <div class="kitNumbers"><div><small>Damage / day</small><strong>${int(x.damage)}</strong></div><div><small>Net coins / day</small><strong>+${fmt(x.profit)}</strong></div></div>`
      : '<p>Set a daily budget and profit target in the planner to see your self-funded loadout.</p>'
  }
  <a class="btn" href="#planner">${icon('Crosshair')} Open build planner ${icon('ChevronRight')}</a>`
  const buttons = host.querySelectorAll('button')
  for (const b of buttons)
    b.onclick = () => {
      for (const other of buttons) other.setAttribute('aria-pressed', other === b)
      host.querySelector('.kitTip').textContent = b.title
    }
}

export async function fighters(host, short) {
  try {
    const { items } = await fetchGame(
      'ranking.getRankingPage',
      { rankingType: 'weeklyUserDamages', limit: 10 },
      300000
    )
    if (!host.isConnected) return
    const entries = await Promise.all(
      items
        .slice(0, 5)
        .filter((x) => /^[a-f0-9]{24}$/.test(x.user))
        .map(async (x) => {
          const p = await fetchGame('user.getUserLite', { userId: x.user }, 300000).catch(() => null)
          if (!p) return ''
          return `<a class="fighter" href="#players/${x.user}"><small>${Number(x.rank)}</small><div>${identity(p)}</div><b>${short(x.value)}</b></a>`
        })
    )
    host.innerHTML = entries.join('') || '<p>Profiles unavailable.</p>'
  } catch {
    host.innerHTML = '<p>Weekly rankings unavailable. Refresh to retry.</p>'
  }
}
