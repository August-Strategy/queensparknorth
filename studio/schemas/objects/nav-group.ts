import {defineArrayMember, defineField, defineType} from 'sanity'
import {ThListIcon} from '@sanity/icons/ThList'

/** A menu item with sub-links. The Accordion menu opens these; other menus show the sub-links smaller. */
export const navGroup = defineType({
  name: 'navGroup',
  title: 'Menu group',
  type: 'object',
  icon: ThListIcon,
  fields: [
    defineField({name: 'label', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'link',
      title: 'Main link',
      type: 'link',
      description: 'Optional: where the group label itself goes. Leave empty to use the first sub-link.',
    }),
    defineField({
      name: 'children',
      title: 'Sub-links',
      type: 'array',
      of: [defineArrayMember({type: 'link'})],
      validation: (rule) => rule.min(1),
    }),
  ],
  preview: {
    select: {title: 'label', children: 'children'},
    prepare({title, children}) {
      const count = Array.isArray(children) ? children.length : 0
      return {title: title || 'Menu group', subtitle: `${count} sub-link${count === 1 ? '' : 's'}`, media: ThListIcon}
    },
  },
})
