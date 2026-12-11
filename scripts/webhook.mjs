#!/usr/bin/env node
// npm run webhook [-- --url https://client.com]
//
// Creates the publish webhook in Sanity: every publish, edit or delete calls
// <site>/api/revalidate, which clears the site's cache so changes show at once.
// Run it at launch, once the site answers on its real domain (or again after a
// domain change: it replaces the old one).
//
// Uses your Sanity CLI login (npx sanity login) and the SANITY_REVALIDATE_SECRET
// in site/.env, which must match the one set on the host.
import {existsSync, readFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
import {readConfig, readEnv, root, say} from './lib.mjs'

const args = process.argv.slice(2)
const option = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}

const NAME = 'Clear site cache on publish'
const config = readConfig()
const env = readEnv(resolve(root, 'site/.env'))
const projectId = option('project-id') || env.PUBLIC_SANITY_PROJECT_ID || config.sanity.projectId
const dataset = env.PUBLIC_SANITY_DATASET || config.sanity.dataset
const siteUrl = (option('url') || config.siteUrl || '').replace(/\/$/, '')
const secret = env.SANITY_REVALIDATE_SECRET

function cliToken() {
  if (process.env.SANITY_AUTH_TOKEN) return process.env.SANITY_AUTH_TOKEN
  const path = resolve(homedir(), '.config/sanity/config.json')
  if (!existsSync(path)) return null
  try {
    return JSON.parse(readFileSync(path, 'utf8')).authToken ?? null
  } catch {
    return null
  }
}

const problems = []
if (!projectId) problems.push('No Sanity project ID (run npm run new-project first).')
if (!/^https:\/\//.test(siteUrl) || /localhost/.test(siteUrl)) problems.push(`The site address must be the live https:// address, not "${siteUrl}". Pass --url https://client.com.`)
if (!secret) problems.push('SANITY_REVALIDATE_SECRET is empty in site/.env.')
const token = cliToken()
if (!token) problems.push('Not logged in to the Sanity CLI. Run: cd studio && npx sanity login')
if (problems.length) {
  for (const problem of problems) say.warn(problem)
  process.exit(1)
}

const api = `https://api.sanity.io/v2021-10-04/hooks/projects/${projectId}`
const headers = {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'}

async function call(method, url, body) {
  const response = await fetch(url, {method, headers, body: body ? JSON.stringify(body) : undefined})
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(`${method} ${url.replace(api, 'hooks')} → ${response.status} ${data.message ?? data.error ?? ''}`.trim())
  return data
}

say.step(`Publish webhook for ${siteUrl}`)
try {
  const existing = await call('GET', api)
  for (const hook of Array.isArray(existing) ? existing : []) {
    if (hook.name === NAME) {
      await call('DELETE', `${api}/${hook.id}`)
      say.info(`Replaced the previous webhook (it called ${hook.url})`)
    }
  }
  await call('POST', api, {
    type: 'document',
    name: NAME,
    description: 'Created by npm run webhook. Clears the website cache so published changes show at once.',
    url: `${siteUrl}/api/revalidate`,
    httpMethod: 'POST',
    apiVersion: 'v2021-03-25',
    dataset,
    includeDrafts: false,
    rule: {on: ['create', 'update', 'delete'], filter: '_type != "formSubmission"', projection: '{_id, _type}'},
    headers: {Authorization: `Bearer ${secret}`},
    isDisabledByUser: false,
  })
  say.ok(`Webhook created: ${siteUrl}/api/revalidate`)
  say.info('Make sure the host has the same SANITY_REVALIDATE_SECRET, then publish an edit: it should show within seconds.')
} catch (error) {
  say.warn(String(error.message ?? error))
  say.info('Add it by hand instead: sanity.io/manage → API → Webhooks (see docs/LAUNCH-CHECKLIST.md).')
  process.exit(1)
}
