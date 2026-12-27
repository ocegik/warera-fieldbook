// Official public, read-only endpoints. Archive only a few goods snapshots on this device.
const cache = new Map(),
  pending = new Map(),
  starts = []
export const get = (key, fallback = null) => {
  try {
    return JSON.parse(localStorage.getItem('fieldbook.' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export const save = (key, data) => {
  try {
    localStorage.setItem('fieldbook.' + key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
export const api = 'https://api2.warera.io/trpc/'
export const url = (path, params) =>
  api + path + (params ? '?input=' + encodeURIComponent(JSON.stringify(params)) : '')
export function clear() {
  cache.clear()
}
export async function read(u, ttl = 60000) {
  if (!u.startsWith(api)) throw Error('Unsupported API host')
  if (ttl > 0 && cache.get(u)?.expires > Date.now()) return cache.get(u).value
  if (pending.has(u)) return pending.get(u)
  while (starts.length && starts[0] < Date.now() - 60000) starts.shift()
  if (starts.length >= 80) throw Error('Please wait a minute before refreshing again.')
  starts.push(Date.now())
  let task = (async () => {
    let r = await fetch(u, {
      credentials: 'omit',
      cache: ttl === 0 ? 'no-store' : 'default',
      signal: AbortSignal.timeout(20000)
    })
    if (r.status === 429) throw Error('WarEra is busy. Please try again in a minute.')
    if (!r.ok)
      throw Error(
        r.status === 401 || r.status === 403
          ? 'This data requires permission.'
          : 'WarEra could not return this data.'
      )
    let body = await r.json(),
      v = Array.isArray(body) ? body.map((entry) => entry.result?.data) : body.result?.data
    if (v == null) throw Error('No data returned by WarEra.')
    if (cache.size > 140) cache.delete(cache.keys().next().value)
    cache.set(u, { value: v, expires: Date.now() + ttl })
    return v
  })()
  pending.set(u, task)
  try {
    return await task
  } catch (error) {
    if (error instanceof TypeError || error instanceof SyntaxError || error instanceof DOMException)
      throw Error('Couldn’t reach WarEra. Check your connection and try again.')
    throw error
  } finally {
    pending.delete(u)
  }
}
export const fetchGame = (k, q, ttl) => read(url(k, q), ttl)
export function snapshot(values) {
  const h = get('history', []),
    now = Date.now()
  if (h.length && now - h[0].time < 600000) h.shift()
  save('history', [{ time: now, values }, ...h].slice(0, 144))
}
