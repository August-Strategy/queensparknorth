import {caseStudyCard, inLang} from '../../lib/sanity/fragments'
// "latest" pulls every case study (capped at 100); the component applies the limit.
export const query = /* groq */ `
  heading, intro, mode, limit,
  "items": select(
    mode == "selected" => items[]->{${caseStudyCard}},
    *[_type == "caseStudy" && defined(slug.current) && ${inLang}] | order(coalesce(order, 9999) asc, year desc)[0...100]{${caseStudyCard}}
  )
`
