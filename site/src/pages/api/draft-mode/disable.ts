import type {APIRoute} from 'astro'
import {perspectiveCookieName} from '@sanity/preview-url-secret/constants'
import {PROOF_COOKIE} from '../../../lib/preview'

export const prerender = false

export const GET: APIRoute = ({url}) => {
  const redirect = url.searchParams.get('redirect')
  const location = redirect && /^\/(?![/\\])/.test(redirect) ? redirect : '/'

  // Expire both preview cookies, partitioned and not; either may be set.
  const headers = new Headers()
  for (const name of [perspectiveCookieName, PROOF_COOKIE]) {
    const expired = [`${name}=`, 'Path=/', 'Secure', 'SameSite=None', 'Max-Age=0']
    headers.append('Set-Cookie', expired.join('; '))
    headers.append('Set-Cookie', [...expired, 'Partitioned'].join('; '))
  }
  headers.set('Location', location)
  return new Response(null, {status: 307, headers})
}
