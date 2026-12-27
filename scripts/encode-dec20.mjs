// Import only the game controls and map regions used in the handbook.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { readdirSync } from 'node:fs'

const folder = process.argv[2]
const files = readdirSync(folder)
const crops = {
  // Capture time, left, top, width and height, in original pixels (20 December).
  atlas: ['3.41.46 AM', 90, 126, 1880, 1190],
  territory: ['3.40.47 AM', 0, 0, 1086, 1102],
  orders: ['1.10.26 PM', 2188, 312, 656, 542],
  defense: ['2.05.52 AM', 2096, 384, 748, 628],
  supplies: ['2.03.43 AM', 0, 0, 774, 244],
  equipment: ['3.41.29 AM', 0, 732, 732, 450],
  staff: ['1.02.48 AM', 0, 0, 640, 380],
  companies: ['2.03.50 AM', 2096, 858, 746, 524],
  wealth: ['3.13.58 PM', 0, 0, 730, 522],
  resources: ['2.06.35 AM', 1096, 698, 746, 504],
  ministers: ['3.42.07 AM', 0, 280, 730, 484]
}
for (const [name, [time, ...rect]] of Object.entries(crops)) {
  const file = files.find((f) => f.replace(/\s/g, ' ') === 'Screenshot 2026-12-20 at ' + time + '.png')
  if (!file) throw new Error('Missing screenshot at ' + time)
  execFileSync('cwebp', [
    '-quiet',
    '-q',
    '90',
    '-sharp_yuv',
    '-crop',
    ...rect.map(String),
    join(folder, file),
    '-o',
    'public/screens/dec-20-' + name + '.webp'
  ])
}
