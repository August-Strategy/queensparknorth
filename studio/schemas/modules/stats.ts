import {defineArrayMember, defineField} from 'sanity'
import {BarChartIcon} from '@sanity/icons/BarChart'
import {defineModule} from './define-module'

export const stats = defineModule({
  name: 'stats',
  title: 'Stats',
  icon: BarChartIcon,
  group: 'content',
  description: 'Key numbers, such as results from a case study.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({
      name: 'items',
      title: 'Numbers',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'stat',
          fields: [
            defineField({name: 'value', type: 'string', description: 'e.g. "3.2M" or "+48%"', validation: (rule) => rule.required()}),
            defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
          ],
          preview: {select: {title: 'value', subtitle: 'label'}},
        }),
      ],
      validation: (rule) => rule.min(1).max(6),
    }),
  ],
})
