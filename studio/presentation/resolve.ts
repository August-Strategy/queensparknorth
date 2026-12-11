import {defineDocuments, defineLocations, type PresentationPluginOptions} from 'sanity/presentation'
import {features, paths, routes} from '../project'

// Tells the Presentation tool which URL shows which document, in both
// directions, in English and (when it's on) French. Keep in sync with site/src/pages.
const frRoutes = (routes as {fr?: {caseStudies?: string; posts?: string}}).fr ?? {}
const fr = {caseStudies: frRoutes.caseStudies ?? routes.caseStudies, posts: frRoutes.posts ?? routes.posts}
const english = `coalesce(language, "en") == "en"`

export const resolve: PresentationPluginOptions['resolve'] = {
  mainDocuments: defineDocuments([
    {route: '/', filter: `_id == *[_id == "settings"][0].homePage._ref`},
    {route: `/${routes.caseStudies}/:slug`, filter: `_type == "caseStudy" && slug.current == $slug && ${english}`},
    {route: `/${routes.posts}/:slug`, filter: `_type == "post" && slug.current == $slug && ${english}`},
    ...(features.french
      ? [
          {route: '/fr', filter: `_id == *[_id == "settings-fr"][0].homePage._ref`},
          {route: `/fr/${fr.caseStudies}/:slug`, filter: `_type == "caseStudy" && slug.current == $slug && language == "fr"`},
          {route: `/fr/${fr.posts}/:slug`, filter: `_type == "post" && slug.current == $slug && language == "fr"`},
          {route: '/fr/:slug', filter: `_type == "page" && slug.current == $slug && language == "fr"`},
        ]
      : []),
    {route: '/:slug', filter: `_type == "page" && slug.current == $slug && ${english}`},
  ]),
  locations: {
    settings: defineLocations({
      message: 'Site settings appear on every page',
      tone: 'positive',
    }),
    page: defineLocations({
      select: {title: 'title', slug: 'slug.current', language: 'language'},
      resolve: (doc) => ({
        locations: [{title: doc?.title || 'Untitled', href: paths.page(doc?.slug, doc?.language)}],
      }),
    }),
    caseStudy: defineLocations({
      select: {title: 'title', slug: 'slug.current', language: 'language'},
      resolve: (doc) => ({
        locations: [
          {title: doc?.title || 'Untitled', href: paths.caseStudy(doc?.slug, doc?.language)},
          {title: 'Work', href: paths.caseStudies(doc?.language)},
        ],
      }),
    }),
    post: defineLocations({
      select: {title: 'title', slug: 'slug.current', language: 'language'},
      resolve: (doc) => ({
        locations: [
          {title: doc?.title || 'Untitled', href: paths.post(doc?.slug, doc?.language)},
          {title: 'Blog', href: paths.posts(doc?.language)},
        ],
      }),
    }),
  },
}
