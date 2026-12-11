// Loading for the three page types, in a language. The English routes
// (pages/[...slug], pages/<work>/[slug], pages/<blog>/[slug]) and the French
// one (pages/fr/[...path]) share these, and render the same templates
// (src/components/templates/).
import type {AstroGlobal} from 'astro'
import {cachePage} from './cache'
import {clean} from './clean'
import {asLang, languages, type Lang} from './i18n'
import {features, hrefFor, paths} from './project'
import {loadQuery} from './sanity/load-query'
import {CASE_STUDY_QUERY, HOME_QUERY, PAGE_QUERY, POST_QUERY, SETTINGS_QUERY} from './sanity/queries'

/** The same content in another language: for hreflang and the language switch. */
export type Alternate = {lang: Lang; href: string}

/** A route's outcome: Sanity unreachable, a redirect, or something to render (maybe a 404). */
export type Loaded<T> = {
  /** Sanity couldn't be reached: render Unavailable.astro (a 503). */
  unavailable?: boolean
  /** Send the visitor here instead (301). */
  redirect?: string
  data: T
  preview: boolean
  lang: Lang
  alternates: Alternate[]
}

const unavailable = <T>(lang: Lang): Loaded<T> => ({unavailable: true, data: null as T, preview: false, lang, alternates: []})
const redirect = <T>(to: string, lang: Lang): Loaded<T> => ({redirect: to, data: null as T, preview: false, lang, alternates: []})

/** This document in each language that has it: itself, plus its translations. */
export function alternatesOf(doc: any, lang: Lang, href: string): Alternate[] {
  if (languages.length < 2 || !doc) return []
  const list: Alternate[] = [{lang, href}]
  for (const translation of doc.translations ?? []) {
    if (!translation?.slug) continue
    const other = asLang(clean(translation.language))
    if (other === lang || list.some((a) => a.lang === other)) continue
    list.push({lang: other, href: hrefFor(translation)})
  }
  return list
}

async function load<T>(Astro: AstroGlobal, query: string, params: Record<string, unknown>) {
  try {
    return await loadQuery<T>({query, params, cookies: Astro.cookies})
  } catch (error) {
    console.error(error)
    return null
  }
}

/** Rendering in this language: read by Base.astro and the components inside it. */
function use(Astro: AstroGlobal, lang: Lang) {
  Astro.locals.lang = lang
}

export async function loadPage(Astro: AstroGlobal, lang: Lang, slug?: string): Promise<Loaded<{settings: any; page: any}>> {
  use(Astro, lang)
  const result = await load<{settings: any; page: any}>(Astro, slug ? PAGE_QUERY : HOME_QUERY, slug ? {slug, lang} : {lang})
  if (!result) return unavailable(lang)
  const {data, preview} = result
  // The home page also has its own slug: send that URL to / (or /fr) so there's only one
  if (data.page && slug && slug === clean(data.settings?.homeSlug)) return redirect(paths.home(lang), lang)
  if (!data.page) Astro.response.status = 404
  cachePage(Astro, preview)
  const href = slug ? paths.page(slug, lang) : paths.home(lang)
  return {data, preview, lang, alternates: alternatesOf(data.page, lang, href)}
}

export async function loadCaseStudy(Astro: AstroGlobal, lang: Lang, slug: string): Promise<Loaded<{settings: any; caseStudy: any}>> {
  use(Astro, lang)
  const result = await load<{settings: any; caseStudy: any}>(Astro, CASE_STUDY_QUERY, {slug, lang})
  if (!result) return unavailable(lang)
  const {data, preview} = result
  if (!data.caseStudy) Astro.response.status = 404
  cachePage(Astro, preview)
  return {data, preview, lang, alternates: alternatesOf(data.caseStudy, lang, paths.caseStudy(slug, lang))}
}

export async function loadPost(Astro: AstroGlobal, lang: Lang, slug: string): Promise<Loaded<{settings: any; post?: any; more?: any[]}>> {
  use(Astro, lang)
  // The blog switched off: every post URL is a 404 (with the site's header and footer)
  const result = await load<{settings: any; post?: any; more?: any[]}>(Astro, features.blog ? POST_QUERY : SETTINGS_QUERY, features.blog ? {slug, lang} : {lang})
  if (!result) return unavailable(lang)
  const {data, preview} = result
  if (!data.post) Astro.response.status = 404
  cachePage(Astro, preview)
  return {data, preview, lang, alternates: alternatesOf(data.post, lang, paths.post(slug, lang))}
}

/** Just the settings, for a 404 that isn't any of the above. */
export async function loadNotFound(Astro: AstroGlobal, lang: Lang): Promise<Loaded<{settings: any}>> {
  use(Astro, lang)
  const result = await load<{settings: any}>(Astro, SETTINGS_QUERY, {lang})
  if (!result) return unavailable(lang)
  Astro.response.status = 404
  return {data: result.data, preview: result.preview, lang, alternates: []}
}
