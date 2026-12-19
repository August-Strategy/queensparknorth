// @ts-check
// The homepage prototype: a static Astro build, no Sanity. Content lives in src/content/home.ts,
// shaped like the module documents the Studio will hold, so each section ports to site/ as a module.
import {defineConfig} from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  output: 'static',
  devToolbar: {enabled: false},
  server: {port: 4340},
  vite: {plugins: [tailwindcss()]},
})
