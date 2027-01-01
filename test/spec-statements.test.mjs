// Statements once worded against a clause: the text, the pinned spec and the engine must agree.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'
import { format, render } from '@markup-carve/carve'
import { readPinnedSpec } from '../scripts/pinned-spec.mjs'

const root = resolve(import.meta.dirname, '..')
const sentence = (path, needle) => {
  const text = readFileSync(join(root, path), 'utf8')
  const found = text.split(/(?<=\.)\s/).find(part => part.includes(needle))
  assert.ok(found, `${path} does not say: ${needle}`)
  return found
}
const renderWith = (extension, source) => {
  const cli = join(root, 'node_modules/@markup-carve/carve/dist/cli.js')
  const args = [cli, 'render', '--extensions', JSON.stringify([extension]), '-']
  const run = spawnSync(process.execPath, args, { input: source, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  return run.stdout
}

test('the include diagnostics cite the clauses that define them', () => {
  const cited = sentence('references/validation.md', '`include-not-found` requires').match(/C2-[A-Z]-\d{3}/g)
  const includes = readPinnedSpec('spec/0.2/includes.md').toString()
  for (const id of cited) assert.ok(includes.includes(`**${id}** `), `${id} is not a clause of the includes chapter`)
  for (const id of ['C2-N-061', 'C2-N-070']) assert.ok(cited.includes(id), `${id} is not cited`)
})

test('--report-includes names every command that takes it', () => {
  const cli = JSON.parse(readPinnedSpec('spec/0.2/data/cli.json').toString())
  const flag = cli.flags.find(row => row.name === 'report-includes')
  const text = sentence('references/validation.md', '--report-includes')
  for (const command of flag.commands) assert.ok(text.includes('`' + command + '`'), `${command} is not named`)
})

test('a panel without its own number is a target in a numbered figure group', () => {
  const panel = '{#p}\n```mermaid\na\n```\n^ Panel\n'
  const extension = 'carve.fencedRender.mermaid'
  const group = `::: figure\n${panel}:::\n^ Figure #. Group\n\nSee </#p>.\n`
  assert.match(renderWith(extension, group), /<a href="#p">Figure 1a<\/a>/)
  assert.match(renderWith(extension, `${panel}\nSee </#p>.\n`), /See &lt;\/#p&gt;\./)
  const marked = group.replace('^ Panel', '^ Listing #. Panel')
  assert.match(renderWith(extension, marked), /<figcaption>Listing #\. Panel<\/figcaption>/)
  assert.match(renderWith(extension, marked.replace('Figure #.', 'Figure.')), /See &lt;\/#p&gt;\./)
  assert.match(sentence('references/extensions.md', 'without the mark does neither'), /^Outside a figure group/)
  const panelRule = sentence('references/extensions.md', 'its letter comes from the group')
  assert.match(panelRule, /`#` in its caption stays text/)
  assert.match(panelRule, /target only when the group's caption has the mark/)
})

test('the first tab with `selected` is selected at the start', () => {
  const tabs = ':::: tabs\n::: tab "A"\nx\n:::\n\n{selected}\n::: tab "B"\ny\n:::\n::::\n'
  assert.match(renderWith('carve.tabs', tabs), /id="tabs-1-1" checked/)
  const two = tabs.replace('{selected}', '{selected=false}').replace(/::::\n$/, '\n{selected}\n::: tab "C"\nz\n:::\n::::\n')
  const html = renderWith('carve.tabs', two)
  assert.match(html, /id="tabs-1-1" checked/)
  assert.match(html, /id="tabs-1-2">/)
  assert.match(sentence('references/extensions.md', '`selected`'), /first tab .* whatever its value, is selected at the start/)
  assert.match(sentence('references/extensions.md', 'of a single tab go on its panel'), /other attributes/)
  const attributed = renderWith('carve.tabs', tabs.replace('{selected}', '{#own .k data-x=1}'))
  assert.match(attributed, /<div id="own" class="tab-panel k" data-x="1"/)
})

test('a quote behind an equals sign closes before a full stop', () => {
  assert.equal(render('ext=".crv" key:"value" "Note:" x\n').trim(), '<p>ext=”.crv” key:“value” “Note:” x</p>')
  assert.match(sentence('references/traps-foundations.md', 'ext=".crv"'), /closes too/)
})

test('a report path cannot name the input', () => {
  const cli = join(root, 'node_modules/@markup-carve/carve/dist/cli.js')
  const input = join(mkdtempSync(join(tmpdir(), 'carve-skill-')), 'page.crv')
  writeFileSync(input, 'text\n')
  const run = spawnSync(process.execPath, [cli, 'render', input, '--report-losses', input], { encoding: 'utf8' })
  assert.equal(run.status, 2, run.stderr)
  assert.equal(readFileSync(input, 'utf8'), 'text\n')
  assert.match(sentence('references/validation.md', '`--report-losses` or `--report-includes` path'), /status 2 and changes no file/)
})

test('lint reports a pasted Markdown separator row by default', () => {
  const cli = join(root, 'node_modules/@markup-carve/carve/dist/cli.js')
  const lint = (input, ...args) => {
    const run = spawnSync(process.execPath, [cli, 'lint', ...args, '-'], { input, encoding: 'utf8' })
    return run.stdout + run.stderr
  }
  const short = '| a |\n|--|\n'
  assert.match(lint('| a |\n|---|\n'), /markdown-table-separator-row/)
  assert.equal(lint(short), '')
  assert.match(lint(short, '--upgrade'), /warning deprecated-separator-row/)
  assert.match(lint(short, '--rules', '{"deprecated-separator-row":"on"}'), /warning deprecated-separator-row/)
  assert.match(lint(`---\ncarve: 0.1\n---\n\n${short}`), /warning deprecated-separator-row/)
  const text = sentence('references/validation.md', '`deprecated-separator-row`')
  for (const way of ['--upgrade', '--rules', 'carve: 0.1']) assert.ok(text.includes(`\`${way}\``), way)
})

test('only list and description markers need the quote mark to interrupt', () => {
  assert.match(render('> - a\n- b\n'), /<li>a\n- b<\/li>/)
  assert.match(render('> a\n***\n'), /<\/blockquote>\n<hr>/)
  assert.match(sentence('references/traps-foundations.md', 'C2-B-020'), /list or description marker/)
  assert.match(sentence('references/traps-foundations.md', 'ends the quote'), /table row/)
})

test('a link definition takes its title and attributes on its own line', () => {
  const html = '<p><a href="/u" title="T" class="c">a</a></p>'
  for (const tail of [' "T" {.c}', '\n  "T"\n  {.c}', '\n  "T" {.c}']) {
    const source = `[a]: /u${tail}\n\n[a][]\n`
    assert.equal(render(source).trim(), html)
    assert.equal(format(source), '{.c}\n[a]: /u "T"\n\n[a][]\n')
  }
  for (const path of ['references/syntax.md', 'references/traps-structure-references.md']) {
    assert.match(sentence(path, '`[a]: /u "T" {.c}`'), /on its own line/)
  }
  assert.match(sentence('references/syntax.md', '`fmt` writes that title'), /attributes above/)
})

test('the syntax card covers literal hyphens, names, URLs and code titles', () => {
  const card = readFileSync(join(root, 'references/syntax.md'), 'utf8')
  const shown = (source, html) => {
    assert.ok(card.includes(source), `syntax.md does not show ${source}`)
    assert.equal(render(source + '\n').trim(), html)
  }
  shown('`--flag`', '<p><code>--flag</code></p>')
  assert.match(render('--flag\n'), /–flag/)
  shown('<https://example.com>', '<p><a href="https://example.com">https://example.com</a></p>')
  assert.equal(render('https://example.com\n').trim(), '<p>https://example.com</p>')
  shown('\\#tag', '<p>#tag</p>')
  assert.match(render('#tag @name\n'), /class="tag".*class="mention"/)
  assert.ok(card.includes('```js "Title"'))
  assert.match(render('```js "Title"\nx\n```\n'), /<pre title="Title">/)
  assert.match(render('. a\n. b\n'), /<ol>\s*<li>a<\/li>\s*<li>b<\/li>/)
  assert.ok(card.includes('`. Item` counts by itself'))
})

test('the syntax card names exactly the admonitions', () => {
  const named = sentence('references/syntax.md', 'are admonitions').match(/`[a-z]+`/g).map(name => name.slice(1, -1))
  const clause = /\*\*C2-B-127\*\*(.*?)give an admonition/.exec(readPinnedSpec('spec/0.2/syntax-blocks.md').toString())[1]
  assert.deepEqual(named, clause.match(/`[a-z]+`/g).map(name => name.slice(1, -1)))
  for (const name of named) assert.match(render(`::: ${name}\nx\n:::\n`), /<aside class="admonition/)
  assert.match(render('::: caution\nx\n:::\n'), /<div class="caution">/)
})
