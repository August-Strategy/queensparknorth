import {defineField} from 'sanity'
import {ExpandIcon} from '@sanity/icons/Expand'
import {rangeField} from '../../components/range-field'
import {defineModule} from './define-module'

export const expandingMedia = defineModule({
  name: 'expandingMedia',
  title: 'Expanding media',
  icon: ExpandIcon,
  group: 'media',
  description: 'An image or video that starts as a small frame and grows to fill the screen as visitors scroll.',
  mediaField: 'media.image',
  fieldsets: [{name: 'look', title: 'Look', options: {collapsible: true, collapsed: false}}],
  fields: [
    defineField({name: 'heading', type: 'string', description: 'Optional, shown over the media. Short works best, e.g. "Made to be remembered".'}),
    defineField({
      name: 'headingStyle',
      title: 'Heading motion',
      type: 'string',
      description: 'Split: the heading breaks in two and the halves slide out to the edges as the media grows. Fade: it fades away.',
      options: {
        list: [
          {title: 'Split', value: 'split'},
          {title: 'Fade', value: 'fade'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'split',
      hidden: ({parent}) => !(parent as {heading?: string} | undefined)?.heading,
    }),
    defineField({
      name: 'media',
      type: 'media',
      description: 'A silent loop works best for video. Use a landscape image or video.',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'caption', type: 'string', description: 'Optional, shown under the media once it fills the screen.'}),
    rangeField({
      name: 'startSize',
      title: 'Starting size',
      description: 'How big the frame is before it grows, as a share of the screen.',
      min: 20,
      max: 80,
      initialValue: 40,
      ends: ['Small', 'Large'],
      fieldset: 'look',
    }),
    rangeField({
      name: 'rounding',
      title: 'Corner rounding',
      description: 'Rounded corners at the start, straightening out as it fills the screen.',
      initialValue: 40,
      ends: ['Square', 'Round'],
      fieldset: 'look',
    }),
  ],
})
