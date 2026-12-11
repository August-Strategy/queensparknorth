import type {AstroCookies} from 'astro'
import type {ClientPerspective, QueryParams} from '@sanity/client'
import {sanityClient} from 'sanity:client'
import {perspectiveCookieName} from '@sanity/preview-url-secret/constants'
import {SANITY_API_READ_TOKEN} from 'astro:env/server'
import {PROOF_COOKIE, previewProof} from '../preview'

function parsePerspective(raw: string | undefined): ClientPerspective | undefined {
  if (!raw) return undefined
  const decoded = decodeURIComponent(raw)
  if (decoded.startsWith('[')) {
    try {
      return JSON.parse(decoded) as ClientPerspective
    } catch {
      return undefined
    }
  }
  return decoded as ClientPerspective
}

/**
 * True when the visitor is an editor previewing drafts from the Studio: they
 * have the perspective cookie and the httpOnly proof set by /api/draft-mode/enable.
 */
export async function isPreview(cookies: AstroCookies): Promise<boolean> {
  if (!SANITY_API_READ_TOKEN || !cookies.has(perspectiveCookieName)) return false
  return cookies.get(PROOF_COOKIE)?.value === (await previewProof())
}

/**
 * Every page fetches through this. Published content comes from Sanity's CDN.
 * In preview it reads drafts with the viewer token and adds click-to-edit
 * markers (stega) to strings.
 */
export async function loadQuery<T>({
  query,
  params = {},
  cookies,
  stega = true,
}: {
  query: string
  params?: QueryParams
  cookies: AstroCookies
  /** Turn off for data that goes into <head> or URLs. */
  stega?: boolean
}): Promise<{data: T; preview: boolean}> {
  const preview = await isPreview(cookies)
  const perspective: ClientPerspective = preview
    ? (parsePerspective(cookies.get(perspectiveCookieName)?.value) ?? 'drafts')
    : 'published'

  const client = preview
    ? sanityClient.withConfig({token: SANITY_API_READ_TOKEN, useCdn: false})
    : sanityClient

  // Every query can use $lang (src/lib/i18n.ts); English unless the route says otherwise
  const {result} = await client.fetch<T>(query, {lang: 'en', ...params}, {
    filterResponse: false,
    perspective,
    resultSourceMap: preview ? 'withKeyArraySelector' : false,
    stega: preview && stega,
  })

  return {data: result, preview}
}
