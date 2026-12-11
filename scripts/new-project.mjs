#!/usr/bin/env node
// npm run new-project
//
// Turns a fresh copy of the August starter into a client project:
//   1. asks for the client, host and features, and writes august.config.json
//   2. creates the Sanity project in the August Strategy organization
//      (or uses one you already made: --project-id abc123de)
//   3. adds CORS origins and API tokens, writes studio/.env and site/.env
//   4. seeds starter pages and Site settings
//   5. optionally deploys the Studio to <client>.sanity.studio
//
// Flags: --project-id <id>  --yes (accept defaults)  --skip-seed  --skip-deploy
//        --name --slug --url --host --blog --mux --french --contact (answer a question up front)
import {createInterface} from 'node:readline/promises'
import {stdin, stdout} from 'node:process'
import {resolve} from 'node:path'
import {readFileSync, writeFileSync} from 'node:fs'
import {readConfig, root, run, say, secret, slugify, writeConfig, writeEnv} from './lib.mjs'

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const option = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}

const studioDir = resolve(root, 'studio')
const siteDir = resolve(root, 'site')
const config = readConfig()
const rl = createInterface({input: stdin, output: stdout})

// Every question can also be answered with a flag, so Claude (or CI) can run
// the script without prompts, e.g.
//   npm run new-project -- --name "Heads + Tales" --host vercel --blog n --mux n --french n \
//     --url https://headsandtales.com --contact hello@headsandtales.com --skip-deploy
async function ask(question, fallback, flagName) {
  const given = flagName ? option(flagName) : undefined
  if (given !== undefined) return given
  if (flag('yes') && fallback !== undefined) return fallback
  const answer = (await rl.question(`${question}${fallback !== undefined ? ` (${fallback})` : ''}: `)).trim()
  return answer || fallback || ''
}
async function yesNo(question, fallback, flagName) {
  const answer = await ask(`${question} [y/n]`, fallback ? 'y' : 'n', flagName)
  return /^(y|yes|true|1)$/i.test(answer)
}

console.log('\n\x1b[1mAugust starter: new project setup\x1b[0m')

// 1. Questions ---------------------------------------------------------------
say.step('About the project')
const clientName = await ask('Client name', config.client.name === 'August Starter' ? undefined : config.client.name, 'name')
if (!clientName) throw new Error('A client name is required.')
const slug = slugify(await ask('Short name for URLs and accounts', slugify(clientName), 'slug'))
const siteUrl = (await ask('Live site address', `https://${slug}.com`, 'url')).replace(/\/$/, '')
const host = (await ask('Host: vercel or cloudflare', config.host, 'host')).toLowerCase().startsWith('c') ? 'cloudflare' : 'vercel'
const blog = await yesNo('Include the blog', config.features.blog, 'blog')
const mux = await yesNo('Turn on Mux video uploads (needs a Mux account)', config.features.mux, 'mux')
const french = await yesNo('Turn on French', config.features.french, 'french')
const contactEmail = await ask('Who receives contact form emails', 'hello@' + new URL(siteUrl).hostname.replace(/^www\./, ''), 'contact')

config.client = {name: clientName, slug}
config.siteUrl = siteUrl
config.studioHost = slug
config.host = host
config.features = {blog, mux, french}
writeConfig(config)
say.ok('Saved august.config.json')

// 2. Sanity project ------------------------------------------------------------
say.step('Sanity project')
const login = run('npx', ['sanity', 'debug'], {cwd: studioDir, capture: true, allowFail: true})
if (!/Auth token:/i.test(login.stdout + login.stderr)) {
  say.warn('You are not logged in to Sanity. Logging in now (use gabriel@auguststrategy.com).')
  run('npx', ['sanity', 'login'], {cwd: studioDir})
}

let projectId = option('project-id') || config.sanity.projectId
if (projectId) {
  say.ok(`Using existing project ${projectId}`)
} else {
  say.info(`Creating "${clientName}" in the August Strategy organization (${config.sanity.organizationId})…`)
  const created = run(
    'npx',
    [
      'sanity', 'projects', 'create', clientName,
      '--organization', config.sanity.organizationId,
      '--dataset', config.sanity.dataset,
      '--dataset-visibility', 'public',
      '--json', '-y',
    ],
    {cwd: studioDir, capture: true, allowFail: true},
  )
  try {
    const json = JSON.parse(created.stdout.slice(created.stdout.indexOf('{')))
    projectId = json.projectId ?? json.id ?? json.project?.id
  } catch {
    projectId = (created.stdout + created.stderr).match(/\b([a-z0-9]{8})\b/)?.[1]
  }
  if (!projectId) {
    say.warn('Could not create the project automatically.')
    say.info('Create it in Claude ("create a Sanity project for this client") or at https://www.sanity.io/manage,')
    say.info('in the August Strategy organization, then run: npm run new-project -- --project-id <id>')
    rl.close()
    process.exit(1)
  }
  say.ok(`Created project ${projectId}`)
}
config.sanity.projectId = projectId
writeConfig(config)

