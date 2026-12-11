import {caseStudyCard, inLang} from '../../lib/sanity/fragments'
export const query = /* groq */ `
  heading, mode, limit, details, textSize, preview,
  "items": select(
    mode == "selected" => items[]->{${caseStudyCard}},
    *[_type == "caseStudy" && defined(slug.current) && ${inLang}] | order(coalesce(order, 9999) asc, year desc)[0...100]{${caseStudyCard}}
  )
`
