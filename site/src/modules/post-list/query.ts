import {inLang, postCard} from '../../lib/sanity/fragments'
export const query = /* groq */ `
  heading, limit, category,
  "posts": *[_type == "post" && defined(slug.current) && ${inLang} && (!defined(^.category) || ^.category in categories)]
    | order(publishedAt desc)[0...50]{${postCard}}
`
