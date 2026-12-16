/** Attributes for each slide in a <Carousel>: a labelled group, e.g. "2 of 6". Same as the site's slideAttrs(). */
export function slideAttrs(index: number, total: number) {
  return {
    role: 'group' as const,
    'aria-roledescription': 'slide',
    'aria-label': `${index + 1} of ${total}`,
  }
}

/** Each slide's class: no shrinking, the gap as padding on its right (the engine needs slides edge to edge). */
export const slideGap = 'shrink-0 snap-start pr-(--spacing-gutter)'

/** What every carousel sends on its root as 'carousel:update', once per frame while it moves. */
export type CarouselUpdate = {
  /** 0 at the first slide, 1 at the last */
  progress: number
  /** Smoothed speed in slides per second; negative when moving back towards the first slide */
  speed: number
}
