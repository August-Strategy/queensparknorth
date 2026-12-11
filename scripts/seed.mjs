#!/usr/bin/env node
// npm run seed            → adds anything missing, leaves existing documents alone
// npm run seed -- --force → replaces the sample documents and starter pages
//
// Creates Site settings, starter pages that use every module, and sample
// case studies, team members, services and blog posts. Case studies use the
// photography in assets/web (grouped by project in assets/web/manifest.json);
// without it, neutral generated placeholders are used instead. All sample
// content is marked "Sample" so it's easy to find and replace before launch.
import {createClient} from '@sanity/client'
import {randomUUID} from 'node:crypto'
import {existsSync, readFileSync} from 'node:fs'
import {basename, resolve} from 'node:path'
import {readConfig, readEnv, root, say} from './lib.mjs'
import {placeholderImage, placeholderLogo, placeholderPortrait} from './placeholders.mjs'

const force = process.argv.includes('--force')
const config = readConfig()
const env = {...readEnv(resolve(root, 'site/.env')), ...process.env}
const projectId = env.PUBLIC_SANITY_PROJECT_ID || config.sanity.projectId
const token = env.SANITY_API_WRITE_TOKEN

if (!projectId || !token) {
  console.error('Seed needs PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN in site/.env. Run npm run new-project first.')
  process.exit(1)
}

const client = createClient({
  projectId,
  dataset: config.sanity.dataset,
  apiVersion: config.sanity.apiVersion,
  token,
  useCdn: false,
})

const key = () => randomUUID().replaceAll('-', '').slice(0, 12)
const ref = (id) => ({_type: 'reference', _ref: id})
const refs = (ids) => ids.map((id) => ({_key: key(), ...ref(id)}))
const internal = (label, id) => ({_key: key(), _type: 'link', label, linkType: 'internal', internal: ref(id)})
const block = (text, style = 'normal') => ({
  _key: key(),
  _type: 'block',
  style,
  markDefs: [],
  children: [{_key: key(), _type: 'span', text, marks: []}],
})
const withKeys = (items) => items.map((item) => ({_key: key(), ...item}))

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------
// Every sample image gets a "sample" tag in the Studio's Media tab, so they're
// easy to find and delete before launch.
const SAMPLE_TAG = 'media-tag-sample'
await client.createIfNotExists({_id: SAMPLE_TAG, _type: 'media.tag', name: {_type: 'slug', current: 'sample'}})

/**
 * Upload a file or buffer once (Sanity de-duplicates identical files), set its
 * alt text on the image itself (shown and editable in the Media tab) and tag it
 * "sample". Returns {id, landscape, alt}.
 */
async function upload(body, filename, alt) {
  const asset = await client.assets.upload('image', body, {filename})
  await client
    .patch(asset._id)
    .set({altText: alt})
    .setIfMissing({opt: {}})
    .setIfMissing({'opt.media': {}})
    .setIfMissing({'opt.media.tags': []})
    .unset([`opt.media.tags[_ref == "${SAMPLE_TAG}"]`])
    .append('opt.media.tags', [{_key: key(), _type: 'reference', _ref: SAMPLE_TAG, _weak: true}])
    .commit()
  const dims = asset.metadata?.dimensions
  return {id: asset._id, landscape: dims ? dims.width > dims.height : false, alt}
}
// Alt text lives on the image (Media tab); fields only set their own alt to say something different in context
const image = (photo, alt) => ({_type: 'image', asset: ref(photo.id), ...(alt && alt !== photo.alt ? {alt} : {})})
const media = (photo, alt) => ({_type: 'media', kind: 'image', image: image(photo, alt)})

// Photography: assets/web/manifest.json → [{slug, title, photos: [{id, landscape, alt}]}]
const webDir = resolve(root, 'assets/web')
const manifestPath = resolve(webDir, 'manifest.json')
let projects = []

