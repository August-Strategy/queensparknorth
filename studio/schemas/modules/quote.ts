import {defineField} from 'sanity'
import {CommentIcon} from '@sanity/icons/Comment'
import {imageField} from '../shared/fields'
import {defineModule} from './define-module'

export const quote = defineModule({
  name: 'quote',
  title: 'Quote',
  icon: CommentIcon,
  group: 'content',
  description: 'A testimonial or pull quote.',
  titleField: 'quote',
  mediaField: 'image',
  fields: [
    defineField({name: 'quote', type: 'text', rows: 4, validation: (rule) => rule.required()}),
    defineField({name: 'name', type: 'string'}),
    defineField({name: 'role', type: 'string', description: 'Title and company, e.g. "CMO, Campari"'}),
    imageField('image', {title: 'Portrait or logo'}),
  ],
})
