import {image} from '../../lib/sanity/fragments'
export const query = /* groq */ `heading, images[]{_key, ${image}, caption}`