if (existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const total = manifest.projects.reduce((sum, p) => sum + p.images.length, 0)
  say.step(`Uploading ${total} photos from assets/web`)
  for (const project of manifest.projects) {
    const photos = []
    for (const [i, img] of project.images.entries()) {
      const file = resolve(webDir, project.slug, `${project.slug}-${String(i + 1).padStart(2, '0')}.jpg`)
      if (!existsSync(file)) {
        say.warn(`Missing ${basename(file)}, skipped`)
        continue
      }
      photos.push(await upload(readFileSync(file), basename(file), img.alt))
    }
    if (photos.length) projects.push({slug: project.slug, title: project.title, photos})
    say.ok(`${project.title}: ${photos.length} photos`)
  }
}

if (!projects.length) {
  say.step('No photography in assets/web; generating placeholder images')
  const shapes = ['circle', 'arch', 'bars', 'circle', 'arch', 'bars']
  for (let i = 0; i < 6; i++) {
    const photos = []
    for (let n = 0; n < 5; n++) {
      const buffer = placeholderImage({width: 1800, height: 1200, palette: (i + n) % 6, shape: shapes[(i + n) % 6]})
      photos.push(await upload(buffer, `sample-${i + 1}-${n + 1}.png`, 'Sample image'))
    }
    projects.push({slug: `sample-${i + 1}`, title: `Sample project ${i + 1}`, photos})
  }
}

// Team portraits and logos stay generated: no real people or brands in samples.
const portraits = []
for (let i = 0; i < 4; i++) {
  portraits.push(await upload(placeholderPortrait({width: 960, height: 1200, palette: [0, 1, 3, 4][i]}), `sample-portrait-${i + 1}.png`, 'Sample portrait'))
}
const logos = []
for (let i = 0; i < 6; i++) logos.push(await upload(placeholderLogo({index: i}), `sample-logo-${i + 1}.png`, `Sample logo ${i + 1}`))

/** The nth photo of a project, cycling if the project is short. */
const photo = (project, n) => project.photos[n % project.photos.length]
const firstLandscape = (project) => project.photos.find((p) => p.landscape) ?? project.photos[0]
const allLandscapes = projects.flatMap((p) => p.photos.filter((ph) => ph.landscape))
const heroPhoto = allLandscapes[0] ?? photo(projects[0], 0)
const splitPhoto = projects.flatMap((p) => p.photos).find((ph) => !ph.landscape) ?? heroPhoto
const darkPhoto = projects.find((p) => p.slug === 'noir')?.photos[4] ?? allLandscapes[1] ?? heroPhoto

// ---------------------------------------------------------------------------
// Sample documents
// ---------------------------------------------------------------------------
const services = [
  ['Brand strategy', 'Positioning, naming and the story that holds a brand together.'],
  ['Identity design', 'Logos, type, colour and the systems that carry them.'],
  ['Websites', 'Fast, editable websites designed around what visitors need to do.'],
  ['Content and campaigns', 'Photography, film and campaigns that put the brand to work.'],
].map(([title, summary], i) => ({
  _id: `sample-service-${i + 1}`,
  _type: 'service',
  title,
  summary,
  order: i + 1,
  language: 'en',
}))

const team = [
  ['Sample Person One', 'Founder and Creative Director'],
  ['Sample Person Two', 'Strategy Director'],
  ['Sample Person Three', 'Design Lead'],
  ['Sample Person Four', 'Producer'],
].map(([name, role], i) => ({
  _id: `sample-team-${i + 1}`,
  _type: 'teamMember',
  name,
  role,
  bio: 'Sample bio. Replace with a short paragraph about this person.',
  photo: image(portraits[i], `Sample portrait for ${name}`),
  order: i + 1,
}))

const years = [2026, 2026, 2025, 2025, 2024, 2024]
const letters = 'ABCDEF'

