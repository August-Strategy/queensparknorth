// Stand-in landmark content, until the landmarks live in Sanity. Text and images are from the
// design team's deck (Nov 23, 2026) and are placeholders for the final copy.
import type {Landmark} from './index'
import raw from '../stand-in/landmarks.json'

const imageFiles = import.meta.glob<string>('../stand-in/img/*.jpg', {query: '?url', import: 'default', eager: true})
const images = Object.fromEntries(Object.entries(imageFiles).map(([path, url]) => [path.split('/').pop()!.replace('.jpg', ''), url]))
const kind = (name: string) => (name.startsWith('photo') ? 'archive photo' : name.startsWith('render') ? 'design render' : 'design reference')

type Raw = {key: string; name: string; status: string | null; summary: string; facts: Landmark['facts']; body: string[]; images: string[]; source: string}

export const standInLandmarks: (Landmark & {source: string})[] = (raw as Raw[]).map((l) => ({
  ...l,
  key: l.key as Landmark['key'],
  status: l.status as Landmark['status'],
  images: l.images.map((name, k) => ({src: images[name], alt: `${l.name}, ${kind(name)} ${k + 1} of ${l.images.length}`})),
}))
