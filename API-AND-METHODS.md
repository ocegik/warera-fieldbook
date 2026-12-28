# ocegik.warera.tools · data and algorithms

## Illustrated articles and guide revisions · 28 December 2026 UTC

Matched the four supplied community texts to their original game articles through article.getArticlesPaginated and user.getUserLite. See each chapter’s sources in src/guides.json. Public settings were checked with gameConfig.getGameConfig, revision 8 December. The additional checks in scripts/check-rules.mjs cover mission rewards, skill unlocks, Break Room costs and capacity, territory penalties and timers.

- Chapters 35 and 36 use the captured recruitment and equipment screens. The 250-coin goal is a player strategy. DESU’s HP observations are separate from the continuous model. The game settings give no rounding order.
- Chapter 37 uses the three roles described by Khorne. The external planner blocked automated access. The guide derives its example from skill ranks and the Fieldbook instant-loot model. It makes no claim about the third-party optimizer’s outputs.
- Chapter 38 separates public penalty fields from questions about exactly when they apply. No assumptions about simultaneous penalties or territorial outcomes were added to Combat.
- Chapter 39 uses the captured concrete order book. Its optional live check requests up to eight offers and starts at 22 units. The test reproduces 12 × 1.924 + 10 × 1.925 = 42.338. Chapter 40 uses the captured Silver III board, two patch notes and optional reference prices for cases.
- Chapter 16 retains historical context and compares reference returns. At 21:41 UTC itemTrading.getPrices returned lead 0.102525431, Ammo 0.825150923, Heavy ammo 3.172838701, fish 4.146750130 and cooked fish 8.313825571, rounded here to nine decimals. The formula subtracts ingredient cost and divides by processing PP. The comparison excludes wages, fees, market depth and downtime.

All screenshots are existing local game captures, with attribution in src/guide-screens.js. No game action or private data is required.

## Combat, wealth and planning · 28 December 2026

