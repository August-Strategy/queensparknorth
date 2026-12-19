// Click sounds on the park map (components/sound.ts plays them, only while sound is on). The
// map's own code stays untouched: this watches what the map shows.
//   stone: a place opens in the panel, or the panel moves to another place (a zone button, a
//          landmark, a tap on the 3D park, the previous / next place links), or the map style changes
//   twig:  the panel closes; the panel's image arrows; the Model library's buttons
// A drag, orbit, hover or scroll opens nothing, so it stays silent: the sound follows the panel,
// not the pointer.
// It also marks the page while the panel is open (html[data-map-panel]), so the Sound pill can step
// aside from the panel's area buttons (SoundToggle.astro).
const click = (kind: 'main' | 'secondary') => dispatchEvent(new CustomEvent('qpn:click', {detail: kind}))

export function initMapSounds() {
  for (const root of document.querySelectorAll<HTMLElement>('[data-park-map-root]')) {
    let open = false
    let name = ''
    const check = () => {
      const drawer = root.querySelector('#qpn-drawer')
      if (!drawer) return
      const nowOpen = drawer.classList.contains('open')
      const nowName = root.querySelector('#qpn-dname')?.textContent ?? ''
      if (nowOpen && (!open || nowName !== name)) click('main')
      else if (!nowOpen && open) click('secondary')
      if (nowOpen !== open) document.documentElement.toggleAttribute('data-map-panel', nowOpen)
      open = nowOpen
      name = nowName
    }
    new MutationObserver(check).observe(root, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class']})

    root.addEventListener('click', (event) => {
      const target = (event.target as Element).closest('button')
      if (!target) return
      if (target.closest('.sty')) click('main')
      else if (target.matches('[data-g]') || target.closest('#qpn-lib') || target.id === 'qpn-libbtn') click('secondary')
    })
  }
}
