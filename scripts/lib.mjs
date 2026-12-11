// Small helpers shared by the setup scripts. No dependencies.
import {readFileSync, writeFileSync, existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const configPath = resolve(root, 'august.config.json')

export function readConfig() {
  return JSON.parse(readFileSync(configPath, 'utf8'))
}

export function writeConfig(config) {
  writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n')
}

/** Parse a .env file into an object. Missing file returns {}. */
export function readEnv(path) {
  if (!existsSync(path)) return {}
  const out = {}
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (match) out[match[1]] = match[2].replace(/^["']|["']$/g, '')
  }
  return out
}

/** Write values into a .env file, starting from the .env.example next to it. */
export function writeEnv(path, values) {
  const examplePath = path.replace(/\.env$/, '.env.example')
  const base = existsSync(path) ? readFileSync(path, 'utf8') : existsSync(examplePath) ? readFileSync(examplePath, 'utf8') : ''
  let text = base
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null) continue
    const line = `${key}=${value}`
    const pattern = new RegExp(`^#?\\s*${key}=.*$`, 'm')
    text = pattern.test(text) ? text.replace(pattern, line) : `${text.trimEnd()}\n${line}\n`
  }
  writeFileSync(path, text)
}

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function secret(bytes = 24) {
  return randomBytes(bytes).toString('hex')
}

/** Run a command. capture=true returns stdout; otherwise output streams to the terminal. */
export function run(command, args, {cwd = root, capture = false, allowFail = false} = {}) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: capture ? ['inherit', 'pipe', 'pipe'] : 'inherit',
    encoding: 'utf8',
    shell: process.platform === 'win32',
  })
  if (result.status !== 0 && !allowFail) {
    const detail = capture ? `\n${result.stderr || result.stdout}` : ''
    throw new Error(`Command failed: ${command} ${args.join(' ')}${detail}`)
  }
  return {ok: result.status === 0, stdout: result.stdout ?? '', stderr: result.stderr ?? ''}
}

export const say = {
  step: (msg) => console.log(`\n\x1b[1m→ ${msg}\x1b[0m`),
  ok: (msg) => console.log(`  \x1b[32m✓\x1b[0m ${msg}`),
  warn: (msg) => console.log(`  \x1b[33m!\x1b[0m ${msg}`),
  info: (msg) => console.log(`  ${msg}`),
}
