import {teamCard} from '../../lib/sanity/fragments'
export const query = /* groq */ `
  heading, intro, mode,
  "members": select(
    mode == "selected" => members[]->{${teamCard}},
    *[_type == "teamMember"] | order(coalesce(order, 9999) asc, name asc){${teamCard}}
  )
`
