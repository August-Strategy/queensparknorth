// Sanity calls this when content is published (a GROQ webhook set up during
// launch), so changes show at once instead of within a minute.
// Webhook: POST https://<site>/api/revalidate with header
// "Authorization: Bearer <SANITY_REVALIDATE_SECRET>".
import type {APIRoute} from 'astro'
import {SANITY_REVALIDATE_SECRET} from 'astro:env/server'

export const prerender = false

/** Compares two strings in constant time, so the secret can't be guessed by timing. */
async function sameSecret(a: string, b: string) {
  const hash = async (value: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))
  const [x, y] = await Promise.all([hash(a), hash(b)])
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

export const POST: APIRoute = async ({request, cache}) => {
  const auth = request.headers.get('authorization') ?? ''
  if (!SANITY_REVALIDATE_SECRET || !(await sameSecret(auth, `Bearer ${SANITY_REVALIDATE_SECRET}`))) {
    return new Response('Unauthorized', {status: 401})
  }
  try {
    await cache.invalidate({tags: ['sanity']})
    return Response.json({revalidated: true})
  } catch (error) {
    console.error('[revalidate]', error)
    return Response.json({revalidated: false}, {status: 500})
  }
}
