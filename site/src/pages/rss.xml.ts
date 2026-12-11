// The blog as an RSS feed, for feed readers and newsletter tools (e.g.
// Mailchimp's RSS-to-email). Only when the blog feature is on.
import type {APIRoute} from 'astro'
import {sanityClient} from 'sanity:client'
import {features, paths} from '../lib/project'
import {FEED_QUERY} from '../lib/sanity/queries'

export const prerender = false

type Feed = {
  siteTitle?: string
  description?: string
  posts: {title?: string; slug: string; publishedAt?: string; excerpt?: string; author?: string}[]
}

const escapeXml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'})[c]!)

export const GET: APIRoute = async ({site, url, cache}) => {
  if (!features.blog) return new Response('Not found', {status: 404})
  const origin = site ?? url.origin
  let data: Feed
  try {
    data = await sanityClient.fetch(FEED_QUERY, {lang: 'en'}, {perspective: 'published'})
  } catch (error) {
    console.error(error)
    cache.set(false)
    return new Response('Feed temporarily unavailable', {status: 503, headers: {'Retry-After': '60'}})
  }

  const title = data.siteTitle || 'Blog'
  const items = data.posts.map((post) => {
    const link = new URL(paths.post(post.slug), origin).toString()
    return [
      '    <item>',
      `      <title>${escapeXml(post.title ?? '')}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      post.publishedAt ? `      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>` : '',
      post.excerpt ? `      <description>${escapeXml(post.excerpt)}</description>` : '',
      post.author ? `      <dc:creator>${escapeXml(post.author)}</dc:creator>` : '',
      '    </item>',
    ]
      .filter(Boolean)
      .join('\n')
  })

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(new URL('/', origin).toString())}</link>
    <description>${escapeXml(data.description || title)}</description>
    <atom:link href="${escapeXml(new URL('/rss.xml', origin).toString())}" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>`

  cache.set({maxAge: 3600, swr: 86400, tags: ['sanity']})
  return new Response(xml, {headers: {'Content-Type': 'application/rss+xml; charset=utf-8'}})
}
