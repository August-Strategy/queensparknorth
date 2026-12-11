import {defineField, defineType} from 'sanity'
import {ThListIcon} from '@sanity/icons/ThList'
import {imageField, languageField} from '../shared/fields'

export const service = defineType({
  name: 'service',
  type: 'document',
  icon: ThListIcon,
  orderings: [{title: 'Manual order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  fields: [
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'summary', type: 'text', rows: 3}),
    defineField({name: 'description', type: 'richText'}),
    imageField('image'),
    defineField({name: 'order', type: 'number', description: 'Lower numbers show first.'}),
    languageField,
  ],
  preview: {select: {title: 'title', subtitle: 'summary', media: 'image'}},
})
