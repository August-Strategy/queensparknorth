// What the page hands to the map script: landmarks and interface text in the page's language.
import {standInLandmarks} from '@qpn/interactive-map/stand-in'
import type {Landmark, MapStrings} from '@qpn/interactive-map'
import {t, type Lang} from '../../lib/i18n'

export function mapStrings(lang: Lang): MapStrings {
  return {
    mapLabel: t('mapLabel', lang),
    planAlt: t('mapPlanAlt', lang),
    close: t('close', lang),
    viewMore: t('mapViewMore', lang),
    about: t('mapAbout', lang),
    previous: t('mapPrevious', lang),
    next: t('mapNext', lang),
    otherAreas: t('mapOtherAreas', lang),
    prevImage: t('mapPrevImage', lang),
    nextImage: t('mapNextImage', lang),
    gallery: t('mapGallery', lang),
    tree: t('mapTree', lang),
    treeStatus: [t('mapPreserved', lang), t('mapRemoved', lang), t('mapRelocated', lang), t('mapNew', lang)],
    status: {existing: t('mapExisting', lang), new: t('mapNew', lang), relocated: t('mapRelocated', lang)},
    treesInZone: t('mapTreesInZone', lang),
  }
}

/**
 * Stand-in content until landmarks are in Sanity. When they are: query them with the `image`
 * fragment, build `href` with paths.*(slug, lang), and pass keys and hrefs through clean()
 * (they're used as data, not rendered), never the text.
 */
export function mapLandmarks(): Landmark[] {
  return standInLandmarks.map(({source: _source, ...landmark}) => landmark)
}

/** JSON for a <script type="application/json">, safe to inline. */
export const inlineJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')
