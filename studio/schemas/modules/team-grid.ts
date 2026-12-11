import {defineArrayMember, defineField} from 'sanity'
import {UsersIcon} from '@sanity/icons/Users'
import {defineModule} from './define-module'

export const teamGrid = defineModule({
  name: 'teamGrid',
  title: 'Team grid',
  icon: UsersIcon,
  group: 'lists',
  description: 'Team members with photo, name and role.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 2}),
    defineField({
      name: 'mode',
      title: 'Who to show',
      type: 'string',
      options: {
        list: [
          {title: 'Everyone', value: 'all'},
          {title: 'Hand-picked', value: 'selected'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'all',
    }),
    defineField({
      name: 'members',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'teamMember'}]})],
      hidden: ({parent}) => parent?.mode !== 'selected',
      validation: (rule) => rule.unique(),
    }),
  ],
})
