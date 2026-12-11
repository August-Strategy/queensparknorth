import {defineField} from 'sanity'
import {LaunchIcon} from '@sanity/icons/Launch'
import {defineModule} from './define-module'

export const featuredCaseStudy = defineModule({
  name: 'featuredCaseStudy',
  title: 'Featured case study',
  icon: LaunchIcon,
  group: 'lists',
  description: 'One case study: a large cover image beside a narrow panel with the title, summary, client, year and services.',
  preview: {
    select: {title: 'caseStudy.title', media: 'caseStudy.cover'},
    prepare({title, media}) {
      return {title: title || 'Pick a case study', subtitle: 'Featured case study', media: media || LaunchIcon}
    },
  },
  fields: [
    defineField({name: 'label', type: 'string', description: 'Small label, e.g. "Featured work".'}),
    defineField({
      name: 'caseStudy',
      type: 'reference',
      to: [{type: 'caseStudy'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'imageSide',
      type: 'string',
      description: 'Which side the image sits on, on wider screens. On phones the image is always on top.',
      options: {
        list: [
          {title: 'Left', value: 'left'},
          {title: 'Right', value: 'right'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'left',
    }),
  ],
})
