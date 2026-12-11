import {link, media} from '../../lib/sanity/fragments'
export const query = /* groq */ `eyebrow, heading, intro, media{${media}}, actions[]{${link}}`
