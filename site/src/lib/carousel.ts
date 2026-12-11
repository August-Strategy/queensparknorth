import {t, type Lang} from './i18n'
import {clean} from './clean'

/** Attributes for each slide in a <Carousel>: a labelled group, e.g. "2 of 6". */
export function slideAttrs(index: number, total: number, lang: Lang = 'en') {
  return {
    role: 'group' as const,
    'aria-roledescription': 'slide',
    'aria-label': `${index + 1} ${t('of', lang)} ${total}`,
  }
}

/** Slide widths for the "Slide size" setting: share of the content width per breakpoint. */
export const slideWidths = {
  small: 'w-[70%] sm:w-[45%] lg:w-[30%]',
  medium: 'w-[85%] sm:w-[60%] lg:w-[45%]',
  large: 'w-[90%] lg:w-[70%]',
  full: 'w-full',
} as const

/** Gap between slides: padding on the right of each slide (the engine needs slides edge to edge).
 *  Follows the Grid gap in Site settings → Layout & style. */
export const slideGap = 'shrink-0 snap-start pr-gutter'

/** Parallax settings from a carousel module (Motion fields in the Studio), with defaults. */
export function carouselMotion(block: {
  parallax?: boolean | null
  parallaxAmount?: number | null
  parallaxDirection?: string | null
  speedEffect?: number | null
}) {
  if (!block.parallax) return null
  return {
    amount: block.parallaxAmount ?? 40,
    direction: clean(block.parallaxDirection) === 'with' ? 'with' : 'against',
    speed: block.speedEffect ?? 30,
  } as const
}

export type CarouselMotion = ReturnType<typeof carouselMotion>
