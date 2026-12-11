import {caseStudyCard, inLang, link} from '../../lib/sanity/fragments'
export const query = /* groq */ `
  heading, intro, mode, limit, scrollStyle, parallax, parallaxAmount, parallaxDirection, speedEffect, link{${link}},
  "items": select(
    mode == "selected" => items[]->{${caseStudyCard}},
    *[_type == "caseStudy" && defined(slug.current) && ${inLang}] | order(coalesce(order, 9999) asc, year desc)[0...20]{${caseStudyCard}}
  )
`
