import {image} from '../../lib/sanity/fragments'
export const query = /* groq */ `heading, logos[]{_key, name, url, image{${image}}}`
