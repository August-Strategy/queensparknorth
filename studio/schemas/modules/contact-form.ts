import {defineField} from 'sanity'
import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {defineModule} from './define-module'

export const contactForm = defineModule({
  name: 'contactForm',
  title: 'Contact form',
  icon: EnvelopeIcon,
  group: 'actions',
  description: 'Name, email, company and message. Submissions are emailed and saved under Submissions.',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'intro', type: 'text', rows: 2}),
    defineField({
      name: 'askCompany',
      title: 'Ask for company',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'successMessage',
      type: 'string',
      initialValue: 'Thanks, we got your message and will reply soon.',
    }),
  ],
})
