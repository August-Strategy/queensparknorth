import {modulesProjection} from '../../modules/registry'
import {caseStudyCard, docRef, image, inLang, link, media, postCard, richText, seo, translations} from './fragments'

// Every query takes $lang ("en" or "fr"; loadQuery adds "en" when it's missing).

// The image shown for a menu link in the Preview Index menu: the linked page's
// cover or hero image, falling back to the first case study's cover.
const navPreview = /* groq */ `coalesce(
  internal->cover,
  internal->hero.image,
  internal->modules[_type == "hero"][0].media.image,
  internal->modules[_type == "heroSplit"][0].media.image,
  internal->modules[_type == "heroVideo"][0].video.poster,
  internal->modules[_type == "heroTrail"][0].images[0],
  internal->seo.image,
  *[_type == "caseStudy" && defined(cover) && ${inLang}] | order(coalesce(order, 9999) asc)[0].cover
){${image}}`

// Site settings. The English document ("settings") holds everything; a French
// one ("settings-fr", Site settings → Français) holds the text that changes with
// the language: menu, buttons, footer copy, SEO, announcement, privacy. Style and
// layout always come from the English one. Without a French document, French
// pages use the English settings.
const base = /* groq */ `*[_id == "settings"][0]`
const local = /* groq */ `coalesce(*[_id == "settings-" + $lang][0], ${base})`

const settings = /* groq */ `${local}{
  "siteTitle": coalesce(siteTitle, ${base}.siteTitle),
  "containerWidth": ${base}.containerWidth,
  "cornerRadius": ${base}.cornerRadius,
  "gridGap": ${base}.gridGap,
  "buttonShape": ${base}.buttonShape,
  "cardStyle": ${base}.cardStyle,
  "cardNumbers": ${base}.cardNumbers,
  "pageTransition": ${base}.pageTransition,
  "homeSlug": homePage->slug.current,
  "menuStyle": ${base}.menuStyle,
  "headerLinks": ${base}.headerLinks,
  navigation[]{
    _key,
    _type,
    _type == "link" => {${link}, "image": ${navPreview}},
    _type == "navGroup" => {
      label,
      link{${link}, "image": ${navPreview}},
      children[]{${link}, "image": ${navPreview}}
    }
  },
  headerCta{${link}},
  "footerStyle": ${base}.footerStyle,
  footerCta{${link}},
  footerHeading,
  footerText,
  footerLinks[]{${link}},
  "socialLinks": ${base}.socialLinks[]{_key, label, url},
  "email": ${base}.email,
  "phone": ${base}.phone,
  "address": coalesce(address, ${base}.address),
  seo{${seo}},
  "logo": ${base}.logo{${image}},
  announcement{show, text, link{${link}}},
  "privacyPage": privacyPage->{${docRef}},
  cookieNotice{show, text, acceptLabel, declineLabel}
}`

const pageFields = /* groq */ `
  _id,
  _type,
  title,
  "slug": slug.current,
  "language": coalesce(language, "en"),
  seo{${seo}},
  modules[]${modulesProjection},
  ${translations}
`

export const PAGE_QUERY = /* groq */ `{
  "settings": ${settings},
  "page": *[_type == "page" && slug.current == $slug && ${inLang}][0]{${pageFields}}
}`

// The home page is whichever page this language's Site settings points to,
// falling back to a page with the slug "home".
export const HOME_QUERY = /* groq */ `{
  "settings": ${settings},
  "page": coalesce(
    *[_id == ${local}.homePage._ref][0],
    *[_type == "page" && slug.current == "home" && ${inLang}][0]
  ){${pageFields}}
}`

export const CASE_STUDY_QUERY = /* groq */ `{
  "settings": ${settings},
  "caseStudy": *[_type == "caseStudy" && slug.current == $slug && ${inLang}][0]{
    ${caseStudyCard},
    "language": coalesce(language, "en"),
    hero{${media}},
    sections[]${modulesProjection},
    seo{${seo}},
    ${translations},
    "related": coalesce(
      related[]->{${caseStudyCard}},
      *[_type == "caseStudy" && slug.current != $slug && defined(slug.current) && ${inLang}] | order(coalesce(order, 9999) asc, year desc)[0...2]{${caseStudyCard}}
    )
  }
}`

export const POST_QUERY = /* groq */ `{
  "settings": ${settings},
  "post": *[_type == "post" && slug.current == $slug && ${inLang}][0]{
    ${postCard},
    "language": coalesce(language, "en"),
    body[]{${richText}},
    seo{${seo}},
    ${translations},
    author->{name, role, photo{${image}}}
  },
  "more": *[_type == "post" && slug.current != $slug && defined(slug.current) && ${inLang}] | order(publishedAt desc)[0...3]{${postCard}}
}`

export const SETTINGS_QUERY = /* groq */ `{"settings": ${settings}}`

// The blog feed (/rss.xml): newest 50 published posts in the default language
export const FEED_QUERY = /* groq */ `{
  "siteTitle": ${base}.siteTitle,
  "description": ${base}.seo.description,
  "posts": *[_type == "post" && defined(slug.current) && seo.noIndex != true && ${inLang}] | order(publishedAt desc)[0...50]{
    title, "slug": slug.current, publishedAt, excerpt, "author": author->name
  }
}`

// The plain-text site guide for AI assistants (/llms.txt), in the default language
export const LLMS_QUERY = /* groq */ `{
  "siteTitle": ${base}.siteTitle,
  "description": ${base}.seo.description,
  "homeId": ${base}.homePage._ref,
  "pages": *[_type == "page" && defined(slug.current) && seo.noIndex != true && ${inLang}] | order(title asc){
    _id, title, "slug": slug.current, "summary": seo.description
  },
  "caseStudies": *[_type == "caseStudy" && defined(slug.current) && seo.noIndex != true && ${inLang}] | order(coalesce(order, 9999) asc, year desc){
    title, "slug": slug.current, "summary": coalesce(seo.description, summary)
  },
  "posts": *[_type == "post" && defined(slug.current) && seo.noIndex != true && ${inLang}] | order(publishedAt desc){
    title, "slug": slug.current, "summary": coalesce(seo.description, excerpt)
  }
}`

// Every language: the sitemap lists English and French URLs alike
export const SITEMAP_QUERY = /* groq */ `{
  "homeIds": *[_type == "settings"].homePage._ref,
  "pages": *[_type == "page" && defined(slug.current) && seo.noIndex != true]{_id, "slug": slug.current, "language": coalesce(language, "en"), _updatedAt},
  "caseStudies": *[_type == "caseStudy" && defined(slug.current) && seo.noIndex != true]{"slug": slug.current, "language": coalesce(language, "en"), _updatedAt},
  "posts": *[_type == "post" && defined(slug.current) && seo.noIndex != true]{"slug": slug.current, "language": coalesce(language, "en"), _updatedAt}
}`
