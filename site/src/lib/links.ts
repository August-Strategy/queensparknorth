import {clean} from './clean'
import {hrefFor} from './project'

export type LinkValue = {
  _key?: string
  label?: string | null
  linkType?: 'internal' | 'external' | 'email' | null
  url?: string | null
  email?: string | null
  anchor?: string | null
  newTab?: boolean | null
  internal?: {_type?: string; slug?: string | null} | null
} | null | undefined

/** Turns a Sanity link object into href + attributes. */
export function resolveLink(link: LinkValue) {
  if (!link) return {href: '#', external: false}
  const type = clean(link.linkType) || 'internal'
  if (type === 'external') {
    return {href: clean(link.url) || '#', external: true, newTab: Boolean(link.newTab)}
  }
  if (type === 'email') {
    return {href: `mailto:${clean(link.email) ?? ''}`, external: true, newTab: false}
  }
  const base = link.internal ? hrefFor({...link.internal, slug: clean(link.internal.slug)}) : '/'
  const anchor = clean(link.anchor)
  return {href: anchor ? `${base}#${anchor}` : base, external: false, newTab: false}
}
