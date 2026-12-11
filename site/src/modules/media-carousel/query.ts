import {media} from '../../lib/sanity/fragments'
export const query = /* groq */ `heading, slideSize, loop, parallax, parallaxAmount, parallaxDirection, speedEffect, slides[]{_key, caption, media{${media}}}`
