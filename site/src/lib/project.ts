// The shared project file. Studio reads the same one, so features and routes
// stay in sync between the editor and the site.
import config from '../../../august.config.json'
import {clean} from './clean'
import {asLang, prefix, routeWords, type Lang} from './i18n'

export const project = config
export const features = config.features
export const routes = config.routes

/**
 * URL for each document type, in a language (English unprefixed, French under
 * /fr with its own route words). Keep in sync with studio/project.ts and src/pages.
 */
export const paths = {
  page: (slug?: string | null, lang: Lang = 'en') =>
    !slug || slug === 'home' ? prefix(lang) || '/' : `${prefix(lang)}/${slug}`,
  caseStudy: (slug?: string | null, lang: Lang = 'en') => `${prefix(lang)}/${routeWords[lang].caseStudies}/${slug ?? ''}`,
  post: (slug?: string | null, lang: Lang = 'en') => `${prefix(lang)}/${routeWords[lang].posts}/${slug ?? ''}`,
  /** A language's home page: / or /fr. */
  home: (lang: Lang = 'en') => prefix(lang) || '/',
}

/**
 * The URL of a referenced document (a link, a menu item). Projections include
 * its `language` and whether it's a home page (`home`), so links to a home page
 * go straight to / or /fr.
 */
export function hrefFor(doc?: {_type?: string; slug?: string | null; language?: string | null; home?: boolean | null} | null): string {
  if (!doc) return '#'
  // In preview, strings carry click-to-edit markers: clean what goes in the URL
  const lang = asLang(clean(doc.language))
  const slug = clean(doc.slug)
  switch (clean(doc._type)) {
    case 'caseStudy':
      return paths.caseStudy(slug, lang)
    case 'post':
      return paths.post(slug, lang)
    default:
      return doc.home ? paths.home(lang) : paths.page(slug, lang)
  }
}
