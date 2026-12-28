import chapters from './guides.json'
import { parseGuide } from './guide-text.js'
import { get } from './api.js'

const english = import.meta.glob('./guides/en/*.md', { query: '?raw', import: 'default', eager: true })
const translations = import.meta.glob(['./guides/*/*.md', '!./guides/en/*.md'], {
  query: '?raw',
  import: 'default'
})
let preferred = 'en'
const editions = chapters.map((chapter) => {
  const original = parseGuide(english['./guides/en/' + chapter.n + '.md'])
  const languages = new Map([['en', original]])
  return {
    ...chapter,
    languages,
    available: ['en'],
    get title() {
      return (languages.get(preferred) || original).title
    },
    get md() {
      return (languages.get(preferred) || original).md
    }
  }
})
const loaders = new Map()
for (const [path, load] of Object.entries(translations)) {
  const [, , code, file] = path.split('/')
  const chapter = editions.find((g) => g.n === parseInt(file, 10))
  if (!chapter) continue
  chapter.available.push(code)
  if (!loaders.has(code)) loaders.set(code, [])
  loaders.get(code).push(async () => chapter.languages.set(code, parseGuide(await load())))
}

// Load only the requested edition for the reader and full-text search.
const pending = new Map()
export async function loadGuides(code) {
  if (!loaders.has(code)) return
  if (!pending.has(code)) pending.set(code, Promise.all(loaders.get(code).map((load) => load())))
  try {
    await pending.get(code)
  } catch (error) {
    pending.delete(code)
    throw error
  }
}
export function preferGuides(code) {
  preferred = code
}
export function guideLanguage() {
  return preferred
}
const saved = get('guideLanguage', get('language', 'en'))
try {
  await loadGuides(saved)
  preferGuides(saved)
} catch {
  // Keep English readable if a language chunk is unavailable.
}
export default editions
