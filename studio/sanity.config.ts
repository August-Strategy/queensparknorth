import {defineConfig, type PluginOptions} from 'sanity'
import {structureTool} from 'sanity/structure'
import {presentationTool} from 'sanity/presentation'
import {visionTool} from '@sanity/vision'
import {muxInput} from 'sanity-plugin-mux-input'
import {media} from 'sanity-plugin-media'
import {documentInternationalization} from '@sanity/document-internationalization'
import {BrandIcon} from './brand-icon'
import {resolve} from './presentation/resolve'
import {schemaTypes, singletonTypes} from './schemas'
import {structure} from './structure'
import {dataset, features, previewUrl, project, projectId} from './project'

const plugins: PluginOptions[] = [
  structureTool({structure}),
  presentationTool({
    resolve,
    previewUrl: {
      initial: previewUrl,
      previewMode: {enable: '/api/draft-mode/enable', disable: '/api/draft-mode/disable'},
    },
    allowOrigins: [previewUrl, 'http://localhost:*'],
  }),
  // Media tab: browse, search, tag and organise every image and file, set alt
  // text once per image, see where each one is used, and delete unused ones.
  // Also replaces the image picker, so editors reuse images instead of re-uploading.
  media({
    creditLine: {enabled: true},
    // Images only; video goes through Vimeo/YouTube or Mux, never as a file here
    maximumUploadSize: 20_000_000,
  }),
  visionTool({defaultApiVersion: project.sanity.apiVersion}),
]

// Optional features, switched on in august.config.json
if (features.mux) {
  plugins.push(muxInput({max_resolution_tier: '1080p', mp4_support: 'none'}))
}
if (features.french) {
  plugins.push(
    documentInternationalization({
      supportedLanguages: [
        {id: 'en', title: 'English'},
        {id: 'fr', title: 'Français'},
      ],
      schemaTypes: ['page', 'caseStudy', 'post', 'service'],
    }),
  )
}

export default defineConfig({
  name: 'default',
  title: project.client.name,
  icon: BrandIcon,
  projectId,
  dataset,
  plugins,
  schema: {
    types: schemaTypes,
    // Hide singletons from the "Create new" menu
    templates: (templates) => templates.filter(({schemaType}) => !singletonTypes.has(schemaType)),
  },
  document: {
    // Singletons can't be duplicated, deleted or unpublished
    actions: (input, context) =>
      singletonTypes.has(context.schemaType)
        ? input.filter(({action}) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : input,
    newDocumentOptions: (prev, {creationContext}) =>
      creationContext.type === 'global' ? prev.filter((item) => !singletonTypes.has(item.templateId)) : prev,
  },
})