const caseStudies = projects.slice(0, 6).map((project, i) => {
  const cover = photo(project, 0)
  const hero = firstLandscape(project)
  const rest = project.photos.filter((p) => p !== cover && p !== hero)
  const pick = (n) => rest[n % Math.max(rest.length, 1)] ?? cover
  const galleryPhotos = rest.slice(2, 5).length >= 2 ? rest.slice(2, 5) : project.photos.slice(0, 3)
  const client = `Sample Client ${letters[i]}`

  return {
    _id: `sample-case-study-${i + 1}`,
    _type: 'caseStudy',
    title: project.title,
    slug: {_type: 'slug', current: project.slug},
    client,
    year: years[i],
    order: i + 1,
    summary: 'Sample case study. One or two sentences on the challenge and what changed, shown on cards and at the top of the page.',
    cover: image(cover, cover.alt),
    hero: media(hero, hero.alt),
    services: refs([services[i % 4]._id, services[(i + 1) % 4]._id]),
    language: 'en',
    sections: withKeys([
      {
        _type: 'richTextModule',
        tone: 'default',
        heading: 'The challenge',
        body: [
          block('Sample text. Describe the situation the client was in and why it mattered. Keep it to a few short paragraphs.'),
          block('A second paragraph can cover constraints, audience and what success looked like at the start.'),
        ],
      },
      {
        _type: 'textMedia',
        tone: 'default',
        eyebrow: 'Approach',
        heading: 'What we did',
        body: [block('Sample text about the approach: the key idea, the decisions and how the work came together.')],
        media: media(pick(0), pick(0).alt),
        mediaPosition: i % 2 ? 'left' : 'right',
      },
      {
        _type: 'mediaModule',
        tone: 'default',
        size: 'contained',
        caption: 'Sample caption for a large image.',
        media: media(pick(1), pick(1).alt),
      },
      {
        _type: 'stats',
        tone: 'contrast',
        heading: 'Results',
        items: withKeys([
          {value: '+48%', label: 'Sample result'},
          {value: '3.2M', label: 'Sample reach'},
          {value: '12', label: 'Sample markets'},
        ]),
      },
      // Alternate between the two image modules so both show in the samples
      i % 2
        ? {
            _type: 'mediaCarousel',
            tone: 'default',
            heading: 'More from the project',
            slideSize: 'large',
            loop: false,
            parallax: true,
            slides: rest.map((p) => ({_key: key(), _type: 'carouselSlide', media: media(p, p.alt)})),
          }
        : {
            _type: 'gallery',
            tone: 'default',
            heading: 'More from the project',
            images: galleryPhotos.map((p) => ({_key: key(), ...image(p, p.alt)})),
          },
      {
        _type: 'quote',
        tone: 'default',
        quote: 'Sample quote from the client about working together and what changed for them.',
        name: 'Sample Name',
        role: `Title, ${client}`,
      },
    ]),
  }
})

const postCovers = [photo(projects[1 % projects.length], 1), photo(projects[3 % projects.length], 2), photo(projects[4 % projects.length], 1)]
const posts = config.features.blog
  ? ['What a rebrand is really for', 'Five questions before any website project', 'Notes from the studio: spring'].map(
      (title, i) => ({
        _id: `sample-post-${i + 1}`,
        _type: 'post',
        title,
        slug: {_type: 'slug', current: `sample-post-${i + 1}`},
        publishedAt: new Date(Date.UTC(2026, 9 - i * 2, 12)).toISOString(),
        author: ref(team[i % team.length]._id),
        categories: [i === 2 ? 'Studio' : 'Thinking'],
        excerpt: 'Sample post. A one or two sentence summary shown on cards and at the top of the post.',
        cover: image(postCovers[i], postCovers[i].alt),
        language: 'en',
        body: [
          block('Sample post text. Replace with the real article.'),
          block('A subheading', 'h2'),
          block('Posts support headings, lists, links, quotes, images and video links, all from the same editor.'),
        ],
      }),
    )
  : []

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------
const logoWall = {
  _type: 'logoWall',
  heading: 'Sample clients',
  logos: logos.map((logo, i) => ({_key: key(), name: `Sample logo ${i + 1}`, image: {_type: 'image', asset: ref(logo.id)}})),
}
const featured = caseStudies[Math.min(1, caseStudies.length - 1)]
const aboutPhoto = photo(projects[3 % projects.length], 3)
const studioPhotos = [photo(projects[0], 2), photo(projects[4 % projects.length], 3), photo(projects[5 % projects.length], 2)]

