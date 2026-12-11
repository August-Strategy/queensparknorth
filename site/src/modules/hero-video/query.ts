import {link, video} from '../../lib/sanity/fragments'
export const query = /* groq */ `eyebrow, heading, intro, video{${video}}, actions[]{${link}}, layout, dim`
