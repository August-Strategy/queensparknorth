// Mounts the park map when its section comes within reach of the screen.
// Add ?map=dev to the URL in development for the design tools (style toggle, Model library).
import type {Landmark} from '@qpn/interactive-map'

export function initParkMap() {
  for (const section of document.querySelectorAll<HTMLElement>('[data-park-map]')) {
    const root = section.querySelector<HTMLElement>('[data-park-map-root]')
    const json = section.querySelector('[data-park-map-data]')?.textContent
    if (!root || !json) continue
    const {landmarks} = JSON.parse(json) as {landmarks: Landmark[]}
    const dev = import.meta.env.DEV && new URLSearchParams(location.search).get('map') === 'dev'

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import('@qpn/interactive-map')
          .then(({mountParkMap}) => mountParkMap(root, {landmarks, dev}))
          .catch((error) => console.error('Park map:', error))
      },
      {rootMargin: '600px 0px'},
    )
    near.observe(section)
  }
}
