import { products } from '../rookie/model.js'
import { publicCompanies } from '../rookie/dashboard.js'
import { item } from '../media.js'
import { esc, fmt } from '../common.js'
import { myPlayer } from '../account.js'

export function engineEstimate(rows, prices, payroll = 0) {
  const goods = products(prices)
  const lines = rows.map((c) => {
    const pp = 24 * c.activeUpgradeLevels.automatedEngine
    const product = goods.find((g) => g.k === c.itemCode)
    if (!product || !(product.price > 0) || (product.a && !(prices[product.a] > 0))) return NaN
    return pp * product.v
  })
  return Math.floor((lines.reduce((a, b) => a + b, 0) - payroll) * 100 + 1e-8) / 100
}

// A review step keeps public capacity separate from private payroll and realized sales.
export async function companyPicker(panel, id, prices, slots, apply) {
  panel.textContent = 'Checking your companies…'
  try {
    const { ids, valid } = await publicCompanies(id, prices)
    if (!panel.isConnected || myPlayer()?.id !== id) return panel.remove()
    const rows = valid.filter((c) => !c.disabled && !c.isDisabled)
    if (!rows.length) throw Error()
    const condensed = rows.length > 4 && panel.closest('#planner')
    panel.innerHTML = `<details ${condensed ? '' : 'open'}><summary>Estimate from my companies · ${rows.length}</summary>
      <small>${rows.length} eligible of ${ids.length} checked. Select the engines you actually run. Review the selection before applying.</small>
      <div>${rows.map((c, i) => `<label><input type="checkbox" ${i < slots() ? 'checked' : ''}>${item(c.itemCode)} ${esc(c.itemCode.replace(/([A-Z])/g, ' $1'))} · Engine ${c.activeUpgradeLevels.automatedEngine}</label>`).join('')}</div>
      <label>Daily payroll &amp; other costs · G<input type="number" min="0" max="1000000" value="0" step="any" required aria-label="Daily payroll and other costs"></label>
      <output></output><small>24 hours of engine output sold at reference prices, less ingredients and entered costs. Excludes work clicks, staff output and bonuses.</small>
      <button type="button">Replace income with estimate</button></details>`
    const button = panel.querySelector('button'),
      payroll = panel.querySelector('[type=number]')
    const checks = panel.querySelectorAll('[type=checkbox]')
    const estimate = () => {
      const selected = rows.filter((_, i) => checks[i].checked)
      const total = engineEstimate(selected, prices, payroll.valueAsNumber)
      button.disabled =
        !selected.length ||
        selected.length > slots() ||
        !payroll.checkValidity() ||
        !Number.isFinite(total) ||
        total < -1e6
      const source = document.querySelector('#planner .asof')?.textContent
      panel.querySelector('output').textContent = button.disabled
        ? 'Choose 1–' + slots() + ' engines and check prices and costs.'
        : fmt(total) + ' G/day · ' + selected.length + ' selected · Prices ' + source
      return total
    }
    panel.oninput = (e) => {
      e.stopPropagation()
      estimate()
    }
    button.onclick = () => {
      const total = estimate()
      if (!button.disabled && myPlayer()?.id === id) {
        apply(total)
        if (condensed) panel.querySelector('details').open = false
      }
    }
    estimate()
    return estimate
  } catch {
    panel.textContent = 'No usable engine data. Enter net income manually or check Companies.'
  }
}
