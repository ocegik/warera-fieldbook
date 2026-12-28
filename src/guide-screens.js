// Positions use pixels in the exported panels. The reader also accepts the older percentage rectangles.
function panel(file, width, height) {
  return (label, [x, y, w, h], description) => [
    'dec-' + file,
    [(100 * x) / width, (100 * y) / height, (100 * w) / width, (100 * h) / height],
    label,
    description,
    height / width
  ]
}

const citizen = panel('citizen', 802, 1270)
const hud = panel('interface', 2880, 1550)
const company = panel('workshop', 794, 1166)
const skills = panel('economy', 790, 1340)
const combat = panel('combat', 790, 1350)
const goods = panel('goods', 804, 1236)
const order = panel('concrete', 722, 1326)
const fronts = panel('fronts', 800, 930)
const battle = panel('tripoli', 802, 1010)
const unit = panel('unit', 802, 1278)
const country = panel('india', 802, 1240)
const tasks = panel('tasks', 796, 1060)
const supplies = panel('20-supplies', 774, 244)
export const steps = {
  hireGain: panel('20-staff', 640, 380)(
    'Compare daily profit',
    [4, 333, 630, 39],
    'The middle card shows the highest daily gain. Compare the wage and Potential above it before choosing.'
  ),
  shields: panel('20-equipment', 732, 450)(
    'Add the two shields',
    [244, 119, 227, 34],
    'Only the chest and pants have shield icons here. The gloves between them show Precision.'
  ),
  lootRate: combat(
    'Find Loot chance',
    [10, 1058, 592, 101],
    'Read the ordinary and Elite Case chances separately. The skill panel shows both below Health.'
  ),
  sideBonus: panel('20-defense', 748, 628)(
    'Find the flame',
    [254, 367, 478, 32],
    'Look just above Defend. The flame marks the bonus for each side. The bar above shows the damage split.'
  ),
  metals: supplies(
    'Check your iron',
    [240, 164, 206, 48],
    'Open Inventory after you produce. The grey pile is iron and the beam is steel. This example has 293 iron and 17 steel. Check your own stock before starting a steel batch.'
  ),
  empty: supplies(
    'Know when to stop',
    [154, 8, 373, 73],
    'Read the three bars separately. Here Hunger is full at 4/4, but Energy is empty at 0/180. Check the blue bar before you try to work again.'
  ),
  view: panel('20-companies', 746, 524)(
    'Open one company',
    [18, 300, 711, 83],
    'Choose a company by its product icon. This one makes ammunition. Produce All above it has a Supporter lock, but you can open an individual company to work and produce.'
  ),
  wages: panel('20-staff', 640, 380)(
    'Compare daily wages',
    [214, 218, 420, 36],
    'Compare the Daily wage rows. The middle worker produces 3 and costs 1.47 a day. The worker on the right produces 1 and costs 0.42. Check what the extra output is worth to you.'
  ),
  chart: panel('20-wealth', 730, 522)(
    'Read the wealth chart',
    [12, 135, 706, 67],
    'Choose Value and 30d to see how total wealth changed over a month. Items and companies count toward wealth. Compare yesterday’s total with today’s. Money shows your spendable cash.'
  ),
  packed: panel('20-equipment', 732, 450)(
    'Check durability',
    [163, 51, 394, 128],
    'Look at the bottom of each armor tile. These five pieces all show 31% remaining. Price replacements before a long fight.'
  ),
  priorities: panel('20-orders', 656, 542)(
    'Read order numbers',
    [15, 191, 312, 116],
    'Look for the small flag and number on each battle. Jaladhi is marked #1 in this example. Check the latest instructions from your country or unit before choosing a side.'
  ),
  defend: panel('20-defense', 748, 628)(
    'Match both orders',
    [16, 493, 292, 126],
    'Below Defend, the flag marks a country order and the emblem marks a military unit order. Both point to this side here. Read the timing note before you hit.'
  ),
  atlas: panel('20-atlas', 1880, 1190)(
    'Scan the world map',
    [758, 448, 570, 354],
    'Zoom out to see where battles are clustered. Find the crossed swords near your country, then zoom in to check the region name.'
  ),
  border: panel('20-territory', 1086, 1102)(
    'Check the border',
    [193, 110, 364, 348],
    'Follow the white outline of the selected region. Neighbouring regions can share a colour. Check the region name before matching it to an order.'
  ),
  totals: panel('20-resources', 746, 504)(
    'Read resource totals',
    [366, 246, 258, 83],
    'Open the alliance overview and find Strategic resources. Here the Gold tile shows 4 beside the bars of gold. The smaller +2 is the listed bonus.'
  ),
  help: panel('20-ministers', 730, 484)(
    'Find a contact',
    [7, 59, 354, 75],
    'Open Country → Government. In this example the first role is Newbie Minister. If your country has no similar role, ask in country chat who helps new players.'
  ),
  inputs: [
    'production',
    [4, 90, 41, 3.4],
    'Check missing inputs',
    'Read the warning under the product. This steel company needs more iron. More work here alone will not supply it.'
  ],
  starting: [
    'missions',
    [3, 14.5, 94, 5.4],
    'Find the Starting missions',
    'Open Missions in your profile and look for Starting.'
  ],
  claim: [
    'missions',
    [80, 26, 17, 5.8],
    'Claim a mission',
    'In Missions, use Claim beside a finished task. Check the set reward and Milestones separately.'
  ],
  holiday: [
    'snowflakes',
    [2, 44, 96, 26],
    'Check event progress',
    'During the December 2026 event, compare your snowflake balance with the cap for each activity. Check the timer before spending.'
  ],
  staff: [
    'factory',
    [2, 29, 96, 8],
    'Check payroll',
    'Compare daily output, wages and profit above the employee list. Check your actual sale price before relying on the estimate.'
  ],
  employee: [
    'factory',
    [3, 54, 92, 19],
    'Compare employees',
    'Read daily output, wage and profit together. An employee with higher output can leave you with fewer coins.'
  ],
  recruit: [
    'recruit',
    [41, 26, 20, 10],
    'Check recruitment',
    'Look for Recruit under the company name. Check available places and the cost before hiring.'
  ],
  tools: [
    'tools',
    [2, 17, 96, 42],
    'Compare tools',
    'Read the production bonus beside the hammer and the durability below it. Compare the gain over the remaining uses.'
  ],
  regions: [
    'country',
    [55, 47, 12, 12],
    'Open Regions',
    'Select Regions in the country tabs. Compare the listed territory with the region on the map.'
  ],
  ranks: [
    'rankings',
    [2, 19, 49, 6],
    'Compare rankings',
    'Switch between Citizens, Countries and Military Units. Check the metric and time period before comparing results.'
  ],
  welcome: panel('welcome', 2182, 1556)(
    'Open WarEra',
    [1700, 18, 310, 94],
    'On the WarEra homepage, choose your language and select Open the app. Once the map loads, look for your portrait.'
  ),
  bars: hud(
    'Read your bars',
    [2216, 3, 415, 74],
    'Green is Health for fighting, orange is Hunger for eating, and blue is Energy for work. This player has 108 of 180 Energy left.'
  ),
  flag: citizen(
    'Check your flag',
    [186, 145, 125, 50],
    'Select your portrait, then check the flag beside your name. This example shows India. Your own country determines which national chat to use.'
  ),
  chat: panel('chat', 596, 150)(
    'Find country chat',
    [79, 80, 74, 68],
    'Open Chat on the left of the map and select your flag. Ask where your country posts orders and training groups.'
  ),
  progression: hud(
    'Open Progression',
    [2798, 790, 80, 77],
    'Find the rising chart above Shop on the right edge of the map. Open Progression → Guides and choose Economy to start.'
  ),
  company: hud(
    'Find Companies',
    [2648, 1452, 112, 95],
    'Select Companies beside Market on the bottom bar. Open your Iron company. The screenshots below use an ammo company with the same controls.'
  ),
  workAndProduce: company(
    'Find Work and Produce',
    [26, 643, 735, 76],
    'Tap Work to earn points and Produce to make goods.'
  ),
  work: company(
    'Use Work',
    [30, 617, 598, 111],
    'Check the blue bar, then use Work once. This example has 155 of 200 production points (PP). Work spends Energy to add points to this company.'
  ),
  produce: company(
    'Preview Produce',
    [627, 635, 134, 86],
    'Select Produce beside Work. Check the item and batch size before confirming. For your first iron batch, each point makes one iron.'
  ),
  storage: company(
    'Read the PP bar',
    [30, 614, 737, 37],
    '155/200 means 155 points stored and room for 45 more. If you often reach 200 before your next visit, try producing more frequently.'
  ),
  broken: company(
    'Spot a broken tool',
    [636, 476, 123, 57],
    'Look for Broken beside a worker. Check the tool slot and replacement price before spending scraps.'
  ),
  job: panel('job', 798, 800)(
    'Collect job pay',
    [395, 699, 365, 74],
    'Open Companies → Job. Collect shows the coins available now. The hourly rate above it is how fast pay builds up.'
  ),
  bag: panel('inventory', 800, 1040)(
    'Count your stock',
    [18, 224, 762, 186],
    'Open Inventory and read the quantity under each item. This player holds 228 concrete. Reserve materials you need before listing the rest.'
  ),
  craft: panel('inventory', 800, 1040)(
    'Find Craft',
    [22, 105, 558, 83],
    'In Inventory, choose Craft to preview the required scraps and materials. Compare their sale value with the item you expect to make.'
  ),
  kit: citizen(
    'Inspect equipment',
    [20, 805, 596, 210],
    'Open your profile and scroll to Equipment. The dotted slots are empty. Compare the gear here with the pieces you want to buy.'
  ),
  wealth: citizen(
    'Find spendable coins',
    [272, 1099, 253, 82],
    'Read Money under Wealth. This profile shows 45.5 coins there. The 19.04k total includes companies, items and gear.'
  ),
  profile: skills(
    'Find Skills',
    [245, 194, 77, 83],
    'Open your profile and choose Skills between Account and Missions. The book counter below the tabs shows 3 points left out of 132.'
  ),
  skills: skills(
    'Count skill ranks',
    [8, 422, 484, 294],
    'Count the filled boxes. Seven blue ranks give 170 Energy here. Four gold ranks give 42 production points per Work action.'
  ),
  limit: skills(
    'Check company slots',
    [8, 722, 374, 134],
    'Find Companies limit. Here, ten gold boxes give room for twelve companies. Budget only the slots you need.'
  ),
  reset: skills(
    'Check Reset',
    [504, 278, 154, 91],
    'This Reset button is grey with a countdown underneath. Wait for your own timer and check any cost shown before confirming a new build.'
  ),
  attack: combat(
    'Read fight skills',
    [8, 173, 400, 291],
    'Scroll down to Precision and Crit. chance. Here they read 50% and 10%. A missed hit cannot be critical.'
  ),
  dodge: combat(
    'Compare Armor and Dodge',
    [8, 616, 616, 302],
    'Armor reduces Health lost per hit. A successful dodge also saves equipment durability. Include both when estimating replacement costs.'
  ),
  missions: tasks(
    'Compare timers',
    [15, 84, 761, 119],
    'Open Profile → Missions. Daily has one task left here, while Weekly and Monthly are complete. Read the time below each bar before spending Energy.'
  ),
  set: tasks(
    'Check the set reward',
    [14, 205, 762, 77],
    'The Daily board shows 9/10, but the set already says Claimed at 7/7. Check this row separately from each task.'
  ),
  milestones: panel('goals', 794, 1036)(
    'Open Milestones',
    [12, 520, 756, 91],
    'Choose Milestones beside Missions. This player has answered 105 of 110 employee events. Five more will complete this tier.'
  ),
  offer: goods(
    'Choose a market tab',
    [20, 189, 286, 80],
    'Open Market. Use Your offers for goods and outstanding orders, Equipments for individual pieces of gear, or Jobs to compare work.'
  ),
  goods: goods(
    'Find food',
    [20, 886, 508, 154],
    'Under Trading, select a food such as bread. Check the seller’s price and available quantity before budgeting for a full day.'
  ),
  cases: goods(
    'Find cases and scraps',
    [20, 567, 273, 159],
    'Look under Trading for Cases and Craft. Check the sale price of a closed case before deciding to open it.'
  ),
  ammo: goods(
    'Check ammunition',
    [21, 727, 345, 154],
    'Find Ammo under Trading. Check which rounds your weapon needs and how many you already have before buying more.'
  ),
  concrete: goods(
    'Choose concrete',
    [21, 1063, 87, 131],
    'Under Construction, select the first grey block. The tile shows a rounded price of 1.93 and a stock of 228. Open it for actual orders.'
  ),
  price: order(
    'Compare both prices',
    [222, 159, 245, 93],
    'The highest buyer offers 1.917. The lowest seller asks 1.924. In this example, buying one immediately costs 1.924 coins before fees.'
  ),
  volume: order(
    'Check order size',
    [341, 961, 263, 148],
    'The first seller has 12 at 1.924. The next asks 1.925. Buying 13 would cost 25.013 coins before fees if both offers are still there.'
  ),
  confirm: order(
    'Review the total',
    [10, 712, 666, 239],
    'Check Buy or Sell, quantity, price and the total before creating an order. This example is set to buy one concrete for 1.924.'
  ),
  map: panel('political', 1600, 960)(
    'Locate a battle',
    [586, 136, 207, 161],
    'On the Political map, look for crossed swords. Open the battle card and check the region and both flags against the current order.'
  ),
  layer: panel('layers', 476, 694)(
    'Switch map layers',
    [87, 47, 294, 116],
    'Use the layer button above the zoom controls. Political shows countries. Choose Alliance to see which countries are grouped together.'
  ),
  resources: panel('layers', 476, 694)(
    'Find strategic resources',
    [88, 516, 293, 67],
    'Choose Strategic resources in the map menu, or press 9 on a keyboard. Check the target region before comparing alliance totals.'
  ),
  alliance: panel('alliance', 1600, 960)(
    'Read alliance labels',
    [760, 434, 146, 88],
    'The label under India’s flag now reads P.A.S.T.A. Switch back to Political to check the country behind an alliance colour.'
  ),
  graphics: panel('graphics', 740, 782)(
    'Reduce map lag',
    [26, 164, 690, 147],
    'Open Settings → Graphics. Try a lower preset or map pixel ratio if zooming is slow. A softer map uses less memory and battery.'
  ),
  orders: fronts(
    'Find battle orders',
    [18, 491, 383, 234],
    'Open Battles → Active. Look under Orders for the region your group named. Tripoli carries the #1 country order in this example.'
  ),
  timer: battle(
    'Read the next tick',
    [348, 283, 119, 72],
    'The centre shows 1m 4s until the next tick. The +2 below it is the ground at stake. Check the timer again before committing Health.'
  ),
  ground: battle(
    'Compare ground',
    [18, 385, 768, 44],
    'Read the hills above the damage bars. Here the right side has 190 ground and the left has 0. The 0–1 beside the flags counts rounds.'
  ),
  sides: battle(
    'Confirm your side',
    [21, 547, 761, 111],
    'Match the order to the flag on Defend or Attack. In this example the push marker sits below Attack on Italy’s side. Check your own order first.'
  ),
  ranking: panel('scores', 798, 576)(
    'Check the round',
    [18, 2, 402, 59],
    'Choose Round #2 for this round alone, or Battle for the full fight. By side separates defenders from attackers.'
  ),
  bounty: fronts(
    'Filter by bounty',
    [518, 421, 142, 61],
    'Choose Bounty in Battles → Active. Open a battle to check which side pays and how much remains.'
  ),
  rate: battle(
    'Read the rate',
    [14, 286, 194, 67],
    'On the left, 45.69 is the quoted rate per million damage. The 1.2k above it is a shared pool. Confirm eligibility before counting a payout.'
  ),
  contracts: fronts(
    'Find contracts',
    [151, 194, 190, 73],
    'Open Battles. Auctions lists bids and Contracts shows agreements. Confirm what your unit won and the damage it needs to deliver.'
  ),
  gear: battle(
    'Check equipped gear',
    [21, 813, 608, 183],
    'Below the battle controls, check Weapon, Ammo and armor. Here the weapon slot holds a knife, and Ammo and Helmet are empty.'
  ),
  stats: battle(
    'Read combat stats',
    [180, 731, 355, 71],
    'Read the icons under the battle buttons. This example shows 196 Attack, 55% Precision, 12% Crit. chance and 100% extra critical damage.'
  ),
  unit: unit(
    'Read the unit profile',
    [178, 212, 527, 73],
    'Open MU on the bottom bar. Check the member count, commanders, league and type. Ask which hours the unit fights before applying.'
  ),
  unitOrders: unit(
    'Find unit orders',
    [20, 1155, 543, 104],
    'Scroll below Help on the unit’s Home tab. This order names Punjab. If a country order points elsewhere, confirm the target with your commander.'
  ),
  division: panel('division', 706, 1048)(
    'Check promotion',
    [19, 131, 672, 187],
    'In MU → League, find your unit relative to the promotion line. Here the unit is second, just above the line. Check the remaining time.'
  ),
  shares: panel('division', 706, 1048)(
    'Read member shares',
    [19, 918, 672, 125],
    'Read Member shares before estimating a reward. This board limits each member to 20% of the prize and counts members seated on Monday.'
  ),
  weekly: panel('weekly', 790, 908)(
    'Find your own league',
    [10, 765, 770, 68],
    'Open Profile → League to see your individual rank. The highlighted player is ninth with 68.12k damage. Unit standings are on a separate board.'
  ),
  country: country(
    'Check your country',
    [16, 139, 730, 143],
    'Open Country on the right of the map. Under the flag, read the government type, alliance and citizen count. India is a Federation in this example.'
  ),
  party: panel('party', 802, 398)(
    'Find party motions',
    [177, 319, 94, 75],
    'Open Party → Motions to see what the party is deciding. For national proposals, go to Country → Laws.'
  ),
  elections: country(
    'Find Elections',
    [616, 323, 95, 73],
    'Select Elections between Wars and Citizenship. Check which phase is open and whether you can take part.'
  ),
  government: country(
    'Find Government',
    [439, 324, 118, 70],
    'Select Government on the country page to see who holds each office. Confirm the current officeholders before acting on a request.'
  ),
  laws: country(
    'Review laws',
    [18, 947, 756, 90],
    'Scroll to Laws on the country overview. This proposal says Accepted. Open Laws to check the status and vote on other proposals.'
  )
}