const studioUrl = `https://${slug}.sanity.studio`
writeEnv(resolve(studioDir, '.env'), {
  SANITY_STUDIO_PROJECT_ID: projectId,
  SANITY_STUDIO_DATASET: config.sanity.dataset,
  SANITY_STUDIO_PREVIEW_URL: 'http://localhost:4321',
})

// Make sure the dataset exists (init --bare creates it; an existing project may not have it)
run('npx', ['sanity', 'dataset', 'create', config.sanity.dataset, '--visibility', 'public', '-p', projectId], {
  cwd: studioDir,
  capture: true,
  allowFail: true,
})

// 3. CORS and tokens ------------------------------------------------------------
say.step('Access for the website')
for (const origin of ['http://localhost:4321', siteUrl]) {
  const added = run('npx', ['sanity', 'cors', 'add', origin, '--credentials', '-p', projectId, '-y'], {cwd: studioDir, capture: true, allowFail: true})
  added.ok || /exists/i.test(added.stderr) ? say.ok(`CORS: ${origin}`) : say.warn(`Could not add CORS origin ${origin}. Add it at sanity.io/manage.`)
}

function createToken(label, roles) {
  for (const role of roles) {
    const result = run('npx', ['sanity', 'tokens', 'add', label, `--role=${role}`, '-p', projectId, '--json', '--yes'], {
      cwd: studioDir,
      capture: true,
      allowFail: true,
    })
    try {
      const json = JSON.parse(result.stdout.slice(result.stdout.indexOf('{')))
      const key = json.token ?? json.key
      if (key) return {key, role}
    } catch {}
  }
  return null
}

const readToken = createToken('Website preview (read drafts)', ['viewer'])
const writeToken = createToken('Website contact form (create submissions)', ['editor', 'developer'])
readToken ? say.ok('Read token created (preview)') : say.warn('Could not create the read token. Make a Viewer token at sanity.io/manage → API.')
writeToken ? say.ok(`Write token created (${writeToken.role})`) : say.warn('Could not create the write token. Make an Editor token at sanity.io/manage → API.')

writeEnv(resolve(siteDir, '.env'), {
  PUBLIC_SITE_URL: 'http://localhost:4321',
  PUBLIC_SANITY_PROJECT_ID: projectId,
  PUBLIC_SANITY_DATASET: config.sanity.dataset,
  PUBLIC_SANITY_STUDIO_URL: 'http://localhost:3333',
  SANITY_API_READ_TOKEN: readToken?.key ?? '',
  SANITY_API_WRITE_TOKEN: writeToken?.key ?? '',
  SANITY_REVALIDATE_SECRET: secret(),
  CONTACT_TO_EMAIL: contactEmail,
})
say.ok('Wrote site/.env and studio/.env (not committed to git)')

if (host === 'cloudflare') {
  const wranglerPath = resolve(siteDir, 'wrangler.jsonc')
  writeFileSync(wranglerPath, readFileSync(wranglerPath, 'utf8').replace(/"name":\s*"[^"]*"/, `"name": "${slug}"`))
  say.ok('Set the Cloudflare Worker name in site/wrangler.jsonc')
}

// 4. Seed -----------------------------------------------------------------------
if (!flag('skip-seed') && writeToken) {
  say.step('Starter content')
  run('node', [resolve(root, 'scripts/seed.mjs')])
}

// 5. Deploy Studio ----------------------------------------------------------------
if (!flag('skip-deploy') && (await yesNo(`Deploy the Studio to ${studioUrl} now`, true))) {
  say.step('Deploying the Studio')
  writeEnv(resolve(studioDir, '.env'), {SANITY_STUDIO_PREVIEW_URL: siteUrl})
  const deployed = run('npm', ['run', 'deploy', '-w', 'studio'], {allowFail: true})
  writeEnv(resolve(studioDir, '.env'), {SANITY_STUDIO_PREVIEW_URL: 'http://localhost:4321'})
  deployed.ok ? say.ok(`Studio live at ${studioUrl}`) : say.warn('Studio deploy did not finish. Run npm run deploy:studio later.')
  run('npx', ['sanity', 'cors', 'add', studioUrl, '--credentials', '-p', projectId, '-y'], {cwd: studioDir, capture: true, allowFail: true})
}

rl.close()

console.log(`
\x1b[1mDone.\x1b[0m Next:
  1. npm run dev             → site on http://localhost:4321, Studio on http://localhost:3333
  2. Host (${host}): ${host === 'vercel' ? 'vercel link, then add the site/.env values in Vercel → Settings → Environment Variables' : 'npx wrangler login, then wrangler secret put for each secret in site/.env'}
     Set PUBLIC_SITE_URL=${siteUrl} and PUBLIC_SANITY_STUDIO_URL=${studioUrl} there.
  3. Contact form email: add RESEND_API_KEY and CONTACT_FROM_EMAIL (a verified domain in Resend).
  4. Optional spam check: PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY (Cloudflare Turnstile).
  See docs/LAUNCH-CHECKLIST.md before going live.
`)
