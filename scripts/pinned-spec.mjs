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

// One git process for the whole directory: it can hold hundreds of files.
export function readPinnedSpecDirectory(directory) {
  ensureCommit()
  const paths = git('ls-tree', '--name-only', commit, `${directory}/`).toString().trim().split('\n').filter(Boolean)
  const output = execFileSync('git', ['-C', checkout, 'cat-file', '--batch'], {
    input: paths.map(path => `${commit}:${path}\n`).join(''),
    maxBuffer: 64 * 1024 * 1024,
  })
  let offset = 0
  return paths.map(path => {
    const headerEnd = output.indexOf('\n', offset)
    const [, type, size] = output.toString('utf8', offset, headerEnd).split(' ')
    if (type !== 'blob') throw new Error(`${path} is not a file at ${commit}`)
    const start = headerEnd + 1
    offset = start + Number(size) + 1
    return { path, content: output.subarray(start, start + Number(size)) }
  })
}
