import {defineField} from 'sanity'
import {DashboardIcon} from '@sanity/icons/Dashboard'
import {rangeField} from '../../components/range-field'
import {caseStudyPickerFields} from '../shared/case-study-picker'
import {defineModule} from './define-module'

export const asymmetricGrid = defineModule({
  name: 'asymmetricGrid',
  title: 'Asymmetric grid',
  icon: DashboardIcon,
  group: 'lists',
  description: 'Case studies in uneven, staggered columns of mixed sizes that drift at different speeds as visitors scroll.',
  fieldsets: [{name: 'look', title: 'Look', options: {collapsible: true, collapsed: false}}],
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 2}),
    ...caseStudyPickerFields({defaultLimit: 6}),
    defineField({name: 'link', title: 'Link under the heading', type: 'link', description: 'Optional, e.g. "All work".'}),
    defineField({
      name: 'pattern',
      type: 'string',
      fieldset: 'look',
      description: 'Stagger: two columns, the right one starting lower. Scatter: three columns at different heights.',
      options: {
        list: [
          {title: 'Stagger (2 columns)', value: 'stagger'},
          {title: 'Scatter (3 columns)', value: 'scatter'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'stagger',
    }),
    rangeField({
      name: 'drift',
      title: 'Column drift',
      description: 'How much the columns move at different speeds as the page scrolls. 0 keeps them still.',
      initialValue: 40,
      ends: ['Still', 'Strong'],
      fieldset: 'look',
    }),
  ],
})
