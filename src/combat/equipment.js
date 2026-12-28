import { $, num } from '../common.js'
import { guns, tier, names } from '../solver.js'
import { attributes, codeFor, limits } from '../planner/profile.js'
import { editQuote, offerLookup, updateQuote } from './advice.js'
import { changeGear } from './model.js'

const stats = [
  'Attack',
  'Critical damage (%)',
  'Armor',
  'Armor',
  'Dodge',
  'Precision (%)',
  'Critical chance (%)'
]

// Keep unfinished edits in the dialog. Switching back to the original rarity
// restores the player's exact stats and any custom price.
export function editPiece(build, i, { modal, planner, signal }, apply) {
  let next
  const options = tier.map(
    (name, t) =>
      `<option value="${t}" ${t === build.gear[i] ? 'selected' : ''}>${!t ? 'Unequipped' : i ? name : guns[t] + ' · ' + name}</option>`
  )
  modal(`<h2>Edit ${names[i].toLowerCase()}</h2><form id="simPieceForm">
    <label>${i ? 'Rarity' : 'Weapon'}<select id="sim-tier">${options.join('')}</select></label>
    <div id="simPieceFields"></div><button class="btn">Apply changes</button></form>`)
  const fields = $('simPieceFields')
  const update = () => {
    const t = +$('sim-tier').value
    next = structuredClone(build)
    if (t !== build.gear[i]) changeGear(next, i, t)
    if (!t) {
      fields.innerHTML = ''
      return
    }
    const roll = (j) => {
      const range = limits(j, t)
      return `<label>${stats[j]} · ${range.join('–')}${num('sim-roll' + j, next.rolls[j], ...range, 1, stats[j])}</label>`
    }
    fields.innerHTML = `<div class="simFields">${roll(i)}${i ? '' : roll(6)}</div>
      <p>Use the values on your item or keep the suggested stats.</p>
      <details ${next.offers?.[i] ? 'open' : ''}><summary>Market price and offers</summary>${editQuote(next, i, t)}</details>`
    updateQuote(i, t, planner.gearCosts)
    offerLookup(i, codeFor(i, t), attributes[i])
    fields.oninput = (e) => {
      if (e.target.id.startsWith('sim-roll')) updateQuote(i, t, planner.gearCosts, true)
    }
  }
  $('sim-tier').onchange = update
  update()
  $('simPieceForm').onsubmit = (e) => {
    e.preventDefault()
    if (next.gear[i]) {
      next.rolls[i] = +$('sim-roll' + i).value
      if (!i) next.rolls[6] = +$('sim-roll6').value
      if (next.offers || $('simOffer').value) {
        next.offers ??= Array(6).fill(null)
        next.offers[i] = Number($('simOffer').value) || null
      }
    }
    $('dialog').close()
    if (!signal.aborted) apply(next)
  }
}
