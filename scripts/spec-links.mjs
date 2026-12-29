import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const { specTag: tag } = JSON.parse(readFileSync(join(root, 'references/capabilities.json'), 'utf8'))
if (!/^\d+\.\d+\.\d+$/.test(tag)) throw new Error('missing spec tag')
// The links open GitHub at this tag, so files and anchors are checked there, not at the spec pin.
const ref = `refs/tags/${tag}`
try { git('-C', 'spec', 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`) }
catch { git('-C', 'spec', 'fetch', '--depth=1', 'origin', 'tag', tag) }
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
  if (body === null) return `missing ${path} at ${tag}`
  if (!anchor) return null
  const headings = [...body.matchAll(/^#{1,6}\s+(.+)$/gm)].map((match) => slug(match[1]))
  return headings.includes(anchor) ? null : `missing #${anchor} in ${path} at ${tag}`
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
    else failures.push(`${page}: spec links do not use ${tag}`)
  }
}
if (failures.length) {
  process.stderr.write(`${failures.join('\n')}\n`)
  process.exitCode = 1
} else {
  process.stdout.write(`Spec links match ${tag}; all targets and anchors exist.\n`)
}
