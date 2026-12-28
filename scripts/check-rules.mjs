// One public GET. Report changed assumptions for review instead of silently rewriting the solver.
import { deepStrictEqual, equal } from 'node:assert/strict'
import { keys } from '../src/planner/profile.js'
import { recipes, links } from '../src/seeds.js'
import equipment from '../src/data/equipment.json' with { type: 'json' }

const response = await fetch(links.cfg, {
  signal: AbortSignal.timeout(20000),
  credentials: 'omit',
  redirect: 'error'
})
if (!response.ok) throw Error('Game settings unavailable · HTTP ' + response.status)
const config = (await response.json()).result.data
const { battle, skills, items } = config
equal(battle.healthCost, 10, 'Base health cost')
for (const stat of ['armor', 'dodge']) equal(skills[stat].softCap, 40, stat)
for (const [stat, target] of [
  ['precision', 'attack'],
  ['criticalChance', 'criticalDamages']
]) {
  equal(skills[stat].skillOverflow, target, stat)
  equal(skills[stat].skillOverflowValue, 4, stat)
}
const base = [100, 30, 2, 1, 100, 50, 10, 100, 0, 0, 100, 4, 5]
const increment = [10, 3, 1, 1, 25, 5, 5, 20, 6, 4, 10, 1, 2]
for (const [i, stat] of keys.entries()) {
  for (let n = 0; n <= 10; n++) {
    const row = skills[stat].levels[n]
    equal(row.value, base[i] + n * increment[i], stat + ' rank ' + n)
    equal(row.totalCost, (n * (n + 1)) / 2, stat + ' SP cost')
  }
}
for (const [code, ranges] of Object.entries(equipment.items))
  deepStrictEqual(items[code].dynamicStats, ranges, code)
for (const [code, points, input, quantity] of recipes) {
  equal(items[code].productionPoints, points, code + ' PP')
  deepStrictEqual(items[code].productionNeeds ?? {}, input ? { [input]: quantity } : {}, code)
}
for (const [code, bonus] of Object.entries({ lightAmmo: 10, ammo: 20, heavyAmmo: 40, cocain: 60 }))
  equal(items[code].flatStats.percentAttack, bonus, code)
for (const [code, heal] of Object.entries({ bread: 10, steak: 15, cookedFish: 20 }))
  equal(items[code].flatStats.healthRegenPercent, heal, code)
equal(items.cocain.flatStats.buffDurationHours, 8)
equal(items.cocain.flatStats.debuffDurationHours, 15.5)
equal(config.mission.reward.daily.money, 25)
console.log('Verified skills, combat inputs, gear, recipes and daily set against', config.updatedAt)
