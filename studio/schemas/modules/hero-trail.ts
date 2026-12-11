import {defineArrayMember, defineField} from 'sanity'
import {SparkleIcon} from '@sanity/icons/Sparkle'
import {rangeField} from '../../components/range-field'
import {defineModule} from './define-module'

export const heroTrail = defineModule({
  name: 'heroTrail',
  title: 'Hero · Image trail',
  icon: SparkleIcon,
  group: 'content',
  description:
    'A full-screen opening section with a bold centred heading. Images drop along the cursor as visitors move it. On phones, a few images sit around the heading.',
  mediaField: 'images.0',
  fieldsets: [{name: 'look', title: 'Look', options: {collapsible: true, collapsed: false}}],
  fields: [
    defineField({name: 'eyebrow', type: 'string', description: 'Small label above the heading.'}),
    defineField({
      name: 'heading',
      type: 'text',
      rows: 2,
      description: 'Short and bold: two to five words read best. Press Enter for a line break.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'images',
      type: 'array',
      description:
        'The images that follow the cursor, in order. 8 to 15 works well; mix shapes and colours. They are decorative, so they need no alt text. The first six also sit around the heading on phones.',
      of: [defineArrayMember({type: 'image', options: {hotspot: true}})],
      options: {layout: 'grid'},
      validation: (rule) => [rule.min(4).error('Add at least four images'), rule.max(24)],
    }),
    defineField({
      name: 'actions',
      title: 'Buttons',
      type: 'array',
      of: [defineArrayMember({type: 'link'})],
      validation: (rule) => rule.max(2),
    }),
    defineField({
      name: 'invert',
      title: 'Invert heading over images',
      type: 'boolean',
      fieldset: 'look',
      description: 'The heading flips colour where an image passes under it, instead of sitting on top.',
      initialValue: false,
    }),
    rangeField({
      name: 'imageSize',
      title: 'Image size',
      description: 'How wide each image is, as a share of the screen.',
      initialValue: 15,
      min: 10,
      max: 24,
      unit: '%',
      ends: ['Small', 'Large'],
      fieldset: 'look',
    }),
    rangeField({
      name: 'spacing',
      title: 'Trail spacing',
      description: 'How far the cursor travels before the next image drops. Lower means a denser trail.',
      initialValue: 90,
      min: 40,
      max: 200,
      step: 10,
      unit: 'px',
      ends: ['Dense', 'Sparse'],
      fieldset: 'look',
    }),
  ],
})
