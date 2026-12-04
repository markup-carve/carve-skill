# carve-skill

A skill for authoring, reviewing, validating, and migrating documents with the released Carve 0.2.0 dialect. It follows the [Carve 0.2.0 specification](https://github.com/markup-carve/carve/tree/0.2.0/spec/0.2) and the published `@markup-carve/carve` 0.2.0 engine.

Install this directory as a `SKILL.md` bundle with its `references/` and `agents/` directories. The skill and references are hand-written against the pinned `spec` submodule. They are not generated from upstream prose. The source inventory in `references/capabilities.json`, the pinned submodule, and the sample checker keep the hand-written guidance reviewable as 0.2 changes.

The 0.2 reference CLI is `carve` from `npm i -g @markup-carve/carve@^0.2`. Check `--help` for commands and flags. The 0.2 library is the package root `@markup-carve/carve`, with the separate entries `@markup-carve/carve/import`, `@markup-carve/carve/export`, and `@markup-carve/carve/extensions`.

Run `npm test` for the repository checks and `npm run samples:check` with `CARVE_CLI` set to an absolute path to the installed 0.2.0 engine's `dist/cli.js`. The sample checker extracts every `crv` fence in `SKILL.md` and `references/`, then lints, formats, and renders each. It compares adjacent `html` fences when present. The 0.2 source inventory check hashes the pinned chapters and data catalogs; update it after reading changed clauses.

The entrypoint routes to focused references for syntax, traps, extensions, validation, migration, workflows, and safety. Use the [0.2.0 spec](https://github.com/markup-carve/carve/tree/0.2.0/spec/0.2) for exact behavior and the [upgrade guide](https://github.com/markup-carve/carve/blob/0.2.0/spec/0.2/UPGRADING.md) for 0.1 source.
