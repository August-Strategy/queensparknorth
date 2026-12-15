// Module registry, query side. Each module's GROQ lives next to its component.
// Adding a module? Add its query here and its component in Modules.astro,
// with the same key as the Sanity schema name (docs/MODULES.md).
import {query as asymmetricGrid} from './asymmetric-grid/query'
import {query as bigStatement} from './big-statement/query'
import {query as caseStudyCarousel} from './case-study-carousel/query'
import {query as caseStudyGrid} from './case-study-grid/query'
import {query as contactForm} from './contact-form/query'
import {query as cta} from './cta/query'
import {query as expandingMedia} from './expanding-media/query'
import {query as faq} from './faq/query'
import {query as featuredCaseStudy} from './featured-case-study/query'
import {query as gallery} from './gallery/query'
import {query as hero} from './hero/query'
import {query as heroSplit} from './hero-split/query'
import {query as heroTrail} from './hero-trail/query'
import {query as heroVideo} from './hero-video/query'
import {query as horizontalStory} from './horizontal-story/query'
import {query as logoWall} from './logo-wall/query'
import {query as mediaCarousel} from './media-carousel/query'
import {query as mediaModule} from './media-module/query'
import {query as parkMap} from './park-map/query'
import {query as postList} from './post-list/query'
import {query as quote} from './quote/query'
import {query as richTextModule} from './rich-text-module/query'
import {query as servicesList} from './services-list/query'
import {query as stats} from './stats/query'
import {query as teamGrid} from './team-grid/query'
import {query as testimonials} from './testimonials/query'
import {query as textMedia} from './text-media/query'
import {query as workIndex} from './work-index/query'

export const moduleQueries: Record<string, string> = {
  hero,
  heroVideo,
  heroTrail,
  heroSplit,
  richTextModule,
  textMedia,
  mediaModule,
  gallery,
  asymmetricGrid,
  workIndex,
  bigStatement,
  expandingMedia,
  horizontalStory,
  mediaCarousel,
  testimonials,
  caseStudyCarousel,
  stats,
  quote,
  faq,
  caseStudyGrid,
  featuredCaseStudy,
  teamGrid,
  servicesList,
  logoWall,
  parkMap,
  postList,
  cta,
  contactForm,
}

/** Projection for any array of modules, e.g. `modules[]${modulesProjection}`. */
export const modulesProjection = /* groq */ `{
  _key,
  _type,
  tone,
  anchor,
  ${Object.entries(moduleQueries)
    .map(([type, projection]) => `_type == "${type}" => {${projection}}`)
    .join(',\n  ')}
}`
