import {defineField, type ValidationContext} from 'sanity'

/**
 * Warns when an image has no alt text here and none on the image itself
 * (set in the Media tab). Used by every image field.
 */
export async function altTextCheck(alt: string | undefined, context: ValidationContext) {
  const ref = (context.parent as {asset?: {_ref?: string}} | undefined)?.asset?._ref
  if (alt || !ref) return true
  const assetAlt = await context
    .getClient({apiVersion: '2026-11-01'})
    .fetch<string | null>('*[_id == $ref][0].altText', {ref})
    .catch(() => null)
  return assetAlt ? true : 'Add alt text here or on the image in the Media tab, unless it is purely decorative'
}

/** An image with hotspot cropping and alt text. Use for every image in the schema. */
export function imageField(
  name: string,
  options: {title?: string; description?: string; required?: boolean; hidden?: any; group?: string} = {},
) {
  const {required, ...rest} = options
  return defineField({
    name,
    type: 'image',
    options: {hotspot: true},
    fields: [
      defineField({
        name: 'alt',
        type: 'string',
        title: 'Alternative text',
        description:
          'Describe the image for people using screen readers. Leave empty to use the alt text set on the image in the Media tab, or if the image is purely decorative.',
        validation: (rule) => rule.custom(altTextCheck).warning(),
      }),
    ],
    validation: required ? (rule) => rule.required() : undefined,
    ...rest,
  })
}

/** Fields every page-builder module shares, tucked into a collapsed fieldset. */
export const sectionFields = [
  defineField({
    name: 'tone',
    type: 'string',
    fieldset: 'section',
    description: 'Contrast flips the section to the dark palette.',
    options: {
      list: [
        {title: 'Default', value: 'default'},
        {title: 'Contrast', value: 'contrast'},
      ],
      layout: 'radio',
      direction: 'horizontal',
    },
    initialValue: 'default',
  }),
  defineField({
    name: 'anchor',
    type: 'string',
    fieldset: 'section',
    description: 'Optional ID so links can jump here, e.g. "contact" for /#contact. Lowercase and hyphens only.',
    validation: (rule) =>
      rule.custom((value) =>
        !value || /^[a-z0-9-]+$/.test(value) ? true : 'Use lowercase letters, numbers and hyphens only',
      ),
  }),
]

export const sectionFieldset = {
  name: 'section',
  title: 'Section options',
  options: {collapsible: true, collapsed: true},
}

/** Hidden language field used by the French-ready setup (document internationalization). */
export const languageField = defineField({
  name: 'language',
  type: 'string',
  readOnly: true,
  hidden: true,
  initialValue: 'en',
})

/**
 * Unique within a document type and language: an English page and a French
 * page can share a slug (/contact and /fr/contact), two English pages can't.
 */
async function isUniqueInLanguage(slug: string, context: any) {
  const {document, getClient} = context
  const id = String(document?._id ?? '').replace(/^drafts\./, '')
  const params = {draft: `drafts.${id}`, published: id, slug, type: document?._type, lang: document?.language ?? 'en'}
  const query = `!defined(*[_type == $type && slug.current == $slug && coalesce(language, "en") == $lang && !(_id in [$draft, $published])][0]._id)`
  return getClient({apiVersion: '2026-11-01'}).fetch(query, params)
}

/** Standard slug field, unique per document type and language. */
export function slugField(source = 'title', group?: string) {
  return defineField({
    name: 'slug',
    type: 'slug',
    group,
    options: {source, maxLength: 96, isUnique: isUniqueInLanguage},
    validation: (rule) =>
      rule.required().custom((slug) => {
        if (!slug?.current) return 'Required'
        return /^[a-z0-9-]+$/.test(slug.current) ? true : 'Use lowercase letters, numbers and hyphens only'
      }),
  })
}