// Cover, vertical focal point, and ordered walkthrough steps.
export const tours = {
  1: ['dec-inventory', 67, 'wealth storage kit'],
  2: ['dec-economy', 59, 'limit skills attack'],
  3: ['dec-tripoli', 100, 'stats gear ammo'],
  4: ['dec-fronts', 76, 'bounty rate sides timer'],
  5: ['dec-division', 15, 'contracts unitOrders sides'],
  6: ['dec-20-equipment', 1, 'kit packed ammo wealth'],
  7: ['dec-20-wealth', 76, 'wealth chart staff bag'],
  8: ['dec-combat', 63, 'profile attack kit'],
  9: ['dec-political', 38, 'progression company work produce metals inputs claim'],
  10: ['dec-citizen', 6, 'welcome flag chat help progression'],
  11: ['dec-tasks', 0, 'missions claim set milestones'],
  12: ['holiday', 48, 'bars empty missions holiday'],
  13: ['dec-economy', 42, 'profile skills attack reset'],
  14: ['dec-goals', 35, 'profile limit attack'],
  15: ['factory', 0, 'view storage work inputs produce'],
  16: ['dec-goods', 100, 'bag inputs goods price'],
  17: ['dec-job', 60, 'recruit employee wages staff job'],
  18: ['tools', 45, 'broken tools employee craft'],
  19: ['dec-exchange', 50, 'concrete price volume confirm cases'],
  20: ['dec-combat', 22, 'stats attack dodge ranking'],
  21: ['dec-20-equipment', 4, 'kit packed gear ammo goods'],
  22: ['dec-battlefield', 50, 'priorities timer ground sides ranking'],
  23: ['dec-fleet', 50, 'unit unitOrders defend division shares weekly'],
  24: ['dec-campaign', 50, 'party elections government laws'],
  25: ['dec-parliament', 50, 'country laws government help'],
  26: ['dec-20-atlas', 57, 'atlas layer regions border map'],
  27: ['dec-20-territory', 34, 'country layer alliance resources totals'],
  28: ['dec-layers', 34, 'graphics progression profile ranks'],
  29: ['dec-workshop', 0, 'set view metals inputs wages price sides'],
  30: ['dec-tripoli', 68, 'bars stats packed ammo gear'],
  31: ['dec-20-wealth', 52, 'wealth chart bag packed price'],
  32: ['dec-workshop', 55, 'view work inputs wages price'],
  33: ['dec-fronts', 80, 'priorities sides bounty rate timer contracts'],
  34: ['dec-combat', 36, 'profile skills attack dodge reset'],
  35: ['dec-20-staff', 45, 'hireGain wages recruit staff'],
  36: ['dec-20-equipment', 0, 'shields dodge packed'],
  37: ['dec-economy', 44, 'skills attack lootRate reset'],
  38: ['dec-20-defense', 55, 'sideBonus defend priorities border'],
  39: ['dec-concrete', 88, 'concrete price volume confirm'],
  40: ['dec-division', 19, 'division shares weekly unitOrders']
}
export const walkthrough = (n) => tours[n][2].split(' ').map((key) => steps[key])

