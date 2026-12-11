import {defineField, defineType} from 'sanity'
import {LinkIcon} from '@sanity/icons/Link'
import {features} from '../../project'

const internalTargets = [{type: 'page'}, {type: 'caseStudy'}, ...(features.blog ? [{type: 'post'}] : [])]

export const link = defineType({
  name: 'link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'linkType',
      title: 'Links to',
      type: 'string',
      options: {
        list: [
          {title: 'A page on this site', value: 'internal'},
          {title: 'Another website', value: 'external'},
          {title: 'An email address', value: 'email'},
        ],
        layout: 'radio',
      },
      initialValue: 'internal',
    }),
    defineField({
      name: 'internal',
      title: 'Page',
      type: 'reference',
      to: internalTargets,
      hidden: ({parent}) => parent?.linkType !== 'internal',
    }),
    defineField({
      name: 'anchor',
      type: 'string',
      description: 'Optional section ID to jump to on that page, without the #.',
      hidden: ({parent}) => parent?.linkType !== 'internal',
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      hidden: ({parent}) => parent?.linkType !== 'external',
      validation: (rule) => rule.uri({scheme: ['http', 'https']}),
    }),
    defineField({
      name: 'email',
      type: 'string',
      hidden: ({parent}) => parent?.linkType !== 'email',
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: 'newTab',
      title: 'Open in a new tab',
      type: 'boolean',
      initialValue: false,
      hidden: ({parent}) => parent?.linkType !== 'external',
    }),
  ],
  preview: {
    select: {title: 'label', type: 'linkType', url: 'url', email: 'email', page: 'internal.title'},
    prepare({title, type, url, email, page}) {
      const target = type === 'external' ? url : type === 'email' ? email : page
      return {title: title || 'Untitled link', subtitle: target, media: LinkIcon}
    },
  },
})
