import { esc, fmt, int } from '../common.js'
import { item } from '../media.js'
import { myUnit, myPlayer } from '../account.js'
import { validId } from '../desks/data.js'
import { moves, supply, compareSide, fleetIncome } from './model.js'
import { gold, signed, stat } from './strike.js'

export function skillPanel(b, s, ctx, preview, history) {
  const { planner, icon } = ctx
  const { base, free, list } = moves(b, planner, s.win, s.cash, s.kind, s.objective, s.swaps)
  const names = planner.skills
  const points = s.kind.toUpperCase()
  const title = (i) => `<span>${names[i]}</span> ${b[s.kind][i]}`
  preview.list = list
  return `<section class="opBox">
    <div class="opTitle"><h2>${icon('Target')} Skill changes</h2>
    <div class="opActions"><button id="opUndo" ${!history.length ? 'disabled' : ''}>Undo</button>
    <button id="opApply">Open build in Combat</button></div></div>
    <div class="opNumbers">${stat('Points left', free + ' ' + points)}${stat('Damage', base ? int(base.damage) : '—')}${stat('Expected cases', base ? fmt(base.cases) : '—')}</div>
    ${history.length ? `<div class="opChanges">${history.map(({ from, to, kind }) => `<b>${kind.toUpperCase()} ${from < 0 ? '' : '−1 ' + names[from] + ' '}+1 ${names[to]}</b>`).join('')}</div>` : ''}
    <p>Each upgrade uses the best food and ammo for your budget. Swapping a skill may require a reset in game.</p>
    ${
      list.length
        ? `<div class="opMoves">${list
            .slice(0, s.allMoves ? list.length : 5)
            .map(
              ({ from, to, net, result, gain }, i) => `
    <div><div><strong>${title(to)} → ${b[s.kind][to] + 1}</strong><small>${from >= 0 ? '−1 ' + names[from] + ' · ' : ''}${net} ${points}</small></div>
    <div><b class="${gain > 0 ? 'opUp' : gain < 0 ? 'opDown' : ''}">${signed(gain)}</b><small>${s.objective === 'cases' ? 'Cases' : 'Damage'}</small></div>
    <div><b>${gold(result.spent)}</b><small>${int(result.hits)} attacks</small></div>
    <button data-try="${i}">Try</button></div>`
            )
            .join(
              ''
            )}</div>${list.length > 5 ? `<button id="opMore">${s.allMoves ? 'Show less' : 'Show all'} · ${list.length}</button>` : ''}`
        : '<p class="opNotice">No affordable upgrades. Allow skill swaps or increase your gold budget.</p>'
    }
    </section>`
}

export function supplyPanel(plan, s, { planner, label, icon }, engines) {
  const fleet = engines.length ? fleetIncome(engines, planner.prices, s) : null
  const goal = plan.spent + s.reserve
  const rows = supply(planner.prices, s, goal)
  const best = rows[0]
  const fund = (r) => {
    const amount = Math.min(1e10, Math.floor((r.low - s.reserve) * 100) / 100)
    return amount > 0
      ? `<button data-fund="${amount}"><span>Use budget of</span> ${gold(amount)}</button>`
      : ''
  }
  return `<section class="opBox">
    <div class="opTitle"><h2>${icon('Factory')} Daily profit</h2><a href="#economy">Company planner →</a></div>
    <div class="opNumbers">${stat('Cost + savings', gold(goal))}${stat('Profit after price changes', gold(best.low))}${stat('Gold left over', gold(best.low - goal))}</div>
    ${
      fleet
        ? `<div class="opFund"><strong>Current engines</strong>
        <span>${engines.map((c) => item(c.itemCode)).join('')}</span>
        ${gold(fleet.low)} <span>after price changes</span> ${fund(fleet)}</div>
        <p>Engines only, full uptime and bought inputs. Product comparisons below use the entire PP budget.</p>`
        : ''
    }
    <div class="opFund">${item(best.code)}<strong>${label(best.code)}</strong> · <span>Highest adjusted profit</span> ${fund(best)}</div>
    <details class="opExplain"><summary>How it works</summary>
    <p>Compare one day of production with one damage plan. Adjusted profit assumes lower sale prices and higher material costs. Wages apply only to production points used.</p>
    <p>Expand a product for the inputs and minimum sale price. Check demand, company capacity and switching costs.</p></details>
    <div class="opProducts">${rows
      .map(
        (r) => `<details name="product" ${s.product === r.code ? 'open' : ''} data-product="${r.code}">
      <summary><span>${item(r.code)}${label(r.code)}</span>
        <span><small>Units / day</small>${int(r.units)}</span>
        <span><small>Net / day</small>${gold(r.net)}</span>
        <span class="${r.low >= goal ? 'opUp' : 'opDown'}"><small>Adjusted profit</small>${gold(r.low)}</span>
        <span><small>Points needed</small>${r.requiredPP === null ? '—' : int(r.requiredPP)}</span>${icon('ChevronDown')}</summary>
      <div><span>PP used</span> <b>${int(r.units * r.cost)}</b>
      ${r.raw ? `<span>${r.make ? 'Make' : 'Buy'}</span> <b>${int(r.qty * r.units)} × ${label(r.raw)}</b>` : ''}
      <span>Input cost</span> <b>${gold(r.input * r.units)}</b>
      <span>Minimum sale price</span> <b>${r.floor == null ? '—' : fmt(r.floor, 5) + ' G'}</b>
      <a href="#market/${r.code}">Market →</a>${fund(r)}</div>
    </details>`
      )
      .join('')}</div>
    <p>Points needed and minimum sale price use current material prices. Making inputs counts both production stages.</p></section>`
}

