import {image} from '../../lib/sanity/fragments'
export const query = /* groq */ `heading, intro, style, panelWidth, parallax, panels[]{_key, label, title, text, image{${image}}}`
