// Mounts the 3D park map when its section comes within reach of the screen, and frees it
// (render loop, listeners, GPU memory) when the page is left.
// In development, add ?map=dev to the URL for the design tools (style toggle, Model library).
import type {ParkMap} from '@qpn/interactive-map'
import {onEveryPage, pageAll} from '../../lib/page'

onEveryPage((page) => {
  for (const section of pageAll('[data-park-map]')) {
    const root = section.querySelector<HTMLElement>('[data-park-map-root]')
    const json = section.querySelector('[data-park-map-data]')?.textContent
    if (!root || !json) continue
    const {landmarks, strings} = JSON.parse(json)
    const dev = import.meta.env.DEV && new URLSearchParams(location.search).get('map') === 'dev'
    let map: ParkMap | null = null

    const start = async () => {
      const [{mountParkMap}] = await Promise.all([import('@qpn/interactive-map'), import('@qpn/interactive-map/fonts.css')])
      if (page.signal.aborted) return
      const mounted = await mountParkMap(root, {landmarks, strings, dev})
      if (page.signal.aborted) mounted.destroy()
      else map = mounted
    }
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        start().catch((error) => console.error('Park map:', error))
      },
      {rootMargin: '600px 0px'},
    )
    near.observe(section)
    page.onLeave(() => {
      near.disconnect()
      map?.destroy()
    })
  }
})
