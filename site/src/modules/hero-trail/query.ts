import {image, link} from '../../lib/sanity/fragments'
export const query = /* groq */ `eyebrow, heading, images[]{${image}}, actions[]{${link}}, invert, imageSize, spacing`
