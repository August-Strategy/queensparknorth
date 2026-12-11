import {defineArrayMember, defineField} from 'sanity'
import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {rangeField} from '../../components/range-field'
import {imageField} from '../shared/fields'
import {defineModule} from './define-module'

export const horizontalStory = defineModule({
  name: 'horizontalStory',
  title: 'Horizontal scroll story',
  icon: ArrowRightIcon,
  group: 'content',
  description: 'The section holds still while scrolling moves a row of panels sideways: process steps, a timeline or highlights.',
  fieldsets: [{name: 'look', title: 'Look', options: {collapsible: true, collapsed: false}}],
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 2}),
    defineField({
      name: 'style',
      type: 'string',
      description: 'Process numbers the panels (01, 02…). Timeline shows each panel\'s label, e.g. a year, on a line.',
      options: {
        list: [
          {title: 'Process', value: 'process'},
          {title: 'Timeline', value: 'timeline'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'process',
    }),
    defineField({
      name: 'panels',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'storyPanel',
          title: 'Panel',
          fields: [
            defineField({name: 'label', type: 'string', description: 'Timeline style: e.g. "2019". Process style numbers panels on its own.'}),
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'text', type: 'text', rows: 3}),
            imageField('image'),
          ],
          preview: {select: {title: 'title', subtitle: 'label', media: 'image'}},
        }),
      ],
      validation: (rule) => rule.min(3).error('Add at least three panels').max(10),
    }),
    rangeField({
      name: 'panelWidth',
      title: 'Panel width',
      description: 'How wide each panel is on desktop. On phones panels stack and read top to bottom.',
      initialValue: 40,
      ends: ['Narrow', 'Wide'],
      fieldset: 'look',
    }),
    defineField({
      name: 'parallax',
      type: 'boolean',
      fieldset: 'look',
      description: 'Images drift inside their frames as the panels move.',
      initialValue: true,
    }),
  ],
})
