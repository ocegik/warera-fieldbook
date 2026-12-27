import world from 'world-atlas/countries-110m.json' with { type: 'json' }
import { feature } from 'topojson-client'
import { esc } from '../common.js'

// Equirectangular reference geography, with markers at the game's region coordinates.
const position = ([lon, lat]) => [(lon + 180) * 2, (84 - lat) * 2]
const land = new Path2D()
for (const country of feature(world, world.objects.countries).features) {
  if (country.id === '010') continue
  const { type, coordinates } = country.geometry
  for (const polygon of type === 'Polygon' ? [coordinates] : coordinates) {
    for (const ring of polygon) {
      // Unwrap rings at the date line and repeat the clipped edge on the opposite side.
      let previous = ring[0][0]
      const points = ring.map(([lon, lat]) => {
        while (lon - previous > 180) lon -= 360
        while (previous - lon > 180) lon += 360
        previous = lon
        return position([lon, lat])
      })
      const offsets = [0]
      if (points.some(([x]) => x < 0)) offsets.push(720)
      if (points.some(([x]) => x > 720)) offsets.push(-720)
      for (const offset of offsets) {
        points.forEach(([x, y], i) => (i ? land.lineTo(x + offset, y) : land.moveTo(x + offset, y)))
        land.closePath()
      }
    }
  }
}
export function mountMap(host, regions, battles, country, sides, nation, loading) {
  const all = battles.flatMap((b) => {
    const r = regions[b.defender?.region]
    if (!r?.position?.every(Number.isFinite) || r.position.length !== 2 || !/^[0-9a-f]{24}$/.test(b._id))
      return []
    const [a, d] = sides(b)
    return [{ b, region: r.name, point: position(r.position), a, d, rate: Math.max(a.rate, d.rate) }]
  })
  let index = 0,
    zoom = 1,
    fronts = all,
    center = [360, 144]
  host.innerHTML = `<div class="mapCanvas"><canvas aria-hidden="true" width="1800" height="720"></canvas><i class="ping" hidden></i>
    <div class="zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div>
    <div class="key"><span>Battle</span><span>Bounty</span></div></div>
    <div class="mapFooter"><button aria-label="Previous battle">‹</button><a id="front"></a><button aria-label="Next battle">›</button></div>`
  const canvas = host.querySelector('canvas'),
    ctx = canvas.getContext('2d'),
    ping = host.querySelector('.ping')
  const [plus, minus, prev, next] = host.querySelectorAll('button')
  const filter = document.getElementById('mapFilter')
  const front = host.querySelector('#front')
  const project = ([x, y]) => [(x - center[0]) * zoom + 360, (y - center[1]) * zoom + 144]
  const dot = ([x, y], r, c) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
  }
  function draw(n) {
    index = fronts.length ? (n + fronts.length) % fronts.length : 0
    const f = fronts[index]
    center = (f?.point || [360, 144]).map((v, i) => {
      const half = i ? 144 : 360
      return Math.max(half / zoom, Math.min(2 * half - half / zoom, v))
    })
    ctx.setTransform(2.5, 0, 0, 2.5, 0, 0)
    ctx.clearRect(0, 0, 720, 288)
    ctx.save()
    ctx.translate(360, 144)
    ctx.scale(zoom, zoom)
    ctx.translate(-center[0], -center[1])
    ctx.fillStyle = '#253f57'
    ctx.strokeStyle = '#45617a'
    ctx.lineWidth = 0.75 / zoom
    ctx.fill(land, 'evenodd')
    ctx.stroke(land)
    ctx.restore()
    for (const x of fronts) {
      const color = x.rate ? '#ffbd53' : '#ff606a'
      const point = project(x.point)
      dot(point, 10, color + '1b')
      dot(point, 6, color + '48')
      dot(point, 3.4, color)
      dot(point, 1.3, '#fff6dc')
    }
    ping.hidden = !f
    prev.disabled = next.disabled = fronts.length < 2
    plus.disabled = zoom >= 4 || !f
    minus.disabled = zoom <= 1
    if (!f) {
      front.removeAttribute('href')
      front.textContent = loading
        ? 'Connecting to WarEra…'
        : all.length
          ? 'No mapped bounties'
          : 'No mapped battles available'
      return
    }
    const [x, y] = project(f.point)
    ping.style.left = x / 7.2 + '%'
    ping.style.top = y / 2.88 + '%'
    const { a, d, b } = f
    front.href = '#battle/' + b._id
    front.innerHTML = `<span><b>${esc(f.region)}</b><small>${nation(a.country)} vs ${nation(d.country)}</small></span><span class="mapDamage">${(a.damage + d.damage).toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 })} <small>Round ${Number(b.currentRound?.number) || 1}</small></span>`
    ping.title =
      f.region + ' · ' + (country(a.country).name || '?') + ' vs ' + (country(d.country).name || '?')
  }
  filter.onchange = () => {
    fronts = filter.value === 'paid' ? all.filter((x) => x.rate).sort((a, b) => b.rate - a.rate) : all
    zoom = 1
    draw(0)
  }
  plus.onclick = () => {
    zoom *= 2
    draw(index)
  }
  minus.onclick = () => {
    zoom /= 2
    draw(index)
  }
  prev.onclick = () => draw(index - 1)
  next.onclick = () => draw(index + 1)
  function nearest(e) {
    const box = canvas.getBoundingClientRect()
    const x = ((e.clientX - box.left) * 720) / box.width,
      y = ((e.clientY - box.top) * 288) / box.height
    const distances = fronts.map((f) => {
      const [u, v] = project(f.point)
      return Math.hypot(x - u, y - v)
    })
    const min = Math.min(...distances)
    return min < 17 ? distances.indexOf(min) : -1
  }
  canvas.onpointermove = (e) => {
    const f = fronts[nearest(e)]
    canvas.title = f ? f.region : ''
    canvas.style.cursor = f ? 'pointer' : 'crosshair'
  }
  canvas.onclick = (e) => {
    const i = nearest(e)
    if (i >= 0) draw(i)
  }
  draw(0)
}