export function frontsPanel(plan, s, ctx, preview) {
  const { state, sides, country, nation, icon, short } = ctx
  if (!state.loaded) return '<p>Checking WarEra…</p>'
  if (state.errors.includes('Battles'))
    return '<p class="opNotice">Battle details are unavailable. Try refreshing in a minute.</p>'
  const fronts = state.battles
    .filter((b) => validId(b._id) && b.currentRound?.isActive && b.attacker?.country && b.defender?.country)
    .flatMap((b) => {
      const pair = sides(b)
      const region = state.regions[b.defender.region]?.name || 'Battle'
      return pair.map((side, i) => {
        const other = pair[1 - i]
        const order =
          side.muOrders?.includes(myUnit()?.id) || side.countryOrders?.includes(myPlayer()?.country)
        return { side, other, region, order, ...compareSide(side, other, plan, s.share, s.cap) }
      })
    })
    .filter(
      (r) =>
        (s.filter === 'all' ||
          (s.filter === 'orders' && r.order) ||
          (s.filter === 'paid' && r.side.rate > 0) ||
          (s.filter === 'flip' && r.flips)) &&
        [r.region, country(r.side.country).name, country(r.other.country).name]
          .join(' ')
          .toLowerCase()
          .includes(s.query.trim().toLowerCase())
    )
    .sort((a, b) =>
      s.sort === 'gap'
        ? (a.gap || Infinity) - (b.gap || Infinity)
        : b[s.sort] - a[s.sort] || b.swing - a.swing
    )
  preview.list = fronts
  return `<section class="opBox">
    <div class="opTitle"><h2>${icon('Swords')} Battle results</h2><a href="#battles">Battle radar →</a></div>
    <div class="opNumbers">${stat('Matching sides', int(fronts.length))}${stat('Within reach', int(fronts.filter((f) => f.flips).length))}${stat('Cost before bounty', gold(plan.spent))}</div>
    <details class="opExplain"><summary>How it works</summary>
    <p>Share of current round damage before and after your strike, assuming no other hits. Taking the damage lead does not guarantee the round.</p>
    <p>Net assumes eligible damage settles first, limited by your cap and the pool. Orders follow your saved player and pinned unit. Verify terms in game.</p></details>
    <div class="opFronts">${
      fronts
        .map(
          ({ side, other, region, order, before, after, net, payout, gap, flips }, i) => `
      <article><div><a href="#battle/${side.bid}">${nation(side.country)} <small>vs</small> ${nation(other.country)}</a>
      <small>${esc(region)} · ${side.side === 'attacker' ? 'Attacker' : 'Defender'} ${order ? ' · Order' : ''}</small></div>
      <div><span>${fmt(before * 100, 2)}% → ${fmt(after * 100, 2)}%</span>
      <div class="opTrack"><i style="width:${after * 100}%"></i><b style="width:${before * 100}%"></b></div>
      <small>Round damage share</small></div>
      <div><b class="${net >= 0 ? 'opUp' : ''}">${signed(net)} G <span>net</span></b>
      <small>${side.rate ? fmt(side.rate) + ' G per 1M · ' + gold(payout) + ' pay' : 'Unfunded'}</small>${side.rate ? `<button data-quote="${i}">Check bounty</button>` : ''}</div>
      <div>${gap ? `<small class="${flips ? 'opUp' : ''}">${flips ? 'Can take lead' : 'Damage to lead'}</small><button data-gap="${i}">${icon('Target')} Set target · ${short(gap)}</button>` : 'Leading'}</div></article>`
        )
        .join('') || '<p>No matching battles.</p>'
    }</div></section>`
}
