import {defineField} from 'sanity'
import {PinIcon} from '@sanity/icons/Pin'
import {defineModule} from './define-module'

// The full-screen 3D park map (interactive-map/ in the repo). Its places come from the
// stand-in file for now; a landmark document type and a list of references join this
// module once the Sanity project exists.
export const parkMap = defineModule({
  name: 'parkMap',
  title: 'Park map',
  icon: PinIcon,
  group: 'media',
  description: 'The interactive 3D map of the park, full screen. Best used once per site, on Home.',
  fields: [
    defineField({
      name: 'heading',
      type: 'string',
      description: 'Read by screen readers; not shown. Leave empty for "Explore the park".',
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 2,
      description: 'One or two sentences for screen readers about what the map shows; not shown.',
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}: {title?: string}) => ({title: title || 'Explore the park', subtitle: 'Park map'}),
  },
})
