import { trade, stamp as rollStamp } from './combat/pricing.js'
import { products } from './rookie/model.js'
import { calculate } from './search.js'
import { menuText, results, resetScenario } from './planner/results.js'
import { item } from './media.js'
import { rollPreset } from './market.js'
import { rollError, limits, codeFor } from './planner/profile.js'
import { $, put, val, fmt, int, esc, tbl, num, fs, check, btn, res, valid } from './common.js'
import { initial } from './seeds.js'
import {
  master,
  masteryCost,
  route,
  total,
  baseOptions,
  stat,
  costs,
  tier,
  guns,
  ammoNames,
  names
} from './solver.js'
import { mountFeeds } from './feeds.js'
const prices = { ...initial }
export let gearCosts = costs
export function setGearCosts(matrix, stamp) {
  const previous = gearCosts
  gearCosts = matrix || costs
  if (!$('lock').checked)
    names.forEach((_, i) => {
      const t = val('gear' + i)
      if (val('quote' + i) === previous[t][i]) $('quote' + i).value = gearCosts[t][i]
    })
  document
    .querySelectorAll('.gearStamp')
    .forEach((n) => (n.textContent = matrix ? 'Gear averages · ' + stamp : 'Gear sample · 17 Dec 2026'))
}
let stamp = '17 Dec 2026 · 11:12 UTC'
const skills = [
  'Energy',
  'Production',
  'Companies',
  'Management',
  'Attack',
  'Precision',
  'Crit chance',
  'Crit damage',
  'Armor',
  'Dodge',
  'Health',
  'Hunger',
  'Loot'
]
const refs =
  'Goods <span class="asof">snapshot · ' +
  stamp +
  '</span> · <span class="gearStamp">Gear sample · 17 Dec 2026</span>'
put(
  'war',
  '<div class="between"><h2>Daily budget</h2><a href="#guide/32" class="accent">How to plan →</a></div><div id="profileNote"></div>' +
    fs([
      ['lv', 'Player level', 26, 10, 70, 1],
      ['n', 'Active companies', 2, 2, 4, 1],
      ['ae', 'All engines · PP/day', 192],
      ['click', 'Work clicks/day', 20, 0, 100, 1],
      ['pp', 'Net coins per PP', 0.095],
      ['reward', 'Mission rewards · G', 25],
      ['extra', 'Net income · G/day', 117.34, -1e6],
      ['goal', 'Keep · G/day', 10, 0.01],
      ['rank', 'Military rank %', 0],
      ['bon', 'Total battle bonus %', 0, -100, 500],
      ['help', 'Extra HP from help', 0, 0, 20],
      ['limit', 'Max meals to buy', 40, 0, 100, 1],
      ['bars', 'Bars used · 0 for auto', 0, 0, 2.4],
      ['mark', 'Gear price scale %', 100, 1, 1000],
      ['tier', 'Highest auto tier', tier, 4],
      ['ammo', 'Highest ammo', ammoNames, 3]
    ]) +
    check('pill', 'Use a pill and fight only in its positive window') +
    check('safe', 'Reserve full non-weapon wear even on dodges', true) +
    check('full', 'Require at least 100% Precision') +
    '<p class="tiny">Auto uses 2.4 daily bars or 1.7 in the pill window. For one full-bar burst enter 1. Enter total engine PP for your real companies. Manual and imported skills stay fixed when level or company count changes.</p>' +
    '<details id="skillPanel"><summary>Skills &amp; Mastery</summary><p>Enter bought levels, then MP bonus ranks. External ranks cover resources or tournaments. For example, Coal level 2 adds two external Precision ranks. Update income manually if your work or Management changes.</p><div id="skillgrid"></div></details>' +
    '<details id="gearPanel"><summary>Gear rolls &amp; replacement prices</summary><p>Changing a stat or tier replaces its quote with the matching 72-hour sale median or the tier average. Sales through ' +
    rollStamp +
    '. Enter offers after editing rolls. Use averages replaces all quotes. These controls lock the kit. Confirm prices before buying.</p>' +
    check('lock', 'Lock all six slots') +
    '<label>Full set<select id="plannerSet"><option value="" selected disabled>Choose rarity</option>' +
    tier.map((t, i) => '<option value="' + i + '">' + t + '</option>').join('') +
    '</select></label><div id="presets"><button data-roll="min">Min</button><button data-roll="mid">Mid</button><button data-roll="max">Max</button><button id="reprice">Use averages</button></div><div id="geargrid"></div></details>' +
    '<details id="payments"><summary>Bounty &amp; MU contract</summary><p>Choose a battle to fill the rate and remaining pool, or enter them below. Check eligibility and set your own payout cap.</p><label>Open bounty<select id="frontQuote"><option>Checking battles…</option></select></label><small id="quoteTime"></small>' +
    fs([
      ['bountyRate', 'G per 1M damage', 0],
      ['bountyShare', 'Eligible damage %', 0, 0, 100],
      ['pool', 'Pool left', 0],
      ['personal', 'Your payout cap · G', 0]
    ]) +
    '<p>MU contract · enter agreed terms</p>' +
    fs([
      ['rateM', 'Effective coins per 1M', 0],
      ['coverPct', 'Eligible damage %', 0, 0, 100],
      ['cap', 'Personal payout cap', 0],
      ['credit', 'Expected case value %', 0, 0, 100]
    ]) +
    '<p class="tiny">Use your net rate after eligibility rules. Bounties have a 3-minute cooldown in the current configuration. Check timing, competing claims and your MU agreement in game. These alternatives never stack. Case credit applies only to the optional speculative comparison.</p></details>' +
    btn('run', 'Show my plan') +
    '<details><summary>Examples &amp; prices</summary><p class="tiny">' +
    refs +
    '</p>' +
    btn('sample', 'Level 50 · paid example') +
    btn('start', 'Reset to level 26') +
    btn('fresh', 'Refresh goods') +
    '<span id="freshinfo"></span></details>' +
    '<div id="answer" aria-live="polite"></div>'
)
let manual = false
export function showPane(tab, scroll = false) {
  $('planner').dataset.pane = tab
  for (const el of document.querySelectorAll('[data-pane-target]'))
    el.setAttribute('aria-pressed', el.dataset.paneTarget === tab)
  if (scroll) window.scrollTo(0, 0)
}
for (const el of document.querySelectorAll('[data-pane-target]'))
  el.onclick = () => showPane(el.dataset.paneTarget, true)
