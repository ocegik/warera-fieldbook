export const validId = (id) => typeof id === 'string' && /^[0-9a-f]{24}$/.test(id)
export function diplomacy(c, countries, now = Date.now()) {
  const active = Object.entries(c.nonAggressionUntil || {})
    .filter(([id, t]) => validId(id) && Date.parse(t) > now)
    .sort((a, b) => Date.parse(a[1]) - Date.parse(b[1]))
  return {
    peers: c.allianceId
      ? countries.filter((x) => x._id !== c._id && x.allianceId === c.allianceId).map((x) => x._id)
      : [],
    active
  }
}
export function offices(g) {
  const positions = new Map()
  function add(id, role) {
    if (!validId(id)) return
    const list = positions.get(id) ?? new Set()
    list.add(role)
    positions.set(id, list)
  }
  for (const [field, role] of Object.entries({
    president: 'President',
    vicePresident: 'Vice president',
    minOfDefense: 'Defense',
    minOfEconomy: 'Economy',
    minOfForeignAffairs: 'Foreign affairs'
  }))
    add(g[field], role)
  for (const m of g.ministers || []) add(m.user, m.customTitle || m.title || 'Minister')
  return Array.from(positions, ([id, titles]) => [id, [...titles].join(' · ')])
}
export function unitRole(unit, id) {
  const roles = []
  if (unit.user === id) roles.push('Leader')
  if (unit.roles?.managers?.includes(id)) roles.push('Manager')
  if (unit.roles?.commanders?.includes(id)) roles.push('Commander')
  return roles.join(' · ') || 'Member'
}
export function unitOrders(battles, id, sides) {
  return battles.flatMap(sides).filter((x) => x.muOrders?.includes(id))
}
export function utc(s) {
  return Number.isFinite(Date.parse(s))
    ? new Date(s).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
    : 'Unavailable'
}
