import {defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {imageField} from '../shared/fields'

/** An image or a video, chosen by the editor. */
export const media = defineType({
  name: 'media',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'kind',
      type: 'string',
      options: {
        list: [
          {title: 'Image', value: 'image'},
          {title: 'Video', value: 'video'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'image',
    }),
    imageField('image', {hidden: ({parent}: any) => parent?.kind === 'video'}),
    defineField({name: 'video', type: 'video', hidden: ({parent}) => parent?.kind !== 'video'}),
  ],
  preview: {
    select: {kind: 'kind', image: 'image', poster: 'video.poster', videoTitle: 'video.title'},
    prepare({kind, image, poster, videoTitle}) {
      return {
        title: kind === 'video' ? videoTitle || 'Video' : 'Image',
        media: kind === 'video' ? poster : image,
      }
    },
  },
})
