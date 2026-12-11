// "Which case studies" fields shared by the case study list modules.
import {defineArrayMember, defineField} from 'sanity'

export function caseStudyPickerFields({defaultLimit}: {defaultLimit?: number} = {}) {
  return [
    defineField({
      name: 'mode',
      title: 'Which case studies',
      type: 'string',
      options: {
        list: [
          {title: 'Latest', value: 'latest'},
          {title: 'Hand-picked', value: 'selected'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'latest',
    }),
    defineField({
      name: 'limit',
      title: 'How many',
      type: 'number',
      description: 'Leave empty to show all.',
      initialValue: defaultLimit,
      hidden: ({parent}) => (parent as {mode?: string} | undefined)?.mode === 'selected',
      validation: (rule) => rule.min(1).integer(),
    }),
    defineField({
      name: 'items',
      title: 'Case studies',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'caseStudy'}]})],
      hidden: ({parent}) => (parent as {mode?: string} | undefined)?.mode !== 'selected',
      validation: (rule) => rule.unique(),
    }),
  ]
}
