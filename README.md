# WarEra Fieldbook

[Open the Fieldbook](https://ocegik.warera.tools/) · [Translate a guide](CONTRIBUTING.md#translate-a-guide) · [Report an issue](https://github.com/ocegik/warera-fieldbook/issues/new/choose)

An independent community handbook for WarEra players. Learn the game through 40 illustrated guides, plan company production, compare combat builds and track progress in your browser. The project started in the WarEra India community.

## Help translate the Fieldbook

You can contribute a single chapter from your browser. Pick a file from the [English guides](src/guides/en/), copy it into a folder for your language and open a pull request. For example, a French translation of [Your first session](src/guides/en/9.md) belongs in `src/guides/fr/9.md`.

Use the language menu in the header to switch between English, Spanish, French, German, Turkish, Arabic and Italian. It updates the interface and selects the matching edition of all 40 guides. The reader also lets you choose a different language for written chapters.

Thanks to [Yiğithan (@ygthnkrsln)](https://github.com/ygthnkrsln) for translating the interface and the first 34 chapters into Turkish. To read only the chapters in Turkish, choose **Türkçe** beside **Written guide**. Both choices are saved on the device. Missing translations fall back to English. The original game captures and live player content remain unchanged.

The Spanish, French, German, Arabic and Italian translations are machine-assisted and partially reviewed. Please report unclear game terminology or edit the chapter directly. Interface messages live in [src/i18n](src/i18n/). The translation pass for these languages used local Argos Translate models, including OPUS-MT by Jörg Tiedemann and Santhosh Thottingal. No player data or API keys are sent to a translation service. Run the language checks with the other Chrome tests using `npm run test:browser`.

[How to contribute](CONTRIBUTING.md) · [Browse open translations](https://github.com/ocegik/warera-fieldbook/issues?q=is%3Aissue%20is%3Aopen%20label%3Atranslation) · [Run locally](#start-locally) · [API and methods](API-AND-METHODS.md)

## Explore the Fieldbook

Explore the [player tools](https://ocegik.warera.tools/#ops) for damage, battles, skills and production. See the [player tools guide](PLAYER-TOOLS.md) for examples.

Start with the [rookie tour](https://ocegik.warera.tools/#rookie), the [checklist](https://ocegik.warera.tools/#checklist) or the [guide library](https://ocegik.warera.tools/#guides/All). For live data, see [battles and prices](https://ocegik.warera.tools/#intel) or [look up a player](https://ocegik.warera.tools/#players).

## Illustrated articles · 28 December 2026

- [Which worker earns the next slot?](src/guides/en/35.md) compares three real candidate cards and checks the arithmetic behind a player’s 250-coin target.
- [Are three more Armor points worth buying?](src/guides/en/36.md) compares DESU’s observed results with the continuous model.
- [Four skill points, three different builds](src/guides/en/37.md) compares Attack, Loot chance and Production at equal cost.
- [Why does the battle show a different bonus?](src/guides/en/38.md) separates order positions, penalties and cooldowns.
- [Buy the last 22 concrete or make them?](src/guides/en/39.md) prices a partial fill and keeps a payroll reserve.
- [Should your unit chase first place?](src/guides/en/40.md) compares the promotion line and member shares.

Chapters 35–40 have machine-assisted Spanish, French, German, Turkish, Arabic and Italian editions. Native-speaker review is welcome. Each chapter includes credited sources and a public data check.

## Level guides and daily wealth

[Level guides](https://ocegik.warera.tools/#levels) open the next checkpoint for a saved profile. Pick levels 5, 7, 10, 15, 20, 50 or 70, work through mission examples and calculate stock and PP for an unattended engine. Early XP targets are editable estimates. [Daily wealth](https://ocegik.warera.tools/#log) compares today with the exact UTC date 1, 7 or 30 days earlier. Save a single manual total to start. Profile readings take priority and can include cash and assets. Manual totals and opt-in readings are kept separately for up to 90 dates each. Visits and refreshes supply the readings. There is no background collection.

The optional [transactions view](https://ocegik.warera.tools/#log/activity) sends one API key directly to WarEra for up to 20 entries. The key is cleared on submission. Only the public profile shortcut and optional wealth history are stored for tracking. Avoid entering passwords or game session credentials.

## Plan a day of combat

- [Pick a window](src/guides/en/30.md) and enter income after expenses. **Auto supplies** selects food and ammunition for the current kit, skills and pill. **Optimize** can also change the kit and ranks.
- [Compare balances](src/guides/en/31.md) to see what changed in cash and assets.
- [Estimate the budget](src/guides/en/32.md) using either fixed net income or work plus engine output. Select a product to use the current processing margin. Typing a manual margin unlinks it. The optional company review in Combat and Planner applies a fixed amount after the costs you enter.
- [Check battle pay](src/guides/en/33.md) by choosing a funded side. Recheck the pool in game and enter eligible damage and a personal cap. A refresh leaves copied terms in place until you select a side again.
- [Evaluate Mastery](src/guides/en/34.md) with gear and budget held constant.

Run `npm run check:rules` for a public configuration comparison and `npm run check:examples` for the offline tables in chapters 3 and 6. To recalculate those tables use `node scripts/guide-examples.mjs --write` and review surrounding prose and examples.

## Combat simulator

Open [Combat](https://ocegik.warera.tools/#combat) to try a level 32 example or load public gear, skills and rank. Edit the six equipment pieces, compare Burst, 8 hours and Daily, and check Now when current HP and hunger are available. The chart shows 5,000 damage trials at the selected attempt count. Use **Builds** to save locally or **Pin build** for a temporary comparison.

Select **War builds** for two, three or four companies. Try **Estimate from work & engines** to link income to actual work and engine assumptions. **Compare** beside Full set prices all six rarities under the same budget. Tap a weapon for attack and critical chance, the median and last sale, or an offer ID. The included 72-hour sales snapshot is dated. Run `npm run refresh:rolls` and rebuild to update it. Tapping the rank opens lifetime damage. The Daily limit keeps the selected ammo and fits whole meals and hits under the spending cap.

Enter net income after wages and inputs or transfer a reviewed estimate from [Companies](https://ocegik.warera.tools/#economy). Choose **Optimize** to search for damage or expected cases at four spending limits. The search reserves replacement costs and excludes bounty and loot income. Select a plan to apply the corresponding savings floor. Review [battle sides](https://ocegik.warera.tools/#battles) for this build or transfer it to the [build planner](https://ocegik.warera.tools/#planner) for separate payment scenarios. [Countries](https://ocegik.warera.tools/#world) compares gross daily revenue across countries and alliance members.

See [methods and reference research](API-AND-METHODS.md). The simulator has its own named saves. Importing a profile sets income to zero pending your estimate. Edited skills stay in the simulator tab until you save them or copy them to the planner.

## New player guide

Play [Ocegik’s beginner guide](https://youtu.be/SsVOYuOkDQY) between the map tour and practice zone on the [welcome page](https://ocegik.warera.tools/#rookie). The **Watch video guide** shortcut at the top starts the same inline player. The thumbnail is served locally. YouTube loads only on play and stops when you close the player or leave the page.

Open [Survive your first day](https://ocegik.warera.tools/#first-day) or select **First day guide** on the welcome page. The eight short steps cover country chat, hourly recovery, missions, limestone, concrete and economy skills. Select **Do’s & don’ts** to skip to the summary. Use the arrow keys or the on-screen buttons to move between steps. **Exit** returns to Start here. The expand button uses the browser’s full-screen mode when available.

[Your first four companies](https://ocegik.warera.tools/#guide/29) is a seven-step walkthrough and companion to [HiThere’s article](https://app.warera.io/article/6b25f710a050ad744f9d5cc6). Choose **Written guide** to jump past the screenshots. [Plan supplies](https://ocegik.warera.tools/#guide/29/supplies) calculates missing materials and production points for a break room or company. Inventory values only last while that chapter remains open. **Check now** reads the mission calendar and shows the next resets in the browser’s time zone.

## My player and unit

Select **Save player** in the header (person icon on phones). Find your public name or paste a WarEra profile link or ID. You can also choose a player from your watchlist. The saved profile is a shortcut on this device. You can switch or remove it from the same menu. No WarEra login is needed.

- A saved player refreshes when the page loads. The menu has a manual refresh. The status bars use the latest public reading. The practice zone always uses examples.
- The player’s military unit follows profile changes. A manually pinned MU takes priority. Unpinning a linked MU keeps it off on reload. Choose **Follow player’s MU** to restore the link.
- The damage calculator, skill chart, first batch and build planner use available public fields within their supported ranges. The batch tool can switch between eligible companies. Verify inventory separately. The planner imports into an untouched example and offers a separate, optional company estimate. Check the selected companies, wages, uptime and net income before relying on the result.
- Your dashboard, MU orders, country and guide shortcuts are available from the player menu or the matching section. Balance tracking remains opt-in per player. Removing your saved profile leaves existing watchlist entries, progress, balance history and saved builds alone.

## Start locally

Use Node.js 22.14+ and npm. Run these commands in the directory containing this file.

```sh
npm ci
npm test
npm run dev -- --host 127.0.0.1 --port 5245
```

Open http://127.0.0.1:5245/ or the actual address Vite prints. A previous dev server may still be running. For the production build run `npm run build` followed by `npm start`. The Node static server defaults to localhost port 4173. Optional HOST and PORT control binding. No environment secrets are required.

## Browser regression

With Google Chrome installed and a local production preview running, use `npm run test:browser`. It defaults to http://127.0.0.1:4173/ and accepts `FIELDBOOK_URL=http://127.0.0.1:4259/` for an existing preview. The test uses an isolated Chrome profile and blocks requests to WarEra. It checks tour navigation and mobile crops, practice feedback, written-guide links, the four chapters, checklist resume, reset, return links, the first-batch and bounty calculators, unavailable live data, the starter lessons, all 40 walkthroughs, guide search and saved progress, snapshot calculations, layout, gear ranges, result pins, saved builds and draft persistence. It still requires a running local server. It also runs the dashboard fixture in tests/dashboard.mjs to check local tracking, gear and company imports. The tests/progress.mjs fixture covers checkpoints, roll-specific offers, company presets, daily limits, transfer and private request isolation. The separate tests/account.mjs fixture covers saved players, automatic MU selection, imports, manual edits and removal. The tests/combat.mjs fixture covers mobile tabs, rank edits, equipment, the optimizer, local saves, connected budgets, battle projections and alliance income.

## Hosting

Vercel can build this as Vite using Node, `npm run build` and output directory `dist`. Select this project folder as the root. Hash routes need no server rewrite. The optional Node server is only for serving a built copy outside Vercel. The frontend calls WarEra directly. No database, server-side API or scheduled sync exists yet. Recheck production CORS and the hosting environment's outbound policy after deployment. Keep credentials out of the build, analytics and public API cache.

## Code map

| Location | Responsibility |
| --- | --- |
| index.html, src/app.js, src/common.js | Navigation, search, legacy tools, local builds and shared UI |
| src/styles/ | Base styles, shared theme, planner and role sections |
| src/desks/ | Six role entry points, people, diplomacy, unit data and writing tools |
| src/dashboard/map.js | Battle radar from WarEra positions and Natural Earth geography |
| src/combat/, src/styles/combat.css | Loadout editor, damage trials, daily spending limits and optimizer worker |
| src/planner.js, src/planner/ | Input state, import checks, scenario views, roll ranges and pinned result |
| src/data/equipment.json | Official dynamic stat ranges for 36 item codes with config timestamp and source |
| src/solver.js, src/search.js, src/compute.worker.js | Budget search, mixed meals, skill improvements and worker |
| src/api.js, src/feeds.js | Read-only requests, caching, request budget, snapshot prices and feed refresh |
| src/calculators.js | Standalone calculators |
| src/rookie/supply.js, src/styles/reading.css | Chapter 29 supply calculator, reader shortcuts, guide cards and illustrations |
| src/rookie/training.js, src/styles/training.css | Welcome, seven map controls, practice challenges, reading links and player menu styles |
| src/account.js, src/personal.js | Player selection, automatic or pinned military unit, public calculator inputs and unit order counts |
| src/rookie/checklist.js, batch.js, model.js | Checkpoints, links back from guides, production batch sizes and estimated market value |
| src/styles/edition.css, public/contours.svg | Responsive navigation, checklist, shared theme and decorative contour lines |
| src/rookie/questions.js, hub.js, tools.js | FAQ index, highlighted screenshot links and eight inline calculators |
| src/rookie/dashboard.js, model.js | Local balance readings, damage history, current-kit model and company projections |
| src/handbook.js, src/styles/starter.css, src/guide-topics.js, src/guide-screens.js, src/screen-view.js, public/screens/ | Starter path, guide library, searchable chapters, highlighted game controls and local screenshots |
| src/guide-data.js, src/market.js | Optional public data checks, specialist links and order estimates |
| src/guides/, src/guides.js, src/guide-text.js | Markdown chapters, translation discovery and language names |
| src/guides.json, src/seeds.js | Chapter metadata, source links, checkpoints, prices and recipes |
| tests/ | Node tests for planner and role logic plus optional Chrome regression |
| public/mark.svg | Site brand mark. public/items/ holds 43 genuine WarEra images. src/media.js resolves icons, flags and public avatars. |

Keep generated dist/ and node_modules/ separate from source edits.

## Data and limits

[Official API documentation](https://api2.warera.io/docs/) lists the procedures. The docs explicitly use GET despite POST labels in the schema. Base URL is https://api2.warera.io/trpc/ followed by the procedure name. When needed, the input query parameter is URI-encoded JSON. Public reads tested include gameConfig.getGameConfig, gameConfig.getDates, itemTrading.getPrices, tradingOrder.getTopOrders, user.getUserById, inventory.fetchCurrentEquipment, battle.getBattles and mercenaryContractAuction.getPaginatedAuctions. Some procedures require a token, including the transaction query. Observe actual response rate limits. Public API data display is allowed under the [staff clarification](https://app.warera.io/article/6b16d6d6b6d5f27038788560). Avoid scraping the game or automating actions.

With no player saved, guides and the screen tour load without any game requests. A saved player adds a public profile refresh and a unit lookup when applicable. Check now requests just the public data relevant to that chapter, with a UTC check time. The checklist, FAQs and basic calculators also work offline after loading. A saved profile can request public companies for the batch tool. Open Live intel, the market, the planner, the production returns table or a player page to start the main feeds. The batch calculator can request prices separately. Manual sync remains available outside Guides. Prices fall back to a dated example. Sync refreshes core feeds and 36 equipment averages. Manual locked quotes and rule text do not refresh. Local history starts on the visitor's device. Opt in separately on each profile for the latest reading on up to 90 visited UTC dates. Select Stop & clear history to erase that profile’s readings. Removing a saved shortcut is separate. Manual wealth readings, bookmarks, guide completion, guide layout, watchlist, builds, selected country, pinned MU and article draft use localStorage under fieldbook.*. There is no cloud account or shared history.

## Baseline model

Bought levels cost n(n+1)/2 SP. The starter route covers levels 10–70 with two to four active companies. Above level 50 separate Mastery points are allocated in the planner. The reference income uses 192 engine PP plus 20 work clicks at 39 PP, valued at 0.095 per PP, plus a completed 25-coin daily set. The default target is +10 per day. The minimum is 0.01 coins. The general example starts with no contracted or bounty income. The level 50 paid example is explicitly opt-in. Use the player's actual net PP and income. No player earnings are inferred from private data.

The solver uses synced goods and gear prices with labeled snapshot fallbacks. It compares representative rolls, discrete food counts, mixed meals, ammo and equipment using mean combat outcomes. The self-funded scenario never spends projected case or battle receipts. Paid estimates assume coverage and a personal cap. Stress mode reduces income by 20% and increases replacement prices by 20%. The main search optimizes loadouts for the supplied skills. src/search.js and src/compute.worker.js also provide optional local combat skill improvements, one-bar burst, case farming and scenario comparisons. The local skill search can miss better allocations. It tests combat SP moves and then unspent MP against the current kit, preserving economic skills, existing MP, external bonuses and locks. Reset costs are excluded. Pinning a result preserves a single comparison in this tab until cleared or reloaded. Case income is only applied in the optional speculative MU comparison. Model results are estimates and may diverge from actual game rounding, item availability, cooldowns, RNG or future changes.

## License and attribution

The [MIT License](LICENSE) covers original Fieldbook code, documentation, guide text and contributed translations. WarEra trademarks, game data, item artwork in `public/items/`, screenshots in `public/screens/` and other third-party material remain subject to their respective owners’ terms. The MIT license grants no rights to those materials. Check permissions before redistributing them.

The Fieldbook draws on the WarEra India handbook by @DepreciatedAss, community War Mode guides, RealMarijn’s combat analysis, HiThere’s beginner guide and official patch notes. See the sources in each chapter and [artwork notes](API-AND-METHODS.md#artwork). Map geography comes from Natural Earth via world-atlas. Dependencies retain their own licenses.
