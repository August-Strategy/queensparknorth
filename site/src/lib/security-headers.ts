// Security headers sent with every response from the server (pages, API routes,
// redirects). Static files are served by the host and don't pass through here.
import {PUBLIC_SANITY_STUDIO_URL} from 'astro:env/client'
import {project} from './project'

const origin = (value?: string | null) => {
  try {
    return value ? new URL(value).origin : null
  } catch {
    return null
  }
}

/**
 * Who may show this site inside a frame. Only the site itself and the Studio:
 * the Presentation tool frames the site, and sanity.io frames the Studio when
 * it's opened from the Sanity dashboard. Everyone else is refused, which stops
 * "clickjacking" (a hidden copy of the site under a fake page).
 */
function frameAncestors() {
  const allowed = new Set(["'self'", 'https://www.sanity.io'])
  const studio = origin(PUBLIC_SANITY_STUDIO_URL)
  if (studio) allowed.add(studio)
  if (project.studioHost) allowed.add(`https://${project.studioHost}.sanity.studio`)
  if (import.meta.env.DEV) allowed.add('http://localhost:*')
  return [...allowed].join(' ')
}

const ancestors = frameAncestors()

export function securityHeaders(url: URL): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Security-Policy': `frame-ancestors ${ancestors}`,
    // Don't let browsers guess a file's type from its contents
    'X-Content-Type-Options': 'nosniff',
    // Other sites see which site a visitor came from, never the full address
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    // The site never asks for the camera, microphone, location or payments
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  }
  // Only ever load this site over https from now on (a year), once it's live
  if (url.protocol === 'https:' && !import.meta.env.DEV) headers['Strict-Transport-Security'] = 'max-age=31536000'
  return headers
}

/** Adds the headers, copying the response first if its headers are read-only (Response.redirect). */
export function withSecurityHeaders(response: Response, url: URL): Response {
  const headers = securityHeaders(url)
  try {
    for (const [name, value] of Object.entries(headers)) response.headers.set(name, value)
    return response
  } catch {
    const copy = new Response(response.body, response)
    for (const [name, value] of Object.entries(headers)) copy.headers.set(name, value)
    return copy
  }
}
