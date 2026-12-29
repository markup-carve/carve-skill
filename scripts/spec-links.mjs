import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const { specCommit: pin, specTag: tag } = JSON.parse(readFileSync(join(root, 'references/capabilities.json'), 'utf8'))
if (!/^[0-9a-f]{40}$/.test(pin)) throw new Error('missing spec commit')
try { git('-C', 'spec', 'cat-file', '-e', `${pin}^{commit}`) }
catch { git('-C', 'spec', 'fetch', '--depth=1', 'origin', pin) }
const ref = pin
const base = `https://github.com/markup-carve/carve/blob/${tag}/`
const pages = readdirSync(join(root, 'references'))
  .filter((name) => name.endsWith('.md'))
  .map((name) => join(root, 'references', name))
const failures = []
const targets = new Map()

function slug(heading) {
  return heading.toLowerCase().replace(/<[^>]*>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
}

function verifyTarget(path, anchor) {
  if (!targets.has(path)) {
    try { targets.set(path, git('-C', 'spec', 'show', `${ref}:${path}`)) }
    catch { targets.set(path, null) }
  }
  const body = targets.get(path)
  if (body === null) return `missing ${path} at ${ref}`
  if (!anchor) return null
  // A heading may carry an explicit anchor, `## Title {#id}`, which replaces its slug.
  const headings = [...body.matchAll(/^#{1,6}\s+(.+)$/gm)]
    .map((match) => /\{#([^\s}]+)\}\s*$/.exec(match[1])?.[1] ?? slug(match[1]))
  return headings.includes(anchor) ? null : `missing #${anchor} in ${path} at ${ref}`
}

for (const page of pages) {
  const original = readFileSync(page, 'utf8')
  const updated = original.replace(/\]\((?:\.\.\/spec\/|https:\/\/github\.com\/markup-carve\/carve\/blob\/[^/]+\/)([^)#]+)(?:#([^)]+))?\)/g,
    (match, path, anchor) => {
      const failure = verifyTarget(path, anchor)
      if (failure) failures.push(`${page}: ${failure}`)
      return `](${base}${path}${anchor ? `#${anchor}` : ''})`
    })
  if (updated !== original) {
    if (process.argv.includes('--write')) writeFileSync(page, updated)
    else failures.push(`${page}: spec links do not use pinned ref ${ref}`)
  }
}
if (failures.length) {
  process.stderr.write(`${failures.join('\n')}\n`)
  process.exitCode = 1
} else {
  process.stdout.write(`Spec links match ${ref}; all targets and anchors exist.\n`)
}
