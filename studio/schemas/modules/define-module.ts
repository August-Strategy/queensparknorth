import {defineType, type FieldDefinition, type PreviewConfig} from 'sanity'
import type {ComponentType} from 'react'
import {sectionFields, sectionFieldset} from '../shared/fields'

export type ModuleGroup = 'content' | 'media' | 'lists' | 'actions'

type ModuleDefinition = {
  name: string
  title: string
  icon: ComponentType
  group: ModuleGroup
  description?: string
  fields: FieldDefinition[]
  /** Extra fieldsets (e.g. Motion) shown above the shared Section options. */
  fieldsets?: {name: string; title: string; options?: Record<string, unknown>}[]
  /** Field shown as the module's title in the page's module list. Defaults to "heading". */
  titleField?: string
  /** Field used as the thumbnail in the module list. */
  mediaField?: string
  preview?: PreviewConfig
}

/**
 * Every page-builder module goes through this helper so they all share the
 * section options (tone, anchor), a consistent preview and a group for the
 * insert menu. See docs/MODULES.md for the full module contract.
 */
export function defineModule(def: ModuleDefinition) {
  const titleField = def.titleField ?? 'heading'
  const type = defineType({
    name: def.name,
    title: def.title,
    type: 'object',
    icon: def.icon,
    description: def.description,
    fieldsets: [...(def.fieldsets ?? []), sectionFieldset],
    fields: [...def.fields, ...sectionFields],
    preview: def.preview ?? {
      select: {title: titleField, media: def.mediaField ?? ''},
      prepare({title, media}: {title?: string; media?: unknown}) {
        return {title: title || def.title, subtitle: def.title, media: (media as any) || def.icon}
      },
    },
  })
  return Object.assign(type, {group: def.group})
}
