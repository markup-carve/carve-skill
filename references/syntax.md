# Carve 0.2 syntax

This card summarizes the 0.2.3 [block](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md) and [inline](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-inline.md) chapters, which decide edge cases. The [cheat sheet](https://github.com/markup-carve/carve/blob/0.2.3/docs/cheatsheet.md) is the short upstream card.

## Inline

| Meaning | Source |
| --- | --- |
| Emphasis | `/word/` or `{/word/}` |
| Strong | `*word*` or `{*word*}` |
| Underline | `{_word_}` |
| Strike | `{~word~}` |
| Highlight | `{=word=}` |
| Superscript, subscript | `{^2^}`, `{,2,}` |
| Code, math | `` `code` ``, `` $`x + y` `` |
| Link, image | `[label](https://example.com)`, `![alt](image.png)` |
| Reference, cross-reference | `[label][]`, `</#heading-id>` |
| Footnote | `[^note]`, `^[inline note]` |
| Attribute span | `[text]{.class}` |
| Raw HTML | `` `<b>x</b>`{=html} ``; host must enable it |

Bare `_`, `~`, and `=` are literal. Brace emphasis and strong inside words. Backslash escapes ASCII punctuation. Code spans preserve line breaks. They trim line-end spaces and one padding space beside a literal backtick. A backslash at a line end is a hard break; two trailing spaces are not. The inline chapter covers pairing, references, symbols, citations, and typography.

## Blocks

```crv
= Heading

A paragraph with /emphasis/ and *strong text*.

> A quote.

- First item
- Second item

1. First step
2. Second step

***
```

A heading may also use `#` through `######`. Most block openers need a blank line after paragraph text. Table rows, star breaks, and code, div, or comment fences can interrupt. A list marker interrupts only inside an open list, description or footnote. An attribute line attaches to the next eligible block when no blank line separates them.

## Lists and descriptions

```crv
- Parent
  - Child
- Sibling
- [ ] Open task
- [x] Done task

:: Term
: Definition
```

List markers need content unless `+` supplies it from the next line. Indent later blocks to the content column; a `::` term continues only with deeper indentation. Only blanks between items loosen lists. A standalone `+` inside one item leaves it tight. Ordered markers may be decimal, alphabetic, or Roman; an uppercase marker with a dot needs two spaces, `A.  Item`; see the [block chapter](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md). An effective column-0 `+` attaches the next eligible block to an open list item or quote; otherwise it is text.

## Fences and divs

````crv
```js
const answer = 42
```

::: note "Remember"
An admonition.
:::
````

Backtick fences make code. Write the language directly behind the opener. Colon fences make divs; `::: |` and `::: \` are line-preserving forms. A div name may touch the colons (`:::note`) and a fence line may end with attributes (`::: note {#x}`, C2-B-254), but `fmt` writes `::: note` with the attributes above it; write that. A raw HTML fence, ` ```=html `, renders raw only if the host allows it. Comment blocks use `%%%`. Line numbers and highlights are block attributes the host reads, `{.line-numbers data-line-start=10 data-highlight=1,3-5}` (C2-H-211 to C2-H-213).

## Tables and captions

```crv
|= Region |= Sales |= < |
| North | 10 | 12 |
| ^ | 14 | 9 |
| South | 7 | 8 |
^ Sales by region
```

A cell that holds only `<` joins the cell to its left, only `^` the cell above. Keep every row at the full number of cells; a mark that cannot join stays text. No cell can span both ways or cross between head, body and foot rows (C2-B-172, C2-B-174).

`|= Qty |` is a header cell, `|=Qty|` is text; a touching brace prefix holds alignment: `|={>} Qty |`. Write a pipe in cell text as `\|`, but bare in a code span. A GFM separator is data. `{header-rows=N}` on a pipe table puts its first N rows in the head (C2-B-186). A `+` row continues the cells above; a backslash keeps the line break: `| a\ |` above `+ b |`. With no blank line, captions follow a table, image, quote, code, code include, math block or figure group. A bare `#` in the caption numbers it, `^ Figure #. Photo` (not `#1`), and only a heading, numbered caption or panel of a numbered group is a `</#id>` target; link other ids with `[text](#id)`. A caption continues only on lines indented past its `^`. See the [table rules](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md#tables) for attributes and CSV or TSV tables.

## Attributes, definitions, includes

```crv
{.lead}
An introduction.

[guide]: https://example.com/guide

Read [guide][].
```

An attribute line stands directly above its block; a heading's `{#id}` goes there too, never behind the heading text. Without one, the id keeps the capitals: link `== Battery Types` as `</#Battery-Types>`. Definitions need a block boundary at column 0 outside every container. Link definitions own their indented title and attributes, together or on consecutive lines, title first. Indent abbreviation continuations. Includes like `{{ chapter.crv #intro }}` need a resolver and root. `{{ #intro }}` with no path is reserved: it renders as text and lint reports `reserved-syntax`. See [includes](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/includes.md).

## Snippets

```crv
{$ver}: 0.2.2

Install {{ $ver }} today.

{{ $ver }}
```
```html
<p>Install 0.2.2 today.</p>
<p>0.2.2</p>
```

A snippet definition is one line at column 0 outside every container: `{$name}:`, one space, and a one-line inline value. A name starts with an ASCII letter, digit or `_` and continues with those and `-`. Attributes go in the marker (`{$rel .badge}: ...`); an id there makes the line text. `{{ $name }}` needs one or more spaces on each side, copies the value inline, and alone at a block boundary becomes its own paragraph. Lint reports unused and duplicate names, `render` unknown ones. See [snippets](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md) (C2-B-236, C2-B-237, C2-I-128).

## Extension lines and names

```crv
See :badge[New].

::youtube[dQw4w9WgXcQ]{title=Talk width=640}
```
```html
<p>See <span class="ext-badge">New</span>.</p>
<div class="ext-youtube" title="Talk" width="640">dQw4w9WgXcQ</div>
```

A line holding only `::name[label]` and glued attribute blocks is a leaf extension line: a block of its own for content with no body. It stands wherever a block may start, in containers too, and takes an attribute line above it. Under paragraph text it is a lazy line and stays text, so put a blank line before it. Without a registered extension the core writes a `<div class="ext-name">` holding the label; a host extension decides the real output (see [extensions](extensions.md)). Use a `::: name` div when the content has blocks.

An extension name never ends in `-` or `_`, so `:a-[x]` is text. No inline extension starts directly behind a colon: `std::vec[0]` is text, and `\::name[x]` gives a literal colon before an extension. An empty `{}` behind the bracket adds nothing, and `fmt` drops it. See C2-B-238, C2-B-239, and C2-I-094.

## Notes

```crv
Text.[^1]

[^1]: {%%}
```

A note marker needs content on its line. For a note with no text, write an empty braced comment, `{%%}`, which keeps the reference resolved.

## Frontmatter and metadata blocks

````crv
---
title: Book
---

= Chapter 1

{#ch1}
---yaml
author: Ada
---

Text.
````

Line 1 may open frontmatter with a bare `---`. After line 1, `---` plus any ASCII alphanumeric word (`---yaml`, `--- ini`) opens a metadata block, but only at column 0 at the top level, after a blank line or an attribute line; a bare `---`, an indented opener and one inside a container stay text. The payload is opaque and by default renders nothing. `{#id}` above it is a lookup key, not a link target. Attribute lines that start on line 1 and sit directly above a typed opener make it the document frontmatter. A missing closer runs to the end of the document and reports `unclosed-frontmatter`. Only the line-1 block declares `carve-version`. See [frontmatter](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md#frontmatter) (C2-B-232, C2-B-233) and the [metadata blocks page](https://github.com/markup-carve/carve/blob/0.2.3/docs/metadata-blocks.md).

## Changed in 0.2

Bare underline/strike/highlight, hyphen or underscore thematic breaks, tilde code fences, and GFM separator headers no longer have their 0.1 meanings. A column-0 `+` still attaches in items and quotes, but not in descriptions or footnotes (C2-B-242). Captions and terms require deeper indentation for continuation. Paragraphs and open line-block stanzas can take lazy lines. An unowned heading, quote, attribute line or definition ends the stanza (C2-B-024). See [migration](traps-migration.md).

## Rendered example

```crv
A paragraph with /emphasis/.
```
```html
<p>A paragraph with <em>emphasis</em>.</p>
```
