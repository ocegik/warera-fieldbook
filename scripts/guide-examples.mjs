// Recreate the offline reference tables without silently changing authored chapters.
import { baseOptions, master, solve } from '../src/solver.js'
import { readFileSync, writeFileSync } from 'node:fs'

const number = (n) => Math.round(n).toLocaleString('en-US')
const baseline = [],
  comparison = []
for (const level of [10, 15, 20, 26, 31, 36, 42, 47, 50, 51, 55, 60, 65, 70]) {
  const o = baseOptions(level)
  const mp = master(level)
  o.skill = o.skill.map((v, i) => v + mp[i])
  const plain = solve(o)
  const ordered = { ...o, rank: 40, bonus: 35, pill: true, safe: false }
  if (level <= 50 || level === 55) {
    baseline.push(`| ${level} | ${plain.hits} | ${number(plain.damage)} | ${number(solve(ordered).damage)} |`)
  }
  if (level >= 60) ordered.income = 123.04
  const row = (x) =>
    [x.gear.join(''), x.qty.join('/'), x.hits, number(x.damage), '+' + x.profit.toFixed(2)].join(' | ')
  const self = solve(ordered)
  const paid = solve({ ...ordered, rate: 50, cover: 80, cap: 100, credit: 50 })
  if (self.m || paid.m) throw Error('Update ammo assumptions')
  comparison.push(`| ${level} | ${row(self)} | ${row(paid)} |`)
}
for (const [guide, lines] of [
  [3, baseline],
  [6, comparison]
]) {
  const file = new URL('../src/guides/en/' + guide + '.md', import.meta.url)
  const text = readFileSync(file, 'utf8')
  const updated = text.replace(/^\| 10 \| .*\n(?:\| \d+ \| .*\n)+/m, lines.join('\n') + '\n')
  if (process.argv.includes('--write')) writeFileSync(file, updated)
  else if (!text.includes(lines.join('\n'))) throw Error('Stale reference table in chapter ' + guide)
}
