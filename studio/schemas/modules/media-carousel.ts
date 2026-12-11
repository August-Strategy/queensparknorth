import {defineArrayMember, defineField} from 'sanity'
import {TransferIcon} from '@sanity/icons/Transfer'
import {carouselMotionFields, motionFieldset} from '../shared/carousel-motion'
import {defineModule} from './define-module'

export const mediaCarousel = defineModule({
  name: 'mediaCarousel',
  title: 'Image carousel',
  icon: TransferIcon,
  fieldsets: [motionFieldset],
  group: 'media',
  description: 'Images or videos in a row that visitors drag, swipe or click through.',
  mediaField: 'slides.0.media.image',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({
      name: 'slides',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'carouselSlide',
          title: 'Slide',
          fields: [
            defineField({name: 'media', type: 'media', validation: (rule) => rule.required()}),
            defineField({name: 'caption', type: 'string'}),
          ],
          preview: {
            select: {title: 'caption', media: 'media.image', kind: 'media.kind'},
            prepare: ({title, media, kind}) => ({title: title || (kind === 'video' ? 'Video' : 'Image'), media}),
          },
        }),
      ],
      validation: (rule) => rule.min(2).error('Add at least two slides'),
    }),
    defineField({
      name: 'slideSize',
      title: 'Slide size',
      type: 'string',
      description: 'How much of the width each slide takes. Smaller slides show more at once.',
      options: {
        list: [
          {title: 'Small', value: 'small'},
          {title: 'Medium', value: 'medium'},
          {title: 'Large', value: 'large'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'medium',
    }),
    defineField({
      name: 'loop',
      type: 'boolean',
      description: 'Keep going round instead of stopping at the last slide. Needs enough slides to fill the screen.',
      initialValue: true,
    }),
    ...carouselMotionFields({parallaxDefault: false}),
  ],
})
