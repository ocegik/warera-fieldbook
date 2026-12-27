// Each chapter can be translated independently. Keep numbers stable for saved reading progress.
export function parseGuide(raw) {
  const text = raw.replaceAll('\r\n', '\n').trim()
  const match = /^# ([^\n]+)\n\n([\s\S]+)$/.exec(text)
  if (!match) throw new Error('Start the guide with a # Title, a blank line and the guide text.')
  return { title: match[1].trim(), md: match[2].trim() }
}

export function languageName(code) {
  return new Intl.DisplayNames([code], { type: 'language' }).of(code)
}
