import { esc } from './common.js'
import { guns } from './solver.js'

// WarEra shares the base picture among all six rarities of each armor or tool slot.
const artwork = new Set(
  'ammo boots bread caliper case1 case2 chest coca cocain concrete cookedFish fish flask gloves grain gun hammer heavyAmmo helmet iron jet knife lead lightAmmo limestone livestock oil pants paper petroleum pickaxe rifle scraps sickle skillet sniper steak steel tank toolScraps toolbox wood woodenCase'.split(
    ' '
  )
)
export function item(code) {
  const key = String(code).replace(
    /^(boots|helmet|chest|pants|gloves|hammer|sickle|pickaxe|skillet|caliper|flask)[1-6]$/,
    '$1'
  )
  if (!artwork.has(key)) return ''
  const rarity = key === code ? guns.findIndex((g) => g.toLowerCase() === key) : +code.at(-1)
  return `<img class="itemArt" data-rarity="${Math.max(rarity, 0)}" width="32" height="32" src="/items/${key}.png" alt="" decoding="async">`
}
export function avatar(person) {
  const src = person?.avatarUrl,
    name = person?.username || person?.name || '?'
  const valid =
    typeof src === 'string' &&
    /^https:\/\/media\.warera\.io\/avatars\/[a-z0-9_/-]+\.(png|jpe?g|webp|gif|avif)$/i.test(src)
  return `<span class="portrait" aria-hidden="true">${esc([...name][0])}${valid ? `<img src="${esc(src)}" loading="lazy" referrerpolicy="no-referrer" alt="">` : ''}</span>`
}
export function identity(person) {
  return avatar(person) + esc(person?.username || person?.name || 'Unknown')
}
export function flagImage(c, fallback) {
  return /^[a-z]{2}$/i.test(c?.code)
    ? `<span class="bannerFlag" aria-hidden="true">${fallback}<img src="https://media.warera.io/images/flags/${c.code.toLowerCase()}.svg" alt="" loading="lazy" referrerpolicy="no-referrer"></span>`
    : fallback
}
