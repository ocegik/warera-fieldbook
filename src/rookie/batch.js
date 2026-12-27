import { $, fs, fmt, int, valid, val } from '../common.js'
import { recipes } from '../seeds.js'
import { item } from '../media.js'
import { batchSize } from './model.js'
import { fetchGame } from '../api.js'

export function mountBatch(label, icon) {
  const options = recipes.filter(([, , ingredient]) => ingredient)
  const root = $('batch')
  const steel = options.findIndex(([key]) => key === 'steel')
  root.innerHTML = `<h3>How much can I produce?</h3>
    <p>Check your company’s production points (PP), then enter the ingredient count from Inventory.</p>
    <div id="batchCompanies"></div>
    ${fs([
      ['batchProduct', 'Product', options.map(([key]) => label(key)), steel],
      ['batchPoints', 'Stored production points', 20, 0, 1e9, 1],
      ['batchStock', 'Iron in inventory', 30, 0, 1e9, 1]
    ])}
    <div id="batchRecipe"></div>
    <div id="batchResult" aria-live="polite"></div>
    <div class="batchActions"><button id="batchPrices">${icon('RefreshCw')} Check market value</button>
    <a href="#guide/29/supplies">Plan building supplies ${icon('ArrowUpRight')}</a>
    <a href="#guide/16">How recipes work ${icon('ArrowUpRight')}</a></div>`
  let prices,
    stamp,
    failed = false
  const draw = () => {
    const recipe = options[val('batchProduct')]
    const [key, cost, ingredient, required] = recipe
    const name = label(ingredient)
    const product = label(key)
    $('batchStock').setAttribute('aria-label', name + ' in inventory')
    $('batchStock').parentElement.firstChild.textContent = name + ' in inventory'
    $('batchRecipe').innerHTML =
      `<span>${item(ingredient)}${required} ${name}</span> + ${cost} PP → <span>${item(key)}1 ${product}</span>`

    if (!valid('batch')) {
      $('batchResult').textContent = 'Enter whole numbers of zero or more.'
      return
    }
    const { count, spare, remaining, needStock, needPoints } = batchSize(
      recipe,
      val('batchPoints'),
      val('batchStock')
    )
    const missing = [needStock && needStock + ' ' + name, needPoints && needPoints + ' PP'].filter(Boolean)
    const value = prices && prices[key] * count
    $('batchResult').innerHTML = `<strong>${item(key)} ${int(count)} ${product} ready to produce</strong>
      <p>You’ll have ${int(spare)} ${name} and ${int(remaining)} PP left. For one more unit, you need ${missing.join(' and ')}.</p>
      ${
        failed
          ? '<p>Prices are unavailable. You can still check the batch size.</p>'
          : prices
            ? `<p>Estimated sale value <b>${fmt(value)} coins</b> before fees and wages. The ingredients are worth ${fmt(count * required * prices[ingredient])} coins.</p>
        <small>Prices checked ${stamp}. <a class="accent" href="#market/${key}">Check buyers and quantities →</a></small>`
            : ''
      }`
  }
  root.oninput = draw
  $('batchPrices').onclick = async () => {
    const button = $('batchPrices')
    button.disabled = true
    button.textContent = 'Checking prices…'
    try {
      const quotes = await fetchGame('itemTrading.getPrices', undefined, 0)
      if (
        !options.every(([key, , input]) =>
          [quotes[key], quotes[input]].every((v) => Number.isFinite(v) && v > 0)
        )
      )
        throw Error()
      prices = quotes
      stamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
      failed = false
    } catch {
      failed = true
    } finally {
      button.disabled = false
      button.textContent = failed ? 'Retry market value' : 'Refresh market value'
      draw()
    }
  }
  draw()
}