export function screenshotSource(name) {
  if (name.startsWith('dec-20-')) return ['In game · 20 Dec 2026', 'https://app.warera.io/']
  if (name.startsWith('dec-')) return ['In game · 18 Dec 2026', 'https://app.warera.io/']
  if (['missions', 'milestones', 'skills', 'production', 'battles', 'round'].includes(name))
    return ['Player guide · 16 Dec 2026', 'https://app.warera.io/article/6b21e70cfdbe937962563126']
  if (['country', 'economic', 'factory', 'tools', 'recruit'].includes(name))
    return ['Player guide · 8 Dec 2026', 'https://app.warera.io/article/6b17e00cc1b0d692311d5e04']
  if (name === 'snowflakes' || name === 'holiday')
    return ['Player guide · 3 Dec 2026', 'https://app.warera.io/article/6b11b69f5a41345b3cbaa749']
  return ['Official WarEra preview', 'https://warera.io/en']
}

// Pin positions on the desktop map. The matching detail is shared with its chapter.
export const hotspots = [
  [83, 11, 'Status bars', 'bars', 12],
  [94, 52, 'Progression', 'progression', 9],
  [93, 87, 'Companies', 'company', 9],
  [8, 57, 'Map layers', 'layer', 26],
  [41, 22, 'Battles', 'map', 22],
  [8, 72, 'Chat', 'chat', 10],
  [94, 64, 'Country', 'country', 25],
  [80, 88, 'Military unit', 'unit', 23],
  [87, 76, 'Market', 'offer', 19],
  [72, 83, 'Inventory', 'bag', 16]
].map(([x, y, label, key, guide]) => ({ x, y, label, step: steps[key], guide }))
