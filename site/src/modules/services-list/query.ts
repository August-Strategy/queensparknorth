import {inLang, serviceCard} from '../../lib/sanity/fragments'
export const query = /* groq */ `
  heading, intro, mode,
  "services": select(
    mode == "selected" => services[]->{${serviceCard}},
    *[_type == "service" && ${inLang}] | order(coalesce(order, 9999) asc, title asc){${serviceCard}}
  )
`
