import {defineField, defineType} from 'sanity'
import {SearchIcon} from '@sanity/icons/Search'
import {imageField} from '../shared/fields'

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  icon: SearchIcon,
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'Shown in search results and browser tabs. Defaults to the page title.',
      validation: (rule) => rule.max(60).warning('Search engines cut titles after about 60 characters'),
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(160).warning('Keep it under 160 characters'),
    }),
    imageField('image', {title: 'Share image', description: 'Used when the page is shared on social media. 1200 × 630 works best.'}),
    defineField({
      name: 'noIndex',
      title: 'Hide from search engines',
      type: 'boolean',
      initialValue: false,
    }),
  ],
})
