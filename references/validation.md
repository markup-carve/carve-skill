# Validate Carve 0.2

The authority is the pinned 0.2.4 [tooling contract](https://github.com/markup-carve/carve/blob/0.2.4/spec/0.2/tooling.md), [writer and lint chapter](https://github.com/markup-carve/carve/blob/0.2.4/spec/0.2/writer.md), and [lint catalog](https://github.com/markup-carve/carve/blob/0.2.4/spec/0.2/data/lint-rules.json). Use a 0.2.4 engine. Install it with the exact command in [capabilities](capabilities.json) and invoke `carve`, or `node dist/cli.js` from that built carve-js checkout. The package needs Node.js 20.19 or newer. carve-php needs the PHP extensions `ctype` and `mbstring`.

```sh
carve lint page.crv
carve diagnostics page.crv
carve fmt --check page.crv
carve render page.crv
```

From a built carve-js checkout, replace `carve` with `node dist/cli.js` or its absolute path. A released 0.1 `carve` command reads a different dialect. Check `carve --help` and the relevant subcommand help for actual flags. The shared `--help` output lists each flag with its informative text from `data/cli.json` (C2-T-004); a released engine may have earlier help wording. `lint --json` returns a structured report. `lint --llms` prints a short summary grouped by rule, with a fix hint and positions; it reports what it omits and cannot be combined with `--json` or `--fix` (C2-T-062). For a file, `lint` and `render` read includes from the file's directory. Without a resolver or root, as on standard input, `lint` reports `include-no-resolver` for each include and `render` reports `include-unresolved`; `include-not-found` requires an attempted resolution (C2-N-003, C2-N-004, C2-N-061, C2-N-070, C2-N-085). The `parse`, `lint`, and `render-loss` channels have different roles; a clean lint run alone does not prove that a render preserved every feature. `fmt --check` checks canonical source without writing. `fmt --write` writes; `--normalize` may discard measured spelling. Inspect the proposed change before applying it to authored source.

For a new example, require zero lint findings and a clean `fmt --check`. Render any claimed HTML from the exact example. Literal text such as `<u>` or an unpaired `*2024` draws a finding: use a code span where it fits, or escape it as `\<u>` and `\*2024`. `fmt` keeps those two backslashes and adds missing ones (C2-W-146). Where text needs escapes, engines may place different backslashes for the same tree, so do not compare those bytes across engines (C2-W-166). For a sample intentionally showing a finding, label it and verify the expected diagnostic code. The source repository's `scripts/check-samples.mjs` lints, formats and renders every Carve fence in the skill, but lets hints pass; `lint --strict` fails on them.

Use `--include-root` to name another root or to give standard input one; `--no-includes` turns expansion off, and `--report-includes PATH` on `render`, `ast` or `diagnostics` writes the include record (C2-T-022). Raw HTML is escaped by default. If output depends on options or registered extensions, state them with the example. For an import, inspect the record and losses before using the source. The shared CLI specifies HTML and BBCode import. All three engines also import Markdown, GFM and Djot. PHP requires `league/commonmark` for Markdown and GFM and `php-collective/djot` 0.1.37 for Djot; carve-php 0.2.4 refuses later versions. All three offer standard extensions. The `/import`, `/export` and `/extensions` entry paths belong to the JavaScript package. Only JavaScript provides the `upgrade` command.

The CLI exposes `migrate-ast`, `flatten` (writes the include-expanded source), and `fix` (the same as `lint --fix`, which rewrites only findings of rules that are on and whose catalog row has a `fix`; add `--write` to replace the file). `lint` also takes `--heading-ids` (lint with the value you render with), `--ignore FILE`, `--strict` (a hint fails too), and `--upgrade` (turns on the migration notices, see [migration](traps-migration.md)); `render` takes `--heading-shift N` (0 to 5) for a page that writes its own title, with HTML and Markdown output only (C2-H-209); `render`, `fmt`, `import`, and `flatten` take `--output` (`-o`). It may name an input: a run that stops with status 2 leaves an input without a result as it was (C2-T-053). A `--report-losses` or `--report-includes` path that leads to an input, to the output or to the other report ends the run with status 2 and changes no file (C2-T-015). Up to 0.2.3 both could overwrite an input. `render --to markdown`, `--to plain`, and `--to ansi` exist in every engine, but most of their output is engine behavior outside the shared specification; `headingShift`, note labels and table preservation assessment have shared rules.

Since 0.2.3 the eight style rules are off by default: `block-opener-overindented`, `fence-closer-indented`, `figure-group-single-panel`, `heading-marker-mixed`, `list-item-block-overindented`, `plus-attach`, `slash-emphasis-across-lines`, and `table-column-arity`. A clean default lint says nothing about layout style. The rule `markdown-table-separator-row` is on by default: it reports the separator row of a pasted Markdown table when every cell has three or more hyphens. With fewer in any cell, the migration notice `deprecated-separator-row` reports the row instead, when `--upgrade`, `--rules` or `carve: 0.1` in the frontmatter turns it on. It has no fix; write the header cells with `|=` and delete the row, or convert the table with `carve import --from gfm`. Turn rules on with a JSON map by rule id; any subset works, `"off"` silences a default rule, and an unknown or retired id is a usage error (status 2):

```sh
carve lint --rules '{"heading-marker-mixed":"on","plus-attach":"on"}' page.crv
```

The [validation guide](https://github.com/markup-carve/carve/blob/0.2.4/docs/validation.md) has the full style profile. `emphasis-as-heading`, `non-descriptive-link-text`, `duplicate-reference-url` and the `djot-` rules are also off until `--rules` turns them on. `fix` and `lint --fix` apply only rules that are on, so `plus-attach` fixes need the same `--rules` map. A fix that would break a reference or point it at another definition is left out and its finding stays: change the label at the reference and at its definition by hand (C2-T-049).

A snippet in a heading puts its value into the generated id, so the id changes with the value. `lint` reports `snippet-in-heading-id`, and the fix writes an `{#id}` line above the heading and changes the links to the old id in the document. The new id is the heading text without the snippet, so a heading that is only a snippet needs an id by hand. The fix also leaves the heading alone where that id is taken, where the change could renumber another generated id, where the document has an include, or where raw HTML or a link it cannot change safely names the old id (C2-N-097).

For a fence such as `` ```js {1,3} showLineNumbers=42 ``, `lint --fix` moves the options to `{.line-numbers data-highlight=1,3 data-line-start=42}` above the fence. Existing keys win, also those of an earlier attribute line above the fence. An unknown word leaves the suffix unchanged for review (C2-T-049).

All three engines ship Git drivers that compare and merge the document tree instead of bytes. Check `carve git --help`, then add `*.crv diff=carve merge=carve` to `.gitattributes` (or `.git/info/attributes`) and configure each clone once:

```sh
git config --local diff.carve.command 'carve git diff'
git config --local merge.carve.driver 'carve git merge --markers %O %A %B %P'
```

`git diff` then prints ordered tree changes and stays silent for rewrapped prose or reindentation that leaves the tree unchanged; `git diff --no-ext-diff` shows the text patch. A merge conflict exits 1 with the tree path, and `--markers` writes both versions between Git markers; resolve, then `git add` and `git merge --continue`. Driver errors exit 2 and leave our file intact. Only core syntax participates. See the [command-line guide](https://github.com/markup-carve/carve/blob/0.2.4/docs/command-line.md).

Use `merge --keep-layout` to preserve the layout of OURS outside the changed blocks. If the patch planner cannot apply a local edit, the command rewrites the whole file in canonical form and reports the fallback on stderr. Omit `--json` when using this option (C2-T-065).

The package root exports typed tree builders such as `text`, `paragraph`, and `heading`. To validate, put the blocks into a `document` node and pass that to `validateTree`, which refuses any other root (C2-A-008, C2-T-082, C2-T-083).
