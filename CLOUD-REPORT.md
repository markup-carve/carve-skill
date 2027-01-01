# Cloud report: carve-skill read against spec 0.2.4, engine 0.2.5

Branch `cloud/b17-skill`, base `origin/main` at `beb0b49`.

## What changed

1. The tested engine moves from `@markup-carve/carve` 0.2.4 to the published 0.2.5 (`package.json`, `package-lock.json`, `testedRevision` in `references/capabilities.json`). The install text already named 0.2.5.
2. The link definition rule is corrected on two pages.
3. The syntax card gains six points of everyday writing.
4. The capabilities name all package entries, and the import guide link points to 0.2.5.

The engine difference is one fix: no more visible `\{widths=,30}` line above an imported table with a gap in its column widths. It reproduced on 0.2.4 and is gone on 0.2.5. No statement of the skill depended on it, and no text was added for it.

## Statements that changed

| File | Before | Now | Clause | Output of 0.2.5 |
| --- | --- | --- | --- | --- |
| `syntax.md`, `traps-structure-references.md` | A link definition owns its indented title and attributes. The usual one-line form was not shown. | Title and attributes stand on its own line, `[a]: /u "T" {.c}`, or indented below, title first. `fmt` writes the title on the line and the attributes above it. | C2-B-083, C2-B-106, C2-W-047, C2-W-056 | `<a href="/u" title="T" class="c">a</a>` for the one-line and both indented forms; `fmt` gives `{.c}` above `[a]: /u "T"` for all |
| `syntax.md` | nothing on hyphens | Two or more hyphens become a dash; put `--flag` in a code span | C2-I-111 | `--flag` renders `–flag`; the code span keeps it |
| `syntax.md` | nothing on bare URLs | A bare URL stays text; write `<https://example.com>` | cheat sheet, links table | the bare URL is plain text, the other form is `<a href="https://example.com">` |
| `syntax.md` | nothing on tags and mentions | `#tag` and `@name` become a tag and a mention; `\#tag` is text | C2-I-091, C2-I-092, C2-I-010 | `<span class="tag">`, `<span class="mention">`, plain `#tag` |
| `syntax.md` | only the language of a code fence | an optional title follows, `` ```js "Title" `` | C2-B-117, C2-B-120 | `<pre title="Title">` |
| `syntax.md` | admonition names not listed | the eight names | C2-B-127 | each renders `<aside class="admonition ...">`; `caution` renders `<div class="caution">` |
| `syntax.md` | no bare dot marker, although the foundation guide uses the term | `. Item` counts by itself | C2-B-043 | `<ol>` with two items |
| `capabilities.json` | four entries | adds `./prettier` and `./upgrade` | not a spec matter | `exports` of the installed package |
| `workflows.md` | import guide at 0.2.4 | import guide at 0.2.5 | not a spec matter | the file is the same in both tags |

To make room, `syntax.md` lost sentences that `SKILL.md` or the same page also states: markers need content, blanks between items, the `+` rule (twice), attribute lines touch their block, and deeper indentation for captions and terms. It also lost a second link to the block chapter and the sentence that lists what the inline chapter covers.

Tokens: `syntax.md` 2483 to 2482, `traps-structure-references.md` 1094 to 1087, `capabilities.json` 959 to 967. All other references and `SKILL.md` are unchanged in size.

## Dated notes, measured again

| Note | Measured | Result |
| --- | --- | --- |
| Engines up to 0.2.2 drop fence-line attributes | 0.2.1 and 0.2.2 drop `{#x}` and `{.a}`; 0.2.3, 0.2.4 and 0.2.5 keep them | holds |
| Up to 0.2.3 a report path could overwrite an input | 0.2.2 and 0.2.3: status 0 and the input is replaced; 0.2.4 and 0.2.5: status 2, file unchanged | holds |
| Since 0.2.3 eight style rules are off | 0.2.2 reports five of them on one sample, 0.2.3 to 0.2.5 none; the catalog has all eight off | holds |
| carve-php 0.2.4 takes `php-collective/djot` 0.1.37 and refuses later ones | `composer.json` at tag 0.2.4: conflict `<0.1.37 \|\| >=0.1.38` | holds; its main branch, not released, has moved to 0.1.39 |
| Node.js 20.19 or newer | `engines` of 0.2.5: `>=20.19.0` | holds |

## Tests

Run after a clean `npm ci`, the steps of `ci.yml`:

- `npm test`: 128 tests, 128 passed, 0 failed, 0 skipped (base: 124 passed). Four tests are new: link definition, everyday points, admonition names, package entries. Each failed before its text was corrected.
- `npm run spec:check`: 54 source files checked, 0 changed.
- `npm run samples:check`: 16 samples, 8 HTML comparisons, 0 failures.

Also run: `npm run spec:links` (all targets and anchors exist), `npm run eval:tasks` (passed), and a check of every GitHub link and anchor in the skill against local clones (none broken). The repository has no separate lint or type check.

One expectation changed: the published token profiles in `test/context-budget.test.mjs`. That test asks for the new measurement when a reference changes. Routine 3237 to 3236, structure 1848 to 1841, largest migration 5281 to 5280. No limit was raised.

## Repro

```sh
printf '[a]: /u\n  "T"\n  {.c}\n' | node node_modules/@markup-carve/carve/dist/cli.js fmt -
```

```text
{.c}
[a]: /u "T"
```

## Engine 0.2.4 against 0.2.5

Render, format and lint of the `.crv` and `.md` files in the spec repository at tag 0.2.4: 1322 files compared, 0 differences.

Time on a 128 KB input, median of five runs in ms. This branch changes no command or function; the numbers are for the engine move. The short render runs vary between runs.

| Input | Engine | render | lint | format |
| --- | --- | --- | --- | --- |
| cheat sheet repeated | 0.2.4 | 14 | 79 | 76 |
| cheat sheet repeated | 0.2.5 | 21 | 69 | 75 |
| `syntax.md` repeated | 0.2.4 | 16 | 49 | 37 |
| `syntax.md` repeated | 0.2.5 | 19 | 52 | 37 |

## Points that did not match the task

- The spec tag is `0.2.4`, not `v0.2.4`.
- The issue has no comments in the task text, so there were no single cases to reproduce. Its one finding, the engine lag, reproduced: `package.json` had 0.2.4 and npm has 0.2.5.
- The other statements that were run agreed with the clauses and with 0.2.5. They were run as about 130 small documents and as CLI calls for import, upgrade, includes, `fix`, exports, heading shift, the Git drivers, `merge --keep-layout`, tabs, code groups and table charts. They stay as they were.

## Not run

- carve-php and carve-rs: their statements were read in the sources at 0.2.4, not executed.
- The MCP table: tool and resource names were checked in the carve-mcp main branch; the server was not started.
- The limit of 32 built claims (C2-X-089), `trustedRaw` and the media directory convention: read, not executed.

## Still open

- `validation.md` names the rules that are off by default, but not `references-placement-in-container`. It is a rare case, so it was left out.
- When carve-php releases its move to `php-collective/djot` 0.1.39, the sentence in `validation.md` needs the new version.

## Changelog lines

- The skill is tested against Carve engine 0.2.5.
- The link definition rule shows the title and attributes on the definition line, the form that `fmt` keeps for the title.
- The syntax card covers hyphen runs, tags and mentions, bare URLs, code titles, admonition names and the `. Item` marker.
- The capabilities name the `./prettier` and `./upgrade` entries, and the import guide link points to 0.2.5.

DONE
