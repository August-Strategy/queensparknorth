import {defineArrayMember, defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {imageField, languageField, slugField} from '../shared/fields'

export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  orderings: [{title: 'Newest first', name: 'publishedDesc', by: [{field: 'publishedAt', direction: 'desc'}]}],
  fields: [
    defineField({name: 'title', type: 'string', group: 'content', validation: (rule) => rule.required()}),
    slugField('title', 'content'),
    defineField({
      name: 'publishedAt',
      title: 'Date',
      type: 'datetime',
      group: 'content',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'author', type: 'reference', to: [{type: 'teamMember'}], group: 'content'}),
    defineField({
      name: 'categories',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
    }),
    defineField({name: 'excerpt', type: 'text', rows: 3, group: 'content', validation: (rule) => rule.max(240)}),
    imageField('cover', {group: 'content'}),
    defineField({name: 'body', type: 'richText', group: 'content'}),
    defineField({name: 'seo', type: 'seo', group: 'seo'}),
    languageField,
  ],
  preview: {
    select: {title: 'title', date: 'publishedAt', media: 'cover'},
    prepare({title, date, media}) {
      return {title, subtitle: date ? new Date(date).toLocaleDateString() : 'No date', media}
    },
  },
})
