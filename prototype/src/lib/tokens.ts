// Reads src/styles/tokens.css at build time, so the style guide page (/styleguide) always shows
// the tokens the site actually uses. Groups come from the one-word comments above each run of
// tokens (/* palette */, /* surface */ ...), which match the Figma variable groups.
import css from '../styles/tokens.css?raw'

export type ColourToken = {
  /** The CSS custom property, e.g. --qpn-canopy or --color-paper */
  name: string
  /** As written in tokens.css: a hex, an rgb() or var(--qpn-...) */
  value: string
  /** The raw value it points to (theme tokens), e.g. --qpn-canopy */
  ref?: string
  /** The final colour, hex or rgb() */
  resolved: string
  note?: string
}
export type ColourGroup = {name: string; note?: string; tokens: ColourToken[]}

const block = (start: string) => {
  const from = css.indexOf(start)
  return from < 0 ? '' : css.slice(from, css.indexOf('\n}', from))
}

/** Splits a block into groups at each comment line that names a group */
function groups(text: string, prefix: string): ColourGroup[] {
  const out: ColourGroup[] = []
  let current: ColourGroup | null = null
  for (const line of text.split('\n')) {
    const heading = line.match(/^\s*\/\*\s*([A-Za-z][^:*]*?)(?::\s*([^*]*?))?\s*\*\/\s*$/)
    if (heading) {
      current = {name: heading[1].trim(), note: heading[2]?.trim(), tokens: []}
      out.push(current)
      continue
    }
    const decl = line.match(new RegExp(`^\\s*(${prefix}[\\w-]+):\\s*([^;]+);\\s*(?:/\\*\\s*(.*?)\\s*\\*/)?`))
    if (decl && current) {
      const value = decl[2].trim()
      const ref = value.match(/^var\((--[\w-]+)\)$/)?.[1]
      current.tokens.push({name: decl[1], value, ref, resolved: value, note: decl[3]})
    }
  }
  return out.filter((g) => g.tokens.length)
}

export const rawColours = groups(block(':root {'), '--qpn-')
const rawByName = new Map(rawColours.flatMap((g) => g.tokens).map((t) => [t.name, t]))

export const themeColours = groups(block('@theme static {'), '--color-').map((group) => ({
  ...group,
  tokens: group.tokens.map((t) => ({...t, resolved: (t.ref && rawByName.get(t.ref)?.value) || t.value})),
}))

/** --qpn-pale-lichen → "Pale lichen" */
export const label = (name: string) => {
  const words = name.replace(/^--(qpn|color)-/, '').replace(/-/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** A token's single value from tokens.css, e.g. token('--ease-out-soft') */
export const token = (name: string) => css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim() ?? ''
