import {defineField} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineModule} from './define-module'

export const postList = defineModule({
  name: 'postList',
  title: 'Blog posts',
  icon: DocumentTextIcon,
  group: 'lists',
  description: 'The latest blog or news posts.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({
      name: 'limit',
      title: 'How many',
      type: 'number',
      description: 'Leave empty to show all.',
      validation: (rule) => rule.min(1).integer(),
    }),
    defineField({name: 'category', type: 'string', description: 'Optional: only show posts with this category.'}),
  ],
})
