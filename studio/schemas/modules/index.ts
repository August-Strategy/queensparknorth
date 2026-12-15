// The module registry. To add a module: create its file in this folder, add it
// to `allModules`, then add the matching component and query in
// site/src/modules (see docs/MODULES.md, or ask Claude to "add a module").
import {defineArrayMember, defineField} from 'sanity'
import {features} from '../../project'
import {caseStudyGrid} from './case-study-grid'
import {contactForm} from './contact-form'
import {cta} from './cta'
import {faq} from './faq'
import {featuredCaseStudy} from './featured-case-study'
import {gallery} from './gallery'
import {hero} from './hero'
import {heroSplit} from './hero-split'
import {heroTrail} from './hero-trail'
import {heroVideo} from './hero-video'
import {logoWall} from './logo-wall'
import {parkMap} from './park-map'
import {mediaModule} from './media-module'
import {postList} from './post-list'
import {quote} from './quote'
import {richTextModule} from './rich-text-module'
import {servicesList} from './services-list'
import {stats} from './stats'
import {teamGrid} from './team-grid'
import {textMedia} from './text-media'
import {caseStudyCarousel} from './case-study-carousel'
import {mediaCarousel} from './media-carousel'
import {testimonials} from './testimonials'
import {bigStatement} from './big-statement'
import {expandingMedia} from './expanding-media'
import {horizontalStory} from './horizontal-story'
import {asymmetricGrid} from './asymmetric-grid'
import {workIndex} from './work-index'

export const allModules = [
  hero,
  heroVideo,
  heroTrail,
  heroSplit,
  bigStatement,
  richTextModule,
  textMedia,
  mediaModule,
  expandingMedia,
  gallery,
  mediaCarousel,
  stats,
  quote,
  testimonials,
  faq,
  horizontalStory,
  caseStudyGrid,
  asymmetricGrid,
  workIndex,
  caseStudyCarousel,
  featuredCaseStudy,
  teamGrid,
  servicesList,
  logoWall,
  parkMap,
  postList,
  cta,
  contactForm,
]

/** Modules available on pages. Blog modules only appear when the blog feature is on. */
const pageModuleNames = allModules
  .filter((module) => features.blog || module.name !== 'postList')
  .map((module) => module.name)

/** Modules allowed inside a case study's story sections. */
const storyModuleNames = ['bigStatement', 'richTextModule', 'textMedia', 'mediaModule', 'expandingMedia', 'gallery', 'mediaCarousel', 'stats', 'quote']

const groups = [
  {name: 'content', title: 'Content'},
  {name: 'media', title: 'Media'},
  {name: 'lists', title: 'Lists'},
  {name: 'actions', title: 'Actions'},
] as const

function insertMenu(names: string[]) {
  return {
    filter: 'auto' as const,
    groups: groups
      .map((group) => ({
        name: group.name,
        title: group.title,
        of: allModules.filter((m) => m.group === group.name && names.includes(m.name)).map((m) => m.name),
      }))
      .filter((group) => group.of.length > 0),
    // Grid shows a picture of each module (studio/static/modules, made by
    // npm run handbook:shots); list is the compact fallback
    views: [
      {name: 'grid' as const, previewImageUrl: (name: string) => `/static/modules/${name}.jpg`},
      {name: 'list' as const},
    ],
  }
}

/** The page builder field. Use on any document that should be built from modules. */
export function modulesField(name = 'modules', options: {story?: boolean; group?: string} = {}) {
  const names = options.story ? storyModuleNames : pageModuleNames
  return defineField({
    name,
    title: options.story ? 'Story' : 'Modules',
    type: 'array',
    group: options.group,
    of: names.map((type) => defineArrayMember({type})),
    options: {insertMenu: insertMenu(names)},
  })
}
