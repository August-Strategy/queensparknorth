import {image} from '../../lib/sanity/fragments'
export const query = /* groq */ `heading, items[]{_key, quote, name, role, image{${image}}}`
