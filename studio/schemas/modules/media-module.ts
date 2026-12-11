import {defineField} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {defineModule} from './define-module'

export const mediaModule = defineModule({
  name: 'mediaModule',
  title: 'Image or video',
  icon: ImageIcon,
  group: 'media',
  description: 'One large image or video.',
  titleField: 'caption',
  mediaField: 'media.image',
  fields: [
    defineField({name: 'media', type: 'media', validation: (rule) => rule.required()}),
    defineField({name: 'caption', type: 'string'}),
    defineField({
      name: 'size',
      type: 'string',
      options: {
        list: [
          {title: 'Within the page margins', value: 'contained'},
          {title: 'Edge to edge', value: 'full'},
        ],
        layout: 'radio',
      },
      initialValue: 'contained',
    }),
  ],
})
