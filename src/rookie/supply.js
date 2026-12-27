import { int, num } from '../common.js'
import { recipes } from '../seeds.js'
import { item } from '../media.js'

// The first two upgrades are incremental. Construction uses the new company's ordinal.
const goals = [
  ['Break room 1 → 2', 'steel', 20],
  ['Break room 2 → 3', 'steel', 80],
  ['Break room 1 → 3', 'steel', 100],
  ['Second company', 'concrete', 100],
  ['Third company', 'concrete', 150],
  ['Fourth company', 'concrete', 200]
]
export function supplyPlan(product, target, stock, rawStock) {
  const [, cost, raw, units] = recipes.find(([key]) => key === product)
  const [, rawCost] = recipes.find(([key]) => key === raw)
  const make = Math.max(0, target - stock)
  const gather = Math.max(0, make * units - rawStock)
  return { raw, make, gather, processing: make * cost, extraction: gather * rawCost }
}

export function mountSupplyPlan(root, icon) {
  const inventory = { steel: 0, concrete: 0, iron: 0, limestone: 0 }
  root.innerHTML = `<h3>${icon('Calculator')} Plan your supplies</h3>
    <label>Building goal<select>${goals
      .map(([name, code, count], i) => `<option value="${i}">${name} · ${count} ${code}</option>`)
      .join('')}</select></label>
    <div class="stockFields"></div><output aria-live="polite"></output>
    <small>Each company uses its own PP. Subtract any stored points from the totals above and check the quote in Companies.</small>`
  const select = root.querySelector('select')
  const fields = root.querySelector('.stockFields')
  const result = root.querySelector('output')
  const draw = () => {
    if (fields.querySelector(':invalid')) {
      result.textContent = 'Enter whole inventory counts from 0 to 1,000,000,000.'
      return
    }
    const [, code, target] = goals[select.value]
    const [, , raw] = recipes.find(([key]) => key === code)
    const { make, gather, processing, extraction } = supplyPlan(code, target, inventory[code], inventory[raw])
    const part = (key, count, points) =>
      `<span>${item(key)}<span><b>${key === raw ? 'Gather' : 'Make'} ${int(count)} ${key}</b><small>${int(points)} PP in ${key}</small></span></span>`
    result.innerHTML = make
      ? part(raw, gather, extraction) + '<span aria-hidden="true">→</span>' + part(code, make, processing)
      : `${item(code)} Your stock covers all ${int(target)} ${code}.`
  }
  select.onchange = () => {
    const [, code] = goals[select.value]
    const [, , raw] = recipes.find(([key]) => key === code)
    fields.innerHTML = [code, raw]
      .map((key) => {
        const name = key[0].toUpperCase() + key.slice(1) + ' in stock'
        return `<label data-code="${key}">${name}${num('stock-' + key, inventory[key], 0, 1e9, 1, name)}</label>`
      })
      .join('')
    draw()
  }
  fields.oninput = ({ target }) => {
    if (target.validity.valid) inventory[target.parentElement.dataset.code] = target.valueAsNumber
    draw()
  }
  select.onchange()
}
