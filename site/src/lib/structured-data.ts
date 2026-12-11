// Structured data (JSON-LD): a hidden description of the business and its
// articles that search engines read for richer results. Rendered by Base.astro.
// Every value is cleaned: in preview, strings carry click-to-edit markers.
import {clean} from './clean'
import {pngUrl, urlFor} from './sanity/image'

type Data = Record<string, unknown>

const compact = (data: Data): Data =>
  Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && !value.length)))

const organizationId = (origin: string) => `${origin}/#organization`

/** The business and the website. Goes on the home page. */
export function siteSchema(settings: any, origin: string): Data[] {
  const name = clean(settings?.siteTitle) || undefined
  if (!name) return []
  const image = settings?.seo?.image?.asset ? urlFor(settings.seo.image).width(1200).height(630).fit('crop').url() : undefined
  // Site settings → SEO → Logo, as a PNG search engines can always read
  const logo = settings?.logo?.asset ? pngUrl(settings.logo, 600) : undefined
  return [
    compact({
      '@type': 'Organization',
      '@id': organizationId(origin),
      name,
      url: `${origin}/`,
      logo,
      image,
      email: clean(settings?.email) || undefined,
      telephone: clean(settings?.phone) || undefined,
      address: clean(settings?.address)?.replace(/\s*\n\s*/g, ', ') || undefined,
      sameAs: (settings?.socialLinks ?? []).map((social: any) => clean(social?.url)).filter(Boolean),
    }),
    compact({
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name,
      url: `${origin}/`,
      publisher: {'@id': organizationId(origin)},
    }),
  ]
}

/** A blog post. */
export function postSchema(post: any, settings: any, origin: string, url: string): Data {
  const image = post?.cover?.asset ? urlFor(post.cover).width(1200).height(630).fit('crop').url() : undefined
  const author = clean(post?.author?.name)
  return compact({
    '@type': 'BlogPosting',
    headline: clean(post?.title) || undefined,
    description: clean(post?.excerpt) || undefined,
    image,
    datePublished: clean(post?.publishedAt) || undefined,
    author: author ? {'@type': 'Person', name: author} : undefined,
    publisher: clean(settings?.siteTitle)
      ? {'@type': 'Organization', '@id': organizationId(origin), name: clean(settings.siteTitle), url: `${origin}/`}
      : undefined,
    mainEntityOfPage: url,
  })
}

/** One script tag's worth of JSON. "<" is escaped so content can't close the tag. */
export function toJsonLd(items: Data[]) {
  if (!items.length) return null
  const data = items.length === 1 ? {'@context': 'https://schema.org', ...items[0]} : {'@context': 'https://schema.org', '@graph': items}
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
