// Staging password: set BASIC_AUTH_PASSWORD (and optionally BASIC_AUTH_USERNAME)
// on the host and the whole site asks for a username and password before it
// shows anything. Remove the variable and redeploy at launch.
import {BASIC_AUTH_PASSWORD, BASIC_AUTH_USERNAME, SANITY_API_READ_TOKEN} from 'astro:env/server'
import {PROOF_COOKIE, previewProof} from './preview'

export const basicAuthOn = Boolean(BASIC_AUTH_PASSWORD)

/** Compares in constant time, so the password can't be guessed by timing. */
async function same(a: string, b: string) {
  const hash = async (value: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))
  const [x, y] = await Promise.all([hash(a), hash(b)])
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

/** Decodes "Basic <base64 user:password>", allowing non-ASCII passwords. */
function readCredentials(header: string | null) {
  const match = header?.match(/^Basic\s+(.+)$/i)
  if (!match) return null
  try {
    const bytes = Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0))
    const decoded = new TextDecoder().decode(bytes)
    const split = decoded.indexOf(':')
    return split < 0 ? null : {user: decoded.slice(0, split), password: decoded.slice(split + 1)}
  } catch {
    return null
  }
}

/**
 * Whether this request may go through. Always true when no password is set.
 * Let through without a password: the publish webhook, the Studio's preview
 * links (they're signed), and editors already in preview (the Studio's
 * Presentation iframe can't answer a password prompt).
 */
export async function allowed(request: Request, cookie: string | undefined) {
  if (!basicAuthOn) return true
  const {pathname} = new URL(request.url)
  if (pathname === '/api/revalidate' || pathname.startsWith('/api/draft-mode/')) return true
  // The proof is a hash of the read token, so it only counts when there is one
  if (cookie && SANITY_API_READ_TOKEN && (await same(cookie, await previewProof()))) return true
  const credentials = readCredentials(request.headers.get('authorization'))
  if (!credentials) return false
  const [userOk, passwordOk] = await Promise.all([
    same(credentials.user, BASIC_AUTH_USERNAME || 'august'),
    same(credentials.password, BASIC_AUTH_PASSWORD!),
  ])
  return userOk && passwordOk
}

export function askForPassword() {
  return new Response('This site is not public yet.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Preview", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}

export {PROOF_COOKIE}
