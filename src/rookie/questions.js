import { searchText, searchable } from '../i18n/messages.js'

// Topics and search phrases from the 30 Nov – 20 Dec India rookie-chat review.
// Answers are editorial. Each links back to a numbered, sourced walkthrough.
export const groups = [
  ['Companies', 'steel'],
  ['Employees', 'hammer'],
  ['War builds', 'helmet'],
  ['Combat', 'tank'],
  ['Locations', 'concrete'],
  ['Units & politics', 'case2'],
  ['Getting started', 'bread']
]
const entries = []
function add(group, id, title, tags, guide, action, lead, steps, tool) {
  entries.push({ group, id, title, tags, guide, action, lead, steps, tool })
}
add(
  0,
  'first',
  'Which companies should I build first?',
  'factory iron kaise starter slots level 27 6 six 10 ten 12 combo companies best konsi four limestone concrete hithere',
  29,
  'economy',
  'Start with something you can sell or use today. A raw material needs no ingredients. A factory that processes it needs both production points (PP) and supplies.',
  [
    'For two slots, try iron and steel. Ten iron and 10 processing PP make one steel. In Companies, look for the grey pile for iron and the beam for steel. Tap Work to add points, then Produce to make the goods.',
    'If you are saving for more slots, try limestone and concrete instead. With four slots you can run both pairs. A chain saves shopping trips, but you give up the coins you could have earned selling the raw goods.',
    'For six, ten or twelve slots, check your actual Companies limit in Skills. Add the next company one at a time. Compare daily returns and buy orders, then check you can afford the inputs between logins. Level alone cannot pick the best mix.'
  ],
  'factory'
)
add(
  0,
  'profit',
  'Which companies are profitable today?',
  'moni paisa kaise kamae net market estimate profit shown producing active today steel fish steak lead ammo purple aajkl',
  16,
  'economy',
  'Compare the coins left per production point after buying ingredients. A high sale price can hide an expensive recipe.',
  [
    'Open the company and note the product, points per hour and wages. Multiply the hourly total by the hours it can actually run. If it includes employees, count them only once.',
    'Multiply those points by the return below, then subtract wages, manager pay and other daily costs. For example, 100 points at 0.10 each minus 3 in wages leaves 7 coins.',
    'Check the Market buy orders for enough buyers. The game’s estimate can change before a sale. Compare your total wealth on consecutive days.'
  ],
  'factory'
)
add(
  0,
  'chain',
  'Should I buy lead or make it myself?',
  'purple ammo ammunition sell fish cooked steak 11 12 chain process input raw buy',
  16,
  'market',
  'Compare both plans with the same total points. A company making your own lead could have been producing something else.',
  [
    'For example, 16 processing points and 16 lead produce one heavy ammo. Making the lead yourself uses another 16 points. Compare buying lead for 32 processing points with spending 16 points on each side of the chain.',
    'For fish, one raw fish takes 40 points. Cooking it takes another 40. With equal output, one fishing company can supply one cooking company. Steak uses livestock, so it cannot use that fish.',
    'Check the cost of a full batch at the sell orders and what buyers will pay for your output. If you cannot keep inputs in stock, choose the simpler plan.'
  ],
  'chain'
)
add(
  0,
  'engine',
  'Is upgrading to AE6 worth it?',
  'ae ae1 ae2 ae3 ae4 ae5 ae6 ae7 automatic automated engine roi payback steel upgrade gold gear profit',
  15,
  'economy',
  'An Automated Engine (AE) adds 24 base production points per day for each level. AE5 to AE6 costs 320 steel for the same extra points as earlier, cheaper upgrades.',
  [
    'Value your own steel at what you could sell it for. Divide the upgrade cost by the extra coins you expect each day. This tells you how long it takes to earn the investment back.',
    'Compare your cheapest active engine with the cost of a new company. A new AE1 also gives 24 base points a day if you have a free active slot.',
    'Keep enough cash for ingredients, payroll and your next kit. If you plan to pause this company before the payback date, count only days you expect it to run.'
  ],
  'upgrade'
)
add(
  0,
  'concrete',
  'How much concrete for my next company?',
  '11th 12th new cost build slot concrete',
  15,
  'economy',
  'After the starter company, multiply the number of the company you are building by 50. Company 11 takes 550 concrete and company 12 takes 600. Together that is 1,150.',
  [
    'Count companies already owned, including any you paused. Check the quoted build price and the active limit before buying concrete.',
    'Check the sell orders for enough concrete at your price. Multiply the amount by what you would actually pay, including any fees.',
    'Building and turning a company on are different decisions. Compare one extra active engine against upgrading your cheapest current one.'
  ],
  'upgrade'
)
add(
  0,
  'wealth',
  'How did my wealth change since yesterday?',
  'balance stats coins wallet wealth how much day yesterday last week inflation profit',
  7,
  'log',
  'Check cash and total wealth separately. Buying steel moves coins into inventory. It may lower your cash even if the steel still has the same value.',
  [
    'Find your profile and start local tracking. Open it again on the days you want to compare. The dashboard compares the latest reading on each UTC date.',
    'For profit, record what sold, inputs used, wages, gear consumed and payments received. Track buying a whole kit separately from the value it loses today.',
    'A gift increases your balance without improving your business. A price rise can increase inventory value without adding a single spendable coin.'
  ]
)
add(
  1,
  'hire',
  'Do employees give me coins or production?',
  'bots clanker hire worth direct profit kitne how many salary workers management break room',
  17,
  'tools/hire',
  'Employees add production points (PP). You turn those points into goods, then sell or use the goods. Wages still cost coins while you wait for a buyer.',
  [
    'Open Companies, choose a company and inspect its employees. Compare daily output and daily wage over the same period. Include manager cost and any bonus the rest of the team would lose.',
    'Start with one hire you can afford to test. Break Room levels 1, 2 and 3 allow one, two and three workers. An empty slot gives no production.',
    'For example, an employee who adds 30 points per day at 0.10 per point adds 3 coins of value. A 2 coin wage leaves 1. A lost solo bonus worth 2 would turn that into a loss.'
  ],
  'hire'
)
add(
  1,
  'happy',
  'Why is my employee losing happiness?',
  'hapiness kam kyu ho rhi hai bhai clanker claustrophobic storage bot morale taxes',
  17,
  'economy',
  'Open the employee and expand Happiness. Check which line is negative before paying for an upgrade.',
  [
    'Clear a full store by producing goods. Check ingredients, wages, pending employee events, a recent move and the local tax situation. Recheck output after the next update.',
    'For a Claustrophobic employee, read the exact storage condition on the trait. Compare how often you reach that condition with how often you can collect.',
    'If more storage saves 10 points per day at 0.10 each, it saves 1 coin a day. A 40 coin upgrade then needs 40 working days to recover. If the condition rarely happens, collect more often first.'
  ]
)
add(
  1,
  'traits',
  'Which bot should I hire or train?',
  'workers employees clanker hiring traits potential luck crown rng rare management training',
  17,
  'tools/hire',
  'Compare the change in whole-company earnings. A strong candidate can cost more in wages or cancel a bonus another employee needs.',
  [
    'Read Production, wage, trait and Potential. Production divided by four gives base points per hour. Use the final output shown after bonuses for your budget. Potential means room to train. It does not guarantee a good draw.',
    'Talks to Machines doubles engine output while the worker is alone. A second hire in an AE5 company could remove 120 extra points a day. For a crown or unfamiliar icon, open its description and use the named effect.',
    'Use Train on an active company. A normal draw costs 10 Energy and uses Potential. Compare the wage change against the benefit and the work you skipped. You can train with a combat build if the employee is eligible and you kept enough Energy. Disabled companies pause training and aging.'
  ],
  'hire'
)
add(
  1,
  'hammer',
  'I opened a toolbox. How do I equip a tool?',
  'hammer toolboxes rarity purple yellow how give assign employee opened 3 tools scraps',
  18,
  'tools/tool',
  'Open Companies, choose the company and open the employee roster. Tap the hammer or tool slot beside a worker, pick an available Hammer and check the change in output.',
  [
    'Compare remaining condition and bonus percentage with the tool already fitted. A broken tool adds nothing. Check for traits that reward an empty slot.',
    'For an employee with 12 Production, a move from 5% to 15% adds about 0.3 base points per worked hour. Over 100 hours that is 30 extra points before other effects.',
    'Give scarce tools to workers who will stay busy. Dismantling returns tool scraps for crafting. Ordinary equipment scrap prices do not tell you what those are worth.'
  ]
)
add(
  2,
  'ready',
  'Can I afford permanent war mode?',
  'permawar perma war sustainable transition switch eco kab moni earn lose gold damage income',
  1,
  'planner',
  'Try paying for an ordinary day of fighting with no bounty, loot or contract. If you can still cover wages, replace gear and save coins, test the plan for a week.',
  [
    'Permanent war means keeping combat skills between battles. First record your real daily company income after ingredients and payroll. Add only rewards you reliably claim.',
    'Price the food, ammo, pill and wear on every equipped piece. Keep enough cash to replace a broken weapon even when your earnings are still in inventory.',
    'Run the planner’s self-funded and bad-day results. If the plan fails, reduce hits, buy cheaper gear, keep another active company or stay in economy mode while you save.'
  ],
  'war'
)
add(
  2,
  'reset',
  'How do I switch from economy to war?',
  'reset respec deactivate destroy destruct frozen disable employee eco switch skills',
  13,
  'planner',
  'War mode is a skill allocation. Plan it in the calculator before using Reset in the game. You do not have to destroy companies just to try a build.',
  [
    'Save your current skill levels and list which companies you want active. Check your new Companies limit, management income and available Energy. Make sure the remaining companies can fund the kit.',
    'Open your profile and Skills. Check the reset price, free resets and cooldown on the confirmation screen. The usual 0.5 coins per spent point would cost 40 for 80 points.',
    'Review which companies will be disabled. Their employees stop aging and cannot train there. After changing skills, check the active list, wages and output again before your first fight.'
  ]
)
add(
  2,
  'three',
  'Which three companies should I keep for war?',
  '3 slots perma war active purple ammunition lead buy sell deactivation',
  2,
  'economy',
  'Keep the three that produce the most reliable surplus with the time and cash you have. Three ammo companies only work if you can keep buying lead and selling the output.',
  [
    'Try one raw company and one matching processor, then use the third for a good you can sell easily. Compare that with three processors buying inputs.',
    'Enter the same engine levels in both plans. Include wages, the cost of switching and any employees who lose their bonuses. Check whole batches and how much lead you need before logging off.',
    'Use the lower dependable profit in the combat budget. If most of it relies on a single costly order filling, keep a larger cash reserve.'
  ],
  'chain'
)
add(
  2,
  'level',
  'What build should I use at level 37?',
  'lvl 26 27 28 30 35 36 37 40 45 50 60 70 sp mp mastery skill distribution eco points perma war',
  14,
  'planner',
  'Enter your exact level and company count in the planner. Start with the level path, then compare it with your own skills and equipped gear.',
  [
    'Level 37 gives a normal budget of 148 skill points. Each next rank costs its rank number. Taking one skill from zero to six costs 21, not six.',
    'Reserve enough economy skills to fund your plan. Choose two, three or four active companies and compare what you can earn after a reset. Count temporary bonuses separately from bought ranks.',
    'Pin the first result and change one thing at a time. Compare daily damage at the same savings target. Above 50, spend Mastery separately. For a second opinion, post your level, inventory and daily income in #war-mode-help.'
  ]
)
add(
  2,
  'million',
  'Why does the calculator say 330 coins per million?',
  'cost per m net profit cpm 726k damage calculator simulator estimate pilled build',
  3,
  'planner',
  'Cost per million is a rate. If you do 200,000 damage at 330 coins per million, the equivalent cost is 66 coins.',
  [
    'Divide your cost by damage, then multiply by one million. Check whether the tool already deducted payments or loot before subtracting anything.',
    'For 726,000 damage, a 50 per million contract would pay at most 36.30 before limits. If only half qualifies, that drops to 18.15. This is an example, not a standing offer.',
    'When comparing tools, use the same gear rolls, food, pill timer, time window and income. Count one payment per hit and keep unpaid damage in the budget.'
  ],
  'war'
)
add(
  3,
  'burst',
  'How much damage can I do with my gear?',
  'dmg burst estimate per hit potential daily level compare equipment player setup calculator',
  20,
  'players',
  'Look up your player name to estimate one hit, a full health bar and a day of fighting with your current equipment.',
  [
    'A burst spends the health available in a short window. A daily estimate also depends on how often you log in, regeneration, food and your budget.',
    'Check your weapon and armor condition. Use the right ammo, military rank and battle bonus. A displayed total may already include them, so never multiply those bonuses twice.',
    'Compare your estimate with your last seven days. Missed orders, a broken weapon, random critical hits and running out of food can all change the result.'
  ]
)
add(
  3,
  'armor',
  'Should I spend points on armor or dodge?',
  'armour vs dodge 6 sp 4 skill points health damage',
  20,
  'planner',
  'Armor reduces health lost when you get hit. Dodge can avoid that hit and save wear on non-weapon gear. Compare the two using the gear you actually wear.',
  [
    'Check the next rank cost for each skill. A rank gives 6 Armor or 4 Dodge. Six spare points may buy a different number of ranks in each skill.',
    'For a quick comparison, enter your current raw stats below, including gear. The estimate averages many hits. A short burst can be unlucky.',
    'Pin your current build in the planner and try each legal allocation with the same daily budget. If cash limits you before health does, compare replacement costs too.'
  ],
  'defense'
)
add(
  3,
  'tank',
  'What equipment goes with a tank?',
  'weapon purple yellow craft rarity legendary epic helmet boots sniper gear combination',
  21,
  'planner',
  'A tank is a weapon. You can mix armor rarities. Start with your current pieces and check how much one upgrade changes your damage and daily costs.',
  [
    'Gloves improve Precision, a helmet adds critical damage, boots add Dodge and chest and pants add Armor. Compare the actual rolled numbers on the items.',
    'Compare purple (Epic) with yellow (Legendary) at the same durability. For crafting, price the steel and scraps you would give up, then compare with the cost of buying a suitable roll. A crafted roll is uncertain.',
    'Before a big order, check Quick Equipment and the Auto Equip limits. Make sure you have enough ammo and a replacement weapon. A costly one-off burst can be a poor daily kit.'
  ]
)
add(
  3,
  'food',
  'Which food and ammo should I use?',
  'bread steak cooked fish hunger perma war food level supplies consumables heavy light ammo',
  21,
  'planner',
  'Pick food by the health you can actually recover. At 160 maximum health, bread restores 16, steak 24 and cooked fish 32. Each uses one Hunger.',
  [
    'If you are missing only 12 health, even fish can only give you 12. If you have one Hunger left and need a big heal, compare steak and fish instead.',
    'Light, normal and heavy ammo add 10%, 20% and 40% damage. Moving from normal to heavy gives about 16.7% more damage relative to normal. Multiply the extra price by every shot.',
    'Use the food comparison below, then try a cap on ammo tier in the planner. Level matters through health and Hunger, not through a fixed shopping list.'
  ],
  'food'
)
add(
  3,
  'pill',
  'When is taking a pill worth it?',
  'pilling pill up attack timing worth penalty buff',
  21,
  'planner',
  'Plan the next two fights before using a pill. The strong window adds 60% for eight hours. A penalty follows for about 15½ hours.',
  [
    'If you start at 18:00 IST, the boost ends around 02:00. Check the in-game timer before counting on normal damage the next afternoon.',
    'Suppose you would do 300,000 damage during the boost and 200,000 during the penalty. With a 60% penalty the net increase is only 60,000. At 50 coins per million that adds just 3 coins if all of it qualifies.',
    'Compare that gain with the pill price and whether the important order will still be open. Check with your caller before spending.'
  ]
)
add(
  3,
  'bonus',
  'Where do I check my battle bonus?',
  'percent % percentage SR strategic resource rank bonus order',
  22,
  'battles',
  'Open the battle, select the side you intend to support and inspect its damage modifiers. Copy the combined bonus for that side into the planner.',
  [
    'Check country and Military Unit (MU) orders, fortifications, territory and the connection to the capital. Read the actual bonus before each order.',
    'For strategic resources (SR), check Country and the alliance resource list. Verify which benefits apply to your unit type. Do not add skill bonuses again if your profile import already includes them.',
    'For a safe baseline set the battle bonus to zero. Compare it with the displayed total for this particular fight.'
  ]
)
add(
  3,
  'connection',
  'What does “not connected” mean in battle?',
  'disconnected connection mp capital map internet territory',
  22,
  'world',
  'On a battle side, this usually refers to a land connection to the capital. Your internet connection can be fine.',
  [
    'Open the target on the political map. Follow connected regions held by the defending country back toward its capital. A lost link can cut off the defender.',
    'Check the actual modifier in the battle. The December rules list a 25% disconnected-defender penalty. Control can change between rounds.',
    'If the entire game is failing to load, use the troubleshooting answer instead.'
  ]
)
add(
  4,
  'move',
  'Should I move my companies out of India?',
  'location relocation eritrea vietnam vatican 0 zero tax country best move occupation control bhutan donate abroad',
  15,
  'world',
  'Compare the daily money left in each place after costs, then ask how long you expect the advantage to last. A zero tax rate alone cannot answer that.',
  [
    'Check the region’s current controller and original country. Open Country → Laws for employee, manager and market taxes. Check which charges affect your account and whether wages already include them.',
    'Compare employee happiness, home benefits, traits, local fighting and the quoted move cost. Use the actual company preview. Old deposit maps and past orders to relocate can be stale.',
    'Separate personal profit from support for India. An MU donation supports the unit. Do not assume it offsets taxes or replaces a national request. Check the latest announcement.'
  ],
  'move'
)
add(
  5,
  'merc',
  'Do mercenaries get country bonuses?',
  'bhutan merc nation mercs national strategic resources private paramilitary patriotic',
  23,
  'desk/mu',
  'Check the unit type first. A player fighting a contract and a member of a Private Mercenary unit can have different bonuses.',
  [
    'Private Mercenary units trade national and strategic resource benefits for stronger unit orders and HQ effects. A contracted side can also have an extra bonus. Check the battle panel for exceptions.',
    'Country government and unit type are separate. A familiar flag on a mercenary profile does not prove which bonuses apply.',
    'Before changing units, compare upkeep, restrictions on leaving, contract frequency and the hours you can attend.'
  ]
)
add(
  5,
  'contract',
  'Does a contract last one round or the whole battle?',
  'mu payout deadline duration time limit merc auction bounty complete',
  5,
  'contracts',
  'Read the active contract’s scope, target and deadline. Do not assume you have another round simply because the battle will continue.',
  [
    'Check that your MU won the auction. Match the paying side and target with the latest unit order. Ask your caller about any earlier internal deadline.',
    'Try a small batch and check that credited damage moves. Stop if the side changes, the target is met or the window closes.',
    'Confirm actual settlement and your share. A bid is not income and a failed contract can leave your supplies unpaid.'
  ]
)
add(
  5,
  'unit',
  'How do I join or move to another MU?',
  'military unit transfer leave switch application private',
  23,
  'players',
  'Find the new Military Unit by name and check its requirements before leaving your current one.',
  [
    'Check your account level, the entry fee, invitation rules and the unit’s usual call times. Ask about active obligations and how members get paid.',
    'Open your current unit and read the leave confirmation. Special unit types can have a seven-day restriction. Check your own timer before committing.',
    'Apply to the new unit when eligible. After acceptance check the new orders, combat bonuses and payment rules before attacking.'
  ]
)
add(
  5,
  'president',
  'How can I become president?',
  'government voting election candidature party congress politics',
  24,
  'desk/politics',
  'Open Country and check the next presidential election and your eligibility. The normal minimum is level 20, with citizenship timing rules.',
  [
    'Confirm whether your recent citizenship change affects voting or standing. Check the game timer and the candidacy window in UTC.',
    'During candidacy, follow the presidential registration screen and confirm your name appears. Congress uses a party list and has a separate election.',
    'Explain your plan for taxes, defense and national spending. Players vote directly for president. Check results in Country after voting closes.'
  ]
)
add(
  5,
  'conflict',
  'Why are these countries fighting?',
  'south india indo maldives italy helping alliance diplomacy war revolt conflict attack',
  26,
  'battles',
  'Start with the specific region and battle. A border war, a revolt to reclaim a homeland and a civil war have different causes.',
  [
    'Read the flags, battle type, round and time. Compare the current owner with the homeland on the map. Check recent laws and declarations.',
    'Look up both countries’ alliances, treaties and public announcements. A pact cannot tell you whether allies are online, committed elsewhere or waiting for another order.',
    'Ask for a dated statement from the relevant government or caller before assuming motives. Share a battle link and round when asking for help.'
  ]
)
add(
  6,
  'start',
  'I just joined. What should I do first?',
  'rookie beginner new player onboarding where iron work factory company missions controls first day',
  9,
  'screens',
  'Make one batch, check your inventory and collect the mission reward. Those three steps teach you how work turns into items and experience.',
  [
    'On the map open Companies. Choose a company by its product icon. Work spends Energy and adds production points. Produce turns those points into inventory if you have the ingredients.',
    'If you cannot find iron, check the grey pile in Inventory. Your starter product may be different. Do not destroy a company to copy a screenshot.',
    'Open Missions and claim the task and any completed set. Check your Energy, Health and Hunger before logging off. Follow the five starter lessons at your own pace.'
  ]
)
add(
  6,
  'energy',
  'Why can’t I work even after eating?',
  'work energy hunger health restore food bars blue empty',
  12,
  'screens',
  'Work uses the blue Energy bar. Food restores green Health for battles, so eating won’t refill your work Energy.',
  [
    'Find your three bars at the top of the map. Check how much blue Energy you have before opening Companies.',
    'If the bar is empty, wait for Energy to recover. If it’s full but you still can’t work, check the company’s storage.',
    'When storage is full, preview Produce to spend some of the stored points. Check for missing ingredients before you buy anything.'
  ]
)
add(
  6,
  'pp',
  'What are production points (PP)?',
  'iron steel work produce production materials inventory recipe',
  9,
  'tools/batch',
  'Production points measure the work stored in one company. You spend them to make goods. Ingredients come from your Inventory.',
  [
    'In Companies, choose a company and check its points before and after pressing Work.',
    'Select Produce to preview the recipe. One steel needs 10 points in Steel and 10 iron in Inventory.',
    'With 20 points and 30 iron you can produce two steel. You have 10 iron left, so you need more points in Steel before you can make another.'
  ]
)
add(
  6,
  'rewards',
  'Where do I claim mission rewards?',
  'collect rewards xp daily weekly missions milestones level up lvl 5 lvl 10 donation',
  11,
  'levels',
  'Open Missions and look for Claim beside each finished task. A full set and a milestone each have their own reward.',
  [
    'Start with Daily and check the reset timer. Collect any completed tasks before doing more work.',
    'Look at the set progress bar above the tasks. If it shows Claimed, you already took the set reward.',
    'Open Milestones next to Missions and check for another claim. You can earn experience points (XP) from more than one place.'
  ]
)
add(
  6,
  'side',
  'Which side should I fight for?',
  'attack defend flag orders first battle country push',
  22,
  'battles',
  'Find the latest order from your country or military unit. It tells you which battle and which flag to support.',
  [
    'Open Battles → Active. Match the named region to the current order.',
    'Inside the battle, compare the flags above Attack and Defend. The same country can be on different sides in different battles.',
    'Check the timer and any instructions to wait. If you see conflicting orders, confirm in chat before using Health.'
  ]
)
add(
  6,
  'verify',
  'How do I get verified or choose a referrer?',
  'discord role server verification referral gift welcome invite academy instructor',
  10,
  'guides',
  'Discord roles and game referrals are separate. Follow the current server welcome or verification instructions for access.',
  [
    'If the expected role is missing, tell a moderator which step failed and your in-game name. Never send a login code, password or access key.',
    'In the game profile, check whether a referrer is already selected. Confirm the exact player before choosing. The December guide lists level 10 as the last eligible level.',
    'Check direct messages for welcome gifts early. The guide lists levels 2–10 and an account younger than seven days. Check each claim timer.'
  ]
)
add(
  6,
  'slow',
  'Why is the map slow or glitchy?',
  'lag bug support glitch stuck loading graphics help issue slow phone',
  28,
  'screens',
  'Check whether one action is delayed or the whole map is stuck. If you just bought something, check inventory and orders before trying again.',
  [
    'Try a simpler map layer and lower effects in graphics settings. Close other heavy tabs, check the connection and reopen the game.',
    'Check official announcements for outages or a new version. If the game works but this site can’t load data, check the timestamp and try again in a minute.',
    'For a repeatable issue, send Support your device, time, screen and steps. Hide account secrets and private messages in screenshots.'
  ]
)
add(
  6,
  'update',
  'Will an update reset my level? Are rewards only skins?',
  'patch prestige mastery news event snowflake christmas levels update reset rewards',
  12,
  'tools/news',
  'Open the dated official announcement and check the version. A skill reset, a change to how levels work and an event ending are different things.',
  [
    'The December Mastery update replaced Prestige. Ordinary skill points run through level 50 and Mastery follows. Check your profile’s actual balances before rebuilding.',
    'Open the event shop and check each reward type, limit and expiry. The December 2026 snowflake event included toolboxes and cases as well as cosmetic items. Future shops can differ.',
    'Compare what you can earn from normal missions with the prize cost. Check the exact UTC deadline before buying supplies for extra hits.'
  ]
)
add(
  6,
  'help',
  'Where can I get advice for my account?',
  'who player id name username help kaise kya hai guide handbook screenshots bot tools simulator academy instructor calculator stats',
  28,
  'players',
  'Search a public player name or ID here to check gear and skills. Verify the spelling, country and level before comparing two similar names.',
  [
    'For an Academy instructor, share your level, goal, active companies, engine levels and daily income after wages. Include the exact screen or button you are stuck on.',
    'Use #war-mode-help for a build review, #market-advice for trades, #queries for mechanics and #war-doctrine for current orders. Check channel access and pinned posts first.',
    'For calculator differences, share your time window, skill allocation, gear rolls, ammo, food, bonus and payment assumptions. Crop out private information.'
  ]
)
export const questions = entries
const normalize = (s) =>
  searchText(s)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ß', 'ss')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
const skip = new Set(
  'a an do does i my is the to how what which why can for me are of in should at with on it while would be to will and or bhai mere ki hai kya reason se bhut tezi ho rhi h like'.split(
    ' '
  )
)
export function searchQuestions(query, group = -1) {
  const words = normalize(query)
    .replace(/\bae (\d)\b/g, 'ae$1')
    .replace(/\bpermawar\b/g, 'perma war')
    .split(' ')
    .filter((w) => w && !skip.has(w))
  return entries
    .filter((q) => group === -1 || q.group === group)
    .map((q) => {
      const title = normalize(searchable([q.title, q.tags, groups[q.group][0]])),
        body = normalize(searchable([q.lead, ...q.steps]))
      const scores = words.map((w) =>
        (' ' + normalize(searchable([q.title])) + ' ').includes(' ' + w + ' ')
          ? 9
          : (' ' + title + ' ').includes(' ' + w + ' ')
            ? 6
            : title.includes(w)
              ? 4
              : w.length >= 3 && body.includes(w)
                ? 1
                : 0
      )
      return { q, score: scores.reduce((a, b) => a + b, 0), hits: scores.filter(Boolean).length }
    })
    .filter((x) => x.hits >= Math.ceil(words.length * 0.6))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.q)
}
