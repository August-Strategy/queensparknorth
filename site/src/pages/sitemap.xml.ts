import type {APIRoute} from 'astro'
import {sanityClient} from 'sanity:client'
import {asLang, languages} from '../lib/i18n'
import {features, paths} from '../lib/project'
import {SITEMAP_QUERY} from '../lib/sanity/queries'

export const prerender = false

type Entry = {slug: string; _updatedAt: string; _id?: string; language?: string}

const escapeXml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'})[c]!)

export const GET: APIRoute = async ({site, url, cache}) => {
  const origin = site ?? url.origin
  let data: {homeIds?: string[]; pages: Entry[]; caseStudies: Entry[]; posts: Entry[]}
  try {
    data = await sanityClient.fetch(SITEMAP_QUERY, {}, {perspective: 'published'})
  } catch (error) {
    console.error(error)
    cache.set(false)
    return new Response('Sitemap temporarily unavailable', {status: 503, headers: {'Retry-After': '60'}})
  }

  // Every language that's switched on (French documents are left out when French is off)
  const on = (entry: Entry) => languages.includes(asLang(entry.language)) && (entry.language ?? 'en') === asLang(entry.language)
  const homes = new Set(data.homeIds ?? [])
  const entries = [
    ...data.pages.filter(on).map((p) => ({
      loc: homes.has(p._id ?? '') ? paths.home(asLang(p.language)) : paths.page(p.slug, asLang(p.language)),
      lastmod: p._updatedAt,
    })),
    ...data.caseStudies.filter(on).map((c) => ({loc: paths.caseStudy(c.slug, asLang(c.language)), lastmod: c._updatedAt})),
    ...(features.blog ? data.posts.filter(on).map((p) => ({loc: paths.post(p.slug, asLang(p.language)), lastmod: p._updatedAt})) : []),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map((e) => `  <url><loc>${escapeXml(new URL(e.loc, origin).toString())}</loc><lastmod>${e.lastmod}</lastmod></url>`)
  .join('\n')}
</urlset>`

  cache.set({maxAge: 3600, swr: 86400, tags: ['sanity']})
  return new Response(xml, {headers: {'Content-Type': 'application/xml; charset=utf-8'}})
}
