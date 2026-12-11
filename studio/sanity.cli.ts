import {defineCliConfig} from 'sanity/cli'
import {dataset, project, projectId} from './project'

export default defineCliConfig({
  api: {projectId, dataset},
  // Deploys to https://<studioHost>.sanity.studio
  studioHost: project.studioHost,
  deployment: {autoUpdates: true},
  typegen: {
    path: '../site/src/**/*.{ts,tsx,js}',
    schema: 'schema.json',
    generates: '../site/src/sanity.types.ts',
  },
})
