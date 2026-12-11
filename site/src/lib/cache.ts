import type {AstroGlobal} from 'astro'
import {PREVIEW_HOST} from 'astro:env/server'
import {basicAuthOn} from './basic-auth'

/**
 * Edge cache for published pages. Never cached: previews, and anything served
 * on the preview host. The host's CDN ignores cookies when it looks up a cached
 * page, so on the main domain an editor clicking around in the Studio preview
 * could be handed the cached published page. The Studio previews through
 * PREVIEW_HOST (e.g. preview.client.com) instead, where nothing is cached.
 * Nothing is cached while the staging password is on either: a CDN could hand
 * a cached page to a visitor who never entered it.
 */
export function cachePage(Astro: AstroGlobal, preview: boolean) {
  if (preview || basicAuthOn || (PREVIEW_HOST && Astro.url.hostname === PREVIEW_HOST)) {
    Astro.response.headers.set('Cache-Control', 'private, no-store')
    return
  }
  // Fresh for a minute, then served stale while it refreshes in the background.
  // Publishing in Sanity also clears the cache instantly via /api/revalidate.
  Astro.cache.set({maxAge: 60, swr: 600, tags: ['sanity']})
}

/** Don't cache an error response (e.g. Sanity unreachable). */
export function noCache(Astro: AstroGlobal) {
  Astro.cache.set(false)
  Astro.response.headers.set('Cache-Control', 'no-store')
}
