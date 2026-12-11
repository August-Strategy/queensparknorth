// Screenshots every page-builder module for the handbook and the Studio.
// Run `npm run dev` first (the site must be on http://localhost:4321 with
// sample content), then: npm run handbook:shots
//
// Opens the sample pages in Chrome, finds each module (section[data-module])
// and saves one picture per module type:
//   handbook/src/assets/modules/<type>.jpg  full width, for the handbook
//   studio/static/modules/<type>.jpg        small, for the Studio's "Add item" menu
// Motion is set to "reduced" so everything is visible and still.
import {chromium} from 'playwright-core'
import {mkdirSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {root, say} from './lib.mjs'

const base = process.argv[2] ?? 'http://localhost:4321'
const outDir = resolve(root, 'handbook/src/assets/modules')
const studioDir = resolve(root, 'studio/static/modules')
const MAX_HEIGHT = 1100
// The Studio thumbnail shows the top of the module, at most 16:10
const THUMB_HEIGHT = 900
const THUMB_SCALE = 0.4
mkdirSync(outDir, {recursive: true})
mkdirSync(studioDir, {recursive: true})

// Playwright's Chromium if installed (npx playwright-core install chromium), else the Chrome on this Mac
const browser = await chromium.launch({timeout: 20000}).catch(() => chromium.launch({channel: 'chrome', timeout: 20000}))
const page = await browser.newPage({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce', deviceScaleFactor: 1})
// A second page that redraws a full-size shot at 40% to make the small copy (no image library needed)
const shrink = await browser.newPage({viewport: {width: 1440, height: THUMB_HEIGHT}, deviceScaleFactor: THUMB_SCALE})

async function saveThumbnail(type, fullSize) {
  await shrink.setContent(
    `<style>html,body{margin:0;background:#fff}img{display:block;width:1440px}</style><img src="data:image/jpeg;base64,${fullSize.toString('base64')}">`,
  )
  await shrink.$eval('img', (img) => img.decode())
  const img = await shrink.$('img')
  const box = await img.boundingBox()
  const thumb = await shrink.screenshot({type: 'jpeg', quality: 72, clip: {x: 0, y: 0, width: 1440, height: Math.min(box.height, THUMB_HEIGHT)}})
  writeFileSync(resolve(studioDir, `${type}.jpg`), thumb)
}

// Sample pages plus every case study, which together use every module
await page.goto(`${base}/work`, {waitUntil: 'load', timeout: 60000})
const caseStudies = await page.$$eval('main a[href^="/work/"]', (links) => [...new Set(links.map((a) => a.getAttribute('href')))])
const pages = ['/', '/hero-video', '/hero-trail', '/hero-split', '/about', '/work', '/contact', '/blog', ...caseStudies]

const done = new Set()
for (const path of pages) {
  say.step(path)
  await page.goto(base + path, {waitUntil: 'load', timeout: 60000})
  // Hide the header, menus and dev toolbar so they don't cover modules
  await page.addStyleTag({content: 'header, [data-menu-style], astro-dev-toolbar, [data-exit-preview] { display: none !important; }'})
  // Load every image now (lazy ones never start while off-screen), with a time limit
  await page.evaluate(async () => {
    const imgs = [...document.images]
    imgs.forEach((img) => (img.loading = 'eager'))
    const settle = (img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((done) => {
            img.addEventListener('load', done, {once: true})
            img.addEventListener('error', done, {once: true})
          })
    await Promise.race([Promise.all(imgs.map(settle)), new Promise((done) => setTimeout(done, 8000))])
  })
  await page.waitForTimeout(500)

  for (const section of await page.$$('section[data-module]')) {
    const type = await section.getAttribute('data-module')
    if (!type || done.has(type)) continue
    // Bring it into view and let its images finish decoding (they fade in over a blurred placeholder)
    await section.scrollIntoViewIfNeeded()
    await section.evaluate((el) => Promise.race([
      Promise.all([...el.querySelectorAll('img')].map((img) => img.decode().catch(() => {}))),
      new Promise((done) => setTimeout(done, 5000)),
    ]))
    await page.waitForTimeout(700)
    const box = await section.boundingBox()
    if (!box || box.height < 40) continue
    const scrollY = await page.evaluate(() => window.scrollY)
    const shot = await page.screenshot({
      path: resolve(outDir, `${type}.jpg`),
      type: 'jpeg',
      quality: 80,
      fullPage: true,
      clip: {x: 0, y: box.y + scrollY, width: 1440, height: Math.min(box.height, MAX_HEIGHT)},
    })
    await saveThumbnail(type, shot)
    done.add(type)
    say.ok(`${type}  (${path})`)
  }
}

await browser.close()
say.step(`${done.size} module previews saved to handbook/src/assets/modules and studio/static/modules`)
