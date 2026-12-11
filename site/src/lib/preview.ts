// Preview proof: the Studio's perspective cookie can be set by anyone, so
// /api/draft-mode/enable also sets an httpOnly cookie whose value can only be
// made with the read token. Draft content is only served when it matches.
import {SANITY_API_READ_TOKEN} from 'astro:env/server'

export const PROOF_COOKIE = 'august-preview'

let cached: Promise<string> | null = null

/** A hash of the read token. Works on Vercel and Cloudflare (Web Crypto). */
export function previewProof(): Promise<string> {
  cached ??= crypto.subtle
    .digest('SHA-256', new TextEncoder().encode(`august-preview:${SANITY_API_READ_TOKEN ?? ''}`))
    .then((hash) => [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join(''))
  return cached
}
