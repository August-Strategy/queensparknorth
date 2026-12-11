// /llms.txt (llmstxt.org): a plain-text guide to the site for AI assistants,
// listing every page, case study and post with a one-line summary. Built from
// the published content, so it never needs editing. Pages hidden from search
// engines are left out.
import type {APIRoute} from 'astro'
import {sanityClient} from 'sanity:client'
import {features, paths} from '../lib/project'
import {LLMS_QUERY} from '../lib/sanity/queries'

export const prerender = false

type Entry = {_id?: string; title?: string; slug: string; summary?: string}
type Data = {siteTitle?: string; description?: string; homeId?: string; pages: Entry[]; caseStudies: Entry[]; posts: Entry[]}

/** One line, no Markdown link syntax inside titles. */
const line = (value?: string) => (value ?? '').replace(/\s+/g, ' ').replace(/[[\]]/g, '').trim()

export const GET: APIRoute = async ({site, url, cache}) => {
  const origin = site ?? url.origin
  let data: Data
  try {
    data = await sanityClient.fetch(LLMS_QUERY, {lang: 'en'}, {perspective: 'published'})
  } catch (error) {
    console.error(error)
    cache.set(false)
    return new Response('Temporarily unavailable', {status: 503, headers: {'Retry-After': '60'}})
  }

  const list = (entries: Entry[], path: (entry: Entry) => string) =>
    entries
      .filter((entry) => line(entry.title))
      .map((entry) => {
        const summary = line(entry.summary)
        return `- [${line(entry.title)}](${new URL(path(entry), origin)})${summary ? `: ${summary}` : ''}`
      })
      .join('\n')

  const sections = [
    // Home page first, then the rest by title
    [
      'Pages',
      list(
        [...data.pages].sort((a, b) => Number(b._id === data.homeId) - Number(a._id === data.homeId)),
        (p) => (p._id === data.homeId ? '/' : paths.page(p.slug)),
      ),
    ],
    ['Work', list(data.caseStudies, (c) => paths.caseStudy(c.slug))],
    ...(features.blog ? [['Blog', list(data.posts, (p) => paths.post(p.slug))]] : []),
  ].filter(([, body]) => body)

  const text = [
    `# ${line(data.siteTitle) || new URL(origin).hostname}`,
    line(data.description) && `> ${line(data.description)}`,
    ...sections.map(([title, body]) => `## ${title}\n\n${body}`),
  ]
    .filter(Boolean)
    .join('\n\n')

  cache.set({maxAge: 3600, swr: 86400, tags: ['sanity']})
  return new Response(`${text}\n`, {headers: {'Content-Type': 'text/plain; charset=utf-8'}})
}
