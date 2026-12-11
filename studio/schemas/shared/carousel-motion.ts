// Motion settings shared by the carousel modules. The fine-tuning sliders only
// show once Parallax is on, so the default view stays simple.
import {defineField} from 'sanity'
import {rangeField} from '../../components/range-field'

export const motionFieldset = {name: 'motion', title: 'Motion', options: {collapsible: true, collapsed: false}}

const parallaxOff = ({parent}: {parent?: unknown}) => !(parent as {parallax?: boolean} | undefined)?.parallax

export function carouselMotionFields({parallaxDefault}: {parallaxDefault: boolean}) {
  return [
    defineField({
      name: 'parallax',
      type: 'boolean',
      fieldset: 'motion',
      description: 'Images drift inside their frames as they slide. Turn on to fine-tune.',
      initialValue: parallaxDefault,
    }),
    rangeField({
      name: 'parallaxAmount',
      title: 'Parallax amount',
      description: 'How far images drift inside their frames.',
      initialValue: 40,
      ends: ['Subtle', 'Strong'],
      fieldset: 'motion',
      hidden: parallaxOff,
    }),
    defineField({
      name: 'parallaxDirection',
      title: 'Drift direction',
      type: 'string',
      fieldset: 'motion',
      description: 'Against the movement feels like depth, as if looking through a window. With the movement feels like images are pulled along.',
      options: {
        list: [
          {title: 'Against the drag', value: 'against'},
          {title: 'With the drag', value: 'with'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'against',
      hidden: parallaxOff,
    }),
    rangeField({
      name: 'speedEffect',
      title: 'Speed effect',
      description: 'Images shrink slightly while dragged fast, then settle back. 0 turns it off.',
      initialValue: 30,
      ends: ['Off', 'Strong'],
      fieldset: 'motion',
      // Pinned carousels move with the scroll, not a drag, so there's no speed to react to
      hidden: ({parent}) => parallaxOff({parent}) || (parent as {scrollStyle?: string} | undefined)?.scrollStyle === 'pinned',
    }),
  ]
}
