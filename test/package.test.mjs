import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LEDGERS } from '../scripts/review-ledgers.mjs'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const shipped = ['SKILL.md', ...JSON.parse(readFileSync(join(root, 'package.json'))).files]

test('every local Markdown link in shipped documentation resolves', () => {
  const documents = [
    'SKILL.md',
    'README.md',
    ...readdirSync(join(root, 'references'))
      .filter((name) => name.endsWith('.md'))
      .map((name) => `references/${name}`),
  ]
  const missing = []
  for (const document of documents) {
    const source = readFileSync(join(root, document), 'utf8')
    for (const match of source.matchAll(/\[[^\]]*\]\((?!https?:|#)([^)]+)\)/g)) {
      const target = match[1].split('#')[0]
      if (!/\.(?:md|json)$/.test(target)) continue
      if (target && !existsSync(resolve(dirname(join(root, document)), target))) {
        missing.push(`${document} -> ${match[1]}`)
      }
    }
  }
  assert.deepEqual(missing, [])
})

test('packed skill has no links outside its installed bundle', () => {
  const destination = mkdtempSync(join(tmpdir(), 'carve-skill-pack-'))
  const packed = spawnSync('npm', ['pack', '--silent', '--pack-destination', destination], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.equal(packed.status, 0, packed.stderr)
  const archive = join(destination, packed.stdout.trim().split('\n').at(-1))
  const unpacked = spawnSync('tar', ['-xzf', archive, '-C', destination], { encoding: 'utf8' })
  assert.equal(unpacked.status, 0, unpacked.stderr)
  const bundle = join(destination, 'package')
  const documents = readdirSync(bundle, { recursive: true })
    .filter((name) => name.endsWith('.md'))
  const broken = []
  for (const document of documents) {
    const source = readFileSync(join(bundle, document), 'utf8')
    let fence = null
    for (const line of source.split('\n')) {
      const marker = line.match(/^\s*(`{3,}|~{3,})/)
      if (marker) {
        if (fence === null) fence = marker[1][0]
        else if (marker[1][0] === fence) fence = null
        continue
      }
      if (fence !== null) continue
      const prose = line.replace(/(`+)[^\n]*?\1/g, '')
      for (const match of prose.matchAll(/\[[^\]]*\]\((?!https?:|#)([^)]+)\)/g)) {
        const target = match[1].split('#')[0]
        if (!target || /^[a-z][a-z\d+.-]*:/i.test(target)) continue
        const resolved = resolve(dirname(join(bundle, document)), target)
        if (!resolved.startsWith(`${bundle}/`) || !existsSync(resolved)) {
          broken.push(`${document} -> ${match[1]}`)
        }
      }
    }
  }
  assert.deepEqual(broken, [])
})

test('published spec links target existing files and anchors at the release tag', () => {
  const check = spawnSync(process.execPath, [join(root, 'scripts', 'spec-links.mjs')], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.equal(check.status, 0, check.stderr)
})

test('the link check reads the files and heading slugs of the release tag, as GitHub does', () => {
  const work = mkdtempSync(join(tmpdir(), 'spec-links-'))
  const spec = join(work, 'spec')
  for (const dir of ['scripts', 'references', 'spec']) mkdirSync(join(work, dir))
  cpSync(join(root, 'scripts', 'spec-links.mjs'), join(work, 'scripts', 'spec-links.mjs'))
  // An inherited GIT_DIR would point the fixture's commits at another repository.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')))
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false',
    '-c', 'core.hooksPath=/dev/null', ...args], { cwd: spec, env })
  git('init', '-q')
  writeFileSync(join(spec, 'a.md'), '## Core rule\n\n## Long title {#short}\n')
  git('add', '.')
  git('commit', '-qm', 'release')
  git('tag', '9.9.9')
  writeFileSync(join(spec, 'a.md'), '## Later rule\n')
  git('commit', '-qam', 'later')
  writeFileSync(join(work, 'references', 'capabilities.json'), '{"specTag":"9.9.9"}')
  const check = (anchor) => {
    writeFileSync(join(work, 'references', 'page.md'),
      `[a](https://github.com/markup-carve/carve/blob/9.9.9/a.md#${anchor})\n`)
    return spawnSync(process.execPath, [join(work, 'scripts', 'spec-links.mjs')], { encoding: 'utf8', env })
  }
  for (const anchor of ['core-rule', 'long-title-short']) {
    const result = check(anchor)
    assert.equal(result.status, 0, result.stderr)
  }
  for (const anchor of ['later-rule', 'short']) assert.match(check(anchor).stderr, new RegExp(`missing #${anchor} `))
})

test('the published bundle includes the complete reference directory', () => {
  assert.ok(shipped.includes('SKILL.md'))
  assert.ok(shipped.includes('references'))
  for (const file of ['capabilities.json', 'workflows.md', 'quality-and-safety.md']) {
    assert.ok(existsSync(join(root, 'references', file)), `missing references/${file}`)
  }
})

test('the published bundle includes Codex UI metadata', () => {
  assert.ok(shipped.includes('agents'))
  const metadataPath = join(root, 'agents', 'openai.yaml')
  assert.ok(existsSync(metadataPath), 'missing agents/openai.yaml')

  const skill = readFileSync(join(root, 'SKILL.md'), 'utf8')
  const skillName = skill.match(/^name:\s*([^\s]+)$/m)?.[1]
  assert.ok(skillName, 'SKILL.md has no frontmatter name')

  const metadata = readFileSync(metadataPath, 'utf8')
  for (const key of ['display_name', 'short_description', 'default_prompt']) {
    assert.match(metadata, new RegExp(`^  ${key}:`, 'm'), `missing interface.${key}`)
  }
  assert.ok(
    metadata.includes(`$${skillName}`),
    `agents/openai.yaml default prompt does not invoke $${skillName}`,
  )
})

test('the published bundle includes the installed-version checker', () => {
  assert.ok(shipped.includes('scripts/check-installed-version.mjs'))
  assert.ok(existsSync(join(root, 'scripts', 'check-installed-version.mjs')))
})

test('every reference page is watched or deliberately exempt from spec review', () => {
  const references = readdirSync(join(root, 'references'))
    .filter((name) => name.endsWith('.md'))
    .map((name) => `references/${name}`)
    .sort()
  // A SET, not a list: one reference page may draw on more than one spec
  // document, and each of those documents needs its own ledger. Since
  // carve#1932 split the extension guide from the extension contract,
  // references/extensions.md is watched by two.
  const watched = [...new Set(LEDGERS.flatMap((ledger) => ledger.reference ?? []))]
  // These pages describe agent procedure and editorial quality rather than
  // claims derived from one spec document. They are still named so a new
  // reference cannot silently inherit the same exemption.
  const exempt = ['references/reader-focused.md', 'references/workflows.md']
  assert.deepEqual([...watched, ...exempt].sort(), references)
})

// THE ROUND-TRIP LINT GATE HAS TO BE ABLE TO FAIL. `npm run lint:examples` is
// the CI step that stands for "the syntax this skill teaches is valid Carve",
// and it was spelled `carve lint examples/*.crv`. npm puts `node_modules/.bin`
// on PATH, and carve-js 0.1.7 started through that symlink printed nothing and
// exited 0 - the hazard references/validation.md documents, applied to this
// repository's own gate. Measured before the fix: an `examples/*.crv` holding
// `**x**` passed `npm run lint:examples` while the direct `dist/cli.js` path
// reported `markdown-strong-double-star` and exited 1. 0.1.9 reports it through
// the symlink too, which is exactly why the gate stays: the next regression
// would be invisible again.
//
// So the script is run here against a file that must fail, rather than being
// pattern-matched for a path that could be re-spelled correctly and still be
// wrong on the next release.
test('the round-trip lint script reports a document it must reject', () => {
  // On main `lint:examples` is scripts/check-samples.mjs, which lints every Carve
  // fence of SKILL.md and the references through the 0.2 CLI. It runs here on a
  // copy whose SKILL.md holds `**x**`, so the gate is shown to fail.
  const script = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts['lint:examples']
  assert.ok(script.includes('scripts/check-samples.mjs'), 'lint:examples no longer runs the sample check')

  const copy = mkdtempSync(join(tmpdir(), 'carve-skill-lint-'))
  for (const dir of ['scripts', 'references', 'examples']) mkdirSync(join(copy, dir))
  writeFileSync(join(copy, 'scripts', 'check-samples.mjs'), readFileSync(join(root, 'scripts', 'check-samples.mjs')))
  writeFileSync(join(copy, 'SKILL.md'), '```crv\na **x** b\n```\n')
  writeFileSync(join(copy, 'examples', 'showcase.crv'), 'Fine.\n')
  const cli = process.env.CARVE_CLI ?? join(root, 'node_modules', '@markup-carve', 'carve', 'dist', 'cli.js')
  const run = spawnSync(process.execPath, [join(copy, 'scripts', 'check-samples.mjs')], {
    encoding: 'utf8',
    env: { ...process.env, CARVE_CLI: cli },
  })

  assert.notEqual(
    run.status,
    0,
    'lint:examples exited 0 on a sample holding `**x**`, so the CI round-trip gate cannot fail. ' +
      `stdout: ${JSON.stringify(run.stdout)} stderr: ${JSON.stringify(run.stderr)}`,
  )
  assert.match(run.stdout + run.stderr, /markdown-strong-double-star/)
})
