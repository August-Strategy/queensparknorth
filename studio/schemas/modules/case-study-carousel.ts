import {defineArrayMember, defineField} from 'sanity'
import {DoubleChevronRightIcon} from '@sanity/icons/DoubleChevronRight'
import {carouselMotionFields, motionFieldset} from '../shared/carousel-motion'
import {defineModule} from './define-module'

// Pinned scrolling needs a long enough row to be worth holding the page for
export const PINNED_MIN_ITEMS = 6

type CarouselParent = {mode?: string; limit?: number; items?: unknown[]} | undefined
/** How many case studies the carousel will show, as far as the Studio can tell. */
const shownCount = (parent: CarouselParent) =>
  parent?.mode === 'selected' ? (parent.items?.length ?? 0) : (parent?.limit ?? 8)

export const caseStudyCarousel = defineModule({
  name: 'caseStudyCarousel',
  title: 'Case study carousel',
  icon: DoubleChevronRightIcon,
  fieldsets: [motionFieldset],
  group: 'lists',
  description: 'Case study cards in a row that visitors drag or click through.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 2}),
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
      initialValue: 8,
      hidden: ({parent}) => parent?.mode === 'selected',
      validation: (rule) => rule.min(2).max(20).integer(),
    }),
    defineField({
      name: 'items',
      title: 'Case studies',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'caseStudy'}]})],
      hidden: ({parent}) => parent?.mode !== 'selected',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'scrollStyle',
      title: 'Scrolling',
      type: 'string',
      description:
        'Pinned holds the section in place on wider screens while scrolling down moves the cards sideways, with a progress line. Phones, the preview and visitors who turn motion off get a row they swipe. Offered when the carousel shows six or more case studies.',
      options: {
        list: [
          {title: 'Drag carousel', value: 'drag'},
          {title: 'Pinned, scrolls sideways', value: 'pinned'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'drag',
      hidden: ({parent}) => shownCount(parent as CarouselParent) < PINNED_MIN_ITEMS,
    }),
    defineField({name: 'link', title: 'Link under the heading', type: 'link', description: 'Optional, e.g. "All work" to the work page.'}),
    ...carouselMotionFields({parallaxDefault: true}),
  ],
})
