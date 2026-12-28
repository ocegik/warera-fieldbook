# Player tools

Open [Tools](https://ocegik.warera.tools/#ops) and use **All tools** to search by name or task. Select the data status to see the last check, failures and refresh option.

Use **Save player** once to load public skills, rank and equipment. You can also start from **Player lookup**, use an example level or bring in your Combat build. If equipment cannot be verified, the calculator labels the empty slots. Add your items before relying on the estimate. The active plan and trial changes last until reload. Named Combat saves and the saved player shortcut remain separate.

## Calculate damage

1. Open **Edit gear**. Choose a full set or select a slot to change its rarity, stats and replacement price. **Reset gear** restores the starting equipment and leaves the other settings alone.
2. Choose **Fight duration**. **Full bars** starts full. **8 hours** adds recovery to a full start. **Daily recovery** uses regenerated bars only. **Current HP** uses imported health and whole hunger slots.
3. **Minimize cost** starts with an editable 100,000 damage target. **Maximize damage** uses a gold budget. Type a value or move the slider. The target stays fixed when you change gear.
4. **Auto** picks the best ammo for the goal. Select an ammo type to compare costs, supplies and attack counts. When that choice becomes unaffordable or falls short, the calculator returns to automatic selection.

Attacks include misses. The calculator uses one ammo type, the cheapest feasible mix of meals and full replacement wear. The damage range covers the middle 80% of 2,500 simulations at the same attack count. Recovery, hit count, equipment availability, sale prices and actual damage may vary.

## Find a front

**Battle finder** uses the current round from the public feed, limited to the first 100 active battles. Search for a country or region, check saved orders, or filter to sides where your expected damage could take the lead. Select a deficit to use it as the target in the damage calculator. The gap is the smallest whole damage amount that would put the side ahead if nobody else hits. Round points and the final outcome can differ.

The pay comparison is a scenario. It starts at 100% eligibility and a 100 G personal cap. Check both under **Bounty terms**. Each side pays at most the smaller of the remaining pool and that cap. **Check bounty** copies the strike and terms into the calculator with zero outside income and zero profit target. Cost rounds up to the cent and expected damage rounds down. Selecting a new side in the calculator resets the eligible percentage to zero. Bounties, contracts and loot never fund the strike automatically.

## Try a skill change

**Skill planner** checks affordable single rank purchases and optional swaps. Economic ranks, gear and the chosen time window stay fixed. Each row reselects supplies under one gold limit. Skill point costs rise by one per rank. Each Mastery rank costs twice the last one. A swap may require a reset in game. Try changes, undo them or send the resulting build to Combat. The simulator has its own supply and daily income settings.

## Fund the plan

**Production** starts with estimated work from a full day of energy recovery and adds the base production of verified active engines when available. It checks up to twelve public companies. With missing company details the estimate uses work alone. The current engines line keeps each engine separate and buys inputs. The table models what the entire PP budget could produce if allocated to a single product, either buying inputs or producing them too. It counts whole batches, with no carry between days.

**Costs & price changes** starts with zero payroll and fixed costs. Enter actual expenses. The default stress test lowers sale prices by 10% and increases purchased input prices by 10%. **Use budget of** takes adjusted profit minus your savings, rounded down to cents, for one strike per day. Review storage, downtime, local bonuses, demand and switching costs before changing companies.

## Other calculators

The batch calculator checks market value when opened. Live rates and patch checks also run when opened. The upgrade calculator fills the steel price. When verified active companies all produce one product with a nonnegative margin, the upgrade and hammer calculators can also fill its value per production point. Choose a product or enter your own values to override these estimates.

## Compare players

Find a player under **Player lookup** and open **Player records & versus**. Search again to compare a second player. Available public rankings appear alongside a forecast for the same gold limit and window. A missing stat is distinct from a zero. Combat projections require verifiable gear and supported levels 10–70. Private data and API keys are unnecessary.

## Development

The entry point is `src/operations/index.js`. Pure calculations live in `model.js`. The views share the existing public WarEra client, simulator, price feeds, equipment art and translations. Run `npm test`, `npm run build` and `npm run test:browser` against a local production preview. See [API and methods](API-AND-METHODS.md) for the underlying data and assumptions.

The [community directory](https://warera.tools/), [Simulator](https://sim.warera.app/), [Intel](https://intel.warera.app/), [SpyWarEra](https://spywarera.com/) and [Toolagen](https://toolagen.warera.tools/) informed the workflow review. Runtime data comes from WarEra.
