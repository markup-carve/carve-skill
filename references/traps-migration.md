# Migrating 0.1 source to 0.2

Read the [upgrade guide](https://github.com/markup-carve/carve/blob/5a9f3ed/spec/0.2/UPGRADING.md) and [upgrade map](https://github.com/markup-carve/carve/blob/5a9f3ed/spec/0.2/data/upgrade-map.json). A source file that parses in both versions can still change HTML.

Work on a copy. With the 0.2 CLI (the exact 0.2.1 cut install command in [capabilities](capabilities.json)), run `carve upgrade --check FILE`, then inspect `upgrade --json FILE`. Use `upgrade --write FILE` only after reviewing the report and the original file. Run the tool once per 0.1 file; it is not idempotent on upgraded source. Format the result and compare representative 0.1 and 0.2 HTML. The 0.2 `upgrade` command is reference-engine specific, not part of the shared tooling contract. `upgrade --migrate` also respells a reference that misses its only target by case (U-429), and `--registered-extension wikilinks` or `samp` rewrites `[[Page]]` and `:samp[...]` only where the 0.1 host registered them (U-423 to U-425).

Migration notices (the `deprecated-` rules, `thematic-break-spelling`, `continuation-reading-changed` and the other rules whose catalog default is `upgrade`) are off for a 0.2 document. Run `lint --upgrade FILE` on the 0.1 source before upgrading it, or keep `carve: 0.1` in its frontmatter until it is upgraded; a clean default lint does not show what 0.2 reads differently. The `djot-` rules are off even then: only `--rules` turns them on, by id (C2-W-156).

Look first at block boundaries, `+` lines, list tightness, thematic breaks, fences, table headers, inline delimiters, and raw HTML. Update integrations separately: in the 0.2.1 release cut the package root `@markup-carve/carve` is the 0.2 API, and its `docs/api.md` maps each 0.1 call. Stored ASTs need the 3.0 schema; a 3.0 reader refuses 2.x trees. Use `migrateTree` for old trees when available.

## Worked 0.2 example

```crv
A {_word_}.
```
```html
<p>A <u>word</u>.</p>
```
