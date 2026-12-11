// Runs on every request, before and after the page renders.
//   1. Security headers (src/lib/security-headers.ts) on every response.
//   2. Staging password (src/lib/basic-auth.ts): only when BASIC_AUTH_PASSWORD is set.
//   3. Redirects from Site settings (src/lib/redirects.ts): only when the page
//      would be a 404, so live pages never pay for the lookup.
import {defineMiddleware, sequence} from 'astro:middleware'
import {PROOF_COOKIE, allowed, askForPassword} from './lib/basic-auth'
import {loadRedirects, matchRedirect} from './lib/redirects'
import {withSecurityHeaders} from './lib/security-headers'

const security = defineMiddleware(async ({url}, next) => withSecurityHeaders(await next(), url))

const stagingPassword = defineMiddleware(async ({request, cookies}, next) => {
  if (!(await allowed(request, cookies.get(PROOF_COOKIE)?.value))) return askForPassword()
  return next()
})

const redirects = defineMiddleware(async ({request, url}, next) => {
  const response = await next()
  if (response.status !== 404 || (request.method !== 'GET' && request.method !== 'HEAD')) return response
  const match = matchRedirect(url, await loadRedirects())
  if (!match) return response
  // Cached like a page (see src/lib/cache.ts) and cleared on publish, so a
  // changed redirect shows within a minute at most.
  return new Response(null, {status: match.status, headers: {Location: match.location}})
})

export const onRequest = sequence(security, stagingPassword, redirects)
