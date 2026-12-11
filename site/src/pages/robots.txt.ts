import type {APIRoute} from 'astro'

export const prerender = false

export const GET: APIRoute = ({site, url}) => {
  const origin = (site ?? url).origin
  // Preview deployments (Vercel/Cloudflare preview URLs) should never be indexed.
  const isProduction = url.origin === origin
  const body = isProduction
    ? `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${new URL('/sitemap.xml', origin)}\n`
    : `User-agent: *\nDisallow: /\n`
  return new Response(body, {headers: {'Content-Type': 'text/plain; charset=utf-8'}})
}