const pages = [
  {
    _id: 'page-home',
    title: 'Home',
    slug: 'home',
    modules: [
      {
        _type: 'hero',
        eyebrow: 'Sample content',
        heading: `${config.client.name} makes brands people remember.`,
        intro: 'Sample intro. Replace it in the Studio, or ask Claude to load content from the client deck.',
        media: media(heroPhoto, heroPhoto.alt),
        actions: [internal('See the work', 'page-work'), internal('Get in touch', 'page-contact')],
      },
      logoWall,
      {
        _type: 'bigStatement',
        eyebrow: 'Sample statement',
        textSize: 50,
        fade: 80,
        statement: [
          {
            _key: key(),
            _type: 'block',
            style: 'normal',
            markDefs: [],
            children: [
              {_key: key(), _type: 'span', text: 'Sample statement. We make brands ', marks: []},
              {_key: key(), _type: 'span', text: 'people remember', marks: ['em']},
              {_key: key(), _type: 'span', text: ', with work that is clear, crafted and a little ', marks: []},
              {_key: key(), _type: 'inlineImage', asset: ref(photo(projects[1 % projects.length], 0).id)},
              {_key: key(), _type: 'span', text: ' unexpected. Replace this line with what the studio believes.', marks: []},
            ],
          },
        ],
      },
      {_type: 'featuredCaseStudy', label: 'Featured work', caseStudy: ref(featured._id)},
      {
        _type: 'caseStudyCarousel',
        heading: 'Selected work',
        intro: 'Sample intro for the work carousel. Drag, swipe or use the arrows.',
        mode: 'latest',
        limit: 6,
        parallax: true,
        link: {_type: 'link', label: 'All work', linkType: 'internal', internal: ref('page-work')},
      },
      {
        _type: 'stats',
        tone: 'contrast',
        heading: 'Sample numbers',
        items: withKeys([
          {value: '15', label: 'Years in practice'},
          {value: '120+', label: 'Projects delivered'},
          {value: '9', label: 'Industry awards'},
        ]),
      },
      {_type: 'servicesList', heading: 'What we do', intro: 'Sample intro for services.', mode: 'all'},
      {
        _type: 'testimonials',
        heading: 'What clients say',
        items: withKeys([
          {quote: 'Sample testimonial. A short, specific line from a client about the result.', name: 'Sample Name', role: 'Title, Sample Client A'},
          {quote: 'Sample testimonial two. What it was like to work together, in their words.', name: 'Sample Name', role: 'Title, Sample Client B'},
          {quote: 'Sample testimonial three. One concrete thing that changed for their business.', name: 'Sample Name', role: 'Title, Sample Client C'},
        ]),
      },
      ...(config.features.blog ? [{_type: 'postList', heading: 'Latest thinking', limit: 3}] : []),
      {_type: 'cta', heading: 'Start a project', body: 'Sample line inviting people to get in touch.', actions: [internal('Contact us', 'page-contact')]},
    ],
  },
  // One sample page per full-screen hero (not in the menu): /hero-video, /hero-trail, /hero-split
  {
    _id: 'page-hero-video',
    title: 'Hero · Video',
    slug: 'hero-video',
    modules: [
      {
        _type: 'heroVideo',
        eyebrow: 'Sample content',
        heading: 'We make the films people stop scrolling for.',
        intro: 'Sample intro. Paste a Vimeo or YouTube link in the Studio; until then the poster shows.',
        // No sample video ships with the starter: add a link in the Studio (the poster stands in)
        video: {_type: 'video', source: 'link', playback: 'loop', title: 'Sample studio reel', poster: image(darkPhoto)},
        actions: [internal('See the work', 'page-work'), internal('Get in touch', 'page-contact')],
        layout: 'corner',
        dim: 40,
      },
      {_type: 'cta', heading: 'The page carries on below.', actions: [internal('Get in touch', 'page-contact')]},
    ],
  },
  {
    _id: 'page-hero-trail',
    title: 'Hero · Image trail',
    slug: 'hero-trail',
    modules: [
      {
        _type: 'heroTrail',
        eyebrow: 'Sample content',
        heading: 'Made to be\nremembered.',
        images: projects.flatMap((project) => [photo(project, 0), photo(project, 3)]).slice(0, 12).map((ph) => ({_key: key(), ...image(ph)})),
        actions: [internal('See the work', 'page-work')],
        invert: false,
        imageSize: 15,
        spacing: 90,
      },
      {_type: 'cta', heading: 'The page carries on below.', actions: [internal('Get in touch', 'page-contact')]},
    ],
  },
  {
    _id: 'page-hero-split',
    title: 'Hero · Editorial split',
    slug: 'hero-split',
    modules: [
      {
        _type: 'heroSplit',
        eyebrow: 'Sample content',
        heading: [
          {
            _key: key(),
            _type: 'block',
            style: 'normal',
            markDefs: [],
            children: [
              {_key: key(), _type: 'span', text: 'Brands with a point of view, ', marks: []},
              {_key: key(), _type: 'span', text: 'built to last.', marks: ['em']},
            ],
          },
        ],
        intro: 'Sample intro. Replace it in the Studio, or ask Claude to load content from the client deck.',
        actions: [internal('See the work', 'page-work'), internal('Get in touch', 'page-contact')],
        media: media(splitPhoto, splitPhoto.alt),
        caption: 'Sample caption · Project name',
        facts: [
          {_key: key(), _type: 'fact', label: 'Services', value: 'Brand, Web, Film'},
          {_key: key(), _type: 'fact', label: 'Based in', value: 'Sample city'},
          {_key: key(), _type: 'fact', label: 'Since', value: '2016'},
        ],
        mediaSide: 'right',
      },
      {_type: 'cta', heading: 'The page carries on below.', actions: [internal('Get in touch', 'page-contact')]},
    ],
  },
  {
    _id: 'page-work',
    title: 'Work',
    slug: config.routes.caseStudies,
    modules: [
      {_type: 'hero', heading: 'Work', intro: 'Sample intro for the work index.'},
      {_type: 'asymmetricGrid', heading: 'Selected work', intro: 'Sample intro for the asymmetric grid.', mode: 'latest', limit: 6, pattern: 'stagger', drift: 40},
      {_type: 'workIndex', heading: 'Index', mode: 'latest', details: ['services', 'year'], textSize: 50, preview: true},
      {_type: 'caseStudyGrid', heading: 'All projects', mode: 'latest'},
      {_type: 'cta', heading: 'Have a project in mind?', actions: [internal('Get in touch', 'page-contact')]},
    ],
  },
  {
    _id: 'page-about',
    title: 'About',
    slug: 'about',
    modules: [
      {_type: 'hero', heading: 'About', intro: 'Sample intro for the about page.'},
      {
        _type: 'textMedia',
        eyebrow: 'Our story',
        heading: 'Sample heading for the studio story',
        body: [block('Sample text about how the studio started and what it believes. Two or three short paragraphs work best.')],
        media: media(aboutPhoto, aboutPhoto.alt),
        mediaPosition: 'left',
      },
      {
        _type: 'expandingMedia',
        heading: 'Sample reel',
        headingStyle: 'split',
        caption: 'Sample caption, shown once the image fills the screen.',
        startSize: 40,
        rounding: 40,
        // A dark photo, so the heading reads over it
        media: media(darkPhoto, darkPhoto.alt),
      },
      {_type: 'servicesList', anchor: 'services', heading: 'What we do', mode: 'all'},
      {
        _type: 'horizontalStory',
        heading: 'How we work',
        intro: 'Sample intro. Scroll and the steps move sideways.',
        style: 'process',
        panelWidth: 40,
        parallax: true,
        panels: ['Listen', 'Define', 'Make', 'Launch', 'Grow'].map((title, n) => ({
          _key: key(),
          _type: 'storyPanel',
          title: `${title} (sample step)`,
          text: 'Sample text. One or two sentences about this step and what the client gets from it.',
          image: image(photo(projects[n % projects.length], 2 + (n % 2))),
        })),
      },
      {_type: 'teamGrid', anchor: 'team', heading: 'Team', intro: 'Sample intro for the team.', mode: 'all'},
      {
        _type: 'gallery',
        heading: 'Recent work',
        images: studioPhotos.map((p) => ({_key: key(), ...image(p, p.alt)})),
      },
      {
        _type: 'mediaCarousel',
        heading: 'Around the studio',
        slideSize: 'small',
        loop: true,
        parallax: true,
        slides: projects
          .flatMap((project) => project.photos.slice(1, 3))
          .slice(0, 8)
          .map((p) => ({_key: key(), _type: 'carouselSlide', media: media(p, p.alt), caption: 'Sample caption'})),
      },
      {
        _type: 'faq',
        heading: 'Questions',
        items: withKeys([
          {question: 'Sample question one?', answer: 'Sample answer. Keep answers short and direct.'},
          {question: 'Sample question two?', answer: 'Sample answer. FAQs open and close when clicked.'},
          {question: 'Sample question three?', answer: 'Sample answer.'},
        ]),
      },
    ],
  },
  {
    _id: 'page-contact',
    title: 'Contact',
    slug: 'contact',
    modules: [
      {
        _type: 'contactForm',
        anchor: 'contact',
        heading: 'Get in touch',
        intro: 'Sample intro for the contact page.',
        askCompany: true,
        successMessage: 'Thanks, we got your message and will reply soon.',
      },
    ],
  },
  // Only headings: the policy itself comes from the client or their lawyer
  {
    _id: 'page-privacy',
    title: 'Privacy policy',
    slug: 'privacy',
    modules: [
      {
        _type: 'richTextModule',
        heading: 'Privacy policy',
        body: [
          block('Sample. Replace this page with the privacy policy provided by the client or their lawyer. The headings below are only a common outline.'),
          block('Who is responsible for your information', 'h2'),
          block('What we collect and why', 'h2'),
          block('Cookies and analytics', 'h2'),
          block('Who we share it with', 'h2'),
          block('How long we keep it', 'h2'),
          block('Your rights and how to contact us', 'h2'),
        ],
      },
    ],
  },
  ...(config.features.blog
    ? [
        {
          _id: 'page-blog',
          title: 'Blog',
          slug: config.routes.posts,
          modules: [
            {_type: 'hero', heading: 'Blog', intro: 'Sample intro for the blog.'},
            {_type: 'postList'},
          ],
        },
      ]
    : []),
]

