# Contributing to WarEra Fieldbook

Translations, corrections, bug reports and code changes are welcome. A single guide is a useful first contribution. If you want to coordinate, [check open translations](https://github.com/ocegik/warera-fieldbook/issues?q=is%3Aissue%20is%3Aopen%20label%3Atranslation) or [start a translation issue](https://github.com/ocegik/warera-fieldbook/issues/new?template=translation.md).

## Translate a guide

You can do this entirely on GitHub.

1. Choose a chapter from the [English guide list](#english-guides). Open its file, select **Code** and copy the raw Markdown, including the heading.
2. [Fork the repository](https://github.com/ocegik/warera-fieldbook/fork). In your fork, open **Add file → Create new file** at the repository root. To improve an existing translation, open its file and click the pencil instead.
3. Use the path `src/guides/<language>/<number>.md`. Keep the English filename. For example, use `src/guides/es/9.md` for Spanish, `src/guides/hi/9.md` for Hindi or `src/guides/pt-BR/9.md` for Brazilian Portuguese. Use an existing language folder where possible.
4. Paste the Markdown and translate the title, paragraphs, headings, table text and link labels. Use **Preview** to check the formatting.
5. Select **Commit changes**, then **Contribute → Open pull request** in your fork. Choose `ocegik/warera-fieldbook` and `main` as the destination. Mention the language and chapter number, and flag any terms a second speaker should review.

### What to keep

- Keep the first line as `# Translated title`, followed by a blank line, an introductory paragraph, another blank line and the rest of the guide. Keep the `##` section headings.
- Preserve all link destinations, chapter numbers, amounts, formulas, table separators and units. Translate link labels inside the square brackets.
- Keep markers like `[[supplyPlan]]` exactly as written, each on its own line with a blank line on both sides. These insert interactive tools.
- Use Markdown. Leave out embedded HTML, scripts, private account information and screenshots. Keep in-game terms recognizable so readers can find the right buttons.

The reader discovers translated files at build time. No registration or code edits are needed. The language selector appears beside **Written guide** when a second language is available. A merged translation appears on the live site after the next deployment.

## Improve an interface translation

The [interface catalogs](src/i18n/) use English messages as keys. Update the translated value, keeping all placeholders such as `{0}` and `{item}`. For a new message, include the same key in every catalog (ar.json, de.json, es.json, fr.json, it.json and tr.json). Use plain text without HTML. The browser tests check live switching, stored language preferences, search and calculator values.

## English guides

| Chapter | English Markdown |
| ---: | --- |
| 1 | [Stay in War Mode and finish ahead](src/guides/en/1.md) |
| 2 | [Low-company builds from level 10 to 70](src/guides/en/2.md) |
| 3 | [Find your highest affordable damage](src/guides/en/3.md) |
| 4 | [Open bounties and the 50-per-million test](src/guides/en/4.md) |
| 5 | [Mercenary contracts for fighters and commanders](src/guides/en/5.md) |
| 6 | [Push damage while keeping a profit](src/guides/en/6.md) |
| 7 | [Check your daily wealth and reserve](src/guides/en/7.md) |
| 8 | [Run Polko14, Intel and the combat simulator](src/guides/en/8.md) |
| 9 | [Your first session](src/guides/en/9.md) |
| 10 | [Unlocks, gifts and account rules](src/guides/en/10.md) |
| 11 | [XP without wasted clicks](src/guides/en/11.md) |
| 12 | [Daily routine and December event](src/guides/en/12.md) |
| 13 | [Plan your skills before a reset](src/guides/en/13.md) |
| 14 | [The level 26–50 chart, tested](src/guides/en/14.md) |
| 15 | [Engine, storage or another company?](src/guides/en/15.md) |
| 16 | [Every recipe and the price of one PP](src/guides/en/16.md) |
| 17 | [Recruiting, training and manager jobs](src/guides/en/17.md) |
| 18 | [Hammers, tool scraps and the old Mythic rule](src/guides/en/18.md) |
| 19 | [Market orders, cases and crafting](src/guides/en/19.md) |
| 20 | [What one shot really does](src/guides/en/20.md) |
| 21 | [Loadouts, food and the pill clock](src/guides/en/21.md) |
| 22 | [Battle timing, ground and orders](src/guides/en/22.md) |
| 23 | [Military Units, leagues and tournaments](src/guides/en/23.md) |
| 24 | [Elections, parties and passing laws](src/guides/en/24.md) |
| 25 | [Government choices and the national budget](src/guides/en/25.md) |
| 26 | [Regions, buildings and revolts](src/guides/en/26.md) |
| 27 | [Strategic resources and alliance decisions](src/guides/en/27.md) |
| 28 | [Quick fixes, glossary and update log](src/guides/en/28.md) |
| 29 | [Your first four companies](src/guides/en/29.md) |
| 30 | [How many hits can I afford?](src/guides/en/30.md) |
| 31 | [Where did my coins go?](src/guides/en/31.md) |
| 32 | [Fund a kit from company output](src/guides/en/32.md) |
| 33 | [Will the bounty cover my costs?](src/guides/en/33.md) |
| 34 | [Spend your next Mastery point](src/guides/en/34.md) |
| 35 | [Which worker earns the next slot?](src/guides/en/35.md) |
| 36 | [Are three more Armor points worth buying?](src/guides/en/36.md) |
| 37 | [Four skill points, three different builds](src/guides/en/37.md) |
| 38 | [Why does the battle show a different bonus?](src/guides/en/38.md) |
| 39 | [Buy the last 22 concrete or make them?](src/guides/en/39.md) |
| 40 | [Should your unit chase first place?](src/guides/en/40.md) |

## Check a change locally

For a browser-only translation, a Markdown preview is enough to submit a pull request. To test the reader or change code, install Node.js 22.14 or later and run these commands from your clone.

```sh
npm ci
npm test
npm run build
npm run dev -- --host 127.0.0.1 --port 5245
```

Visit [chapter 9](http://127.0.0.1:5245/#guide/9) or replace the number with the one you changed. Switch languages, check the headings, links and tables, and try a narrow screen. For additional Chrome tests, see [browser regression](README.md#browser-regression).

## Report bugs or improve code

Include steps to reproduce a bug, the page URL and what you expected. For game rule or formula changes, link the source and give a small worked example. Keep pull requests focused and add a test for behavior changes. Remove keys, player details and private messages from reports. No account or secret is required to run the app.

Only submit work you have permission to share. Original contributions are provided under the [MIT License](LICENSE). See [third-party credits](README.md#license-and-attribution) for material outside that license.
