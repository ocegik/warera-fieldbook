import { read, api } from './api.js'
import { codeFor, limits } from './planner/profile.js'
import { costs, names, tier } from './solver.js'

export const equipmentCodes = tier.slice(1).flatMap((_, t) => names.map((_, i) => codeFor(i, t + 1)))
export function quoteMatrix(values) {
  if (
    values.length !== equipmentCodes.length ||
    !values.every((v) => Number.isFinite(v) && v > 0 && v <= 1e6)
  )
    throw Error('Incomplete gear averages')
  return costs.map((row, t) => (t ? row.map((_, i) => values[6 * (t - 1) + i]) : row.slice()))
}
// The public tRPC endpoint supports a single ordered batch, as used by WarEra Simulator.
// Reject the entire update if any response is missing or invalid.
export async function getEquipmentPrices() {
  const procedures = equipmentCodes.map(() => 'gameStat.getEquipmentAvgByCode').join(',')
  const params = Object.fromEntries(equipmentCodes.map((itemCode, i) => [i, { itemCode }]))
  const values = await read(
    api + procedures + '?batch=1&input=' + encodeURIComponent(JSON.stringify(params)),
    300000
  )
  return quoteMatrix(values)
}

export function rollPreset(i, t, mode) {
  const [lo, hi] = limits(i, t)
  return mode === 'min' ? lo : mode === 'max' ? hi : Math.floor((lo + hi) / 2)
}

export function alternatives(fleet, products) {
  return fleet
    .map(([k, e, x, y, w], index) => {
      const current = products.find((p) => p.k === k)
      const next = products.reduce((a, b) => (a.v > b.v ? a : b))
      const pp = 24 * e + x + y
      return { index, k, next: next.k, pp, net: pp * current.v - w, gain: pp * (next.v - current.v) }
    })
    .sort((a, b) => b.gain - a.gain)
}

export function historyChart(history, key) {
  const entries = history
    .filter((x) => Number.isFinite(x.time) && Number.isFinite(x.values[key]))
    .slice()
    .reverse()
  if (entries.length < 2)
    return '<small>Price chart appears after two local samples at least ten minutes apart.</small>'
  const prices = entries.map((x) => x.values[key]),
    lo = Math.min(...prices),
    hi = Math.max(...prices)
  const start = entries[0].time,
    end = entries.at(-1).time
  const points = entries
    .map((x, i) =>
      [
        (600 * (x.time - start)) / (end - start || 1),
        hi === lo ? 40 : 75 - (70 * (prices[i] - lo)) / (hi - lo)
      ].join(',')
    )
    .join(' ')
  const stamp = (t) => new Date(t).toISOString().slice(5, 16).replace('T', ' ')
  return `<figure class="history"><figcaption>Local prices · ${lo.toFixed(5)} – ${hi.toFixed(5)} coins</figcaption><svg role="img" aria-label="Local price history, values in table below" viewBox="0 0 600 80" preserveAspectRatio="none"><polyline points="${points}" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/></svg><div class="between"><small>${stamp(start)} UTC</small><small>${stamp(end)} UTC</small></div></figure>`
}

// A market buy consumes asks from cheapest up. A sale consumes bids from highest down.
// Stop at the last returned order. The feed gives no price for any remainder.
export function estimateFill(book, side, quantity) {
  if (!['buy', 'sell'].includes(side) || !Number.isSafeInteger(quantity) || quantity < 1)
    throw Error('Invalid quantity or side')
  const orders = book?.[side === 'buy' ? 'sellOrders' : 'buyOrders']
  if (
    !Array.isArray(orders) ||
    orders.some(
      (o) =>
        !Number.isFinite(o?.price) || o.price <= 0 || !Number.isSafeInteger(o.quantity) || o.quantity <= 0
    )
  )
    throw Error('Invalid order data')
  const sorted = orders.slice().sort((a, b) => (side === 'buy' ? a.price - b.price : b.price - a.price))
  let filled = 0,
    total = 0
  for (const o of sorted) {
    const take = Math.min(o.quantity, quantity - filled)
    total += take * o.price
    filled += take
    if (filled === quantity) break
  }
  return { filled, total, best: sorted[0]?.price, average: filled ? total / filled : null }
}
