import {defineArrayMember, defineField} from 'sanity'
import {StarIcon} from '@sanity/icons/Star'
import {defineModule} from './define-module'

export const hero = defineModule({
  name: 'hero',
  title: 'Hero',
  icon: StarIcon,
  group: 'content',
  description: 'The opening section of a page: a big statement, optional media and up to two buttons.',
  mediaField: 'media.image',
  fields: [
    defineField({name: 'eyebrow', type: 'string', description: 'Small label above the heading.'}),
    defineField({name: 'heading', type: 'text', rows: 2, validation: (rule) => rule.required()}),
    defineField({name: 'intro', type: 'text', rows: 3}),
    defineField({name: 'media', type: 'media'}),
    defineField({
      name: 'actions',
      title: 'Buttons',
      type: 'array',
      of: [defineArrayMember({type: 'link'})],
      validation: (rule) => rule.max(2),
    }),
  ],
})
