import {defineArrayMember, defineField} from 'sanity'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {defineModule} from './define-module'

export const faq = defineModule({
  name: 'faq',
  title: 'FAQ',
  icon: HelpCircleIcon,
  group: 'content',
  description: 'Questions and answers that open and close.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({
      name: 'items',
      title: 'Questions',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'faqItem',
          fields: [
            defineField({name: 'question', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'answer', type: 'text', rows: 4, validation: (rule) => rule.required()}),
          ],
          preview: {select: {title: 'question', subtitle: 'answer'}},
        }),
      ],
      validation: (rule) => rule.min(1),
    }),
  ],
})
