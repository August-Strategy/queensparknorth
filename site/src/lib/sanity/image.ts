import {createImageUrlBuilder} from '@sanity/image-url'
import {sanityClient} from 'sanity:client'

export type SanityImage = {
  _type?: 'image'
  asset?: {
    _id: string
    url?: string
    metadata?: {lqip?: string; dimensions?: {width: number; height: number; aspectRatio: number}}
  } | null
  hotspot?: {x: number; y: number; height: number; width: number}
  crop?: {top: number; bottom: number; left: number; right: number}
  alt?: string | null
  caption?: string | null
} | null | undefined

const builder = createImageUrlBuilder(sanityClient)

export function urlFor(source: NonNullable<SanityImage>) {
  return builder.image(source as any).auto('format').fit('max')
}

/**
 * A PNG at a fixed width, never cropped, for places that can't negotiate
 * formats (search engines reading structured data). SVG uploads are rasterized.
 */
export function pngUrl(source: NonNullable<SanityImage>, width: number) {
  return builder.image(source as any).width(width).fit('max').format('png').url()
}

/** Width steps for srcset. Sanity resizes on its CDN, so these cost nothing to add. */
export const widths = [320, 480, 640, 800, 1024, 1280, 1600, 1920, 2400]

export function srcSet(source: NonNullable<SanityImage>, aspect?: number) {
  return widths
    .map((w) => {
      let url = urlFor(source).width(w)
      if (aspect) url = url.height(Math.round(w / aspect)).fit('crop')
      return `${url.url()} ${w}w`
    })
    .join(', ')
}

export function dimensions(source: SanityImage) {
  return source?.asset?.metadata?.dimensions ?? {width: 1600, height: 1000, aspectRatio: 1.6}
}
