// Keys use English UI copy. Only the source text is translated, never the numeric inputs.
let catalog = new Map()
export function useMessages(messages) {
  catalog = new Map(Object.entries(messages))
}

// These existing calculators join products and amounts into sentences. Keeping the
// whole sentence as the key lets translations change the order of the fields.
const batch = [
  [/^(.+) in inventory$/, '{item} in inventory', ['item']],
  [/^(.+) in stock$/, '{item} in stock', ['item']],
  [/^([\d,]+) (.+) ready to produce$/, '{count} {item} ready to produce', ['count', 'item']],
  [
    /^You’ll have ([\d,]+) (.+) and ([\d,]+) PP left\. For one more unit, you need (.+)\.$/,
    'You’ll have {stock} {item} and {points} PP left. For one more unit, you need {missing}.',
    ['stock', 'item', 'points', 'missing']
  ],
  [/^Gather ([\d,]+) (\w+)$/, 'Gather {count} {item}', ['count', 'item']],
  [/^Make ([\d,]+) (\w+)$/, 'Make {count} {item}', ['count', 'item']],
  [/^([\d,]+) PP in (\w+)$/, '{count} PP in {item}', ['count', 'item']],
  [/^Your stock covers all ([\d,]+) (\w+)\.$/, 'Your stock covers all {count} {item}.', ['count', 'item']]
]

const number = /\d+(?:[.,]\d+)*/g
export function t(source) {
  if (!catalog.size) return source
  const text = source.trim().replace(/\s+/g, ' ')
  if (text.endsWith(' | ocegik.warera.tools')) return t(text.split(' | ')[0]) + ' | ocegik.warera.tools'
  const exact = catalog.get(text)
  if (exact) return exact
  const values = []
  const key = text.replace(number, (n) => '{' + (values.push(n) - 1) + '}')
  const pattern = catalog.get(key)
  if (pattern) return pattern.replace(/\{(\d+)\}/g, (_, i) => values[i])
  for (const [regex, message, names] of batch) {
    const match = regex.exec(text)
    if (!match) continue
    return (catalog.get(message) || message).replace(/\{(\w+)\}/g, (_, name) => {
      const value = match[names.indexOf(name) + 1]
      if (name === 'missing')
        return value
          .split(' and ')
          .map(t)
          .join(' ' + t('and') + ' ')
      return name === 'item' ? t(value) : value
    })
  }
  // Some views compose multiple labels, counts and prices on one line.
  if (text.includes(' · ')) return text.split(' · ').map(t).join(' · ')
  const numbered = /^(\d+\. )(.+)$/.exec(text)
  if (numbered) return numbered[1] + t(numbered[2])
  const count = /^(.+?)( \(\d+\/\d+\))$/.exec(text)
  if (count) return t(count[1]) + count[2]
  const quantity = /^([+−-]?[\d,.]+%? )(.+)$/.exec(text)
  if (quantity) return quantity[1] + t(quantity[2])
  const stat = /^(.+?)( [+-]?[\d,.]+%?(?: HP)?)$/.exec(text)
  if (stat) return t(stat[1]) + stat[2]
  return source
}

// Make dotted and dotless I match even on keyboards without Turkish letters.
export function searchText(text) {
  return text.toLowerCase()
    .replaceAll('i\u0307', 'i').replaceAll('ı', 'i')
    .replace(/[\u0640\u064B-\u065F\u0670]/g, '') // Arabic elongation and optional vowel marks
    .replace(/[أإآ]/g, 'ا')
}

export function searchable(values) {
  return searchText([...values, ...values.map(t)].join(' '))
}
