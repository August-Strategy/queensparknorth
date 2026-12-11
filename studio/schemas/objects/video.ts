import {defineField, defineType} from 'sanity'
import {PlayIcon} from '@sanity/icons/Play'
import {features} from '../../project'
import {imageField} from '../shared/fields'

const VIDEO_URL = /^(https?:\/\/)?(www\.|player\.)?(vimeo\.com|youtube\.com|youtu\.be|youtube-nocookie\.com)\//i

/**
 * One video type for the whole site. Editors paste a Vimeo or YouTube link,
 * or upload to Mux when the project turns Mux on in august.config.json.
 */
export const video = defineType({
  name: 'video',
  type: 'object',
  icon: PlayIcon,
  fields: [
    defineField({
      name: 'source',
      type: 'string',
      options: {
        list: [
          {title: 'Vimeo or YouTube link', value: 'link'},
          ...(features.mux ? [{title: 'Upload (Mux)', value: 'mux'}] : []),
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'link',
      hidden: !features.mux,
    }),
    defineField({
      name: 'url',
      title: 'Video link',
      type: 'url',
      description: 'Paste the Vimeo or YouTube address, e.g. https://vimeo.com/123456789',
      hidden: ({parent}) => features.mux && parent?.source === 'mux',
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as {source?: string} | undefined
          if (parent?.source === 'mux') return true
          if (!value) return 'Add a Vimeo or YouTube link'
          return VIDEO_URL.test(value) ? true : 'Use a Vimeo or YouTube link'
        }),
    }),
    ...(features.mux
      ? [
          defineField({
            name: 'mux',
            title: 'Upload',
            type: 'mux.video',
            hidden: ({parent}) => parent?.source !== 'mux',
          }),
        ]
      : []),
    defineField({
      name: 'playback',
      type: 'string',
      options: {
        list: [
          {title: 'Player with controls', value: 'player'},
          {title: 'Silent loop (autoplay, no sound)', value: 'loop'},
        ],
        layout: 'radio',
      },
      initialValue: 'player',
    }),
    imageField('poster', {description: 'Shown before the video loads. Strongly recommended for silent loops.'}),
    defineField({
      name: 'title',
      type: 'string',
      description: 'Describes the video for screen readers, e.g. "Behind the scenes at the Campari shoot".',
      validation: (rule) => rule.required().warning('Add a title so screen reader users know what the video is'),
    }),
  ],
  preview: {
    select: {title: 'title', url: 'url', source: 'source', media: 'poster'},
    prepare({title, url, source, media}) {
      return {title: title || url || 'Video', subtitle: source === 'mux' ? 'Mux upload' : 'Video link', media: media || PlayIcon}
    },
  },
})
