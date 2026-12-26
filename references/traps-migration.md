# Migrating 0.1 source to 0.2

Read the [upgrade guide](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/UPGRADING.md) and [upgrade map](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/data/upgrade-map.json). A source file that parses in both versions can still change HTML.

Work on a copy. With the 0.2 CLI (the exact 0.2.3 cut install command in [capabilities](capabilities.json)), run `carve upgrade --check FILE`, then inspect `upgrade --json FILE`. Use `upgrade --write FILE` only after reviewing the report and the original file. Run the tool once per 0.1 file; it is not idempotent on upgraded source. Format the result and compare representative 0.1 and 0.2 HTML. The 0.2 `upgrade` command is reference-engine specific, not part of the shared tooling contract. `upgrade --migrate` also respells a reference that misses its only target by case (U-429), and `--registered-extension wikilinks` or `samp` rewrites `[[Page]]` and `:samp[...]` only where the 0.1 host registered them (U-423 to U-425).

Migration notices (the `deprecated-` rules, `thematic-break-spelling`, `continuation-reading-changed` and the other rules whose catalog default is `upgrade`) are off for a 0.2 document. Run `lint --upgrade FILE` on the 0.1 source before upgrading it, or keep `carve: 0.1` in its frontmatter until it is upgraded; a clean default lint does not show what 0.2 reads differently. The `djot-` rules are off even then: only `--rules` turns them on, by id (C2-W-156).

For `# H {#id .cls}`, the U-256 map gives `= H \{#id .cls}`. The 0.2.3 CLI writes `# H {#id .cls\}`. Either escape keeps the tag visible. Compare the HTML before accepting the change.

U-450 preserves the old arrow and comparison glyphs. For example, `a <=> b, x >>= 1` becomes `a ⇔ b, x >≥ 1` when the full document renders identically.

U-451, after 0.2.3, keeps the opening glyph 0.1 gave a quote behind `:` or `=`: `"Note:" x` becomes `"Note:“ x`. Type `"` again to get the closing quote.

Look first at block boundaries, `+` lines, list tightness, thematic breaks, fences, table headers, inline delimiters, and raw HTML. Update integrations separately: in the 0.2.3 release cut the package root `@markup-carve/carve` is the 0.2 API, and its `docs/api.md` maps each 0.1 call. The 0.1 include option `maxResolverCalls` becomes `count` in the `includes` option after 0.2.3; 0.2.3 has no counterpart (C2-N-003, C2-N-067). Stored ASTs need contract 3.0: the root and envelope carry `"astVersion":"3.0"`, and a 3.0 reader refuses 1.x and 2.x trees. Use `migrateTree` to convert old trees. Node identity is a host-supplied core `id` field, distinct from an authored `attrs.id`; parsers do not generate it. Existing 0.1 tree and patch wire formats are incompatible with the 0.2 APIs. The 0.2 API does provide `createEditorSession`, JSON Patch with `diffTree` and `applyPatch`, reversible tree patches, and typed change summaries; use their 3.0 contracts rather than assuming these workflows were removed.

## Worked 0.2 example

```crv
A {_word_}.
```
```html
<p>A <u>word</u>.</p>
```