showPane('results')
function editKit(x) {
  showPane('inputs', true)
  if (!x) return
  x.gear.forEach((t, i) => {
    $('gear' + i).value = t
    $('gear' + i).onchange()
    $('stat' + i).value = x.rolls[i]
    $('quote' + i).value = x.prices[i]
  })
  $('guncrit').value = x.rolls[6]
  $('lock').checked = true
  $('gearPanel').open = true
  $('gearPanel').scrollIntoView({ block: 'start' })
  run()
}
function preserveSkills(value = true) {
  manual = value
}
function setSkill() {
  let lv = val('lv'),
    n = val('n')
  if (!Number.isInteger(lv) || !Number.isInteger(n) || lv < 10 || lv > 70 || n < 2 || n > 4) return
  let mp = master(lv)
  put(
    'skillgrid',
    tbl(
      ['Skill', 'SP rank', 'MP rank', 'Extra', 'Keep'],
      route(lv, n).map((x, j) => [
        skills[j],
        num('s' + j, x, 0, 10, 1, skills[j] + ' bought'),
        num('mp' + j, mp[j], 0, 4, 1, skills[j] + ' mastery'),
        num('ex' + j, 0, 0, 10, 1, skills[j] + ' external'),
        j < 4 ? 'Fixed' : '<input aria-label="Keep ' + skills[j] + '" type="checkbox" id="keep' + j + '">'
      ])
    )
  )
}
setSkill()
for (let id of ['lv', 'n'])
  $(id).onchange = () => {
    if (!manual) setSkill()
    run()
  }
