// Site settings → Layout & style → Cards: how case study cards look across the
// site (grid, carousel, related work). Base.astro reads it once per page and
// shares it through Astro.locals; CaseStudyCaption.astro renders it.
// In development, add ?cards=classic|caption to any URL to try a style.
import {clean} from './clean'

export type CardStyle = 'classic' | 'caption'
export type CardOptions = {style: CardStyle; numbers: boolean}

export function cardOptions(settings: any, override?: string | null): CardOptions {
  const requested = clean(override) || clean(settings?.cardStyle)
  const style: CardStyle = requested === 'caption' ? 'caption' : 'classic'
  return {style, numbers: style === 'caption' && Boolean(clean(settings?.cardNumbers))}
}
