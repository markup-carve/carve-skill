import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const checkout = join(root, 'spec')
const commit = JSON.parse(readFileSync(join(root, 'references/capabilities.json'), 'utf8')).specCommit
let available = false

function git(...args) {
  return execFileSync('git', ['-C', checkout, ...args], { maxBuffer: 16 * 1024 * 1024 })
}

function ensureCommit() {
  if (available) return
  try { git('cat-file', '-e', `${commit}^{commit}`) }
  catch { git('fetch', '--depth=1', 'origin', commit) }
  available = true
}

export function readPinnedSpec(path) {
  ensureCommit()
  return git('show', `${commit}:${path}`)
}

export function listPinnedSpec(directory) {
  ensureCommit()
  return git('ls-tree', '--name-only', commit, `${directory}/`).toString().trim().split('\n').filter(Boolean)
}