put(
  'geargrid',
  tbl(
    ['Slot', 'Tier', 'Stat', 'Price'],
    names.map((name, j) => [
      '<span id="gearPic' + j + '"></span>' + name,
      '<select aria-label="' +
        name +
        ' tier" id="gear' +
        j +
        '">' +
        tier
          .map(
            (t, u) =>
              '<option value="' +
              u +
              '" ' +
              (u === (j ? 2 : 3) ? 'selected' : '') +
              '>' +
              (j ? t : guns[u]) +
              '</option>'
          )
          .join('') +
        '</select>',
      num('stat' + j, 0, 0, 500, 1, name + ' roll'),
      num('quote' + j, 0, 0, 1e6, 'any', name + ' price')
    ])
  ) + fs([['guncrit', 'Weapon crit chance', 13, 0, 50, 1]])
)
function priceRoll(i) {
  const t = val('gear' + i)
  const match = trade(i, t, val('stat' + i), val('guncrit'))
  $('quote' + i).value = match?.median ?? gearCosts[t][i]
}
for (let j = 0; j < 6; j++) {
  const change = () => {
    let t = val('gear' + j)
    $('stat' + j).value = stat[t][j]
    if (!j) $('guncrit').value = stat[t][6]
    priceRoll(j)
  }
  $('gear' + j).onchange = change
  change()
}
const controls = document.createElement('div')
controls.className = 'warControls'
while ($('war').firstChild !== $('answer')) controls.append($('war').firstChild)
$('answer').className = 'warOutput'
$('war').prepend(controls)
const more = document.createElement('details')
more.innerHTML = '<summary>Equipment, recovery & modifiers</summary><div class="fields"></div>'
const grid = controls.querySelector('.fields')
for (let l of [...grid.children].slice(8)) more.querySelector('.fields').append(l)
grid.after(more)
for (const el of [...controls.querySelectorAll(':scope > label, :scope > br, :scope > p')]) more.append(el)
const workFields = document.createElement('div')
workFields.id = 'workFields'
workFields.innerHTML =
  '<label>Price a product <select id="marginSource"><option value="">Enter my margin</option></select></label>' +
  fs([['adjustment', 'Other net · G/day', 0, -1e6]]) +
  '<p>Production points (PP) come from work and engines. Enter total engine PP across all companies. Subtract wages under Other net. Count rewards only if you finish the set.</p>'
const workGrid = workFields.querySelector('.fields')
workGrid.prepend(...[...grid.children].slice(2, 6))
grid.before(workFields)
workFields.before(
  Object.assign(document.createElement('label'), {
    innerHTML:
      'Income source<select id="incomeMode"><option value="fixed">I know my daily income</option><option value="work">Calculate from work and engines</option></select>'
  })
)
grid.after(Object.assign(document.createElement('div'), { id: 'budgetLine' }))
$('budgetLine').insertAdjacentHTML('afterend', '<div id="allocation"></div>')
for (const { k } of products(prices)) $('marginSource').add(new Option(k.replace(/([A-Z])/g, ' $1'), k))
$('pp').min = -100
$('pp').oninput = () => {
  $('marginSource').value = ''
}
export function fixedIncome(amount) {
  $('incomeMode').value = 'fixed'
  $('extra').value = amount
}
function budgetMode() {
  const work = $('incomeMode').value === 'work'
  workFields.hidden = !work
  for (const el of workFields.querySelectorAll('input,select')) el.disabled = !work
  $('extra').parentElement.hidden = $('extra').disabled = work
  const product = products(prices).find((g) => g.k === $('marginSource').value)
  if (work && product) {
    $('pp').value = product.price > 0 && (!product.a || prices[product.a] > 0) ? product.v.toFixed(6) : ''
  }
  return work
}
$('incomeMode').onchange = () => {
  budgetMode()
  run()
}
$('marginSource').onchange = () => run()
budgetMode()
controls
  .querySelector('#skillPanel')
  .append(Object.assign(document.createElement('div'), { id: 'skillSettings' }))
