import { $, esc } from './common.js'
import { unitOrders } from './desks/data.js'
import { myPlayer } from './account.js'
import { recipes } from './seeds.js'
import { publicCompanies } from './rookie/dashboard.js'

export function shotInputs(player) {
  const keys = ['attack', 'precision', 'criticalChance', 'criticalDamages', 'armor', 'dodge']
  const values = keys.map((k) => player?.skills?.[k]?.total)
  if (!values.every((v) => Number.isFinite(v) && v >= 0 && v <= 1e10) || values[1] > 100 || values[2] > 100)
    return null
  return values
}

export function personalTools(prices) {
  const tools = ['shot', 'build', 'batch']
  const edited = new Set()
  for (const name of tools) {
    const note = document.createElement('div')
    note.className = 'fromPlayer'
    $(name).querySelector('.fields').before(note)
    $(name).addEventListener('input', (e) => {
      if (e.isTrusted) {
        if (name === 'batch' && e.target.id !== 'batchStock')
          $('batchCompanies')
            .querySelectorAll('button')
            .forEach((b) => b.setAttribute('aria-pressed', 'false'))
        edited.add(name)
        note.textContent = 'Custom inputs'
      }
    })
  }
  const defaults = {
    shot: ['normal', 'prec', 'crit', 'cd', 'ar', 'dg'],
    build: ['chartlv'],
    batch: ['batchProduct', 'batchPoints', 'batchStock']
  }
  const samples = Object.fromEntries(tools.map((name) => [name, defaults[name].map((id) => $(id).value)]))
  let batchOwner
  function set(name, values, text) {
    if (edited.has(name)) return
    defaults[name].forEach((id, i) => ($(id).value = values[i]))
    $(name).querySelector('.fromPlayer').textContent = text
    $(name).oninput()
  }
  function fill(p, active) {
    const sample = myPlayer() && !p ? 'Example values · Player data unavailable' : 'Example values'
    const shot = shotInputs(p)
    const lv = p?.leveling?.level
    const eligible = Number.isInteger(lv) && lv >= 26 && lv <= 50
    set(
      'shot',
      shot || samples.shot,
      shot ? 'Combat stats from ' + p.username + ' · Check temporary effects and ammo' : sample
    )
    set(
      'build',
      eligible ? [lv] : samples.build,
      eligible ? 'Level from ' + p.username + ' · Suggested skills' : sample
    )
    const list = $('batchCompanies')
    if (!p || p._id !== batchOwner?._id) {
      batchOwner = null
      list.replaceChildren()
      set('batch', samples.batch, sample)
    }
    if (!p || active !== 'batch' || p === batchOwner) return
    batchOwner = p
    set('batch', samples.batch, 'Example values · Checking your companies…')
    publicCompanies(p._id, prices)
      .then(({ valid }) => {
        if (batchOwner !== p) return
        const options = recipes.filter((r) => r[2])
        const companies = valid.filter(
          (c) =>
            !c.isDisabled &&
            !c.disabled &&
            options.some((r) => r[0] === c.itemCode) &&
            Number.isFinite(c.production) &&
            c.production >= 0 &&
            c.production <= 1e9
        )
        if (!companies.length) throw Error()
        list.innerHTML = companies
          .map((c) => `<button>${esc(c.name || c.itemCode)} · ${Math.floor(c.production)} PP</button>`)
          .join('')
        const select = (i) => {
          const c = companies[i]
          const index = options.findIndex((r) => r[0] === c.itemCode)
          if (Number($('batchProduct').value) !== index) $('batchStock').value = samples.batch[2]
          edited.delete('batch')
          set(
            'batch',
            [index, Math.floor(c.production), $('batchStock').value],
            'Product and whole points from ' +
              (c.name || p.username) +
              ' · Inventory count is an example until you edit it'
          )
          list.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', i === j))
        }
        list.querySelectorAll('button').forEach((b, i) => (b.onclick = () => select(i)))
        if (!edited.has('batch')) select(0)
      })
      .catch(() => {
        if (batchOwner === p) {
          list.replaceChildren()
          set('batch', samples.batch, 'Example values · No matching production data')
        }
      })
  }
  return fill
}

export function unitStrip(unit, state, sides, icon) {
  if (!unit) return ''
  const orders = unitOrders(state.battles, unit.id, sides)
  const status = !state.loaded
    ? 'Checking orders…'
    : state.errors.includes('Battles')
      ? 'Orders unavailable'
      : orders.length + ' active ' + (orders.length === 1 ? 'order' : 'orders')
  return `<a class="unitStrip" href="#desk/mu">${icon('Shield')}<strong>${esc(unit.name)}</strong><span>${status}</span>${icon('ArrowRight')}</a>`
}
