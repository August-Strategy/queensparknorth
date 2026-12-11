import {defineArrayMember, defineField, defineType} from 'sanity'
import {features} from '../../project'
import {altTextCheck} from '../shared/fields'

const internalTargets = [{type: 'page'}, {type: 'caseStudy'}, ...(features.blog ? [{type: 'post'}] : [])]

/** Rich text used in modules, case studies and blog posts. */
export const richText = defineType({
  name: 'richText',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Paragraph', value: 'normal'},
        {title: 'Heading 2', value: 'h2'},
        {title: 'Heading 3', value: 'h3'},
        {title: 'Heading 4', value: 'h4'},
        {title: 'Quote', value: 'blockquote'},
      ],
      lists: [
        {title: 'Bullets', value: 'bullet'},
        {title: 'Numbers', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Bold', value: 'strong'},
          {title: 'Italic', value: 'em'},
        ],
        annotations: [
          defineArrayMember({
            name: 'link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'URL',
                type: 'url',
                description: 'For an outside website or a mailto: link. Leave empty to pick a page instead.',
                validation: (rule) => rule.uri({scheme: ['http', 'https', 'mailto', 'tel'], allowRelative: true}),
              }),
              defineField({name: 'internal', title: 'Page on this site', type: 'reference', to: internalTargets}),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      name: 'image',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', title: 'Alternative text', type: 'string', description: 'Leave empty to use the alt text set on the image in the Media tab.', validation: (rule) => rule.custom(altTextCheck).warning()}),
        defineField({name: 'caption', type: 'string'}),
      ],
    }),
    defineArrayMember({type: 'video'}),
  ],
})