$('skillSettings').innerHTML = check('resetRanks', 'Allow combat SP redistribution in skill search')
for (const [i, row] of [...$('geargrid').querySelectorAll('tbody tr')].entries()) {
  row.cells[0].insertAdjacentHTML('beforeend', '<small id="range' + i + '"></small>')
}
function ranges() {
  names.forEach((_, i) => {
    const t = val('gear' + i)
    put('gearPic' + i, item(codeFor(i, t)))
    put('range' + i, limits(i, t)?.join('–') || '')
    if (!i)
      $('guncrit').parentElement.firstChild.textContent = 'Weapon crit chance · ' + limits(6, t).join('–')
  })
}
ranges()
$('geargrid').addEventListener('change', ranges)
$('geargrid').addEventListener('input', (e) => {
  const id = e.target.id
  if (id === 'guncrit' || /^stat[0-5]$/.test(id)) priceRoll(id === 'guncrit' ? 0 : +id.at(-1))
  $('lock').checked = true
})
$('plannerSet').onchange = (e) => {
  names.forEach((_, i) => {
    $('gear' + i).value = e.target.value
    $('gear' + i).onchange()
  })
  e.target.value = ''
  ranges()
  $('lock').checked = true
  sourceLabel('Custom')
  run()
}
$('presets').onclick = (e) => {
  const mode = e.target.dataset.roll
  if (!mode && e.target.id !== 'reprice') return
  names.forEach((_, i) => {
    const t = val('gear' + i)
    if (mode) $('stat' + i).value = rollPreset(i, t, mode)
    else $('quote' + i).value = gearCosts[t][i]
  })
  if (mode) {
    $('guncrit').value = rollPreset(6, val('gear0'), mode)
    names.forEach((_, i) => priceRoll(i))
  }
  $('lock').checked = true
  sourceLabel('Custom')
  run()
}

let worker,
  revision = 0
