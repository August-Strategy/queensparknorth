// @ts-check
import {defineConfig, envField} from 'astro/config'
import {loadEnv} from 'vite'
import sanity from '@sanity/astro'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'
import project from '../august.config.json' with {type: 'json'}

// astro.config runs before Astro loads .env, so read it with Vite.
const env = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '')

// Host is picked per project in august.config.json ("vercel" or "cloudflare").
// DEPLOY_TARGET overrides it, e.g. to test a Cloudflare build locally.
const host = env.DEPLOY_TARGET || project.host

async function hostSetup() {
  if (host === 'cloudflare') {
    const {default: cloudflare} = await import('@astrojs/cloudflare')
    const {cacheCloudflare} = await import('@astrojs/cloudflare/cache')
    return {adapter: cloudflare(), cacheProvider: cacheCloudflare()}
  }
  const {default: vercel} = await import('@astrojs/vercel')
  const {cacheVercel} = await import('@astrojs/vercel/cache')
  return {adapter: vercel(), cacheProvider: cacheVercel()}
}

const {adapter, cacheProvider} = await hostSetup()

const studioUrl = env.PUBLIC_SANITY_STUDIO_URL || `https://${project.studioHost}.sanity.studio`

export default defineConfig({
  site: env.PUBLIC_SITE_URL || project.siteUrl,
  // Pages render on the server so Sanity's live preview can show drafts.
  // Published pages are cached at the edge; the preview domain never is (see src/lib/cache.ts).
  output: 'server',
  adapter,
  cache: {provider: cacheProvider},
  integrations: [
    sanity({
      projectId: env.PUBLIC_SANITY_PROJECT_ID || project.sanity.projectId || 'missingid',
      dataset: env.PUBLIC_SANITY_DATASET || project.sanity.dataset,
      apiVersion: project.sanity.apiVersion,
      useCdn: true,
      // Stega (click-to-edit) is switched on per request, only in preview.
      stega: {enabled: false, studioUrl},
    }),
    react(),
  ],
  vite: {
    plugins: [tailwindcss()],
    // Click-to-edit only loads in preview, so Vite's dev server doesn't find it at
    // startup and serves it unbundled, which breaks one of its CommonJS imports
    // (lodash) and the Studio shows "Unable to connect". Pre-bundle it up front.
    optimizeDeps: {include: ['@sanity/visual-editing/react']},
  },
  env: {
    schema: {
      PUBLIC_SANITY_STUDIO_URL: envField.string({context: 'client', access: 'public', default: studioUrl}),
      SANITY_API_READ_TOKEN: envField.string({context: 'server', access: 'secret', optional: true}),
      SANITY_API_WRITE_TOKEN: envField.string({context: 'server', access: 'secret', optional: true}),
      SANITY_REVALIDATE_SECRET: envField.string({context: 'server', access: 'secret', optional: true}),
      // Hostname the Studio previews through, never cached (e.g. preview.client.com). See src/lib/cache.ts.
      PREVIEW_HOST: envField.string({context: 'server', access: 'public', optional: true}),
      RESEND_API_KEY: envField.string({context: 'server', access: 'secret', optional: true}),
      CONTACT_TO_EMAIL: envField.string({context: 'server', access: 'secret', optional: true}),
      CONTACT_FROM_EMAIL: envField.string({context: 'server', access: 'secret', optional: true}),
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({context: 'client', access: 'public', optional: true}),
      TURNSTILE_SECRET_KEY: envField.string({context: 'server', access: 'secret', optional: true}),
      // Staging password: set before launch, remove at launch. See src/lib/basic-auth.ts.
      BASIC_AUTH_USERNAME: envField.string({context: 'server', access: 'secret', optional: true}),
      BASIC_AUTH_PASSWORD: envField.string({context: 'server', access: 'secret', optional: true}),
    },
  },
})
