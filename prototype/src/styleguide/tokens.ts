// Reads src/styles/tokens.css at build time so the style guide always shows the tokens as they
// are: change a value (or add a colour) in tokens.css and /styleguide follows. Nothing here is a
// second copy of a value; the page draws every swatch and sample with the CSS variable itself.
import css from '../styles/tokens.css?raw'

export type Token = {name: string; value: string; note?: string; group: string}

const DECL = /^\s*(--[\w-]+)\s*:\s*([^;]+);\s*(?:\/\*\s*(.*?)\s*\*\/)?\s*$/
const GROUP = /^\s*\/\*\s*([^*]+?)\s*\*\/\s*$/

function parse(source: string): Token[] {
  const tokens: Token[] = []
  let group = ''
  let inComment = false
  for (const line of source.split('\n')) {
    if (inComment) {
      if (line.includes('*/')) inComment = false
      continue
    }
    const g = line.match(GROUP)
    if (g) {
      // "line: every stroke and divider" -> "line"
      group = g[1].split(':')[0].trim()
      continue
    }
    if (/^\s*\/\*/.test(line) && !line.includes('*/')) {
      inComment = true
      continue
    }
    const d = line.match(DECL)
    if (d) tokens.push({name: d[1], value: d[2].trim(), note: d[3] || undefined, group})
  }
  return tokens
}

// The phone overrides sit in the one @media block at the end of the file
const [mainCss, phoneCss = ''] = css.split(/@media\s*\(max-width/)
const all = parse(mainCss)
export const phone = Object.fromEntries(parse(phoneCss).map((t) => [t.name, t.value]))

const byPrefix = (prefix: string) => all.filter((t) => t.name.startsWith(prefix))
const groupBy = (tokens: Token[]) => {
  const groups = new Map<string, Token[]>()
  for (const t of tokens) groups.set(t.group, [...(groups.get(t.group) ?? []), t])
  return [...groups].map(([name, items]) => ({name, items}))
}

/** "QPN raw values": palette, neutral, green, alpha */
export const rawColours = groupBy(byPrefix('--qpn-'))
const rawValue = Object.fromEntries(byPrefix('--qpn-').map((t) => [t.name, t.value]))

/** "QPN theme": what each colour is for. `raw` is the --qpn-* token it points at, if any. */
export const themeColours = groupBy(
  byPrefix('--color-').map((t) => {
    const ref = t.value.match(/^var\((--qpn-[\w-]+)\)$/)?.[1]
    return {...t, raw: ref, resolved: ref ? rawValue[ref] : t.value}
  }),
) as {name: string; items: (Token & {raw?: string; resolved: string})[]}[]

/** One entry per Figma text style, with its line height and tracking when it sets them */
export const typeScale = byPrefix('--text-')
  .filter((t) => !t.name.includes('--', 2))
  .map((t) => {
    const key = t.name.slice('--text-'.length)
    const sub = (s: string) => all.find((x) => x.name === `${t.name}--${s}`)?.value
    return {
      key,
      name: t.name,
      size: t.value,
      note: t.note,
      lineHeight: sub('line-height'),
      letterSpacing: sub('letter-spacing'),
      light: key.startsWith('display'),
      upper: key === 'label',
    }
  })

export const fonts = byPrefix('--font-')
export const spacing = byPrefix('--spacing')
export const eases = byPrefix('--ease-').map((t) => ({
  ...t,
  points: (t.value.match(/cubic-bezier\(([^)]+)\)/)?.[1] ?? '0,0,1,1').split(',').map(Number),
}))
const shown = /^--(qpn|color|text|font|spacing|ease)-|^--spacing$/
export const other = all.filter((t) => !shown.test(t.name))
