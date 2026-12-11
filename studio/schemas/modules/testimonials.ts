import {defineArrayMember, defineField} from 'sanity'
import {BlockquoteIcon} from '@sanity/icons/Blockquote'
import {imageField} from '../shared/fields'
import {defineModule} from './define-module'

export const testimonials = defineModule({
  name: 'testimonials',
  title: 'Testimonials',
  icon: BlockquoteIcon,
  group: 'content',
  description: 'Several quotes, one at a time, that visitors click or swipe through.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({
      name: 'items',
      title: 'Quotes',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'testimonial',
          fields: [
            defineField({name: 'quote', type: 'text', rows: 4, validation: (rule) => rule.required()}),
            defineField({name: 'name', type: 'string'}),
            defineField({name: 'role', type: 'string', description: 'Title and company, e.g. "CMO, Campari"'}),
            imageField('image', {title: 'Portrait or logo'}),
          ],
          preview: {select: {title: 'quote', subtitle: 'name', media: 'image'}},
        }),
      ],
      validation: (rule) => rule.min(2).error('Add at least two quotes (use the Quote module for one)'),
    }),
  ],
})
