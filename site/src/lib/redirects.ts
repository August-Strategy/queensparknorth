// Redirects managed in Site settings → Redirects. They only apply to addresses
// that would otherwise be a 404 (see src/middleware.ts), so a redirect can never
// hide a live page and normal page views never pay for the lookup.
import {sanityClient} from 'sanity:client'

export type RedirectRule = {from?: string | null; to?: string | null; permanent?: boolean | null}

const REDIRECTS_QUERY = /* groq */ `*[_id == "settings"][0].redirects[]{from, to, permanent}`

/** /About-Us/ → /about-us. Paths are matched without case or trailing slash. */
function bare(path: string) {
  let value = path
  try {
    value = decodeURIComponent(path)
  } catch {
    // Badly encoded: match it as it came
  }
  return value.toLowerCase().replace(/\/+$/, '') || '/'
}

/**
 * The redirect for this URL, if a rule matches. Exact rules win over wildcard
 * ones (/news/*), and the longest wildcard wins among those.
 */
export function matchRedirect(url: URL, rules: RedirectRule[]): {location: string; status: 301 | 302} | null {
  const path = bare(url.pathname)
  let match: {rule: RedirectRule; rest: string} | null = null
  let matchLength = -1

  for (const rule of rules) {
    const from = rule?.from?.trim()
    const to = rule?.to?.trim()
    if (!from || !to || !from.startsWith('/')) continue
    if (from.endsWith('/*')) {
      const base = bare(from.slice(0, -2))
      const prefix = base === '/' ? '/' : `${base}/`
      if ((path === base || path.startsWith(prefix)) && base.length > matchLength) {
        match = {rule: {...rule, to}, rest: path === base ? '' : path.slice(prefix.length)}
        matchLength = base.length
      }
    } else if (bare(from) === path) {
      match = {rule: {...rule, to}, rest: ''}
      break
    }
  }
  if (!match) return null

  const target = match.rule.to!.replace('*', match.rest).replace(/\/{2,}$/, '/')
  // Only paths on this site or full http(s) addresses; "//evil.com" would leave the site
  if (!/^https?:\/\//.test(target) && !(target.startsWith('/') && !target.startsWith('//'))) return null
  const location = new URL(target, url.origin)
  // Never loop back to the address we're already on
  if (location.origin === url.origin && bare(location.pathname) === path) return null
  // Keep the visitor's query string (campaign tags) unless the rule sets its own
  if (!location.search && url.search) location.search = url.search
  return {location: location.toString(), status: match.rule.permanent === false ? 302 : 301}
}

/** Published redirects from Site settings. Returns [] if Sanity can't be reached. */
export async function loadRedirects(): Promise<RedirectRule[]> {
  try {
    const rules = await sanityClient
      .withConfig({perspective: 'published', useCdn: true, stega: false})
      .fetch<RedirectRule[] | null>(REDIRECTS_QUERY)
    return Array.isArray(rules) ? rules : []
  } catch (error) {
    console.error('[redirects]', error)
    return []
  }
}
