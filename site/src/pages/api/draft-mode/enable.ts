// Called by Sanity's Presentation tool (and "Open in new tab" preview links)
// to switch this browser into preview. The request is signed by the Studio and
// checked against a secret stored in the dataset, so it can't be faked.
import type {APIRoute} from 'astro'
import {validatePreviewUrl} from '@sanity/preview-url-secret'
import {perspectiveCookieName} from '@sanity/preview-url-secret/constants'
import {sanityClient} from 'sanity:client'
import {SANITY_API_READ_TOKEN} from 'astro:env/server'
import {PROOF_COOKIE, previewProof} from '../../../lib/preview'

export const prerender = false

export const GET: APIRoute = async ({request, cookies, redirect}) => {
  if (!SANITY_API_READ_TOKEN) {
    return new Response('Preview is not set up: add SANITY_API_READ_TOKEN to the environment.', {status: 500})
  }

  const client = sanityClient.withConfig({token: SANITY_API_READ_TOKEN, useCdn: false})
  const {isValid, redirectTo = '/', studioPreviewPerspective} = await validatePreviewUrl(client, request.url)
  if (!isValid) return new Response('Invalid preview link', {status: 401})

  // Safari only keeps cookies set inside a cross-site iframe when they are partitioned.
  const partitioned =
    request.headers.get('sec-fetch-dest') === 'iframe' && request.headers.get('sec-fetch-site') === 'cross-site'

  const options = {sameSite: 'none', secure: true, path: '/', partitioned} as const
  // Read by Sanity's visual editing in the browser
  cookies.set(perspectiveCookieName, studioPreviewPerspective ?? 'drafts', {...options, httpOnly: false})
  // Proof that this browser came through a signed preview link (see lib/preview.ts)
  cookies.set(PROOF_COOKIE, await previewProof(), {...options, httpOnly: true})

  return redirect(redirectTo, 307)
}