Rechecked the [published GET schema](https://api2.warera.io/docs/), [game settings](https://api2.warera.io/trpc/gameConfig.getGameConfig), [prices](https://api2.warera.io/trpc/itemTrading.getPrices), [reset times](https://api2.warera.io/trpc/gameConfig.getDates), public player, gear, company, battle and official article responses. The configuration still reports 8 December at 11:20 UTC. The latest seven official posts included the [Mastery update](https://warera.io/en/articles/v0-28-6-prestige-mastery-39d441) and [staff rule on automation](https://app.warera.io/article/6b16d6d6b6d5f27038788560). The [wealth privacy change](https://warera.io/en/articles/v0-28-3-beta-mu-types-league-b10133) is why the site uses local history. No game actions or private history requests were added.

Inspected the live public interfaces for [Simulator](https://sim.warera.app/combat), [Intel](https://intel.warera.app/builder), [Polko14](https://warera.polko14.com/damage/), [SpyWarEra](https://spywarera.com/economy) and [WealthRate](https://wealthrate.warera.app/). Their player-first setup, budget inputs, explicit gear constraints, price dates and product comparisons informed the new controls. See the [Intel player guide](https://warera.io/en/articles/war-era-build-tool-guide-warera-intel-0f0c5d), [combat analysis](https://warera.io/en/articles/fighting-skills-mechanics-guide-ca4d94) and [economy analysis](https://warera.io/id/articles/economic-skills-mechanics-guide-53b213). No assumptions about their private implementations are needed.

- `npm run check:rules` checks the combat constants, bought ranks, item ranges, recipes and daily mission reward. It cannot verify the random distribution, timing, actual wear or battle settlement. `npm run check:examples` recalculates chapter 3 and 6 tables with the offline December 17 reference values. Live prices will produce different answers.
- The refreshed 72-hour gear sample ended on December 28 at 06:17 UTC. It covers 157,195 sales and 1,505 distinct rolls. The simulator uses sale medians when possible and falls back to tier averages. Explicit offers win. The planner uses tier averages for automatic gear and honors locked quotes. Sale prices can reflect used gear.
- The daily plan and selected window are labeled separately. Auto supplies runs the locked-kit solver across all ammunition and feasible meal mixes. Precision and critical hit probabilities display at most 100%, with overflow applied to attack and critical damage. Actual recovery and pill use remain estimates.
- Engine estimates use 24 PP per selected level times the processing margin, then subtract entered daily costs. The public company list covers up to 12 records. Review active companies, payroll, storage and actual sales. The work mode in the planner uses a single product margin and total PP. Only one income mode contributes at a time.
- The planner copies a funded side from the battle feed, converts G per thousand to G per million, and clears eligibility and personal cap for review. Missing terms lead to setup. Battle refreshes leave user inputs untouched. Compare scaled scenarios separately. Combat stress holds the planned attempts fixed, while Planner searches again.
- The wealth page requests no battle or price feeds on entry. Manual totals stay separate by player and guest. Missing dates never count as zero. The dashboard and saved player share opt-in daily readings. An authenticated transaction response is still tested only with fixtures.

## First day guide · 21 December 2026

The [public settings](https://api2.warera.io/trpc/gameConfig.getGameConfig) returned the 8 December revision. Concrete takes 10 limestone and 10 points in the concrete company. The illustration reads the recipe from src/seeds.js. The settings also list starter and daily mission XP, bonus rewards, and ranks for Energy, Production and Companies. The [game calendar](https://api2.warera.io/trpc/gameConfig.getDates) distinguishes the next hourly recovery from mission resets. The bar descriptions and skill names follow the supplied game captures.

The [starter guide](https://warera.io/en/articles/the-ultimate-starter-guide-for-v0-26-your-first-20-levels-with-a-free--f37fdf) describes level-up points and claiming tasks. The order of company choices, focus on economy skills and green armor limit are community recommendations for beginners. The guide uses existing game screenshots and item artwork, including the December mission board credited below. No new player data or game actions are required.

## Daily budgets and leveling · 20 December 2026

- [WarEra settings](https://api2.warera.io/trpc/gameConfig.getGameConfig) confirm unlocks, mission rewards, engine PP, the 10 Energy action cost, skill increments and item stats. The [earlier leveling guide](https://warera.io/en/articles/warera-complete-game-guide-so-far-6c68c4) supplies provisional cumulative XP targets of 500, 900 and 2,100 at levels 5, 7 and 10. Players can override them. These are examples with unclaimed rewards. Personal mission boards and completion thresholds can differ. The military rank table uses rounded [WarEra Wiki thresholds](https://warera.wiki/en/military-rank). Imported bonuses take precedence. The public Ocegik profile returned rank 76 and +46.5%.
- scripts/refresh-rolls.mjs reads the [Simulator manifest](https://sim.warera.app/snapshots/equipment-rolls/latest.json) and the listed sales files for the previous 72 hours. It deduplicates trades, validates prices and rolls against equipment.json and retains only median, count, last price and last timestamp per roll. The 20 December snapshot ended at 18:17 UTC with 169,615 sales across 1,509 combinations. At 18 crit, a sniper with 104 ATK had a median price of 49.8835 G across 56 sales. At 127 ATK the median was 68.1055 G across 82 sales. These are historical sale prices with no guarantee of condition or remaining listings. Use averages where the combination has no history. The current quote override takes priority. The runtime does not call the simulator.
- [WarEra’s API](https://api2.warera.io/docs/) supplies tradingOrder.getTopOrders for consumables and itemOffer.getById for a known offer. Supply checks sum the cheapest asks needed for the selected quantities and withhold totals on partial depth. An offer can populate a quote only when the code, roll and full condition match. This path was tested with a fixture. Specific equipment availability cannot be inferred from average prices.
- A manual daily limit compares every feasible whole meal count for the selected food. Each count is constrained by health, expected damage taken, replacement cost, ammunition, pill and the requested surplus. Ties prefer fewer meals. The bad-day result reduces income by 20% of its absolute value and increases spending by 20%. The optional work model caps actions at daily Energy regeneration and active companies at the effective slot limit. PP equals actions times Production plus 24 per active engine level. Players supply margins and other net income. Management effects and storage loss require manual adjustments.
- Optional transaction.getPaginatedTransactions uses X-API-Key directly from a password field to api2.warera.io for the saved player. There is no auth cache, persistence, redirect or analytics. Browser preflight allowed the header and an anonymous request returned 401. Positive responses were tested with synthetic fixtures only. Transactions are separate from opt-in UTC wealth observations and do not reconstruct earlier wealth.
- The [tools directory](https://warera.tools/) and [combat simulator](https://sim.warera.app/combat) informed the shortcuts, gear comparison and equipment controls. Linked tools run independently.

## Combat and economy tools · 20 December 2026

**The API supplies inputs. Each site decides how to turn them into advice.** I opened the public tools in isolated Chrome sessions, compared their visible explanations with their normal page requests and checked the [WarEra API documentation](https://api2.warera.io/docs/). No login, API key or private source access was used. Site descriptions can identify an algorithm, but traffic alone cannot establish its exact implementation.

| Tool | Requests observed | What the site says it calculates |
| --- | --- | --- |
| [WarEra Simulator](https://sim.warera.app/combat) | [The Vercel address](https://war-era.vercel.app/combat) led to the same app. It loaded a [roll snapshot](https://sim.warera.app/snapshots/equipment-rolls/latest.json) and direct WarEra tRPC batches for configuration, supplies, equipment averages, wages, PP values, battles, rankings, regions, countries and orders. | Its Optimizer panel describes a genetic search combining skills and equipment. It offers damage, case and economy goals. Its displayed repeated simulations and its optimization are separate calculations. The page does not establish how it samples every outcome. |
| [Warera Intel Builder](https://intel.warera.app/builder) | The builder loaded its own `/api/builder/prices` route. Its UI distinguished live goods from time-stamped equipment trades. The upstream source and server refresh process are not visible in that request. | The FAQ identifies NSGA-II. It evolves candidate allocations using selection, crossover and mutation. Its damage and case objectives compete with net costs. It also describes a separate maximum-damage run. Enabled income and resale assumptions can differ substantially from Fieldbook. |
| [OptiLuz](https://optiluz.warera.tools/) | A public player lookup used `search.searchAnything`, `user.getUserLite`, `company.getCompanies`, `company.getById`, `gameStat.getPpMoneyValueByItem`, `gameConfig.getGameConfig`, `managerOffer.getWageStats`, `region.getById` and a same-origin `/api/warera-trpc` request. | It compares employee teams by production or profit subject to transfer and retention constraints. It describes specialization, tools and trait interactions. Its exact assignment algorithm and the proxy’s upstream logic remain unverified. |
| [WarEra Tools directory](https://warera.tools/) | The directory groups independently operated community apps and links to developer resources. | Other useful comparisons include Toolagen for readiness and alerts, WealthRate for orders and trade history, WarEra+ for maps and SPYWarera for aggregate statistics. These are directory descriptions. I did not audit every listing. |

### How the new simulator works

- **Data.** The simulator shares Fieldbook’s direct read-only API client, rate budget, public profile validation, 36-quote batch and dated fallbacks. No competitor API is used at runtime. The [configuration](https://api2.warera.io/trpc/gameConfig.getGameConfig) still reported 8 December 2026 at 11:20 UTC. Its base HP cost is 10, armor and dodge have a soft cap of 40, and the two overflow conversions use a factor of four. The [staff clarification](https://app.warera.io/article/6b16d6d6b6d5f27038788560) describes permitted use of public API data. [Prices](https://api2.warera.io/trpc/itemTrading.getPrices) and available bounties change independently of the rules.
- **Windows.** Now uses a snapshot of observed HP and whole hunger slots capped at the modeled maximum. It adds no regeneration. Burst uses one full bar. Eight hours starts full and adds 0.8 bars. Daily counts 2.4 regenerated bars or the planner’s conservative 1.7 bars in a single pill window. The model assumes usable healing without overflow or lost ticks. Manual choices can exceed income. A funded build limits each window separately to the same spendable budget.
- **Search.** The worker tests 25%, 50%, 75% and 100% of income after the requested surplus. At each cap it compares six equipment slots, ammunition and non-dominated mixed meals using the existing solver. Gear can be held at exact rolls. Automatic tiers use representative rolls through Mythic. It can keep skills, spend unused points or try combat SP swaps and spend unused MP. After skill changes it rechecks gear. Economy skills, already spent Mastery and external ranks stay fixed. Results that cost more for no improvement are removed. Local skill moves can miss a global optimum. Reset costs and availability of a specific roll are outside the estimate.
- **Uncertainty.** A seeded simulation runs 5,000 trials for the selected plan. It samples a half-damage miss, normal hit or critical hit for each planned attempt. Percentiles describe damage conditional on that attempt count. Dodge affects mean HP consumption. The model reserves full gear wear and excludes case, scrap, contract and bounty proceeds from self-funded income. A simulated surplus is not a guarantee.
- **Other views.** Company net uses continuous production value after replacement inputs and entered wages. Transferring it replaces the simulator’s income as one fixed number. Battle estimates use the selected window and the same battle bonus on every side. Pay is the lesser of the pool and eligible damage times the effective rate. The proposed share change holds all other damage fixed. Country revenue assumes the reported income components continue for 24 hours. Multiplying the hourly values by 24 agreed with the supplied India example. This is gross revenue, with upkeep excluded. Alliance totals count only members reporting income.
- **Validation.** [Model tests](tests/combat.test.mjs) cover budgets, ranges, replay, percentile sampling, current bars and payout caps. [Chrome tests](tests/combat.mjs) cover the editor, mobile panes, optimizer, local builds, transfers, battle sides and country income. The public Ocegik profile also loaded in an isolated browser. Avoid comparing a live estimate with another tool until gear, bonus, time window, starting bars, pay, meal mix and replacement assumptions match.

## Your first four companies · 20 December 2026

Chapter 29 interprets [HiThere’s updated guide](https://app.warera.io/article/6b25f710a050ad744f9d5cc6), read through article.getArticleById. The author was checked with user.getUserLite. The website ships a local summary and a link to the original. The four-company path, domestic placement and skill priorities are player strategies. The donation amount, example market opportunities and giveaway are excluded. The seven-of-ten claim is an example from the captured Daily screen.

The [public configuration](https://api2.warera.io/trpc/gameConfig.getGameConfig) returned the 8 December revision when checked on 20 December. The break room allows one, two and three workers. Upgrades cost 20 and then 80 steel. Company construction increases by 50 concrete per ordinal after the starter. The second through fourth company targets are 100, 150 and 200 concrete. Both steel and concrete take 10 processing PP and 10 units of iron or limestone per unit respectively. Both raw goods take 1 PP per unit.

The calculator subtracts finished inventory from the target, then subtracts raw inventory from the remaining input requirement. Both shortfalls stop at zero. Extraction PP apply only to missing inputs. Processing PP apply to the entire unfinished batch. Stored PP, eligibility, wages and purchase prices are outside this calculation. Values use local recipes and fixed targets. The optional [mission calendar](https://api2.warera.io/trpc/gameConfig.getDates) check reads dailyMissionRegenAt, weeklyMissionRegenAt and monthlyMissionRegenAt on demand.

Artwork reuses the supplied battlefield banner, decorative contours, local item PNGs and previously documented screenshots. No new game artwork or account data is shipped.

## Rookie tour and personalization · 20 December 2026

The homepage uses dec-battlefield, dec-interface and dec-20-defense from the supplied captures plus the existing item and guide artwork. The tour’s default bars reflect the screenshot. Public profile bars replace them only when all three readings and capacities are available. Drills use fixed examples and never submit game actions.

After player selection, user.getUserById supplies the player ID, display name, avatar, country, level, membership and available skill values. The app stores only identity and affiliation metadata locally and looks up the linked unit with mu.getById. Refresh is read-only. The selected unit is matched against returned muOrders on battle sides. Public skill totals supply calculator defaults, and planner imports continue to use validated ranks and equipment. Company production is rounded down to whole points for batch calculations. Base engine estimates assume full uptime and sales at the displayed planner prices. Applying an estimate is optional and excludes private wages, employee output and sales history.

## What the reference sites use

| Reference | Observed method | Observed data sources |
| --- | --- | --- |
| [WarEra Simulator](https://war-era.vercel.app/combat), redirected to [sim.warera.app](https://sim.warera.app/combat) | The Optimizer panel identifies its method as a genetic search across allocations and equipment. It offers different time windows, locks, economic point choices, and objectives for damage, cases or the economy. It reports the payment per million damage needed to offset cost. The breeding parameters, fitness weights, stopping rules and roll distributions were not established. | Direct game tRPC batches, its own [roll snapshot](https://sim.warera.app/snapshots/equipment-rolls/latest.json), and WarEra media flags. See the procedure list below. |
| [SpyWarEra Economy](https://spywarera.com/economy) | Orders equipment by seven-day sales, ranks goods by company count with a split between active and disabled firms, and shows changes over time. Exact aggregation windows, rounding, exclusions and data collection are private. | The browser received five partial page payloads on the same /economy URL, named equipmentWidget, itemsWidget, companiesWidget, wealthGainersWidget and strategicResourcesWidget. The page serves local /images/items/ PNGs. No standalone public sales-history API was evident. |
| [Warera Intel Economy](https://intel.warera.wiki/economy) | Its example ranks staffing changes, reassignment and training with projected gains. The example is illustrative. No employee-level optimization formula was exposed by the anonymous landing page. | Same-origin /api/growth/goods returned goods and a fetch time. /api/growth/market returned item prices, PP value and maximum manager wage information. The site also requested /api/merc. Account-specific tools may require a token. |

Fieldbook has no runtime dependency on those sites. It calls WarEra directly. [Spy equipment](https://spywarera.com/economy/equipment), [items](https://spywarera.com/economy/items), [companies](https://spywarera.com/economy/companies), [military](https://spywarera.com/economy/military) and [strategic resources](https://spywarera.com/economy/sr) remain useful for historical context.

## Additional working public reads

The simulator requested itemTrading.getPrices, gameConfig.getGameConfig, gameConfig.getDates, battle.getBattles and battleRanking.getRanking, plus the following six procedures absent from the documentation snapshot. These extra procedures could change without warning.

| Procedure | Observed input | Result and Fieldbook use |
| --- | --- | --- |
| gameStat.getEquipmentAvgByCode | itemCode such as helmet4 | One average price in coins. Fieldbook requests 36 codes as a single ordered batch. |
| gameStat.getPpMoneyValue | omitted | Reference value for a production point in Companies. |
| managerOffer.getWageStats | empty object | The allowedRange minimum and maximum are shown in Companies. Payroll remains an input. |
| gameStat.getPpMoneyValueByItem | omitted | Product-level PP reference. Fieldbook computes processing returns from recipes so the cost of materials is explicit. |
| gameStat.getWorldDevelopment | omitted | World development scalar. Observed only. |
| gameConfig.getMaxBountyRate | null | Rate ceiling. Observed only. An active side's own pool and rate determine the Fieldbook display. |

[Example gear request](https://api2.warera.io/trpc/gameStat.getEquipmentAvgByCode?input=%7B%22itemCode%22%3A%22helmet4%22%7D) and [current goods prices](https://api2.warera.io/trpc/itemTrading.getPrices). All 36 prices must be valid together. On error the solver uses the full 17 December sample and labels it. Manual and locked prices are preserved. Averages do not guarantee available stock, durability, a particular roll or a sale price.

## Artwork

The local public/items folder contains 43 unmodified PNGs fetched from WarEra on 17 December. For each basename, the source is https://media.warera.io/images/items/ followed by that filename. Examples include [rifle](https://media.warera.io/images/items/rifle.png), [helmet](https://media.warera.io/images/items/helmet.png) and [steel](https://media.warera.io/images/items/steel.png). Weapons use unique names. Armor uses a shared image per slot, and the game code's numeric suffix determines the rarity styling. These are base items, with no skin matching. The profile and MU avatarUrl fields are restricted to HTTPS images on media.warera.io under /avatars/. Flags use two-letter country codes on [WarEra media](https://media.warera.io/images/flags/in.svg). Missing remote pictures fall back to initials or country text. The player screenshots described below include in-game names and avatars.

The reference map uses public-domain Natural Earth cartography from [world-atlas](https://github.com/topojson/world-atlas) and positions from region.getRegionsObject. Lines show real-world geography. In-game control and opposing sides come from WarEra. No generated scene or invented equipment is included. The image sources are recorded for this local project. Public redistribution rights were not independently established.

## Fieldbook calculations

- **Combat** uses the discrete search in src/solver.js. It enumerates allowed six-slot tier combinations with representative rolls, skips dominated equivalent armor pairs, and compares allowed ammunition and non-dominated meal mixes. It keeps the largest expected damage satisfying the savings target after replacement costs. For a locked kit it uses the exact entered rolls and quotes. Real hit rolls, durability loss, healing and payouts can vary.
- **One-slot comparisons** change only one piece, keeping the other five rolls and costs. Food and ammo are re-optimized under the same self-funded budget. The comparison deliberately tests all rarities beyond the automatic tier cap. An explicit selection locks the proposed kit. Mid is the floor of the range midpoint.
- **Skills** use a local search over upgrades and optional reallocations. It rechecks equipment and then spends eligible free Mastery points, respecting locks. It can miss the global optimum. The optional SP reset excludes reset costs.
- **Budget** uses expected damage × eligible fraction × coins per million / 1,000,000, capped by personal limits and, for open bounties, the available pool. Self-funded, bounty, MU and stress estimates stay separate. The stress case cuts income and raises replacement and supply prices by 20%. Loot never finances the core scenarios.
- **Companies** use 24 PP per engine level per day, confirmed for levels 1–7 in gameConfig.getGameConfig, plus manually supplied extra and employee PP. Processing return per PP equals (sale price − input quantity × input price) / recipe PP. Daily net equals PP × processing return − payroll. Each proposed switch ranks the difference at unchanged PP and payroll. Payback equals one-time cost divided by positive daily gain. Check regional and staff bonuses, demand, inventory limits and downtime before acting. Imported companies need manual review. The model does not infer private wages.
- **History** is a maximum of 144 local samples. A refresh within ten minutes replaces the most recent point. No sales volume, fabricated trend or retrospective global price history is implied.

## Documented game API inventory

The [official documentation](https://api2.warera.io/docs/) lists 39 procedures in the schema checked on 17 December. The documentation specifies GET despite POST labels. Append a procedure name to https://api2.warera.io/trpc/ and send URI-encoded JSON as the input parameter when needed. Read result.data. Batch requests use comma-separated procedures, batch=1 and indexed input objects. Access can vary by procedure. The transaction read previously required authorization. Fieldbook uses no token and limits requests in src/api.js. A trailing question mark marks an optional input in the published schema.

| Procedure | Inputs |
| --- | --- |
| company.getById | companyId |
| company.getCompanies | userId?, perPage?, cursor? |
| country.getCountryById | countryId |
| country.getAllCountries | — |
| event.getEventsPaginated | limit?, cursor?, countryId?, eventTypes? |
| government.getByCountryId | countryId |
| region.getById | regionId |
| region.getRegionsObject | — |
| battle.getById | battleId |
| battle.getLiveBattleData | battleId, roundNumber? |
| battle.getBattles | isActive?, limit?, cursor?, direction?, filter?, defenderRegionId?, warId?, countryId?, allianceId? |
| round.getById | roundId |
| round.getLastHits | roundId |
| battleRanking.getRanking | battleId?, roundId?, warId?, dataType, type, side, limit?, cursor? |
| itemTrading.getPrices | — |
| tradingOrder.getTopOrders | itemCode, limit? |
| itemOffer.getById | itemOfferId |
| ranking.getRanking | rankingType |
| ranking.getRankingPage | rankingType, cursor?, limit?, countryId?, muId? |
| ranking.getRankingAround | rankingType, entityId, countryId?, muId? |
| search.searchAnything | searchText |
| gameConfig.getDates | — |
| gameConfig.getGameConfig | — |
| user.getUserLite | userId |
| user.getUsersByCountry | countryId, limit?, cursor? |
| user.getUserById | userId |
| article.getArticleById | articleId |
| article.getArticleLiteById | articleId |
| article.getArticlesPaginated | type, limit?, cursor?, userId?, categories?, languages?, positiveScoreOnly? |
| poll.getPoll | pollId |
| poll.getPollVoters | pollId, optionId, limit?, cursor? |
| mu.getById | muId |
| mu.getManyPaginated | limit?, cursor?, memberId?, userId?, search? |
| transaction.getPaginatedTransactions | limit?, cursor?, userId?, muId?, countryId?, partyId?, itemCode?, transactionType? |
| upgrade.getUpgradeByTypeAndEntity | upgradeType, regionId?, companyId?, muId? |
| battleOrder.getByBattle | battleId, side |
| battleLootSummary.getByBattleAndUser | battleId, userId |
| inventory.fetchCurrentEquipment | userId |
| mercenaryContractAuction.getPaginatedAuctions | countryId?, battleId?, status?, cursor?, limit? |

## Starter path and game screenshots · 20 December 2026

The optional scripts/encode-dec20.mjs importer records the timestamps and crop regions of 11 local game screenshots from 20 December. Pass the original screenshot directory as its only argument from website/. It uses cwebp and outputs public/screens/dec-20-*.webp. The examples cover the world and regional maps, order priorities, defense orders, inventory, equipment durability, workers, companies, wealth, strategic resources and government contacts. The reader labels these examples with the capture date. Account values, player names, avatars and orders are historical examples. Review privacy and redistribution before release. The chat panels are excluded from the new crops.

The opening panorama reuses the Battles banner from 18 December. The five starter illustrations use the existing pickaxe, case1, bread, helmet and tank item images. These identify chapters. They do not prescribe a starter kit. The shield is a Fieldbook navigation mark. No game balance data, calculator inputs or live feeds changed in this pass.

## In-guide checks and user screenshots · 18 December 2026

All 23 supplied PNGs contribute to 30 local WebP panels, map views and cover strips prefixed with dec-. The optional importer in scripts/encode-screens.mjs takes a folder containing the originals and uses cwebp to extract the regions. Chat is limited to the channel selector. The party description and invite are excluded. Names, avatars and example account values are visible elsewhere. The highlights and the interactive map markers use screen-relative coordinates. All captures show examples, with no automatic updates.

On 18 December the [public configuration](https://api2.warera.io/trpc/gameConfig.getGameConfig) matched the 20 stored production recipes and the stat ranges for all 36 equipment codes. The [game site](https://warera.io/en) showed 0.28.6-beta.4. The latest official articles returned by the API included the 12 December App Store notice and the [Mastery update](https://warera.io/en/articles/v0-28-6-prestige-mastery-39d441). The original articles, historical prices and planner test cases retain their dates.

Check now uses ten public reads across the handbook. The calls are gameConfig.getGameConfig, gameConfig.getDates, itemTrading.getPrices, tradingOrder.getTopOrders, battle.getBattles, gameStat.getPpMoneyValue, managerOffer.getWageStats, country.getAllCountries, region.getRegionsObject and article.getArticlesPaginated. Each button loads one or two of these. The timer records when the response arrived. The game can cache its own data. Orders use up to eight offers on the opposite side, best price first. Unfilled amounts are shown separately. Production compares the ingredient-adjusted return per processing point. The bounty check filters out empty and pending pools. India uses the current controller for holdings and the initial controller for home regions.

The reader links to [SpyWarEra](https://spywarera.com/economy) for company and market comparisons, [Intel](https://intel.warera.wiki/economy) for growth planning, [Arcana Era](https://arcana.warera.wiki/) for employees and company upgrades, and the [simulator](https://war-era.vercel.app/combat) for build comparisons. Their outputs are independent estimates. Guide data comes directly from the game.

## Guide screenshots · 18 December 2026

The [WarEra homepage](https://warera.io/en) displayed 0.28.6-beta.4 when checked. Its promotional captures have no individual build numbers. Other captures come from public articles via article.getArticlesPaginated. They illustrate menus and example accounts. Check the actual game for prices, availability and rules. The older files listed below are full frames encoded in WebP. Guide thumbnails and highlights use CSS. Confirm redistribution rights before publishing.

| Screen | Source | Original |
| --- | --- | --- |
| world | [WarEra](https://warera.io/en) | [Image](https://warera.io/images/screensv4/world.png) |
| laws | [WarEra](https://warera.io/en) | [Image](https://warera.io/images/screensv4/laws.png) |
| battle | [WarEra](https://warera.io/en) | [Image](https://warera.io/images/screensv4/battle.png) |
| military-unit | [WarEra](https://warera.io/en) | [Image](https://warera.io/images/screensv4/military-unit.png) |
| market | [WarEra](https://warera.io/en) | [Image](https://warera.io/images/screensv4/market.png) |
| companies | [WarEra](https://warera.io/en) | [Image](https://warera.io/images/screensv4/companies.png) |
| rankings | [WarEra](https://warera.io/en) | [Image](https://warera.io/images/screensv4/rankings.png) |
| profile | [WarEra](https://warera.io/en) | [Image](https://warera.io/images/screensv4/profile.png) |
| missions | [2026-12-16 · Fastest Way to Level 25 (New Player Guide)](https://app.warera.io/article/6b21e70cfdbe937962563126) | [Image](https://i.postimg.cc/WbHQ98zp/IMG-20261215-231648-845.jpg) |
| milestones | [2026-12-16 · Fastest Way to Level 25 (New Player Guide)](https://app.warera.io/article/6b21e70cfdbe937962563126) | [Image](https://i.postimg.cc/FFJWrvH9/IMG-20261215-231853-559.jpg) |
| skills | [2026-12-16 · Fastest Way to Level 25 (New Player Guide)](https://app.warera.io/article/6b21e70cfdbe937962563126) | [Image](https://i.postimg.cc/6qsh27pJ/IMG-20261215-231915-177.jpg) |
| production | [2026-12-16 · Fastest Way to Level 25 (New Player Guide)](https://app.warera.io/article/6b21e70cfdbe937962563126) | [Image](https://i.postimg.cc/rwhCGZwC/IMG-20261215-231959-117.jpg) |
| battles | [2026-12-16 · Fastest Way to Level 25 (New Player Guide)](https://app.warera.io/article/6b21e70cfdbe937962563126) | [Image](https://i.postimg.cc/13TV5ktN/IMG-20261215-232147-755.jpg) |
| round | [2026-12-16 · Fastest Way to Level 25 (New Player Guide)](https://app.warera.io/article/6b21e70cfdbe937962563126) | [Image](https://i.postimg.cc/j5YWyyPp/IMG-20261215-232157-762.jpg) |
| country | [2026-12-08 · Guide for new players------دليل اللاعبين الجدد](https://app.warera.io/article/6b17e00cc1b0d692311d5e04) | [Image](https://media.warera.io/article-images/8dda76bd-c68c-4ed5-b8dc-5a1d5996c9d2-1796712428290.png) |
| economic | [2026-12-08 · Guide for new players------دليل اللاعبين الجدد](https://app.warera.io/article/6b17e00cc1b0d692311d5e04) | [Image](https://media.warera.io/article-images/20ea4f6b-0b41-4ce8-b4fc-936efdd09a63-1796714519701.png) |
| factory | [2026-12-08 · Guide for new players------دليل اللاعبين الجدد](https://app.warera.io/article/6b17e00cc1b0d692311d5e04) | [Image](https://i.imgur.com/PTtevYk.png) |
| tools | [2026-12-08 · Guide for new players------دليل اللاعبين الجدد](https://app.warera.io/article/6b17e00cc1b0d692311d5e04) | [Image](https://i.imgur.com/Cnsw1rk.png) |
| snowflakes | [2026-12-03 · Christmas Event Full Breakdown and Pack Costs (Don't Waste Your Snowflakes!)](https://app.warera.io/article/6b11b69f5a41345b3cbaa749) | [Image](https://i.postimg.cc/NF6k4qfn/Screenshot-2026-12-03-19-19-00-08-40deb401b9ffe8e1df2f1cc5ba480b12.jpg) |
| holiday | [2026-12-03 · Christmas Event Full Breakdown and Pack Costs (Don't Waste Your Snowflakes!)](https://app.warera.io/article/6b11b69f5a41345b3cbaa749) | [Image](https://i.postimg.cc/7hKybc8R/Screenshot-2026-12-01-13-02-49-42-40deb401b9ffe8e1df2f1cc5ba480b12.jpg) |
| recruit | [2026-12-08 · Guide for new players------دليل اللاعبين الجدد](https://app.warera.io/article/6b17e00cc1b0d692311d5e04) | [Image](https://i.imgur.com/1iwuNEg.png) |

## Rookie desk and dashboard · 20 December 2026

The source for the questions is the owner's INFO.md review of [WarEra India rookie chat](https://discord.com/channels/1371015178610802809/1484936242603753542) and the [Academy index](https://discord.com/channels/1371015178610802809/1446912826617761888), 30 Nov–20 Dec 2026. The review describes 390 loaded messages and 283 overlapping search entries. Roughly 50 coded requests included 21 economy, 17 warfare and 12 other requests. These counts describe a targeted sample. They are neither an exhaustive census nor evidence of game mechanics. No Discord export or participant record is bundled. The 33 editorial answers combine related questions. Source links are in their companion chapters. The English search index also recognizes selected romanized Hindi search terms.

The site uses standard GETs on the [WarEra API](https://api2.warera.io/docs/). A public check on 20 Dec found the following.

| Data | Handling |
| --- | --- |
| user.getUserById | stats.wealth.money is the cash component. total includes cash, companies, items, equipments and weapons. Private historical wealth is [described in the official ranking notes](https://warera.io/en/articles/v0-28-3-beta-mu-types-league-b10133). The local opt-in stores only these six values, UTC date and read time, keyed by player ID. The separate watchlist saves a name for easy return. No server collection, inferred dates or retrospective transaction reconstruction. |
| rankingSnapshot.getHistory | An additional, undocumented read worked without a token for entityId, rankingType userDamages and range 30d. [Community schema](https://wareraprojects.github.io/api-client-py/reference/resource-ranking_snapshot/). The chart subtracts adjacent cumulative values for the last seven completed UTC dates. It omits missing or decreasing pairs from the average. The weekly ranking has its own window. |
| inventory.fetchCurrentEquipment | The same validated profile and roll parser as the planner supplies the damage model. A burst uses one full health bar without meals. Daily potential maximizes expected damage with the chosen ammo ceiling, full wear, available regeneration and meals before budget constraints. Funded damage uses entered daily net minus savings. No assumed payment. The recent average may reflect different gear, bonuses, activity or orders. |
| company.getCompanies and company.getById | Up to 12 identifiable products and engines. Confirm active slots. Extra work and employee PP plus operating costs are user inputs. The dashboard reads no private wages or employee records. Annualized projections and settled sales are outside this model. |
| employee.getCompanyEstimate, employee.getCompanyRoster, work.getStatsByCompany, work.getStatsByUserId and transaction.getPaginatedTransactions | Returned HTTP 401 on anonymous checks. The client only calls the transaction endpoint through the optional one-time flow documented above. No assumptions about what a particular token or subscription would unlock. |
| gameConfig.getGameConfig | [Official configuration](https://api2.warera.io/trpc/gameConfig.getGameConfig) lists 24 base PP/day per AE level up to 7 and steel steps of 20, 40, 80, 160, 320, 640. A new company after the starter uses 50 concrete per ordinal number. [Community comparison](https://warera.io/en/articles/developing-your-first-companies-as-a-beginner-new-company-vs-ae-9e35d2). Payback uses the marginal 24 points at the selected product's ingredient-adjusted margin. It excludes construction time, construction points, staff changes and bonuses. A non-positive return has no payback. |

The buy-or-produce comparison values equal PP budgets. Buying inputs uses (sale − quantity × ingredient price) / processing PP. Producing everything uses sale / (processing PP + quantity × raw PP). Both assume divisible batches over time and exclude wages, fees and slippage. The market-sensitive inline tools start with a dated example and allow a fresh [market price check](https://api2.warera.io/trpc/itemTrading.getPrices). Dashboard goods and gear use the main feed, with separate timestamps.


## Checklist and calculators · 20 December 2026

The 17 actions use the existing chapter walkthroughs and their screenshot sources. The helmet, elite case and bread in the opening illustration use the original local WarEra PNGs. The contour pattern is decorative. Guide source lists are filtered for the player interface. Technical references remain in the original notes and this document.

The first-batch calculator uses the eleven one-ingredient recipes in src/seeds.js. It takes the smaller of two whole counts, available points divided by processing points per unit, and available stock divided by ingredient units per unit. Remaining stock and points determine shortages for the next item. The optional market check multiplies output and used ingredients by the latest reference prices separately. These values exclude tax, fees, labor and other costs. Actual order quantities and prices can differ. The bounty calculator’s shortfall is max(0, target − income − estimated payment + combat cost).

Live intel uses the existing read-only feeds, ranks battles by combined current-round damage and shows funded sides past their start time. Each rate is in coins per million. The checklist and FAQ require no game requests to read.
