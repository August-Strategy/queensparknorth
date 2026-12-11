import {defineArrayMember, defineField} from 'sanity'
import {SplitHorizontalIcon} from '@sanity/icons/SplitHorizontal'
import {defineModule} from './define-module'

export const textMedia = defineModule({
  name: 'textMedia',
  title: 'Text and media',
  icon: SplitHorizontalIcon,
  group: 'content',
  description: 'Text on one side, an image or video on the other.',
  mediaField: 'media.image',
  fields: [
    defineField({name: 'eyebrow', type: 'string'}),
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'body', type: 'richText'}),
    defineField({name: 'media', type: 'media', validation: (rule) => rule.required()}),
    defineField({
      name: 'mediaPosition',
      title: 'Media side',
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
    defineField({
      name: 'actions',
      title: 'Buttons',
      type: 'array',
      of: [defineArrayMember({type: 'link'})],
      validation: (rule) => rule.max(2),
    }),
  ],
})