const pageDocs = pages.map((page) => ({
  _id: page._id,
  _type: 'page',
  title: page.title,
  slug: {_type: 'slug', current: page.slug},
  language: 'en',
  modules: page.modules.map((module) => ({_key: key(), tone: 'default', ...module})),
}))

const settings = {
  _id: 'settings',
  _type: 'settings',
  siteTitle: config.client.name,
  homePage: ref('page-home'),
  containerWidth: 1440,
  cornerRadius: 8,
  buttonShape: 'pill',
  cardStyle: 'classic',
  cardNumbers: false,
  pageTransition: 'none',
  menuStyle: 'curtain',
  headerLinks: 'auto',
  navigation: [
    internal('Work', 'page-work'),
    {
      _key: key(),
      _type: 'navGroup',
      label: 'About',
      link: {_type: 'link', label: 'About', linkType: 'internal', internal: ref('page-about')},
      children: [
        {...internal('Services', 'page-about'), anchor: 'services'},
        {...internal('Team', 'page-about'), anchor: 'team'},
      ],
    },
    ...(config.features.blog ? [internal('Blog', 'page-blog')] : []),
    internal('Contact', 'page-contact'),
  ],
  headerCta: internal('Contact', 'page-contact'),
  footerStyle: 'wordmark',
  footerCta: {_type: 'link', label: 'Let’s talk', linkType: 'internal', internal: ref('page-contact')},
  footerHeading: 'Let’s make something people remember.',
  footerText: 'Sample footer text. A line about the studio, where it works and who it works with.',
  footerLinks: [internal('Work', 'page-work'), internal('About', 'page-about'), internal('Contact', 'page-contact')],
  email: 'hello@example.com',
  // Off until needed: turn on in Site settings to try them
  announcement: {show: false, text: 'Sample announcement. One short line, e.g. "We\'re hiring a designer."'},
  privacyPage: ref('page-privacy'),
  cookieNotice: {
    show: false,
    text: 'Sample notice. We use cookies to see how the site is used. Is that OK?',
    acceptLabel: 'Accept',
    declineLabel: 'Decline',
  },
}

