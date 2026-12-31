# Carve 0.2 workflows

## New document

Choose the 0.2 target, HTML host options, include resolver, and extensions. Draft with [syntax](syntax.md), then run the 0.2 CLI `lint`, `fmt --check`, and `render`. Check source structure and rendered HTML. Use a blank line before a block that should start after prose.

## Local edit

Read the nearby paragraph, list, quote, fence, and attribute boundaries. Make the smallest edit that preserves the intended tree. Run `lint` and `fmt --check` on the touched document; render around any change to structure, references, table spans, or raw content. `fmt --write` is a source rewrite, so review its diff.

## 0.1 migration

Use [migration](traps-migration.md). Work on a copy, run the reference engine's `upgrade --check` and `upgrade --json`, inspect silent HTML changes, then apply once and compare 0.1 and 0.2 HTML. Migrate integrations and stored trees separately.

## HTML import

The 0.2 shared CLI imports HTML and BBCode. Inspect the diagnostics and render-loss record before accepting the generated Carve source. HTML input has no guarantee of retaining every source distinction. For pasted content, `--adapter word` recovers lists and `--adapter google-docs` recovers bold and italic spans. A note left with no content but its backlink gets the body `{%%}` (C2-M-063). Both adapters recognize linked notes as footnotes and read a CSS page break between blocks as `{.page-break}` above `***`, but not one inside a paragraph with other content, a table cell or a figure (C2-M-123); other adapters read no page breaks from CSS (C2-M-122). The default is `generic`.

HTML table cells import supported `text-align` and `vertical-align` declarations as alignment and keep other declarations in `style`. When a `<col>` without a width comes before one with a percentage width, carve-js 0.2.4 writes a line such as `\{widths=,30}` above the table, and it renders as text. Import the original HTML again with 0.2.5. If it is gone, remove the `widths` entry and the backslashes outside quoted values, and keep the other attributes, such as the id and `footer-rows`. If none are left, delete the braces; after a list or description marker, move the first table row up behind the marker. A `<br>` between text in a cell without block elements stays a line break, written as a `+` row (C2-M-038). A blank line inside inline `<code>` cannot be written; it becomes spaces and reports `field-unspellable` (C2-W-016). A `colspan` is written as `<` cells; the importer clamps one above 1000 to 1000 without a diagnostic (C2-M-115). For paragraphs, divs and headings, the library option `alignmentClasses` maps left, center or right alignment to a class. It leaves table cells alone (C2-M-040, C2-M-121).

The HTML options `--adapter`, `--list-table`, and `--raw-html` do not apply to BBCode.

## Other import formats

Markdown and GFM import convert fence options to attributes only when they recognize the entire suffix. For example, `js showLineNumbers title="app.js"` keeps only `js` and reports `import-attribute-dropped`. For Markdown, GFM, or Djot source, carve-js offers `carve import --from markdown` (or `gfm`, `djot`) and `importDocument` from `@markup-carve/carve/import`; those three formats are outside the shared 0.2 contract. The 0.1 Markdown importer read GFM, so use `gfm` when migrating a 0.1 Markdown import; `markdown` now reads CommonMark plus frontmatter and leaves tables and task markers as text. Djot is read mostly as djot.js 0.3.2 reads it, with parser fixes listed in the [import guide](https://github.com/markup-carve/carve-js/blob/0.2.4/docs/import.md). Two of them change ordinary documents. A block attribute applies only to the next block in its own container: one left at the end of a div, quote, list item, definition or footnote is dropped with `import-attribute-dropped` instead of landing on the block after the close (carve#7402). When it was meant for the block after the close, move the line below the close first. A link definition may also have spaces or tabs after its destination, where djot.js reads the line as text; escape the bracket, `\[r]: /u`, to keep it text (carve#7495).

## Includes

Choose a permitted root and resolver. Verify selectors, heading shifts, dependencies, and failed resolutions under [include rules](https://github.com/markup-carve/carve/blob/0.2.4/spec/0.2/includes.md). `fmt` leaves include directives unexpanded; `carve flatten` writes the expanded document as canonical source and fails with `include-unresolved`, `flatten-changed` or `writer-refused` instead of writing a changed result. A host without a resolver cannot promise expanded content.

## Issue, PR, or chat body

The enclosing GitHub or chat body is Markdown even when its sample is Carve. Use a `crv` fence longer than any backtick fence inside the sample. Lint and format the Carve bytes inside it. When showing HTML, render the exact source with the named options.

## Publishing

If a bridge supplies a media directory beside an AST file, keep it with the tree. Check each file’s size and digest against the manifest and reject paths outside the bundle. This convention is optional under AST 3.0.

Publish the HTML result with an explicit URL policy, raw HTML setting, and extension set. With `render --roundtrip`, the document's own frontmatter and later metadata blocks, not those of included files, are kept in `<template data-carve-frontmatter>` elements that the HTML importer reads back (C2-H-226, C2-H-227). Check headings, alt text, links, captions, tables, and responsive reading order. The 0.2 shared writer produces Carve. carve-js also exports a tree as Markdown, plain text, or ANSI through `toMarkdown`, `toPlainText`, and `toAnsi` from `@markup-carve/carve/export`; each returns `output` and render-loss `diagnostics`, so read the losses before publishing. Every engine offers these exports, also as `carve render --to markdown`, `plain`, or `ansi`. Their output and loss codes are mostly outside the shared contract; `headingShift`, note labels and table preservation assessment have shared rules. When an included file repeats a note key, the exports give the note referenced later its key with the first free suffix, such as `[^1-2]` for `1` (C2-N-098). The Markdown export also replaces a label that GFM cannot read, such as `[^A x]`, with `[^note_1]`; plain text and ANSI keep it.

## MCP routing

Read the server's version first. The routes below apply when the server exposes 0.2 behavior; otherwise use the pinned 0.2 CLI and library. Choose only the resources and tools the task needs.

| Task | MCP route |
| --- | --- |
| Learn a rule | `carve://guide`, then `carve://rules/{ruleId}` for that rule |
| Check a source file | `carve_lint`; use `carve_parse` when the tree matters |
| Migrate 0.1 source | `carve_upgrade`, then inspect diagnostics and output |
| Repair diagnostics | `carve_diagnose_and_fix` for proposed safe fixes |
| Plan a structural edit | `carve_plan_ast_edit`, then `carve_apply_reversible_ast_patch` |
| Guard a file write | `carve_read_file`, `carve_write_file`, and `expectedSha256`; writing needs `allowWrite` in `carve_workspace_info` |
| Check publishing targets | `carve_check_targets` |
| Review a workspace | `carve_workspace_info`, then `carve_review_workspace` |
| Trace references | `carve_reference_graph` |
| Preview multiple edits | `carve_prepare_workspace_edits` |

Do not load every resource pre-emptively. If MCP is absent or does not serve 0.2, use the pinned engine's CLI for lint, format, and render, and inspect its library tree for structural work.
