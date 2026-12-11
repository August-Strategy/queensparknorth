import {defineArrayMember, defineField} from 'sanity'
import {PlayIcon} from '@sanity/icons/Play'
import {rangeField} from '../../components/range-field'
import {defineModule} from './define-module'

export const heroVideo = defineModule({
  name: 'heroVideo',
  title: 'Hero · Video',
  icon: PlayIcon,
  group: 'content',
  description: 'A full-screen opening section with a silent video playing behind the heading. Use it as the first module on a page.',
  mediaField: 'video.poster',
  fieldsets: [{name: 'look', title: 'Look', options: {collapsible: true, collapsed: false}}],
  fields: [
    defineField({name: 'eyebrow', type: 'string', description: 'Small label above the heading.'}),
    defineField({name: 'heading', type: 'text', rows: 2, validation: (rule) => rule.required()}),
    defineField({name: 'intro', type: 'text', rows: 3}),
    defineField({
      name: 'video',
      type: 'video',
      description:
        'Always plays as a silent loop behind the text, with a pause button. Add a poster: it shows while the video loads and for visitors who turn motion off. Keep clips short (10 to 30 seconds) and calm.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'actions',
      title: 'Buttons',
      type: 'array',
      of: [defineArrayMember({type: 'link'})],
      validation: (rule) => rule.max(2),
    }),
    defineField({
      name: 'layout',
      type: 'string',
      fieldset: 'look',
      description: 'Corner puts the heading bottom left and the intro bottom right. Centred stacks everything in the middle.',
      options: {
        list: [
          {title: 'Corner', value: 'corner'},
          {title: 'Centred', value: 'centred'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'corner',
    }),
    rangeField({
      name: 'dim',
      title: 'Darken video',
      description: 'Darkens the video so the white text stays readable. Bright footage needs more.',
      initialValue: 40,
      min: 0,
      max: 80,
      unit: '%',
      ends: ['None', 'Dark'],
      fieldset: 'look',
    }),
  ],
})
