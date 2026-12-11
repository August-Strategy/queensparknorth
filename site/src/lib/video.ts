import {clean} from './clean'

export type VideoValue = {
  source?: 'link' | 'mux' | null
  url?: string | null
  playback?: 'player' | 'loop' | null
  title?: string | null
  muxPlaybackId?: string | null
  poster?: any
} | null | undefined

type Embed =
  | {kind: 'vimeo'; id: string; hash?: string}
  | {kind: 'youtube'; id: string}
  | {kind: 'mux'; id: string}
  | null

export function parseVideo(video: VideoValue): Embed {
  if (!video) return null
  const source = clean(video.source) || 'link'
  if (source === 'mux') {
    const id = clean(video.muxPlaybackId)
    return id ? {kind: 'mux', id} : null
  }
  const url = clean(video.url) || ''
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?/i)
  if (vimeo) return {kind: 'vimeo', id: vimeo[1], hash: vimeo[2]}
  const youtube = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/i)
  if (youtube) return {kind: 'youtube', id: youtube[1]}
  return null
}

/** Embed URL for Vimeo or YouTube. Silent loops autoplay muted with no controls. */
export function embedUrl(embed: Exclude<Embed, null>, loop: boolean): string {
  if (embed.kind === 'vimeo') {
    const params = new URLSearchParams({dnt: '1'})
    if (embed.hash) params.set('h', embed.hash)
    if (loop) params.set('background', '1')
    return `https://player.vimeo.com/video/${embed.id}?${params}`
  }
  if (embed.kind === 'youtube') {
    const params = new URLSearchParams({rel: '0', modestbranding: '1', playsinline: '1'})
    if (loop) {
      params.set('autoplay', '1')
      params.set('mute', '1')
      params.set('loop', '1')
      params.set('controls', '0')
      params.set('playlist', embed.id)
      // Lets the pause button control the player (see Video.astro)
      params.set('enablejsapi', '1')
    }
    return `https://www.youtube-nocookie.com/embed/${embed.id}?${params}`
  }
  return ''
}
