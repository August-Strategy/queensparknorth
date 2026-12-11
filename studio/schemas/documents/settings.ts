import {defineArrayMember, defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'
import {rangeField} from '../../components/range-field'
import {imageField} from '../shared/fields'

/**
 * French Site settings ("settings-fr", when French is on) use the same form but
 * hold only what changes with the language: the site's style, layout, page
 * transition, social links, email, phone, logo and redirects stay in the English
 * one, and the site always reads them from there (site/src/lib/sanity/queries.ts).
 */
const isFrench = ({document}: {document?: {_id?: string}}) => String(document?._id ?? '').replace(/^drafts\./, '') === 'settings-fr'

const SHARED = new Set([
  'containerWidth',
  'cornerRadius',
  'gridGap',
  'buttonShape',
  'cardStyle',
  'cardNumbers',
  'pageTransition',
  'menuStyle',
  'headerLinks',
  'footerStyle',
  'socialLinks',
  'email',
  'phone',
  'formRecipients',
  'logo',
  'redirects',
])

const settingsType = defineType({
  name: 'settings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    {name: 'general', title: 'General', default: true},
    {name: 'layout', title: 'Layout & style', hidden: isFrench},
    {name: 'navigation', title: 'Navigation'},
    {name: 'footer', title: 'Footer'},
    {name: 'contact', title: 'Contact'},
    {name: 'seo', title: 'SEO'},
    {name: 'privacy', title: 'Privacy'},
    {name: 'redirects', title: 'Redirects', hidden: isFrench},
  ],
  // Boxes that group related fields inside a tab. They only change the form,
  // not how the data is stored.
  fieldsets: [
    {name: 'spacing', title: 'Spacing', description: 'How wide the content runs and the space between repeated items.'},
    {name: 'shape', title: 'Shape', description: 'Corners and buttons across the site.'},
    {name: 'cards', title: 'Cards', description: 'How case study cards look in grids, carousels and "More work".'},
    {name: 'transitions', title: 'Page transition', description: 'An animation between pages when a visitor follows a link.'},
    {name: 'menu', title: 'Menu style', description: 'How the menu looks and opens.'},
    {name: 'menuContent', title: 'Menu content', description: 'What the menu and header link to.'},
    {name: 'footerStyleSet', title: 'Footer style'},
    {name: 'footerContent', title: 'Footer content', description: 'The closing line, text and links at the bottom of every page.'},
    {name: 'reachUs', title: 'How to reach you', description: 'Shown in the footer and menus, and given to search engines.', options: {columns: 2}},
    {name: 'forms', title: 'Contact form'},
  ],
  fields: [
    defineField({name: 'siteTitle', type: 'string', group: 'general', validation: (rule) => rule.required()}),
    defineField({
      name: 'homePage',
      type: 'reference',
      to: [{type: 'page'}],
      group: 'general',
      description: 'The page shown at the site root: / in English, /fr in the French Site settings.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'announcement',
      title: 'Announcement bar',
      type: 'object',
      group: 'general',
      description: 'A thin strip above the header on every page, e.g. "We\'re hiring" or "Closed for the holidays". Visitors can close it; it comes back when the text changes.',
      options: {collapsible: true, collapsed: false},
      fields: [
        defineField({name: 'show', title: 'Show the announcement', type: 'boolean', initialValue: false}),
        defineField({
          name: 'text',
          type: 'string',
          validation: (rule) =>
            rule
              .max(120)
              .warning('Keep it under 120 characters so it fits on one line on most screens')
              .custom((value, context) =>
                (context.parent as {show?: boolean})?.show && !value ? 'Add the text, or turn the announcement off' : true,
              ),
        }),
        defineField({name: 'link', type: 'link', description: 'Optional. Shown after the text, e.g. "See the roles".'}),
      ],
    }),
    rangeField({
      name: 'containerWidth',
      title: 'Content width',
      group: 'layout',
      fieldset: 'spacing',
      description:
        'The widest the page content gets, in pixels. Smaller screens use their own width, and full-width modules still run edge to edge. 1440 suits most sites.',
      min: 960,
      max: 2560,
      step: 40,
      unit: 'px',
      initialValue: 1440,
      ends: ['Narrow', 'Wide'],
    }),
    rangeField({
      name: 'cornerRadius',
      title: 'Corner rounding',
      group: 'layout',
      fieldset: 'shape',
      description:
        'Rounding for images, cards and form fields, in pixels. Large images get a little more and small thumbnails a little less, so corners look alike at every size. 0 is square.',
      min: 0,
      max: 40,
      step: 1,
      unit: 'px',
      initialValue: 8,
      ends: ['Square', 'Round'],
    }),
    rangeField({
      name: 'gridGap',
      title: 'Grid gap',
      group: 'layout',
      fieldset: 'spacing',
      description:
        'Space between cards, gallery images and carousel slides, in pixels. Rows of cards with a caption under them get a little extra. The asymmetric grid keeps its own spacing. 24 suits most sites.',
      min: 0,
      max: 80,
      step: 4,
      unit: 'px',
      initialValue: 24,
      ends: ['Tight', 'Airy'],
    }),
    defineField({
      name: 'buttonShape',
      type: 'string',
      group: 'layout',
      fieldset: 'shape',
      description: 'Pill keeps buttons, round icon buttons and the Island menu fully rounded. Match corners uses the corner rounding above.',
      options: {
        list: [
          {title: 'Pill', value: 'pill'},
          {title: 'Match corners', value: 'corners'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'pill',
    }),
    defineField({
      name: 'cardStyle',
      type: 'string',
      group: 'layout',
      fieldset: 'cards',
      description:
        'Classic: the title and year under the image. Caption line: a thin line under the image with a small uppercase caption (title, services, year) that darkens on hover.',
      options: {
        list: [
          {title: 'Classic', value: 'classic'},
          {title: 'Caption line', value: 'caption'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'classic',
    }),
    defineField({
      name: 'cardNumbers',
      title: 'Number the cards',
      type: 'boolean',
      group: 'layout',
      fieldset: 'cards',
      description: 'Adds 01, 02… before each title, in the order shown.',
      initialValue: false,
      hidden: ({document}) => document?.cardStyle !== 'caption',
    }),
    defineField({
      name: 'pageTransition',
      title: 'Transition',
      type: 'string',
      group: 'layout',
      fieldset: 'transitions',
      description:
        'None loads each page normally. Curtain: a panel rises over the page and off the top. Wipe: a panel sweeps across, pushing the page along. Columns: bars rise one after another. Stack: the page shrinks back like a card and a sheet slides up over it. Slide-over: the next page slides up over the old one, which steps back into the dark. Carousel: the page zooms out into a row of the site’s pages (in the main menu’s order), slides to the next one and zooms in. Visitors who prefer reduced motion always get an instant change.',
      options: {
        list: [
          {title: 'None', value: 'none'},
          {title: 'Curtain', value: 'curtain'},
          {title: 'Wipe', value: 'wipe'},
          {title: 'Columns', value: 'columns'},
          {title: 'Stack', value: 'stack'},
          {title: 'Slide-over', value: 'slide-over'},
          {title: 'Carousel', value: 'carousel'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'none',
    }),
    defineField({
      name: 'menuStyle',
      type: 'string',
      group: 'navigation',
      fieldset: 'menu',
      description: 'How the menu opens. Preview Index shows each page\'s image on hover; Island floats at the bottom of the screen.',
      options: {
        list: [
          {title: 'Curtain', value: 'curtain'},
          {title: 'Preview Index', value: 'previewIndex'},
          {title: 'Accordion', value: 'accordion'},
          {title: 'Island', value: 'island'},
        ],
        layout: 'radio',
      },
      initialValue: 'curtain',
    }),
    defineField({
      name: 'headerLinks',
      title: 'Menu links in the header on desktop',
      type: 'string',
      group: 'navigation',
      fieldset: 'menu',
      description: 'Automatic: Curtain and Accordion show the links on desktop; Preview Index and Island keep them in the menu.',
      options: {
        list: [
          {title: 'Automatic', value: 'auto'},
          {title: 'Show', value: 'show'},
          {title: 'Hide', value: 'hide'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'auto',
    }),
    defineField({
      name: 'navigation',
      title: 'Main menu',
      type: 'array',
      group: 'navigation',
      fieldset: 'menuContent',
      description: 'Links, or groups of links. Each page\'s hero image or cover is used for the Preview Index hover.',
      of: [defineArrayMember({type: 'link'}), defineArrayMember({type: 'navGroup'})],
    }),
    defineField({
      name: 'headerCta',
      title: 'Header button',
      type: 'link',
      group: 'navigation',
      fieldset: 'menuContent',
    }),
    defineField({
      name: 'footerStyle',
      type: 'string',
      group: 'footer',
      fieldset: 'footerStyleSet',
      description: 'Wordmark ends with the logo edge to edge; Reveal sits under the page as it scrolls away; Big CTA leads with one giant button; Minimal is a single quiet band.',
      options: {
        list: [
          {title: 'Wordmark', value: 'wordmark'},
          {title: 'Reveal', value: 'reveal'},
          {title: 'Big CTA', value: 'bigCta'},
          {title: 'Minimal', value: 'minimal'},
        ],
        layout: 'radio',
      },
      initialValue: 'wordmark',
    }),
    defineField({
      name: 'footerCta',
      title: 'Footer button',
      type: 'link',
      group: 'footer',
      fieldset: 'footerStyleSet',
      description: 'The giant link in the Big CTA footer, e.g. "Let\'s talk" to the contact page. Defaults to the email address.',
      hidden: (context) => !isFrench(context) && context.document?.footerStyle !== 'bigCta',
    }),
    defineField({
      name: 'footerHeading',
      type: 'string',
      group: 'footer',
      fieldset: 'footerContent',
      description: 'The large line at the top of the footer, e.g. "Let\'s make something people remember."',
    }),
    defineField({name: 'footerText', type: 'text', rows: 3, group: 'footer', fieldset: 'footerContent'}),
    defineField({name: 'footerLinks', type: 'array', group: 'footer', fieldset: 'footerContent', of: [defineArrayMember({type: 'link'})]}),
    defineField({
      name: 'socialLinks',
      type: 'array',
      group: 'footer',
      fieldset: 'footerContent',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({name: 'label', type: 'string', description: 'e.g. Instagram', validation: (rule) => rule.required()}),
            defineField({name: 'url', title: 'URL', type: 'url', validation: (rule) => rule.required()}),
          ],
        }),
      ],
    }),
    defineField({name: 'email', type: 'string', group: 'contact', fieldset: 'reachUs', validation: (rule) => rule.email()}),
    defineField({name: 'phone', type: 'string', group: 'contact', fieldset: 'reachUs'}),
    defineField({name: 'address', type: 'text', rows: 3, group: 'contact', fieldset: 'reachUs'}),
    defineField({
      name: 'formRecipients',
      title: 'Contact form recipients',
      type: 'array',
      group: 'contact',
      fieldset: 'forms',
      description: 'Who receives contact form emails. Leave empty to use the address set during setup.',
      of: [defineArrayMember({type: 'string', validation: (rule) => rule.email()})],
    }),
    defineField({
      name: 'seo',
      title: 'Default SEO',
      type: 'seo',
      group: 'seo',
      description: 'Used when a page has no SEO fields of its own.',
    }),
    imageField('logo', {
      group: 'seo',
      description:
        'The logo search engines show beside the business, e.g. in Google results. A square or wide version of the logo on a plain background, at least 112 × 112 px. PNG, JPG or SVG. The site header uses its own logo files; this one is only for search engines.',
    }),
    defineField({
      name: 'privacyPage',
      title: 'Privacy policy page',
      type: 'reference',
      to: [{type: 'page'}],
      group: 'privacy',
      description:
        'Linked at the bottom of every page and from the cookie notice. Build it like any page (a Text module works well). The wording comes from the client or their lawyer.',
    }),
    defineField({
      name: 'cookieNotice',
      title: 'Cookie notice',
      type: 'object',
      group: 'privacy',
      description:
        'Asks visitors before analytics or other trackers that use cookies run. Only needed when the site uses them: the starter itself sets no tracking cookies. Visitors can change their answer from the link at the bottom of every page.',
      fields: [
        defineField({name: 'show', title: 'Ask visitors', type: 'boolean', initialValue: false}),
        defineField({
          name: 'text',
          type: 'string',
          description: 'e.g. "We use cookies to see how the site is used. Is that OK?" The privacy policy is linked after it.',
          validation: (rule) =>
            rule.custom((value, context) =>
              (context.parent as {show?: boolean})?.show && !value ? 'Add the text, or turn the notice off' : true,
            ),
        }),
        defineField({name: 'acceptLabel', title: 'Accept button', type: 'string', initialValue: 'Accept'}),
        defineField({name: 'declineLabel', title: 'Decline button', type: 'string', initialValue: 'Decline'}),
      ],
    }),
    defineField({
      name: 'redirects',
      type: 'array',
      group: 'redirects',
      description:
        'Send old addresses to new ones, e.g. after a redesign, so links and search rankings keep working. A redirect only applies when nothing lives at the old address. Changes apply when you publish.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'redirect',
          fields: [
            defineField({
              name: 'from',
              title: 'Old address',
              type: 'string',
              description: 'The path on this site, e.g. /about-us. End with /* to catch everything under it, e.g. /news/*.',
              validation: (rule) =>
                rule.required().custom((value) => {
                  if (!value) return true
                  if (!value.startsWith('/')) return 'Start with /, e.g. /about-us (leave out the domain)'
                  if (/[?#\s]/.test(value)) return 'Leave out spaces, ? and #: only the path is matched'
                  if (/^\/(api|_astro)(\/|$)/.test(value)) return 'This address is used by the site itself'
                  if (value.includes('*') && !value.endsWith('/*')) return 'A * can only go at the end, after a /'
                  return true
                }),
            }),
            defineField({
              name: 'to',
              title: 'New address',
              type: 'string',
              description:
                'A path on this site (/about) or a full address on another site (https://…). If the old address ends with /*, a * here is replaced with the rest of the path.',
              validation: (rule) =>
                rule.required().custom((value, context) => {
                  if (!value) return true
                  if (!value.startsWith('/') && !/^https?:\/\//.test(value)) return 'Start with / or https://'
                  if (value.startsWith('//')) return 'Start with a single / or with https://'
                  const from = (context.parent as {from?: string})?.from
                  const bare = (path?: string) => path?.toLowerCase().replace(/\/+$/, '') || '/'
                  if (from && bare(from) === bare(value)) return 'The old and new addresses are the same'
                  return true
                }),
            }),
            defineField({
              name: 'permanent',
              type: 'boolean',
              description: 'On for moved pages (301, search engines move the ranking over). Off for temporary detours (302).',
              initialValue: true,
            }),
          ],
          preview: {
            select: {from: 'from', to: 'to', permanent: 'permanent'},
            prepare: ({from, to, permanent}) => ({
              title: `${from || '?'} → ${to || '?'}`,
              subtitle: permanent === false ? 'Temporary (302)' : 'Permanent (301)',
            }),
          },
        }),
      ],
      validation: (rule) =>
        rule.custom((items?: {from?: string}[]) => {
          const seen = new Set<string>()
          for (const item of items ?? []) {
            const key = item.from?.toLowerCase().replace(/\/+$/, '') || '/'
            if (item.from && seen.has(key)) return `${item.from} is listed twice`
            seen.add(key)
          }
          return true
        }),
    }),
  ],
  preview: {
    select: {id: '_id'},
    prepare: ({id}) => ({title: String(id ?? '').endsWith('settings-fr') ? 'Site settings · Français' : 'Site settings'}),
  },
})

type Hidden = boolean | ((context: any) => boolean) | undefined
const hiddenInFrench = (hidden: Hidden) => (context: any) =>
  isFrench(context) || (typeof hidden === 'function' ? hidden(context) : Boolean(hidden))

export const settings = {
  ...settingsType,
  fields: settingsType.fields.map((field: any) => (SHARED.has(field.name) ? {...field, hidden: hiddenInFrench(field.hidden)} : field)),
} as typeof settingsType