// ---------------------------------------------------------------------------
// Write
// ---------------------------------------------------------------------------
say.step(force ? 'Replacing sample content' : 'Adding sample content')
const tx = client.transaction()

if (force) {
  // Remove sample case studies from earlier seeds that no longer match a project
  const keep = new Set(caseStudies.map((c) => c._id))
  const old = await client.fetch(`*[_type == "caseStudy" && _id match "sample-case-study-*"]._id`)
  for (const id of old) if (!keep.has(id)) tx.delete(id)
}

// ---------------------------------------------------------------------------
// French samples (only when august.config.json → features.french is on)
// ---------------------------------------------------------------------------
// A few French documents, linked to their English versions the way the Studio's
// Translations menu links them (translation.metadata), and French Site settings
// ("settings-fr"). Enough to see /fr working; the copy is marked as an example.
const frRoutes = config.routes.fr ?? {}
const frWork = frRoutes.caseStudies ?? config.routes.caseStudies
const translationLink = (type, enId, frId) => ({
  _id: `translations-${enId}`,
  _type: 'translation.metadata',
  schemaTypes: [type],
  translations: [
    {_key: key(), _type: 'internationalizedArrayReferenceValue', language: 'en', value: {_type: 'reference', _ref: enId, _weak: true}},
    {_key: key(), _type: 'internationalizedArrayReferenceValue', language: 'fr', value: {_type: 'reference', _ref: frId, _weak: true}},
  ],
})

