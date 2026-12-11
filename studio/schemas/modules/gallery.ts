import {defineArrayMember, defineField} from 'sanity'
import {ImagesIcon} from '@sanity/icons/Images'
import {defineModule} from './define-module'
import {altTextCheck} from '../shared/fields'

export const gallery = defineModule({
  name: 'gallery',
  title: 'Gallery',
  icon: ImagesIcon,
  group: 'media',
  description: 'A grid of images.',
  mediaField: 'images.0',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({
      name: 'images',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({name: 'alt', title: 'Alternative text', type: 'string', description: 'Leave empty to use the alt text set on the image in the Media tab.', validation: (rule) => rule.custom(altTextCheck).warning()}),
            defineField({name: 'caption', type: 'string'}),
          ],
        }),
      ],
      options: {layout: 'grid'},
      validation: (rule) => rule.min(2).error('Add at least two images'),
    }),
  ],
})
