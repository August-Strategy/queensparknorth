// The August starter handbook. Pages are Markdown files in src/content/docs;
// the sidebar below groups them by folder, so a new file shows up on its own.
import starlight from '@astrojs/starlight'
import {defineConfig} from 'astro/config'

export default defineConfig({
  integrations: [
    starlight({
      title: 'August Starter Handbook',
      description: 'How the August Astro + Sanity starter works: the stack, the workflow, and every module, menu and footer.',
      logo: {
        light: './src/assets/wordmark-dark-ink.svg',
        dark: './src/assets/wordmark-light-ink.svg',
        alt: 'August',
      },
      favicon: '/favicon.svg',
      customCss: ['./src/styles/handbook.css'],
      lastUpdated: true,
      editLink: {baseUrl: 'https://github.com/gabrieldufresne/august-astro-base/edit/main/handbook/'},
      social: [{icon: 'github', label: 'Starter on GitHub', href: 'https://github.com/gabrieldufresne/august-astro-base'}],
      sidebar: [
        {
          label: 'Start here',
          items: ['index', 'start/tech-stack', 'start/new-project', 'start/day-to-day'],
        },
        {label: 'How it works', items: [{autogenerate: {directory: 'how-it-works'}}]},
        {label: 'Modules', items: [{autogenerate: {directory: 'modules'}}]},
        {label: 'Content types', items: [{autogenerate: {directory: 'content'}}]},
        {label: 'Menus and footers', items: [{autogenerate: {directory: 'design'}}]},
        {label: 'Launch', items: [{autogenerate: {directory: 'launch'}}]},
        {label: 'Reference', items: [{autogenerate: {directory: 'reference'}}]},
      ],
    }),
  ],
})
