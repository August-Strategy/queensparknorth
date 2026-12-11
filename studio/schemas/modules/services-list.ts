import {defineArrayMember, defineField} from 'sanity'
import {ThListIcon} from '@sanity/icons/ThList'
import {defineModule} from './define-module'

export const servicesList = defineModule({
  name: 'servicesList',
  title: 'Services list',
  icon: ThListIcon,
  group: 'lists',
  description: 'Services or capabilities with a short summary each.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 2}),
    defineField({
      name: 'mode',
      title: 'Which services',
      type: 'string',
      options: {
        list: [
          {title: 'All', value: 'all'},
          {title: 'Hand-picked', value: 'selected'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'all',
    }),
    defineField({
      name: 'services',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'service'}]})],
      hidden: ({parent}) => parent?.mode !== 'selected',
      validation: (rule) => rule.unique(),
    }),
  ],
})
