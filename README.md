# carve-skill

A skill for agents that write, review, validate, and migrate Carve 0.2 documents. See the [Carve documentation](https://markup-carve.github.io/carve/) for the language and its tools.

## Install

Clone the skill into your agent's skill directory. For Claude Code:

```sh
git clone https://github.com/markup-carve/carve-skill.git ~/.claude/skills/carve-authoring
```

For Codex:

```sh
git clone https://github.com/markup-carve/carve-skill.git ~/.codex/skills/carve-authoring
```

Keep `SKILL.md`, `references/`, and `agents/` together. The skill has no runtime hook and is not published as an npm package. To validate documents with the 0.2 CLI, install the engine:

```sh
npm i -g @markup-carve/carve@0.2.4
```

## Update

Compare an installed copy with the latest release, then run `git pull` there when an update is available:

```sh
node ~/.claude/skills/carve-authoring/scripts/check-installed-version.mjs --root ~/.claude/skills/carve-authoring
```

Without `--root`, the script checks the Codex directory above.

## Usage

```sh
printf '= Hello\n\nThis is /Carve/.\n' > hello.crv
carve lint hello.crv
carve render hello.crv
```

## Documentation

- [Carve documentation](https://markup-carve.github.io/carve/)
- [Skill entrypoint and reference guide](SKILL.md)
- [Validation guide](references/validation.md)
- [Migration guide](references/traps-migration.md)
- [Maintainer checks](docs/maintaining.md)
