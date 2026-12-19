// Mounts the park map when its section comes within reach of the screen, and plays its
// build-up intro (ground, paths, buildings, trees, labels) once the section is about 40% in view.
// Reduced motion: no intro, the map shows complete.
// From lg up, with motion, the section holds the map still for a full screen of scroll (sticky, in
// ParkMap.astro), and a gentle snap settles into that hold: when scrolling down comes to rest within
// a fifth of a screen short of it, the page eases the last bit so the map sits square under the name bar.
// It only acts once scrolling has stopped, so it never fights the reader.
// The Key elements cards link here ("See it on the map", data-map-place): the page scrolls to the map
// and the place's panel opens, after the build-up intro has started if it hadn't yet.
// Add ?map=dev to the URL in development for the design tools (style toggle, Model library).
import type {Landmark, ParkMap} from '@qpn/interactive-map'
import {DESKTOP, lenis} from '../../lib/motion'

export function initParkMap() {
  for (const section of document.querySelectorAll<HTMLElement>('[data-park-map]')) {
    const root = section.querySelector<HTMLElement>('[data-park-map-root]')
    const json = section.querySelector('[data-park-map-data]')?.textContent
    if (!root || !json) continue
    const {landmarks} = JSON.parse(json) as {landmarks: Landmark[]}
    const dev = import.meta.env.DEV && new URLSearchParams(location.search).get('map') === 'dev'

    let map: ParkMap | null = null
    let inView = false
    // A place asked for by a card link, opened once the map is mounted and on screen
    let pending: string | null = null
    const play = () => {
      if (!map || !inView) return
      map.playIntro()
      if (pending) map.focus(pending as Parameters<ParkMap['focus']>[0]), (pending = null)
    }

    document.addEventListener('click', (event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-map-place]')
      if (!link) return
      event.preventDefault()
      pending = link.dataset.mapPlace ?? null
      const hold = root.parentElement ?? root
      const done = () => play()
      if (lenis) lenis.scrollTo(hold, {offset: -NAME_BAR, duration: 1.2, onComplete: done})
      else hold.scrollIntoView({behavior: 'auto'}), done()
    })

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import('@qpn/interactive-map')
          .then(({mountParkMap}) => mountParkMap(root, {landmarks, dev, intro: true}))
          .then((mounted) => {
            map = mounted
            play()
          })
          .catch((error) => console.error('Park map:', error))
      },
      // Two screens ahead, so the loading and the shader warm-up are done before the sections just above it
      // (Key elements, the tree cards) are being scrolled
      {rootMargin: '200% 0px'},
    )
    near.observe(section)

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        inView = true
        seen.disconnect()
        play()
      },
      {threshold: 0.4},
    )
    seen.observe(root)
    snapToHold(root)
  }
}

/** Where the name bar ends, which is where the map sticks */
const NAME_BAR = 64

function snapToHold(root: HTMLElement) {
  const hold = root.parentElement
  if (!lenis || !hold) return
  const desktop = matchMedia(DESKTOP)
  // Lenis reports no direction on the last frame of a glide, so keep the last real one
  let down = false
  // At rest = the page has moved less than a pixel in the last tenth of a second (Lenis can keep
  // easing by fractions of a pixel for a while, so its own events aren't a reliable stop)
  let watching = false
  let last = 0
  const watch = () => {
    const y = scrollY
    if (Math.abs(y - last) >= 1) {
      last = y
      window.setTimeout(watch, 100)
      return
    }
    watching = false
    settle(y)
  }
  lenis.on('scroll', () => {
    if (lenis?.direction) down = lenis.direction === 1
    if (watching) return
    watching = true
    last = scrollY
    window.setTimeout(watch, 100)
  })
  const settle = (y: number) => {
    if (!desktop.matches || !lenis || !down) return
    if (hold.offsetHeight - root.offsetHeight <= 0) return
    // The scroll position where the hold begins
    const start = hold.getBoundingClientRect().top + y - NAME_BAR
    // Only on the way down, coming to rest just short of the hold
    if (y > start - innerHeight * 0.2 && y < start - 2) lenis.scrollTo(start, {duration: 0.7})
  }
}
