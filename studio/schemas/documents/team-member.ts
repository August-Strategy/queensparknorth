import {defineArrayMember, defineField, defineType} from 'sanity'
import {UserIcon} from '@sanity/icons/User'
import {imageField} from '../shared/fields'

export const teamMember = defineType({
  name: 'teamMember',
  title: 'Team member',
  type: 'document',
  icon: UserIcon,
  orderings: [{title: 'Manual order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'role', type: 'string'}),
    imageField('photo', {description: 'A portrait. Use the same crop and background across the team.'}),
    defineField({name: 'bio', type: 'text', rows: 4}),
    defineField({
      name: 'links',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'profileLink',
          fields: [
            defineField({name: 'label', type: 'string', description: 'e.g. LinkedIn', validation: (rule) => rule.required()}),
            defineField({name: 'url', title: 'URL', type: 'url', validation: (rule) => rule.required()}),
          ],
        }),
      ],
    }),
    defineField({name: 'order', type: 'number', description: 'Lower numbers show first.'}),
  ],
  preview: {select: {title: 'name', subtitle: 'role', media: 'photo'}},
})
