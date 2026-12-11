import {defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons/Document'
import {modulesField} from '../modules'
import {languageField, slugField} from '../shared/fields'

export const page = defineType({
  name: 'page',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'content', validation: (rule) => rule.required()}),
    slugField('title', 'content'),
    modulesField('modules', {group: 'content'}),
    defineField({name: 'seo', type: 'seo', group: 'seo'}),
    languageField,
  ],
  preview: {
    select: {title: 'title', slug: 'slug.current'},
    prepare({title, slug}) {
      return {title: title || 'Untitled page', subtitle: slug ? `/${slug === 'home' ? '' : slug}` : 'No slug yet'}
    },
  },
})
