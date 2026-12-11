import {caseStudy} from './documents/case-study'
import {formSubmission} from './documents/form-submission'
import {page} from './documents/page'
import {post} from './documents/post'
import {service} from './documents/service'
import {settings} from './documents/settings'
import {teamMember} from './documents/team-member'
import {allModules} from './modules'
import {link} from './objects/link'
import {media} from './objects/media'
import {navGroup} from './objects/nav-group'
import {richText} from './objects/rich-text'
import {seo} from './objects/seo'
import {video} from './objects/video'

export const schemaTypes = [
  // Documents
  page,
  caseStudy,
  teamMember,
  service,
  post,
  settings,
  formSubmission,
  // Objects
  link,
  navGroup,
  seo,
  video,
  media,
  richText,
  // Page-builder modules
  ...allModules,
]

/** Documents that exist once, edited from Site settings. */
export const singletonTypes = new Set(['settings'])
