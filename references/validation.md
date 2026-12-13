# Validate Carve 0.2

The authority is the pinned 0.2.1 [tooling contract](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/tooling.md), [writer and lint chapter](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/writer.md), and [lint catalog](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/data/lint-rules.json). Use a 0.2.1 engine. Install it with the exact cut command in [capabilities](capabilities.json) and invoke `carve`, or `node dist/cli.js` from that built carve-js checkout.

```sh
carve lint page.crv
carve diagnostics page.crv
carve fmt --check page.crv
carve render page.crv
```

From a built carve-js checkout, replace `carve` with `node dist/cli.js` or its absolute path. A released 0.1 `carve` command reads a different dialect. Check `carve --help` and the relevant subcommand help for actual flags. The shared `--help` output lists each flag with its informative text from `data/cli.json` (C2-T-004); a released engine may have earlier help wording. `lint --json` returns a structured report. Without a resolver or root, each include reports `include-no-resolver`; `include-not-found` requires an attempted resolution (C2-W-164, C2-N-003, C2-N-085). The `parse`, `lint`, and `render-loss` channels have different roles; a clean lint run alone does not prove that a render preserved every feature. `fmt --check` checks canonical source without writing. `fmt --write` writes; `--normalize` may discard measured spelling. Inspect the proposed change before applying it to authored source.

For a new example, require zero lint findings and a clean `fmt --check`. Render any claimed HTML from the exact example. For a sample intentionally showing a finding, label it and verify the expected diagnostic code. The source repository's `scripts/check-samples.mjs` applies this to every Carve fence in the skill.

Use `--include-root` for resolvable includes; `--no-includes` turns expansion off and `--report-includes PATH` writes the include record. Raw HTML is escaped by default. If output depends on options or registered extensions, state them with the example. For an import, inspect the record and losses before using the source. The shared CLI imports HTML and BBCode; Markdown, GFM, and Djot are carve-js additions. The CLI exposes `migrate-ast`, `flatten` (writes the include-expanded source), and `fix` (the same as `lint --fix`, which rewrites only findings of rules that are on and whose catalog row has a `fix`; add `--write` to replace the file). `lint` also takes `--heading-ids` (lint with the value you render with), `--ignore FILE`, `--strict` (a hint fails too), and `--upgrade` (turns on the migration notices, see [migration](traps-migration.md)); `render` takes `--heading-shift N` (0 to 5) for a page that writes its own title; `render`, `fmt`, `import`, and `flatten` take `--output` (`-o`). `render --to markdown`, `--to plain`, and `--to ansi` exist in every engine, but most of their output is engine behavior outside the shared specification; `headingShift` and table preservation assessment have shared rules.

The current spec adds `merge --keep-layout` (C2-T-065): on a successful merge it preserves OURS outside the source patch planner’s changed islands. If the patch cannot be planned, the command emits a canonical whole-file rewrite and reports the fallback on stderr. It refuses `--json` together with `--keep-layout`. The option is staged for engine ports, so check the installed engine’s `merge --help` before using it.

For library callers, C2-T-082 specifies typed tree builders for text, inline marks, links, paragraphs, headings, lists, tables, and code blocks. C2-T-083 pins their output and writer round trips. These builders are also staged for engine ports; check the engine API before using them. A built tree is validated when passed to a tree-checking call.
