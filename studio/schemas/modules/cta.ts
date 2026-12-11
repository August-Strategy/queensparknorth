import {defineArrayMember, defineField} from 'sanity'
import {BoltIcon} from '@sanity/icons/Bolt'
import {defineModule} from './define-module'

export const cta = defineModule({
  name: 'cta',
  title: 'Call to action',
  icon: BoltIcon,
  group: 'actions',
  description: 'A short prompt with buttons, e.g. "Start a project".',
  fields: [
    defineField({name: 'heading', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'body', type: 'text', rows: 3}),
    defineField({
      name: 'actions',
      title: 'Buttons',
      type: 'array',
      of: [defineArrayMember({type: 'link'})],
      validation: (rule) => rule.min(1).max(2),
    }),
  ],
})
