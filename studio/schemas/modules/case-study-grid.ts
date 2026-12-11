import {defineArrayMember, defineField} from 'sanity'
import {CaseIcon} from '@sanity/icons/Case'
import {defineModule} from './define-module'

export const caseStudyGrid = defineModule({
  name: 'caseStudyGrid',
  title: 'Case study grid',
  icon: CaseIcon,
  group: 'lists',
  description: 'Cards linking to case studies: the latest ones or a hand-picked set.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 2}),
    defineField({
      name: 'mode',
      title: 'Which case studies',
      type: 'string',
      options: {
        list: [
          {title: 'Latest', value: 'latest'},
          {title: 'Hand-picked', value: 'selected'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'latest',
    }),
    defineField({
      name: 'limit',
      title: 'How many',
      type: 'number',
      description: 'Leave empty to show all.',
      hidden: ({parent}) => parent?.mode === 'selected',
      validation: (rule) => rule.min(1).integer(),
    }),
    defineField({
      name: 'items',
      title: 'Case studies',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'caseStudy'}]})],
      hidden: ({parent}) => parent?.mode !== 'selected',
      validation: (rule) => rule.unique(),
    }),
  ],
})
