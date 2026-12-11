import {defineArrayMember, defineField} from 'sanity'
import {StackIcon} from '@sanity/icons/Stack'
import {defineModule} from './define-module'

export const logoWall = defineModule({
  name: 'logoWall',
  title: 'Logo wall',
  icon: StackIcon,
  group: 'media',
  description: 'Client or partner logos.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({
      name: 'logos',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'logo',
          fields: [
            defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
            defineField({
              name: 'image',
              type: 'image',
              description: 'SVG or transparent PNG works best.',
              validation: (rule) => rule.required(),
            }),
            defineField({name: 'url', title: 'URL', type: 'url'}),
          ],
          preview: {select: {title: 'name', media: 'image'}},
        }),
      ],
      validation: (rule) => rule.min(1),
    }),
  ],
})
