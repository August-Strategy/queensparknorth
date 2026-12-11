import {link, media} from '../../lib/sanity/fragments'
export const query = /* groq */ `
  eyebrow, heading, intro, actions[]{${link}}, media{${media}}, caption,
  facts[]{_key, label, value}, mediaSide
`
