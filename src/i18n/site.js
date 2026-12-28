import { get, save } from '../api.js'
import { loadGuides, preferGuides } from '../guides.js'
import { t, useMessages } from './messages.js'
import './site.css'

const picker = document.getElementById('siteLanguage')
const catalogs = import.meta.glob('./*.json', { import: 'default' })
const originals = new WeakMap()
const attrs = ['title', 'alt', 'aria-label', 'placeholder', 'label']
const skip = [
  '[translate=no]',
  'style',
  'script',
  'svg',
  'code',
  'textarea',
  '[contenteditable]',
  '#guideLanguage option',
  '#guideTitle',
  '#guideIntro',
  '#outline',
  '#guideText > :not(.writtenHead, #supplyPlan, .btn)',
  '#buildSource',
  '.portrait',
  '.portrait + .accountName',
  '.savedEntry b',
  '#playerMatches b',
  '.simOwner b',
  '#simSaves span',
  'a[href*="app.warera.io/user/"]'
].join(',')

// The existing screens rebuild fragments after requests, typing and navigation.
// Translate only known messages, retaining source text for a live language change.
// Never replace markup, form values or listeners.
function localize(node, attr = '') {
  const value = attr ? node.getAttribute(attr) : node.data
  if (!value) return
  const prior = originals.get(node)?.get(attr)
  if (!prior && !/[a-z]/i.test(value)) return
  const source = prior?.result === value ? prior.source : value
  const result = source.replace(/\S[\s\S]*\S|\S/, (s) => t(s))
  if (result === value) return
  if (!originals.has(node)) originals.set(node, new Map())
  originals.get(node).set(attr, { source, result })
  if (attr) node.setAttribute(attr, result)
  else {
    const parent = node.parentElement
    if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.value = parent.value
    node.data = result
  }
}

function translateTree(node) {
  if (node.nodeType === Node.TEXT_NODE) return localize(node)
  if (node.nodeType !== Node.ELEMENT_NODE || node.matches(skip)) return
  for (const attr of attrs) if (node.hasAttribute(attr)) localize(node, attr)
  for (const child of node.childNodes) translateTree(child)
}

const observer = new MutationObserver((changes) => {
  for (const { type, target, addedNodes, attributeName } of changes) {
    if (!target.isConnected) continue
    const el = target.nodeType === Node.TEXT_NODE ? target.parentElement : target
    if (el.closest(skip)) continue
    if (type === 'attributes') localize(target, attributeName)
    else if (type === 'characterData') localize(target)
    else for (const node of addedNodes) if (node.isConnected) translateTree(node)
  }
})

let revision = 0
async function switchLanguage(code, userChange) {
  const id = ++revision
  let catalog
  try {
    const load = catalogs['./' + code + '.json']
    const [messages] = await Promise.all([load ? load() : {}, userChange && loadGuides(code)])
    catalog = messages
  } catch {
    if (id !== revision) return
    picker.value = document.documentElement.lang
    const toast = document.getElementById('toast')
    toast.textContent = t('Could not load this language. Please try again.')
    toast.hidden = false
    setTimeout(() => (toast.hidden = true), 4000)
    return
  }
  if (id !== revision) return
  observer.disconnect()
  useMessages(catalog)
  picker.value = code
  document.documentElement.lang = code
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr'
  picker.previousElementSibling.textContent = code.toUpperCase()
  picker.setAttribute('aria-label', t('Language'))
  picker.title = t('Language') + ' · ' + picker.selectedOptions[0].text
  if (userChange) {
    save('language', code)
    save('guideLanguage', code)
    preferGuides(code)
    const reader = document.getElementById('guideLanguage')
    if (reader && !reader.closest('[hidden]')) {
      reader.value = code
      if (!reader.value) reader.value = 'en'
      reader.dispatchEvent(new Event('change'))
    }
  }
  translateTree(document.body)
  translateTree(document.querySelector('title'))
  if (code !== 'en') {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: attrs
    })
    observer.observe(document.querySelector('title'), { childList: true, subtree: true, characterData: true })
  }
}
picker.onchange = () => switchLanguage(picker.value, true)
const saved = get('language', get('guideLanguage', 'en'))
await switchLanguage(Object.hasOwn(catalogs, './' + saved + '.json') ? saved : 'en', false)
