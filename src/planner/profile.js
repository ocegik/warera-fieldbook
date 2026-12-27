import config from '../data/equipment.json' with { type: 'json' }
import { guns, names, total, masteryCost } from '../solver.js'

export const keys = [
  'energy',
  'production',
  'companies',
  'management',
  'attack',
  'precision',
  'criticalChance',
  'criticalDamages',
  'armor',
  'dodge',
  'health',
  'hunger',
  'lootChance'
]
const steps = [10, 3, 1, 1, 25, 5, 5, 20, 6, 4, 10, 1, 2]
export const slots = names.map((s) => s.toLowerCase())
export const attributes = [
  'attack',
  'criticalDamages',
  'armor',
  'armor',
  'dodge',
  'precision',
  'criticalChance'
]
export const codeFor = (i, t) => (!t ? '' : i ? slots[i] + t : guns[t]?.toLowerCase())
export function limits(i, t) {
  if (!t) return [0, 0]
  return config.items[codeFor(i === 6 ? 0 : i, t)]?.[attributes[i]]
}
const inRange = (n, min, max) => Number.isInteger(n) && n >= min && n <= max
export function rollError(gear, rolls) {
  for (let i = 0; i < 7; i++) {
    const t = gear[i === 6 ? 0 : i],
      range = limits(i, t)
    if (!inRange(t, 0, 6) || !range) return 'Unknown equipment tier.'
    if (!inRange(rolls[i], ...range))
      return (names[i] || 'Weapon crit') + ' must be ' + range.join('–') + ' for this tier.'
  }
}
function readGear(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !slots.some((k) => raw[k])) return null
  const gear = [],
    rolls = []
  for (const [i, k] of slots.entries()) {
    const item = raw[k]
    if (item == null) {
      gear.push(0)
      rolls.push(0)
      continue
    }
    const t = [1, 2, 3, 4, 5, 6].find((t) => codeFor(i, t) === item.code)
    if (!t || item.state === 0 || (item.maxState != null && item.maxState !== 100)) return null
    gear.push(t)
    rolls.push(item.skills?.[attributes[i]])
  }
  rolls.push(gear[0] ? raw.weapon.skills?.criticalChance : 0)
  return rollError(gear, rolls) ? null : { gear, rolls }
}
// Validate before modifying any controls. Public totals include equipment,
// overflow and temporary effects, so import only the named components.
export function parseProfile(p, equipment) {
  const level = p?.leveling?.level
  if (!inRange(level, 10, 70)) throw Error('The planner supports player levels 10–70.')
  const sp = [],
    mp = [],
    extra = [],
    warnings = []
  keys.forEach((k, i) => {
    const s = p.skills?.[k]
    if (!inRange(s?.level, 0, 10) || !inRange(s.mastery ?? 0, 0, 4))
      throw Error('Invalid or missing skill · ' + k)
    sp.push(s.level)
    mp.push(s.mastery ?? 0)
    const a = s.strategic ?? 0,
      b = s.tournament ?? 0
    const bonus = (a + b) / steps[i]
    if (!Number.isFinite(a) || !Number.isFinite(b) || !inRange(bonus, 0, 10)) {
      warnings.push(k)
      extra.push(0)
    } else extra.push(bonus)
  })
  if (total(sp) > 4 * Math.min(50, level) || masteryCost(mp) > Math.max(0, level - 50))
    throw Error('Profile exceeds the SP or Mastery budget.')
  const count = 2 + sp[2] + mp[2] + extra[2],
    reported = p.skills.companies.total
  if (!Number.isInteger(reported) || reported < 2) throw Error('Cannot verify two active company slots.')
  const rank = p.skills.attack.militaryRankPercent ?? 0
  if (!Number.isFinite(rank) || rank < 0 || rank > 1e10) throw Error('Invalid military rank bonus.')
  return { level, n: Math.min(4, count, reported), rank, sp, mp, extra, warnings, kit: readGear(equipment) }
}
