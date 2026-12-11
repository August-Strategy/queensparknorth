// Reads the shared project file (../august.config.json) so the Studio and the
// site always agree on features, routes and the Sanity project.
import config from '../august.config.json'

export const project = config
export const features = config.features
export const routes = config.routes

export const projectId =
  process.env.SANITY_STUDIO_PROJECT_ID || config.sanity.projectId || 'missingid'
export const dataset = process.env.SANITY_STUDIO_DATASET || config.sanity.dataset
export const apiVersion = config.sanity.apiVersion
export const previewUrl = process.env.SANITY_STUDIO_PREVIEW_URL || config.siteUrl

/** "fr" only when French is on; anything else is English. */
const langOf = (language?: string | null) => (language === 'fr' && features.french ? 'fr' : 'en')
const prefix = (language?: string | null) => (langOf(language) === 'fr' ? '/fr' : '')
/** Route words per language: routes.fr overrides them for French. */
const frRoutes = (routes as {fr?: {caseStudies?: string; posts?: string}}).fr ?? {}
const words = (language?: string | null) =>
  langOf(language) === 'fr'
    ? {caseStudies: frRoutes.caseStudies ?? routes.caseStudies, posts: frRoutes.posts ?? routes.posts}
    : {caseStudies: routes.caseStudies, posts: routes.posts}

/** Paths on the website for each document type, in its language. Keep in sync with site/src/lib/project.ts. */
export const paths = {
  page: (slug?: string, language?: string | null) => (!slug || slug === 'home' ? prefix(language) || '/' : `${prefix(language)}/${slug}`),
  caseStudy: (slug?: string, language?: string | null) => `${prefix(language)}/${words(language).caseStudies}/${slug ?? ''}`,
  post: (slug?: string, language?: string | null) => `${prefix(language)}/${words(language).posts}/${slug ?? ''}`,
  caseStudies: (language?: string | null) => `${prefix(language)}/${words(language).caseStudies}`,
  posts: (language?: string | null) => `${prefix(language)}/${words(language).posts}`,
}
