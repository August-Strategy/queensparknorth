import {defineField, defineType} from 'sanity'
import {InboxIcon} from '@sanity/icons/Inbox'

/** Contact form entries. Written by the site's /api/contact route, never by hand. */
export const formSubmission = defineType({
  name: 'formSubmission',
  title: 'Submission',
  type: 'document',
  icon: InboxIcon,
  orderings: [{title: 'Newest first', name: 'submittedDesc', by: [{field: 'submittedAt', direction: 'desc'}]}],
  fields: [
    defineField({
      name: 'status',
      type: 'string',
      options: {
        list: [
          {title: 'New', value: 'new'},
          {title: 'Handled', value: 'handled'},
          {title: 'Spam', value: 'spam'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'new',
    }),
    defineField({name: 'name', type: 'string', readOnly: true}),
    defineField({name: 'email', type: 'string', readOnly: true}),
    defineField({name: 'company', type: 'string', readOnly: true}),
    defineField({name: 'message', type: 'text', rows: 8, readOnly: true}),
    defineField({name: 'page', title: 'Sent from', type: 'string', readOnly: true}),
    defineField({name: 'submittedAt', type: 'datetime', readOnly: true}),
    defineField({name: 'emailed', title: 'Email sent', type: 'boolean', readOnly: true}),
  ],
  preview: {
    select: {name: 'name', email: 'email', status: 'status', date: 'submittedAt'},
    prepare({name, email, status, date}) {
      const when = date ? new Date(date).toLocaleDateString() : ''
      return {title: name || email || 'Submission', subtitle: [status === 'new' ? 'New' : status, when].filter(Boolean).join(' · ')}
    },
  },
})
