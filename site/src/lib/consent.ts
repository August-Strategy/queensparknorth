// The visitor's answer to the cookie notice (Site settings → Privacy), kept in
// this browser only. Anything that sets cookies or tracks visitors (analytics,
// pixels, embeds) must wait for "granted":
//
//   import {onConsent} from '../lib/consent'
//   onConsent(() => { /* load the analytics script */ })
//
// or, from a plain <script> tag:
//   window.augustConsent?.granted() || addEventListener('august:consent', (e) => e.detail === 'granted' && load())
//
// When the cookie notice is off, nothing asks, so nothing is ever granted:
// only add tracking that sets cookies together with the notice.

export type Consent = 'granted' | 'denied'

const KEY = 'august-consent'
const EVENT = 'august:consent'

export function getConsent(): Consent | null {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

export function setConsent(value: Consent) {
  try {
    localStorage.setItem(KEY, value)
  } catch {
    // Private mode or storage blocked: the answer lasts for this page only
  }
  dispatchEvent(new CustomEvent<Consent>(EVENT, {detail: value}))
}

export function clearConsent() {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}

/** Runs `callback` once consent is granted: now if it already is, or when the visitor accepts. */
export function onConsent(callback: () => void) {
  if (getConsent() === 'granted') return callback()
  const listener = (event: Event) => {
    if ((event as CustomEvent<Consent>).detail !== 'granted') return
    removeEventListener(EVENT, listener)
    callback()
  }
  addEventListener(EVENT, listener)
}

declare global {
  interface Window {
    augustConsent?: {granted: () => boolean; get: () => Consent | null}
  }
}

window.augustConsent = {granted: () => getConsent() === 'granted', get: getConsent}
