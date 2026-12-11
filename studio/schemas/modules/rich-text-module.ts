import {defineField} from 'sanity'
import {BlockContentIcon} from '@sanity/icons/BlockContent'
import {defineModule} from './define-module'

export const richTextModule = defineModule({
  name: 'richTextModule',
  title: 'Text',
  icon: BlockContentIcon,
  group: 'content',
  description: 'Paragraphs, headings, lists and inline images.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'body', type: 'richText', validation: (rule) => rule.required()}),
  ],
})
