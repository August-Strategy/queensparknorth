import {defineField} from 'sanity'
import {OlistIcon} from '@sanity/icons/Olist'
import {rangeField} from '../../components/range-field'
import {caseStudyPickerFields} from '../shared/case-study-picker'
import {defineModule} from './define-module'

export const workIndex = defineModule({
  name: 'workIndex',
  title: 'Work index',
  icon: OlistIcon,
  group: 'lists',
  description: 'A large-type list of projects. On desktop, hovering a row shows its image following the cursor.',
  fieldsets: [{name: 'look', title: 'Look', options: {collapsible: true, collapsed: false}}],
  fields: [
    defineField({name: 'heading', type: 'string'}),
    ...caseStudyPickerFields(),
    defineField({
      name: 'details',
      title: 'Details on each row',
      type: 'array',
      of: [{type: 'string'}],
      fieldset: 'look',
      options: {
        list: [
          {title: 'Client', value: 'client'},
          {title: 'Services', value: 'services'},
          {title: 'Year', value: 'year'},
        ],
        layout: 'grid',
      },
      initialValue: ['services', 'year'],
    }),
    rangeField({
      name: 'textSize',
      title: 'Text size',
      initialValue: 50,
      ends: ['Large', 'Huge'],
      fieldset: 'look',
    }),
    defineField({
      name: 'preview',
      title: 'Image preview on hover',
      type: 'boolean',
      fieldset: 'look',
      description: 'On phones, rows show a small thumbnail instead.',
      initialValue: true,
    }),
  ],
})