function stop() {
  clearTimeout(run.timer)
  worker?.terminate()
  revision++
}
function compute(job, done) {
  const token = revision
  worker?.terminate()
  const fallback = () => {
    if (token === revision) done(calculate(job))
  }
  try {
    worker = new Worker(new URL('./compute.worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => {
      if (token !== revision) return
      if (data.error) put('answer', 'Could not calculate. Check prices and inputs.')
      else done(data.result)
    }
    worker.onerror = fallback
    worker.postMessage(job)
  } catch {
    fallback()
  }
}
let ran = false
export let latestKit = null
export function sourceLabel(label) {
  $('buildSource').textContent = label
}
function inputIssue() {
  const el = $('war').querySelector(':invalid')
  if (!el) return ''
  const label = el.getAttribute('aria-label') || el.id
  return esc(label) + ' · ' + esc(el.validationMessage)
}
function run() {
  stop()
  ran = true
  latestKit = null
  ranges()
  const work = budgetMode()
  put('budgetLine', '')
  put('allocation', '')
  let fail = (t) => {
    put('allocation', '<span class="warn">' + t + '</span>')
    put('answer', '<p class="notice">' + t + '</p>' + btn('review', 'Review inputs'))
    $('review').onclick = () => showPane('inputs', true)
  }
  if (!valid('war')) return fail(inputIssue())
  const l = val('lv'),
    n = val('n'),
    sp = skills.map((_, i) => val('s' + i)),
    mp = skills.map((_, i) => val('mp' + i))
  $('buildLevel').textContent = 'L' + l + ' · ' + n + ' companies'
  const used = total(sp),
    mpUsed = masteryCost(mp)
  if (used > 4 * Math.min(l, 50) || mpUsed > Math.max(0, l - 50))
    return fail('Over budget. This allocation uses ' + used + ' SP and ' + mpUsed + ' MP.')
  put(
    'allocation',
    used +
      ' / ' +
      4 * Math.min(l, 50) +
      ' SP &nbsp; · &nbsp; ' +
      mpUsed +
      ' / ' +
      Math.max(0, l - 50) +
      ' MP &nbsp; · &nbsp; ' +
      (30 + 3 * (sp[1] + mp[1] + val('ex1'))) +
      ' PP/click'
  )
  const r = sp.map((x, i) => x + mp[i] + val('ex' + i))
  if (r[2] + 2 < n) return fail('The Companies skill cannot support this number of active companies.')
  if (work && val('click') > 2.4 * (10 + r[0]))
    return fail(
      'This many work clicks exceeds daily Energy regeneration. Reduce the number or adjust Energy.'
    )
  let o = {
    ...baseOptions(l, n),
    skill: r,
    price: prices,
    gearCosts,
    help: val('help'),
    maxfood: val('limit'),
    income: work
      ? (val('ae') + val('click') * (30 + 3 * r[1])) * val('pp') + val('reward') + val('adjustment')
      : val('extra'),
    target: val('goal'),
    markup: val('mark'),
    rank: val('rank'),
    bonus: val('bon'),
    pill: $('pill').checked,
    safe: $('safe').checked,
    maxTier: val('tier'),
    ammo: val('ammo'),
    full: $('full').checked,
    lock: $('lock').checked,
    fixed: names.map((_, j) => val('gear' + j)),
    rolls: names.map((_, j) => val('stat' + j)).concat(val('guncrit')),
    quotes: names.map((_, j) => val('quote' + j)),
    bars: val('bars')
  }
  if (o.pill && o.bars > 1.8) return fail('For a single eight-hour pill window, use at most 1.8 bars.')
  if (o.lock && rollError(o.fixed, o.rolls)) return fail(rollError(o.fixed, o.rolls))
  if (
    o.lock &&
    o.fixed.some((t, i) =>
      t ? !o.quotes[i] || !o.rolls[i] : o.quotes[i] || o.rolls[i] || (!i && o.rolls[6])
    )
  )
    return fail(
      'Check kit prices and stats. Empty slots must have zero values. Every equipped item needs a positive quote and roll.'
    )
  const available = o.income - o.target
  put(
    'budgetLine',
    `<small>${work ? fmt(o.income) + ' G estimated after inputs and adjustments' : 'Enter income after wages and materials, before fighting.'}</small>
    <b>${available < 0 ? fmt(-available) + ' G short of your savings goal' : fmt(available) + ' G available for combat'}</b>
    <small>${o.lock ? 'Using your six slots and prices' : 'Choosing gear up to ' + tier[o.maxTier]} · ${o.safe ? 'Full wear' : 'Expected wear'}</small>`
  )
  const bounty = {
    rate: val('bountyRate'),
    cover: val('bountyShare'),
    cap: Math.min(val('pool'), val('personal'))
  }
  const mu = { rate: val('rateM'), cover: val('coverPct'), cap: val('cap') }
  const job = {
    o,
    bounty,
    mu,
    credit: val('credit'),
    sp,
    mp,
    locked: skills.map((_, i) => $('keep' + i)?.checked),
    allowReset: $('resetRanks').checked
  }
  put('answer', '<p>Comparing equipment and meals…</p>')
  compute(job, (data) => {
    latestKit = data[0]
    document.dispatchEvent(new Event('fieldbook:kit'))
    results(
      data,
      job,
      editKit,
      () => {
        let t = btn('extras', 'Compare burst & case farming') + '<div id="extraPlans"></div>'
        t +=
          '<details><summary>Compare profit goals and pay rates</summary><p>First, test self-funded savings goals. Then compare MU rates at your eligible share and cap.</p>' +
          btn('curve', 'Run comparisons') +
          '<div id="curves"></div></details>'
        put('advanced', t)
        const action = (id, mode, done) =>
          ($(id).onclick = () => {
            for (let k of ['optimize', 'curve', 'extras']) $(k).disabled = true
            compute({ ...job, mode }, (result) => {
              for (let k of ['optimize', 'curve', 'extras']) $(k).disabled = false
              done(result)
            })
          })
        action('optimize', 'skills', (x) => {
          if (!x) return put('suggestion', 'Find a viable self-funded kit first.')
          const changes = x.levels
            .map((v, i) => (v === sp[i] ? '' : skills[i] + ' ' + sp[i] + ' → ' + v))
            .concat(x.mp.map((v, i) => (v === mp[i] ? '' : skills[i] + ' MP ' + mp[i] + ' → ' + v)))
            .filter(Boolean)
          put(
            'suggestion',
            '<p>Self-funded search uses free SP and MP. Economy, spent MP, extras and locked skills stay fixed. Reset costs excluded.</p>' +
              (changes.length
                ? res(
                    changes.join(' · ') +
                      '<br>+' +
                      int(x.result.damage - x.before) +
                      ' damage/day · ' +
                      fmt(x.result.profit) +
                      ' coins left · ' +
                      x.remaining +
                      ' SP and ' +
                      x.freeMP +
                      ' MP free'
                  ) + btn('applyRanks', 'Preview these ranks')
                : 'No improvement found. Allow redistribution or adjust locked ranks to explore more moves.')
          )
          if ($('applyRanks'))
            $('applyRanks').onclick = () => {
              x.levels.forEach((v, i) => {
                $('s' + i).value = v
                $('mp' + i).value = x.mp[i]
              })
              manual = true
              run()
            }
        })
        action('extras', 'extras', (list) => {
          put(
            'extraPlans',
            '<p>Independent simulations with the same coin budget. Burst uses one bar. Farming maximizes expected cases without spending them. Speculative MU includes case credit only if selected.</p>' +
              list
                .map((x, i) =>
                  x
                    ? '<p><b>' +
                      ['Burst', 'Case farming', 'Speculative MU'][i] +
                      '</b> · ' +
                      int(x.damage) +
                      ' damage · ' +
                      fmt(x.cases) +
                      ' expected cases · ' +
                      fmt(x.profit) +
                      ' net coins<br>' +
                      guns[x.gear[0]] +
                      ' · ' +
                      ammoNames[x.m] +
                      ' ammo · ' +
                      (menuText(x) || 'No meals') +
                      ' · ' +
                      x.hits +
                      ' attempts</p>'
                    : ''
                )
                .join('')
          )
        })
        action('curve', 'curves', ([goals, rates]) => {
          let line = (v, z) =>
            z ? [v, int(z.damage), z.hits, fmt(z.spent), fmt(z.profit)] : [v, 'No fit', '—', '—', '—']
          let cols = ['Damage', 'Hits', 'Spent', 'Profit']
          put(
            'curves',
            tbl(
              ['Keep/day', ...cols],
              goals.map((pair) => line(...pair))
            ) +
              tbl(
                ['MU pay/M', ...cols],
                rates.map((pair) => line(...pair))
              )
          )
        })
      },
      () => showPane('inputs')
    )
  })
}
$('war').addEventListener('input', (e) => {
  if ($('buildSource').textContent.includes('xample')) sourceLabel('Custom')
  if (e.target.closest('#skillgrid')) manual = true
  if (ran) {
    stop()
    put('answer', '<p>Updating the comparison…</p>')
    clearTimeout(run.timer)
    run.timer = setTimeout(run, 450)
  }
})
$('run').onclick = () => {
  run()
  showPane('results', true)
}
for (let i of ['start', 'sample'])
  $(i).onclick = () => {
    if ($('profileNote')) put('profileNote', '')
    let ex = i === 'sample'
    sourceLabel(ex ? 'Paid example' : 'Example')
    manual = false
    resetScenario()
    $('frontQuote').selectedIndex = 0
    put('quoteTime', '')
    for (let j = 0; j < 6; j++) {
      $('gear' + j).value = j ? 2 : 3
      $('gear' + j).onchange()
    }
    $('resetRanks').checked = false
    for (let [k, v] of Object.entries({
      lv: ex ? 50 : 26,
      n: 2,
      bountyRate: 0,
      bountyShare: 0,
      pool: 0,
      personal: 0,
      ae: 192,
      click: 20,
      pp: 0.095,
      reward: 25,
      incomeMode: 'fixed',
      marginSource: '',
      adjustment: 0,
      extra: 117.34,
      goal: 10,
      rank: ex ? 40 : 0,
      bon: ex ? 35 : 0,
      help: 0,
      limit: 40,
      bars: 0,
      mark: 100,
      tier: 4,
      ammo: 3,
      rateM: ex ? 50 : 0,
      coverPct: ex ? 80 : 0,
      cap: ex ? 100 : 0,
      credit: ex ? 50 : 0
    }))
      $(k).value = v
    $('pill').checked = ex
    $('safe').checked = !ex
    $('lock').checked = $('full').checked = false
    setSkill()
    run()
  }
export const { updatePrices, stalePrices } = mountFeeds(prices, stamp, refs, run)
export { preserveSkills, run, prices, setSkill, skills, resetScenario }
