// Site settings → Layout & style → Page transition. Each name is a file in
// src/transitions/ (the engine loads it by that name). "none" keeps plain page
// loads, without Astro's router. In development, add ?transition=<name> to any URL.
import {clean} from './clean'

export const PAGE_TRANSITIONS = ['none', 'curtain', 'wipe', 'columns', 'stack', 'slide-over', 'carousel'] as const
export type PageTransition = (typeof PAGE_TRANSITIONS)[number]

export function pageTransition(settings: any, override?: string | null, preview = false): PageTransition {
  // The Studio's preview never uses the router: click-to-edit needs plain page loads
  if (preview) return 'none'
  const requested = clean(override) || clean(settings?.pageTransition)
  return (PAGE_TRANSITIONS as readonly string[]).includes(requested) ? (requested as PageTransition) : 'none'
}
