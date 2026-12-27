import chapters from './guides.json'
import { parseGuide } from './guide-text.js'

const files = import.meta.glob('./guides/*/*.md', { query: '?raw', import: 'default', eager: true })
const editions = new Map()
for (const [path, raw] of Object.entries(files)) {
  const [, , language, file] = path.split('/')
  const n = Number.parseInt(file, 10)
  if (!editions.has(n)) editions.set(n, new Map())
  editions.get(n).set(language, parseGuide(raw))
}

export default chapters.map((chapter) => {
  const languages = editions.get(chapter.n)
  return { ...chapter, ...languages.get('en'), languages }
})
