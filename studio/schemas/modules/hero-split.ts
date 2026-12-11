import {defineArrayMember, defineField} from 'sanity'
import {SplitHorizontalIcon} from '@sanity/icons/SplitHorizontal'
import {defineModule} from './define-module'

export const heroSplit = defineModule({
  name: 'heroSplit',
  title: 'Hero · Editorial split',
  icon: SplitHorizontalIcon,
  group: 'content',
  description: 'An opening section with a large heading on one side and a tall image or video on the other, plus a row of key facts.',
  mediaField: 'media.image',
  preview: {
    select: {heading: 'heading', media: 'media.image'},
    prepare({heading, media}) {
      const text = (heading ?? [])
        .flatMap((block: any) => block.children ?? [])
        .map((child: any) => child.text ?? '')
        .join('')
      return {title: text || 'Hero · Editorial split', subtitle: 'Hero · Editorial split', media: media || SplitHorizontalIcon}
    },
  },
  fields: [
    defineField({name: 'eyebrow', type: 'string', description: 'Small label above the heading.'}),
    defineField({
      name: 'heading',
      type: 'array',
      description: 'Select a few words and make them Italic to set them in the accent style, e.g. "Brands with a point of view, *built to last*."',
      validation: (rule) => rule.required(),
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {decorators: [{title: 'Italic', value: 'em'}], annotations: []},
        }),
      ],
    }),
    defineField({name: 'intro', type: 'text', rows: 3}),
    defineField({
      name: 'actions',
      title: 'Buttons',
      type: 'array',
      of: [defineArrayMember({type: 'link'})],
      validation: (rule) => rule.max(2),
    }),
    defineField({
      name: 'media',
      type: 'media',
      description: 'A tall image works best (portrait, at least 1600px high). Videos play as a silent loop.',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'caption', type: 'string', description: 'Small line over the bottom of the image, e.g. the project it comes from.'}),
    defineField({
      name: 'facts',
      title: 'Key facts',
      type: 'array',
      description: 'Up to four short facts along the bottom, e.g. Services: Brand, Web, Film.',
      validation: (rule) => rule.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'fact',
          fields: [
            defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'value', type: 'string', validation: (rule) => rule.required()}),
          ],
          preview: {select: {title: 'value', subtitle: 'label'}},
        }),
      ],
    }),
    defineField({
      name: 'mediaSide',
      title: 'Image side',
      type: 'string',
      options: {
        list: [
          {title: 'Right', value: 'right'},
          {title: 'Left', value: 'left'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'right',
    }),
  ],
})
