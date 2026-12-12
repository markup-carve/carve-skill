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

export function readPinnedSpec(path) {
  if (!available) {
    try { git('cat-file', '-e', `${commit}^{commit}`) }
    catch { git('fetch', '--depth=1', 'origin', commit) }
    available = true
  }
  return git('show', `${commit}:${path}`)
}
