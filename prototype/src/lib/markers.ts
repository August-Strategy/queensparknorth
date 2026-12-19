import type {NavItem} from '../content/types'

/** Full class names so Tailwind sees them. */
export const markerBg: Record<NavItem['marker'], string> = {
  canopy: 'bg-canopy',
  sage: 'bg-sage',
  rust: 'bg-rust',
  granite: 'bg-granite',
  pebble: 'bg-pebble',
}
