// Mounts the park map when its section comes within reach of the screen, and plays its
// build-up intro (ground, paths, buildings, trees, labels) once the section is about 40% in view.
// Reduced motion: no intro, the map shows complete.
// Add ?map=dev to the URL in development for the design tools (style toggle, Model library).
import type {Landmark, ParkMap} from '@qpn/interactive-map'

export function initParkMap() {
  for (const section of document.querySelectorAll<HTMLElement>('[data-park-map]')) {
    const root = section.querySelector<HTMLElement>('[data-park-map-root]')
    const json = section.querySelector('[data-park-map-data]')?.textContent
    if (!root || !json) continue
    const {landmarks} = JSON.parse(json) as {landmarks: Landmark[]}
    const dev = import.meta.env.DEV && new URLSearchParams(location.search).get('map') === 'dev'

    let map: ParkMap | null = null
    let inView = false
    const play = () => {
      if (map && inView) map.playIntro()
    }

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
      {rootMargin: '600px 0px'},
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
  }
}
