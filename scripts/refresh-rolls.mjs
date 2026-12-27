// Run manually to refresh anonymous, full-roll trade statistics. No player data is stored.
import { gunzipSync } from 'node:zlib'
import { writeFile } from 'node:fs/promises'
import { equipmentCodes } from '../src/market.js'
import { limits } from '../src/planner/profile.js'
const root = 'https://sim.warera.app/snapshots/'
async function download(path) {
  const response = await fetch(root + path, { signal: AbortSignal.timeout(20000), redirect: 'error' })
  if (!response.ok) throw Error('Failed snapshot ' + response.status)
  return response
}
const meta = await (await download('equipment-rolls/latest.json')).json()
const end = Date.parse(meta.capturedAt)
const start = end - 72 * 3600000
if (meta.version !== 1 || !Number.isFinite(end)) throw Error('Unknown snapshot')
const seen = new Set(),
  groups = {}
for (const file of meta.salesFiles) {
  if (Date.parse(file.slot + ':00Z') + 21600000 <= start) continue
  if (!/^equipment-rolls\/sales\/[\w-]+\.json\.gz$/.test(file.path)) throw Error('Unexpected path')
  const bytes = Buffer.from(await (await download(file.path)).arrayBuffer())
  const rows = JSON.parse(bytes[0] === 31 ? gunzipSync(bytes) : bytes)
  for (const [id, code, price, time, stats] of rows) {
    const index = equipmentCodes.indexOf(code),
      slot = index % 6,
      tier = Math.floor(index / 6) + 1
    if (
      index < 0 ||
      seen.has(id) ||
      !Number.isFinite(price) ||
      price <= 0 ||
      price > 1e6 ||
      !Number.isFinite(time) ||
      time < start ||
      time > end
    )
      continue
    if (
      !Array.isArray(stats) ||
      stats.length !== (slot ? 1 : 2) ||
      !stats.every((v, i) => {
        const [lo, hi] = limits(i ? 6 : slot, tier)
        return Number.isInteger(v) && v >= lo && v <= hi
      })
    )
      continue
    seen.add(id)
    const key = [code, ...stats].join('/')
    const group = (groups[key] ??= { prices: [], time: 0 })
    group.prices.push(price)
    if (time > group.time) Object.assign(group, { time, price })
  }
}
if (Object.keys(groups).length < 100) throw Error('Incomplete sales snapshot')
const trades = {}
for (const [key, { prices, price, time }] of Object.entries(groups).sort()) {
  prices.sort((a, b) => a - b)
  const n = prices.length,
    k = Math.floor(n / 2)
  trades[key] = [n % 2 ? prices[k] : (prices[k - 1] + prices[k]) / 2, n, price, time]
}
console.log(meta.capturedAt, seen.size, 'sales', Object.keys(trades).length, 'rolls')
await writeFile(
  new URL('../src/data/trades.json', import.meta.url),
  JSON.stringify({ capturedAt: meta.capturedAt, trades }) + '\n'
)
