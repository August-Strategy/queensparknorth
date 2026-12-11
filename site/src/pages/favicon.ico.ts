// Browsers, Google and bots ask for /favicon.ico whatever the page says. Without
// this route each request would render the full 404 page (a Sanity query). Send
// them to the SVG icon instead; cached for a day.
import type {APIRoute} from 'astro'

export const prerender = false

export const GET: APIRoute = ({url}) =>
  new Response(null, {
    status: 301,
    headers: {Location: new URL('/favicon.svg', url).toString(), 'Cache-Control': 'public, max-age=86400'},
  })
