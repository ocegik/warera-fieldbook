// Optional asset import. Run with the folder of original 18 Dec screenshots.
// Export just the UI regions used by the site. Never ship the chat transcript or party invite.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { readdirSync } from 'node:fs'

const folder = process.argv[2]
const files = readdirSync(folder)
const crops = {
  // Capture time, then left, top, width and height in original pixels
  political: ['36.48', 344, 136, 1600, 960],
  inventory: ['36.48', 2048, 306, 800, 1040],
  citizen: ['36.59', 4, 4, 802, 1270],
  unit: ['37.09', 0, 92, 802, 1278],
  job: ['37.20', 0, 108, 798, 800],
  workshop: ['37.27', 0, 200, 794, 1166],
  goods: ['37.37', 0, 90, 804, 1236],
  fronts: ['37.49', 0, 88, 800, 930],
  tripoli: ['37.57', 0, 310, 802, 1010],
  scores: ['38.06', 0, 10, 798, 576],
  india: ['38.19', 0, 86, 802, 1240],
  party: ['38.28', 142, 88, 802, 398],
  chat: ['38.37', 94, 164, 596, 150],
  graphics: ['38.44', 72, 76, 740, 782],
  layers: ['39.00', 0, 0, 476, 694],
  alliance: ['39.07', 344, 138, 1600, 960],
  interface: ['39.07', 0, 0, 2880, 1550],
  welcome: ['41.46', 0, 0, 2182, 1556],
  economy: ['42.03', 0, 0, 790, 1340],
  combat: ['42.13', 0, 0, 790, 1350],
  tasks: ['42.27', 0, 10, 796, 1060],
  goals: ['42.34', 0, 4, 794, 1036],
  weekly: ['42.40', 0, 6, 790, 908],
  division: ['42.55', 0, 0, 706, 1048],
  concrete: ['43.17', 0, 0, 722, 1326],
  // Cover strips keep the library light on mobile.
  battlefield: ['37.49', 0, 104, 800, 174],
  exchange: ['37.37', 0, 106, 804, 174],
  fleet: ['37.09', 270, 94, 398, 140],
  parliament: ['38.19', 88, 110, 578, 118],
  campaign: ['38.28', 302, 108, 560, 118]
}
for (const [name, [time, ...rect]] of Object.entries(crops)) {
  const file = files.find((f) => f.startsWith('Screenshot 2026-12-18 at 8.' + time) && f.endsWith('PM.png'))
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
    'public/screens/dec-' + name + '.webp'
  ])
}
