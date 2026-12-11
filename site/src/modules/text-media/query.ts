import {link, media, richText} from '../../lib/sanity/fragments'
export const query = /* groq */ `eyebrow, heading, body[]{${richText}}, media{${media}}, mediaPosition, actions[]{${link}}`
