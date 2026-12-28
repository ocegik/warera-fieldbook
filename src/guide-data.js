import { read, url } from './api.js'
import { esc, fmt, int } from './common.js'
import { links, recipes } from './seeds.js'
import { item } from './media.js'
import { estimateFill } from './market.js'

const number = (n) => {
  if (!Number.isFinite(n)) throw Error('Missing value')
  return n
}
const price = (n) => {
  if (number(n) <= 0) throw Error('Invalid quote')
  return n
}
const label = (code) =>
  ({ cocain: 'Pill', cookedFish: 'Cooked fish', lightAmmo: 'Light ammo', heavyAmmo: 'Heavy ammo' })[code] ||
  code[0].toUpperCase() + code.slice(1)
const data = (fields, note) =>
  `<div class="currentStats">${fields.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div><p>${note}</p>`
function dates(d, elections) {
  const pairs = elections
    ? [
        ['President', d.nextPresidentialElectionsAt],
        ['Congress', d.nextCongressElectionsAt]
      ]
    : [
        ['Daily', d.dailyMissionRegenAt],
        ['Weekly', d.weeklyMissionRegenAt],
        ['Monthly', d.monthlyMissionRegenAt]
      ]
  return data(
    pairs.map(([label, v]) => [
      label,
      new Date(number(Date.parse(v))).toLocaleString('en-GB', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    ]),
    'Shown in your time zone (' +
      esc(Intl.DateTimeFormat().resolvedOptions().timeZone) +
      '). ' +
      (elections
        ? 'Check your eligibility in Country → Elections.'
        : 'Claim ready rewards before the board resets.')
  )
}
function rules(c, n) {
  const { user, battle, mu, mission, skills } = c
  if (n === 36)
    return data(
      [
        ['Base hit cost', number(battle.healthCost) + ' HP'],
        ['Armor constant', number(skills.armor.softCap)],
        ['Epic pants', c.items.pants4.dynamicStats.armor.map(number).join('–')]
      ],
      'These settings do not specify how the server rounds HP loss.'
    )
  if (n === 38)
    return data(
      [
        ['Lost launch region', number(battle.lostAttackingRegionMalusPercent) + '%'],
        ['Capital disconnected', number(battle.regionNotLinkedToCapitalMalusPercent) + '%'],
        ['Occupation', number(battle.occupyingYourRegionsMalusPercent) + '%']
      ],
      'Check the actual bonus on your side before attacking. The settings do not explain how penalties combine.'
    )
  if (n === 11)
    return data(
      ['daily', 'weekly', 'monthly'].map((k) => [
        label(k) + ' set',
        number(mission.reward[k].xpWhenFinished) + ' XP · ' + number(mission.reward[k].money) + ' coins'
      ]),
      'Set rewards are separate from the XP on individual tasks.'
    )
  if (n === 23)
    return data(
      [
        ['Help cooldown', number(mu.helpCooldownHours) + ' h'],
        ['Per response', number(mu.healthPerHelp) + ' HP'],
        ['Helper gains', number(mu.helperHealthPerHelp) + ' HP']
      ],
      'Check your missing Health before requesting help.'
    )
  if ([20, 22].includes(n))
    return data(
      [
        ['Rounds to win', number(battle.roundsToWin)],
        ['Ground per round', number(battle.pointsToWinRound)],
        ['Base hit cost', number(battle.healthCost) + ' HP']
      ],
      'These are standard battle values. Armor and Dodge can lower the Health you spend.'
    )
  if ([2, 13, 14, 34, 37].includes(n))
    return data(
      [
        ['Reset cooldown', number(user.resetSkillDaysCooldown) + ' days'],
        ['Base reset rate', number(user.resetSkillsCostPerPoint) + ' coins / point'],
        ['Starting slots', number(skills.companies.levels[0].value)]
      ],
      'Your timer and free resets can vary. Check the final quote in Skills before confirming.'
    )
  if (n === 5)
    return data(
      [
        ['Acceptance fee', number(c.mercenaryContract.acceptanceFeePercent) + '%'],
        ['Cancellation penalty', number(c.mercenaryContract.cancellationPenaltyPercent) + '%'],
        ['Damage cap', int(number(c.mercenaryContract.auction.maxDamagePerContract))]
      ],
      'Check the unit’s agreement for your personal payout.'
    )
  return data(
    [
      ['Work cost', number(user.energyCostPerAction) + ' Energy'],
      ['Iron', number(c.items.iron.productionPoints) + ' PP'],
      [
        'Steel',
        number(c.items.steel.productionNeeds.iron) +
          ' iron + ' +
          number(c.items.steel.productionPoints) +
          ' PP'
      ]
    ],
    'Work adds production points (PP). Produce spends them and any required ingredients.'
  )
}
function production(prices, cfg) {
  // Use today's recipes, even if a cost has changed since the chapter was written.
  const ranked = recipes
    .map(([k]) => {
      const product = cfg.items[k]
      if (product.type !== 'raw' && !product.productionNeeds) throw Error()
      const inputs = Object.entries(product.productionNeeds || {}).reduce(
        (sum, [code, qty]) => sum + price(prices[code]) * number(qty),
        0
      )
      return [k, (price(prices[k]) - inputs) / price(product.productionPoints)]
    })
    .sort((a, b) => b[1] - a[1])
  return data(
    ranked.slice(0, 3).map(([code, v]) => [item(code) + label(code), fmt(v, 5) + ' coins / PP']),
    'Top three of ' +
      ranked.length +
      ' products at reference prices, after ingredients and before wages, taxes and switching costs. Check actual buyers before changing production.'
  )
}
function bounties(d) {
  const rates = d.items
    .flatMap((b) => ['attacker', 'defender'].map((k) => ({ ...b[k], ...b.currentRound?.[k] })))
    .filter(
      (s) => s.moneyPool > 0 && s.moneyPer1kDamages > 0 && Date.parse(s.bountyEffectiveAt) <= Date.now()
    )
    .map((s) => number(s.moneyPer1kDamages) * 1000)
    .sort((a, b) => a - b)
  const n = rates.length
  const median = n ? (rates[Math.floor((n - 1) / 2)] + rates[Math.floor(n / 2)]) / 2 : null
  return data(
    [
      ['Battles checked', d.items.length],
      ['Funded sides', n],
      ['Median coins / million', n ? fmt(median, 3) : '—']
    ],
    'Only funded sides past their start time count. The pool is shared and can run out. Check your eligibility in game.'
  )
}
export function orderForm(container, book, product = 'Concrete', previous = {}) {
  for (const side of ['buy', 'sell']) estimateFill(book, side, 1)
  container.innerHTML = `<div class="quoteControls"><label>Action<select class="tradeSide"><option value="buy">Buy</option><option value="sell">Sell</option></select></label>
    <label>${esc(product)} units<input class="tradeQty" type="number" min="1" max="1000000000" value="13" step="1"></label></div><div class="quoteResults" aria-live="polite"></div>`
  const [side, qty, out] = ['tradeSide', 'tradeQty', 'quoteResults'].map((id) =>
    container.querySelector('.' + id)
  )
  side.value = previous.side || 'buy'
  qty.value = previous.qty ?? (product === 'Concrete' ? 13 : 1)
  const draw = () => {
    if (!qty.value || !qty.validity.valid) {
      out.textContent = 'Enter a positive whole number up to one billion.'
      return
    }
    const request = qty.valueAsNumber
    const { filled, total, average, best } = estimateFill(book, side.value, request)
    const buy = side.value === 'buy'
    out.innerHTML = data(
      [
        [buy ? 'Best seller' : 'Best buyer', best ? fmt(best, 4) : '—'],
        ['Average / unit', average ? fmt(average, 4) : '—'],
        [
          buy ? 'Cost for ' + int(filled) : 'Proceeds for ' + int(filled),
          filled ? fmt(total, 4) + ' coins' : '—'
        ]
      ],
      (filled < request ? int(request - filled) + ' units have no quote in these orders. ' : '') +
        'Estimate before fees using up to eight offers. Prices can change. No order is placed.'
    )
  }
  side.onchange = qty.oninput = draw
  draw()
}
const official = url('article.getArticlesPaginated', { type: 'last', categories: ['official'], limit: 3 })
function latest(posts) {
  return (
    posts.items
      .map((p) => {
        if (!/^[a-f0-9]{24}$/.test(p._id)) throw Error()
        return `<a class="postLink" target="_blank" rel="noopener noreferrer" href="https://app.warera.io/article/${p._id}">${new Date(number(Date.parse(p.publishedAt || p.createdAt))).toISOString().slice(0, 10)} · ${esc(p.title)} ↗</a>`
      })
      .join('') || 'No official posts returned.'
  )
}
function india(countries, regions) {
  const list = countries.items || countries
  const home = list.find((c) => c.code === 'in')
  const all = Object.values(regions)
  if (!home?._id || !all.length || !all.every((r) => r._id && r.initialCountry)) throw Error()
  const peers = list.filter((c) => home.allianceId && c.allianceId === home.allianceId && c._id !== home._id)
  const controlled = all.filter((r) => r.country === home._id)
  const foreign = all.filter((r) => r.initialCountry === home._id && r.country !== home._id)
  return data(
    [
      ['Regions held', controlled.length],
      ['Home regions held by others', foreign.length],
      ['Alliance partners', peers.length]
    ],
    'India controls ' +
      controlled.filter((r) => r.strategicResource).length +
      ' regions with strategic resources. Check Countries to compare holdings and potential bonuses.'
  )
}
function checkFor(n) {
  if ([26, 27].includes(n))
    return [
      'Compare India with the map',
      [url('country.getAllCountries'), url('region.getRegionsObject')],
      india
    ]
  if (n === 40)
    return [
      'Check case prices',
      [links.prices],
      (p) => data(
        [
          [item('case1') + 'Case', fmt(price(p.case1), 4) + ' coins'],
          [item('case2') + 'Elite Case', fmt(price(p.case2), 4) + ' coins']
        ],
        'Reference prices per case. Check the actual reward and available buyers before counting any income.'
      )
    ]
  if (n === 19 || n === 39)
    return [
      'Price a concrete order',
      [url('tradingOrder.getTopOrders', { itemCode: 'concrete', limit: 8 })],
      null
    ]
  if ([1, 7, 15, 16, 32].includes(n))
    return ['Compare production returns', [links.prices, links.cfg], production]
  if ([4, 6, 33].includes(n)) return ['Check open bounties', [links.battles], bounties]
  if (n === 31)
    return [
      'Check the UTC day boundary',
      [links.dates],
      (d) =>
        data(
          [['Next day · your time', new Date(number(Date.parse(d.nextDayAt))).toLocaleString('en-GB')]],
          'Visit or refresh on each side of this time to record two different days.'
        )
    ]
  if (n === 12 || n === 29) return ['Check mission resets', [links.dates], (d) => dates(d, false)]
  if (n === 24 || n === 25) return ['Check election dates', [links.dates], (d) => dates(d, true)]
  if ([10, 28].includes(n)) return ['Latest official announcements', [official], latest]
  if (n === 17 || n === 35)
    return [
      'Check hiring benchmarks',
      [url('gameStat.getPpMoneyValue'), url('managerOffer.getWageStats', {})],
      (v, w) =>
        data(
          [
            ['Value / PP', fmt(price(v), 5)],
            ['Wage minimum', fmt(number(w.allowedRange.min), 5)],
            ['Wage maximum', fmt(number(w.allowedRange.max), 5)]
          ],
          'Use these figures as a starting point. Compare the hourly pay on your job offer with the added output.'
        )
    ]
  if ([3, 8, 18, 21, 30].includes(n)) {
    const codes = n === 18 ? ['scraps', 'steel', 'concrete'] : ['bread', 'steak', 'cookedFish']
    return [
      n === 18 ? 'Check material prices' : 'Compare food prices',
      [links.prices],
      (p) =>
        data(
          codes.map((k) => [item(k) + label(k), fmt(price(p[k]), 4) + ' coins']),
          n === 18
            ? 'The scrap price is for ordinary scraps. Tool scraps cannot be traded.'
            : 'Reference prices per unit. Check the current sell orders for available quantities.'
        )
    ]
  }
  return [
    {
      5: 'Check contract terms',
      9: 'Check the first recipes',
      11: 'Compare mission rewards',
      23: 'Check unit healing'
    }[n] || ([20, 22, 36, 38].includes(n) ? 'Check battle rules' : 'Check skill reset rules'),
    [links.cfg],
    (c) => rules(c, n)
  ]
}

export function mountCheck(container, n, icon) {
  const [title, sources, render] = checkFor(n)
  container.innerHTML = `<div class="checkHeading"><h2>${icon('Radio')}${title}</h2>
    <button type="button" id="fetchCheck">${icon('RefreshCw')} Check now</button></div>
    <div id="checkResult"></div><div class="checkSources"><span role="status">Compare this example with current game information.</span></div>`
  const button = container.querySelector('button'),
    out = container.querySelector('#checkResult'),
    status = container.querySelector('[role=status]')
  button.onclick = async () => {
    button.disabled = true
    const previous = {
      side: out.querySelector('.tradeSide')?.value,
      qty: out.querySelector('.tradeQty')?.value ?? (n === 39 ? 22 : undefined)
    }
    out.replaceChildren()
    status.textContent = 'Checking WarEra…'
    try {
      const values = await Promise.all(sources.map((s) => read(s, 0)))
      if (!container.isConnected) return
      if (render) out.innerHTML = render(...values)
      else orderForm(out, values[0], 'Concrete', previous)
      status.textContent = 'Checked ' + new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC'
      button.textContent = 'Refresh'
    } catch {
      out.replaceChildren()
      status.textContent = 'WarEra data unavailable. Try again in a minute.'
      button.textContent = 'Retry'
    } finally {
      button.disabled = false
    }
  }
}

const references = {
  spy: ['SpyWarEra', 'Compare price trends and company counts by product.'],
  intelEconomy: ['Warera Intel', 'Test how a staffing change affects company growth.'],
  arcana: ['Arcana Era', 'Compare worker costs, equipment and company upgrades.'],
  combat: ['WarEra Simulator', 'Compare the same skills and gear over the same number of hours.'],
  polko: ['Polko14', 'Check your daily damage budget.']
}
export function comparisons(n) {
  const keys = {
    1: ['intelEconomy', 'combat'],
    2: ['combat'],
    3: ['polko', 'combat'],
    6: ['combat'],
    7: ['arcana'],
    8: ['polko', 'combat'],
    13: ['combat'],
    14: ['combat'],
    15: ['intelEconomy', 'arcana'],
    16: ['spy', 'intelEconomy'],
    17: ['intelEconomy', 'arcana'],
    18: ['arcana'],
    19: ['spy', 'arcana'],
    20: ['combat'],
    21: ['combat'],
    27: ['spy'],
    30: ['combat'],
    32: ['spy'],
    33: ['polko'],
    34: ['combat', 'polko']
  }[n]
  if (!keys) return ''
  return (
    '<div class="compareLinks"><h2>Compare with</h2>' +
    keys
      .map((key) => {
        const [title, desc] = references[key]
        return `<a href="${links[key]}" target="_blank" rel="noopener noreferrer">${title} ↗<span>${desc}</span></a>`
      })
      .join('') +
    '</div>'
  )
}
