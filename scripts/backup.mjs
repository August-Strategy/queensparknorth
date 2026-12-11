#!/usr/bin/env node
// npm run backup [-- --no-assets] [--dataset production]
//
// Saves the whole dataset (every document, draft and uploaded image) to
// backups/<dataset>-<date>.tar.gz. Run it before a content import, a migration,
// a project transfer, or anything you'd want to undo. Uses your Sanity CLI login.
//
// To restore (this replaces documents with the same IDs, so check first):
//   cd studio && npx sanity dataset import ../backups/<file>.tar.gz <dataset> --replace
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {readConfig, readEnv, root, run, say} from './lib.mjs'

const args = process.argv.slice(2)
const option = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}

const config = readConfig()
const env = readEnv(resolve(root, 'site/.env'))
const projectId = env.PUBLIC_SANITY_PROJECT_ID || config.sanity.projectId
const dataset = option('dataset') || env.PUBLIC_SANITY_DATASET || config.sanity.dataset
if (!projectId) {
  say.warn('No Sanity project ID yet (run npm run new-project first).')
  process.exit(1)
}

const dir = resolve(root, 'backups')
mkdirSync(dir, {recursive: true})
// Local date and time, e.g. 2026-11-14-1318
const now = new Date()
const pad = (n) => String(n).padStart(2, '0')
const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`
const file = resolve(dir, `${dataset}-${stamp}.tar.gz`)

say.step(`Backing up "${dataset}" (project ${projectId})`)
const exportArgs = ['sanity', 'dataset', 'export', dataset, file, '--project', projectId, '--overwrite']
if (args.includes('--no-assets')) exportArgs.push('--no-assets')
const result = run('npx', exportArgs, {cwd: resolve(root, 'studio'), allowFail: true})
if (!result.ok) {
  say.warn('The export did not finish. Are you logged in? cd studio && npx sanity login')
  process.exit(1)
}
say.ok(`Saved ${file.replace(root + '/', '')}`)
say.info('Backups stay on this computer (the backups/ folder is not committed). Keep a copy somewhere safe before risky work.')
