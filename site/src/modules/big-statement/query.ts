import {image} from '../../lib/sanity/fragments'
export const query = /* groq */ `
  eyebrow, textSize, fade,
  statement[]{..., children[]{..., _type == "inlineImage" => {${image}}}}
`
