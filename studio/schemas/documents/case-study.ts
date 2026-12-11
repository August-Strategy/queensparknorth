import {defineArrayMember, defineField, defineType} from 'sanity'
import {CaseIcon} from '@sanity/icons/Case'
import {modulesField} from '../modules'
import {imageField, languageField, slugField} from '../shared/fields'

export const caseStudy = defineType({
  name: 'caseStudy',
  title: 'Case study',
  type: 'document',
  icon: CaseIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'details', title: 'Details'},
    {name: 'seo', title: 'SEO'},
  ],
  orderings: [
    {title: 'Manual order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
    {title: 'Newest first', name: 'yearDesc', by: [{field: 'year', direction: 'desc'}]},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'content', validation: (rule) => rule.required()}),
    slugField('title', 'content'),
    defineField({name: 'client', type: 'string', group: 'content'}),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 3,
      group: 'content',
      description: 'One or two sentences. Shown on cards and at the top of the case study.',
      validation: (rule) => rule.max(280),
    }),
    imageField('cover', {
      group: 'content',
      required: true,
      description: 'Used on cards and grids. A landscape image works best.',
    }),
    defineField({
      name: 'hero',
      title: 'Hero image or video',
      type: 'media',
      group: 'content',
      description: 'Shown at the top of the case study. Falls back to the cover image.',
    }),
    modulesField('sections', {story: true, group: 'content'}),
    defineField({name: 'year', type: 'number', group: 'details', validation: (rule) => rule.min(1900).max(2100).integer()}),
    defineField({
      name: 'services',
      type: 'array',
      group: 'details',
      of: [defineArrayMember({type: 'reference', to: [{type: 'service'}]})],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'related',
      title: 'Related case studies',
      type: 'array',
      group: 'details',
      of: [defineArrayMember({type: 'reference', to: [{type: 'caseStudy'}]})],
      validation: (rule) => rule.max(3).unique(),
    }),
    defineField({
      name: 'order',
      type: 'number',
      group: 'details',
      description: 'Lower numbers show first in "Latest" grids. Leave empty to sort by year.',
    }),
    defineField({name: 'seo', type: 'seo', group: 'seo'}),
    languageField,
  ],
  preview: {
    select: {title: 'title', client: 'client', year: 'year', media: 'cover'},
    prepare({title, client, year, media}) {
      return {title, subtitle: [client, year].filter(Boolean).join(' · '), media}
    },
  },
})
