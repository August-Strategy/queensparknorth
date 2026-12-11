// Reusable GROQ projections. Modules compose these in src/modules/*/query.ts.

// Alt text: the field's own alt wins (it can describe the image in context);
// otherwise the alt text set once on the image in the Studio's Media tab.
export const image = /* groq */ `
  ...,
  asset->{_id, url, altText, creditLine, metadata{lqip, dimensions}},
  "alt": coalesce(alt, asset->altText)
`

// Every document has a language ("en" when it predates French). Lists filter on it.
export const inLang = /* groq */ `coalesce(language, "en") == $lang`

// A referenced document, enough to build its URL (see hrefFor in lib/project.ts):
// its type, slug, language, and whether it's a language's home page.
export const docRef = /* groq */ `
  _type,
  "slug": slug.current,
  "language": coalesce(language, "en"),
  "home": _id in *[_type == "settings"].homePage._ref
`

// The same document in the other languages (linked as translations in the Studio)
export const translations = /* groq */ `
  "translations": *[_type == "translation.metadata" && references(^._id)][0].translations[].value->{${docRef}}
`

export const link = /* groq */ `
  _key,
  label,
  linkType,
  url,
  email,
  anchor,
  newTab,
  internal->{${docRef}}
`

export const video = /* groq */ `
  source,
  url,
  playback,
  title,
  "muxPlaybackId": mux.asset->playbackId,
  poster{${image}}
`

export const media = /* groq */ `
  kind,
  image{${image}},
  video{${video}}
`

export const richText = /* groq */ `
  ...,
  _type == "image" => {${image}},
  _type == "video" => {${video}},
  markDefs[]{
    ...,
    _type == "link" => {..., internal->{${docRef}}}
  }
`

export const caseStudyCard = /* groq */ `
  _id,
  _type,
  title,
  "slug": slug.current,
  client,
  year,
  summary,
  cover{${image}},
  "services": services[]->title
`

export const teamCard = /* groq */ `
  _id,
  name,
  role,
  bio,
  photo{${image}},
  links[]{_key, label, url}
`

export const serviceCard = /* groq */ `
  _id,
  title,
  summary,
  image{${image}}
`

export const postCard = /* groq */ `
  _id,
  _type,
  title,
  "slug": slug.current,
  publishedAt,
  excerpt,
  categories,
  cover{${image}},
  author->{name}
`

export const seo = /* groq */ `
  title,
  description,
  noIndex,
  image{${image}}
`
