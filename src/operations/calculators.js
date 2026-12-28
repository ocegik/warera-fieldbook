import { $, fmt } from '../common.js'
import { products } from '../rookie/model.js'

// These are copies. A later feed update must never silently reprice a user's calculation.
export function calculatorShortcuts({ planner, label, state }) {
  const insert = (id, html) =>
    $(id)
      .querySelector('.fields')
      .insertAdjacentHTML(
        'beforebegin',
        `<div class="calcImport">${html}<small id="${id}Source" role="status"></small></div>`
      )
  insert(
    'rate',
    '<select id="calcSide" aria-label="Use a funded side"></select><a href="#ops/fronts">Battle mode →</a>'
  )
  for (const id of ['upgrade', 'tool']) {
    insert(id, `<select id="${id}Product" aria-label="Use a product margin"></select>`)
    $(id + 'Product').onchange = (e) => {
      const g = products(planner.prices).find((x) => x.k === e.target.value)
      if (!g || g.v < 0) return
      $(id === 'upgrade' ? 'vv' : 'tv').value = g.v.toFixed(6)
      if (id === 'upgrade') $('spr').value = planner.prices.steel.toFixed(6)
      $(id + 'Source').textContent =
        e.target.selectedOptions[0].text + ' · ' + document.querySelector('#planner .asof').textContent
      $(id).oninput()
      e.target.value = ''
    }
    $(id).addEventListener('input', (e) => {
      if (['vv', 'tv', 'spr'].includes(e.target.id)) $(id + 'Source').textContent = 'Custom inputs'
    })
  }
  $('rate').addEventListener('input', (e) => {
    if (['offer', 'left'].includes(e.target.id)) $('rateSource').textContent = 'Custom inputs'
  })
  return (fronts) => {
    const selector = $('calcSide')
    selector.replaceChildren(...Array.from($('frontQuote').options, (opt) => opt.cloneNode(true)))
    selector.selectedIndex = 0
    selector.disabled = !fronts.length
    selector.onchange = () => {
      const side = fronts[selector.selectedIndex - 1]
      if (!side) return
      $('offer').value = side.rate
      $('left').value = side.pool
      $('qual').value = 0
      $('rateSource').textContent =
        selector.selectedOptions[0].text + ' · ' + state.battleTime.slice(11, 16) + ' UTC'
      $('rate').oninput()
      selector.selectedIndex = 0
      $('qual').focus()
    }
    for (const id of ['upgrade', 'tool']) {
      const target = $(id + 'Product')
      target.replaceChildren(
        new Option(id === 'upgrade' ? 'Use steel price and product margin' : 'Use a product margin', '')
      )
      for (const g of products(planner.prices).filter((g) => g.v >= 0))
        target.add(new Option(label(g.k) + ' · ' + fmt(g.v, 5) + ' G/PP', g.k))
    }
  }
}

export function copyBounty({ side }, plan, settings, checked) {
  const values = {
    cost: Math.ceil(plan.spent * 100) / 100,
    dmg: Math.floor(plan.damage),
    net: 0,
    save: 0,
    qual: settings.share,
    offer: side.rate,
    left: Math.min(side.pool, settings.cap)
  }
  for (const [key, value] of Object.entries(values)) $(key).value = value
  $('rateSource').textContent = 'Battle mode · ' + checked.slice(11, 16) + ' UTC'
  $('rate').oninput()
  location.hash = 'tools/rate'
}
