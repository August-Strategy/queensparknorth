import {defineArrayMember, defineField} from 'sanity'
import {HighlightIcon} from '@sanity/icons/Highlight'
import {rangeField} from '../../components/range-field'
import {altTextCheck} from '../shared/fields'
import {defineModule} from './define-module'

export const bigStatement = defineModule({
  name: 'bigStatement',
  title: 'Big statement',
  icon: HighlightIcon,
  group: 'content',
  description: 'A large paragraph whose words light up one by one as visitors scroll through it.',
  titleField: 'eyebrow',
  fieldsets: [{name: 'look', title: 'Look', options: {collapsible: true, collapsed: false}}],
  preview: {
    select: {statement: 'statement', eyebrow: 'eyebrow'},
    prepare({statement, eyebrow}) {
      const text = (statement ?? [])
        .flatMap((block: any) => block.children ?? [])
        .map((child: any) => child.text ?? '')
        .join('')
      return {title: text || eyebrow || 'Big statement', subtitle: 'Big statement', media: HighlightIcon}
    },
  },
  fields: [
    defineField({name: 'eyebrow', type: 'string', description: 'Small label above, e.g. "Our belief".'}),
    defineField({
      name: 'statement',
      type: 'array',
      description: 'Keep it to two or three sentences. Select words to make them Italic or Accent. Use the image button to drop a small picture between words.',
      validation: (rule) => rule.required(),
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [
              {title: 'Italic', value: 'em'},
              {title: 'Accent colour', value: 'accent'},
            ],
            annotations: [],
          },
          of: [
            defineArrayMember({
              type: 'image',
              name: 'inlineImage',
              title: 'Small image',
              options: {hotspot: true},
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alternative text',
                  type: 'string',
                  description: 'Leave empty if decorative, or to use the alt text set in the Media tab.',
                  validation: (rule) => rule.custom(altTextCheck).warning(),
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    rangeField({
      name: 'textSize',
      title: 'Text size',
      initialValue: 50,
      ends: ['Large', 'Huge'],
      fieldset: 'look',
    }),
    rangeField({
      name: 'fade',
      title: 'Starting fade',
      description: 'How faint the words are before they light up. 0 turns the effect off.',
      initialValue: 80,
      ends: ['None', 'Very faint'],
      fieldset: 'look',
    }),
  ],
})
