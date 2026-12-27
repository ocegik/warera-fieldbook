import { item } from './media.js'
import { $, put, fmt, int, esc, tbl, btn, res } from './common.js'
import { recipes, links, configTime, latest } from './seeds.js'
import { read, url } from './api.js'
import { validPrices } from './solver.js'

export function mountFeeds(prices, stamp, refs, run) {
  const good = (k) =>
    ({
      cocain: 'Pill',
      coca: 'Mysterious plant',
      cookedFish: 'Cooked fish',
      heavyAmmo: 'Heavy ammo',
      lightAmmo: 'Light ammo'
    })[k] || k[0].toUpperCase() + k.slice(1)
  function market() {
    let r = recipes
      .map(([k, c, a, n]) => [
        item(k) + good(k),
        prices[k],
        (prices[k] - (prices[a] || 0) * n) / c,
        prices[k] / (c + (a ? recipes.find((x) => x[0] == a)[1] * n : 0))
      ])
      .sort((a, b) => b[2] - a[2])
    put(
      'goodstable',
      tbl(
        ['Product', 'Coins/item', 'Net / processing PP', 'Gross / all PP'],
        r.map(([k, a, b, c]) => [k, fmt(a, 5), fmt(b, 5), fmt(c, 5)])
      )
    )
  }
  put(
    'market',
    '<h3>Production returns</h3><p class="tiny">' +
      refs +
      '</p>' +
      btn('refresh', 'Refresh prices') +
      '<span id="refreshinfo"></span><div id="goodstable"></div>'
  )
  market()
  function connect(id, output, fn, err) {
    $(id).onclick = async () => {
      $(id).disabled = true
      put(output, ' Checking…')
      try {
        await fn()
      } catch {
        if (['fresh', 'refresh'].includes(id)) stalePrices()
        put(output, ' ' + err)
      } finally {
        $(id).disabled = false
      }
    }
  }
  for (let id of ['fresh', 'refresh'])
    connect(
      id,
      id + 'info',
      async () => {
        const now = await read(links.prices, 0)
        updatePrices(now)
        run()
        put(id + 'info', ' Updated. PP input and gear quotes unchanged.')
      },
      'Could not refresh. Kept the last available prices.'
    )
  put(
    'live',
    '<h3>Check live pay</h3><p>Compare open bounties with the latest 50 winning bids. Always confirm your side, eligibility, timer and remaining pool in game.</p>' +
      btn('scan', 'Check rates now') +
      '<div id="rates"></div>'
  )
  const median = (a) => {
    a.sort((x, y) => x - y)
    return a.length ? fmt((a[Math.floor(a.length / 2)] + a[Math.floor((a.length - 1) / 2)]) / 2) : '—'
  }
  connect(
    'scan',
    'rates',
    async () => {
      const [b, a] = await Promise.all([read(links.battles), read(links.auctions)]),
        r = []
      for (let x of b.items)
        for (let k of ['attacker', 'defender']) {
          const q = { ...x[k], ...x.currentRound?.[k] }
          if (
            q.moneyPool > 0 &&
            q.moneyPer1kDamages > 0 &&
            Date.parse(q.bountyEffectiveAt) <= Date.now() &&
            /^[a-f0-9]{24}$/.test(x._id)
          )
            r.push([x._id, k, q.moneyPer1kDamages * 1000, q.moneyPool])
        }
      r.sort((a, b) => b[2] - a[2])
      let v = a.items.map((x) => x.currentPerK * 1000).filter(Number.isFinite)
      put(
        'rates',
        res(
          new Date().toISOString().slice(0, 16).replace('T', ' ') +
            ' UTC · ' +
            v.length +
            ' won auctions, median ' +
            median(v) +
            '/M · ' +
            r.length +
            ' funded sides in ' +
            b.items.length +
            ' battles, median ' +
            median(r.map((x) => x[2])) +
            '/M'
        ) +
          tbl(
            ['Battle', 'Side', 'Coins/M', 'Pool left', 'Max paid damage'],
            r.map(([id, s, k, m]) => [
              '<a target="_blank" rel="noopener" href="https://app.warera.io/battle/' +
                id +
                '">' +
                'View battle' +
                ' ↗</a>',
              s,
              fmt(k),
              fmt(m),
              int((m * 1e6) / k)
            ])
          )
      )
    },
    'Live data unavailable. Use the dated comparison and check the battle in game.'
  )
  put(
    'news',
    '<h3>Check for changes</h3><p>Check the next weekly reset and read recent announcements to see what changed since this guide was written.</p>' +
      btn('patch', 'Check updates') +
      '<div id="patches"></div>'
  )
  connect(
    'patch',
    'patches',
    async () => {
      let [c, a, d] = await Promise.all([
        read(links.cfg),
        read(url('article.getArticlesPaginated', { type: 'last', categories: ['official'], limit: 8 })),
        read(links.dates)
      ])
      put(
        'patches',
        res(
          (c.updatedAt === configTime
            ? 'Game rules last updated before this edition.'
            : 'The game has been updated. Recheck the rules before relying on examples.') +
            ' Next weekly reset ' +
            esc(d.weeklyMissionRegenAt).slice(0, 10) +
            ' UTC.'
        ) +
          a.items
            .filter((x) => /^[a-f0-9]{24}$/.test(x._id))
            .map(
              (x) =>
                '<p><a target="_blank" rel="noopener" href="https://app.warera.io/article/' +
                x._id +
                '">' +
                esc(x.publishedAt).slice(0, 10) +
                ' · ' +
                esc(x.title) +
                '</a>' +
                (x.publishedAt > latest ? ' · NEW' : '') +
                '</p>'
            )
            .join('')
      )
    },
    'Updates are unavailable. Try again in a minute.'
  )
  function stalePrices() {
    document.querySelectorAll('.asof').forEach((x) => (x.textContent = 'snapshot · ' + stamp))
  }
  function updatePrices(now) {
    if (!validPrices(now) || !recipes.every(([k]) => Number.isFinite(now[k]) && now[k] > 0))
      throw Error('Price feed incomplete')
    Object.assign(prices, now)
    stamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
    document.querySelectorAll('.asof').forEach((x) => (x.textContent = 'checked · ' + stamp))
    market()
  }
  return { updatePrices, stalePrices }
}