const frenchDocs = []
let settingsFr = null
if (config.features.french) {
  const frCaseStudies = caseStudies.slice(0, 2).map((cs) => ({
    ...cs,
    _id: `${cs._id}-fr`,
    language: 'fr',
    client: cs.client.replace('Sample Client', 'Client exemple'),
    summary: 'Exemple de projet. Une ou deux phrases sur le défi et sur ce qui a changé, affichées sur les cartes et en haut de la page.',
    sections: withKeys([
      {
        _type: 'richTextModule',
        tone: 'default',
        heading: 'Le défi',
        body: [block('Exemple de texte. Décrivez la situation du client et pourquoi elle comptait, en quelques courts paragraphes.')],
      },
    ]),
  }))
  const frPages = [
    {
      _id: 'page-home-fr',
      title: 'Accueil',
      slug: 'accueil',
      modules: [
        {
          _type: 'hero',
          eyebrow: 'Contenu exemple',
          heading: `${config.client.name} crée des marques mémorables.`,
          intro: 'Exemple d’introduction. Remplacez-la dans le Studio.',
          media: media(heroPhoto, heroPhoto.alt),
          actions: [internal('Voir les projets', 'page-work-fr'), internal('Écrivez-nous', 'page-contact-fr')],
        },
        {_type: 'caseStudyCarousel', heading: 'Projets choisis', mode: 'latest', limit: 6},
        {_type: 'cta', heading: 'Un projet en tête?', actions: [internal('Écrivez-nous', 'page-contact-fr')]},
      ],
    },
    {
      _id: 'page-work-fr',
      title: 'Projets',
      slug: frWork,
      modules: [
        {_type: 'hero', heading: 'Projets', intro: 'Exemple d’introduction pour la page des projets.'},
        {_type: 'caseStudyGrid', heading: 'Tous les projets', mode: 'latest'},
      ],
    },
    {
      _id: 'page-contact-fr',
      title: 'Contact',
      slug: 'contact',
      modules: [
        {
          _type: 'contactForm',
          anchor: 'contact',
          heading: 'Écrivez-nous',
          intro: 'Exemple d’introduction pour la page de contact.',
          askCompany: true,
          successMessage: 'Merci, nous avons bien reçu votre message et vous répondrons bientôt.',
        },
      ],
    },
  ].map((page) => ({
    _id: page._id,
    _type: 'page',
    title: page.title,
    slug: {_type: 'slug', current: page.slug},
    language: 'fr',
    modules: page.modules.map((module) => ({_key: key(), tone: 'default', ...module})),
  }))

  settingsFr = {
    _id: 'settings-fr',
    _type: 'settings',
    siteTitle: config.client.name,
    homePage: ref('page-home-fr'),
    navigation: [internal('Projets', 'page-work-fr'), internal('Contact', 'page-contact-fr')],
    headerCta: internal('Écrivez-nous', 'page-contact-fr'),
    footerCta: {_type: 'link', label: 'Parlons-en', linkType: 'internal', internal: ref('page-contact-fr')},
    footerHeading: 'Créons quelque chose de mémorable.',
    footerText: 'Exemple de texte de pied de page. Une ligne sur le studio, où il travaille et avec qui.',
    footerLinks: [internal('Projets', 'page-work-fr'), internal('Contact', 'page-contact-fr')],
    announcement: {show: false, text: 'Exemple d’annonce. Une courte ligne, par exemple « Nous embauchons. »'},
    cookieNotice: {
      show: false,
      text: 'Exemple d’avis. Nous utilisons des témoins pour voir comment le site est utilisé. Est-ce que ça vous va?',
      acceptLabel: 'Accepter',
      declineLabel: 'Refuser',
    },
  }

  frenchDocs.push(
    ...frCaseStudies,
    ...frPages,
    translationLink('page', 'page-home', 'page-home-fr'),
    translationLink('page', 'page-work', 'page-work-fr'),
    translationLink('page', 'page-contact', 'page-contact-fr'),
    ...frCaseStudies.map((cs) => translationLink('caseStudy', cs._id.replace(/-fr$/, ''), cs._id)),
  )
}

const all = [...services, ...team, ...caseStudies, ...posts, ...pageDocs, settings, ...frenchDocs, ...(settingsFr ? [settingsFr] : [])]
for (const doc of all) force ? tx.createOrReplace(doc) : tx.createIfNotExists(doc)
await tx.commit()

say.ok(
  `${services.length} services, ${team.length} team members, ${caseStudies.length} case studies, ` +
    `${posts.length} posts, ${pageDocs.length} pages and Site settings in ${projectId}/${config.sanity.dataset}`,
)
if (!force) say.info('Existing documents were left alone. Use npm run seed -- --force to replace the samples.')
say.info('Find sample content in the Studio by searching for "Sample".')
