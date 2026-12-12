# Maintaining carve-skill

The skill and its references are written against the Carve 0.2.1 releases named in `references/capabilities.json`. They are not generated from upstream prose. The source inventory checks the spec cut commit without moving the read-only submodule; the sample checker uses the pinned engine. The entrypoint routes readers to syntax, traps, extensions, validation, migration, workflows, and safety references.

The reference CLI is `carve` from the exact install command in `references/capabilities.json`. Check `carve --help` for commands and flags. The library entry is `@markup-carve/carve`; `@markup-carve/carve/import`, `@markup-carve/carve/export`, and `@markup-carve/carve/extensions` are separate entries. For exact behavior, consult the [published 0.2.1 specification](https://github.com/markup-carve/carve/tree/0.2.1/spec/0.2) and its [upgrade guide](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/UPGRADING.md).

Run `npm test` for repository checks. Run `npm run samples:check` with `CARVE_CLI` set to the absolute path of the installed 0.2.1 cut engine's `dist/cli.js`. The sample checker extracts every `crv` fence in `SKILL.md` and `references/`, then lints, formats, and renders each. It compares adjacent `html` fences when present. The 0.2 source inventory check hashes the cut chapters and data catalogs; update it after reading changed clauses.
