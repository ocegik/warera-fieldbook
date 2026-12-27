import { $, put } from './common.js'
import { hotspots, screenshotSource } from './guide-screens.js'
import { topics } from './guide-topics.js'

export const screen = (name) => '/screens/' + name + '.webp'

// Keep the whole control in view, even for targets in the corners of a wide map.
// The CSS translates around the vertical centre and clamps both edges.
export function focusFrame(step, crop = true, lazy = false) {
  const [name, [x, y, w, h], label, , ratio] = step
  const zoom = ratio ? Math.max(1, Math.min(name === 'dec-interface' ? 5 : 2.2, 93 / w, 39 / (h * ratio))) : 1
  const left = Math.min(0, Math.max(100 - zoom * 100, 50 - (x + w / 2) * zoom))
  return `<span class="focusFrame" style="${crop ? `width:${100 * zoom}%;left:${left}%;--center:${y + h / 2}%` : ''}">
    <img loading="${lazy ? 'lazy' : 'eager'}" src="${screen(name)}" alt="WarEra · ${label}">
    <span class="highlight" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span></span>`
}

export function focusView(target, step, { icon, modal, paint }) {
  const [name, [x, y, w, h], label, description] = step
  const [source, url] = screenshotSource(name)
  const credit = name.startsWith('dec-')
    ? `<span>Example · ${source.split(' · ')[1]}</span>`
    : `<a href="${url}" target="_blank" rel="noopener noreferrer">${source}</a>`
  if (target)
    target.innerHTML = `<button id="expandScreen" aria-label="Expand screenshot · ${label}">${focusFrame(step)}</button>
    <div class="credit">${credit}<button id="fullScreen">${icon('Expand')} Expand</button></div><p>${description}</p>`
  const expand = () => {
    modal(`<div class="screenshotViewer"><h2>${label}</h2><p>${description}</p>
      <button class="zoomScreen" aria-pressed="false">Zoom in</button><div class="screenScroll">${focusFrame(step, false)}</div>
      ${credit}</div>`)
    const dialog = $('dialog')
    dialog.scrollTop = 0
    const large = dialog.querySelector('.focusFrame')
    const button = dialog.querySelector('.zoomScreen')
    const centre = () => {
      large.style.setProperty('--full-width', large.querySelector('img').naturalWidth + 'px')
      const area = large.parentElement
      area.scrollTo(
        (large.offsetWidth * (x + w / 2)) / 100 - area.clientWidth / 2,
        (large.offsetHeight * (y + h / 2)) / 100 - area.clientHeight / 2
      )
    }
    large
      .querySelector('img')
      .decode()
      .then(centre)
      .catch(() => {})
    button.onclick = () => {
      const expanded = large.classList.toggle('zoomed')
      button.textContent = expanded ? 'Fit to width' : 'Zoom in'
      button.setAttribute('aria-pressed', String(expanded))
      centre()
    }
  }
  if (!target) return expand()
  target.querySelector('#fullScreen').onclick = target.querySelector('#expandScreen').onclick = expand
  paint()
}

// Endpoints of the leader lines in the original 2880 × 1550 capture.
export const anchors = [
  [2420, 44],
  [2838, 828],
  [2700, 1504],
  [40, 873],
  [1035, 414],
  [40, 1098],
  [2837, 1045],
  [2345, 1500],
  [2585, 1501],
  [2230, 1501]
]
export function interfaceGuide(context) {
  const { icon } = context
  put(
    'handbook',
    `<div class="interfaceGuide">
    <div class="readerTop"><a href="#guides">${icon('ArrowLeft')} Start here</a></div>
    <h1>Find your way around WarEra</h1>
    <p class="lead">Choose a number on the map or a control below to see where it leads.</p>
    <div class="screenLayout">
      <div><div class="mapGuide">
        <img src="${screen('dec-interface')}" alt="WarEra desktop map showing the alliance layer" width="2880" height="1550">
        <svg class="pinLines" viewBox="0 0 2880 1550" aria-hidden="true">
          ${hotspots.map(({ x, y }, i) => `<g><line x1="${x * 28.8}" y1="${y * 15.5}" x2="${anchors[i][0]}" y2="${anchors[i][1]}"/><circle cx="${anchors[i][0]}" cy="${anchors[i][1]}" r="10"/></g>`).join('')}
        </svg>
        ${hotspots.map(({ x, y, label }, i) => `<button style="left:${x}%;top:${y}%" data-point="${i}" title="${label}" aria-label="${i + 1}. ${label}">${i + 1}</button>`).join('')}
      </div>
      <div class="screenKeys">${hotspots.map(({ label }, i) => `<button data-point="${i}"><b>${i + 1}</b>${label}</button>`).join('')}</div></div>
      <div id="screenHelp" aria-live="polite"></div>
    </div></div>`
  )
  const buttons = document.querySelectorAll('[data-point]')
  function show(i) {
    const { step, guide } = hotspots[i]
    document.querySelectorAll('.pinLines g').forEach((line, j) => line.classList.toggle('active', i === j))
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.point) === i)))
    put(
      'screenHelp',
      `<small>Control ${i + 1} of ${hotspots.length}</small><h2>${step[2]}</h2>
      <div id="screenFocus"></div>
      <a class="screenChapter" href="#guide/${guide}">${icon('BookOpen')}${topics[guide][0]} ${icon('ArrowRight')}</a>
      <div class="screenSwitch"><button id="prevPoint" aria-label="Previous control">${icon('ChevronLeft')}</button>
      <button id="nextPoint">Next control ${icon('ChevronRight')}</button></div>`
    )
    focusView($('screenFocus'), step, context)
    for (const [id, delta] of [
      ['prevPoint', -1],
      ['nextPoint', 1]
    ]) {
      $(id).onclick = () => {
        show((i + delta + hotspots.length) % hotspots.length)
        $(id).focus({ preventScroll: true })
      }
    }
  }
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        show(Number(b.dataset.point))
        if (matchMedia('(max-width:950px)').matches) $('screenHelp').scrollIntoView({ block: 'nearest' })
      })
  )
  show(0)
}
