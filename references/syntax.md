# Carve 0.2 syntax

This card summarizes the pinned 0.2.1 [block](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/syntax-blocks.md) and [inline](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/syntax-inline.md) chapters. The chapters decide edge cases. The 0.2 [cheat sheet](https://github.com/markup-carve/carve/blob/0.2.1/docs/cheatsheet.md) is the short upstream card.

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

Bare `_`, `~`, and `=` are literal. Braces also supply unambiguous emphasis and strong inside words. Escape ASCII punctuation with a backslash when it should be text. A code span preserves its contents. See the [inline chapter](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/syntax-inline.md) for pairing, references, symbols, citations, and typography.

In multiline image alt text, escape a list marker with content at the start of each later line so the writer preserves it as text (C2-W-097).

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

A heading may also use `#` through `######`. Most block openers need a blank line after paragraph text. Table rows, code fences, and star breaks can interrupt. An attribute line attaches to the next eligible block when no blank line separates them.

## Lists and descriptions

```crv
- Parent
  - Child
- Sibling

:: Term
: Definition
```

List items need marker-line content except when an effective marker-line `+` takes its qualifying next physical line. Indent later blocks to the content column; a `::` term continues only with deeper indentation. Blank lines loosen lists. Ordered markers may be decimal, alphabetic, or Roman; see the [block chapter](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/syntax-blocks.md). An effective column-0 `+` attaches the next eligible block to an open list item or quote; otherwise it is text.

## Fences and divs

````crv
```js
const answer = 42
```

::: note "Remember"
An admonition.
:::
````

Backtick fences make code. A language follows the opener without a space. Colon fences make divs; `::: |` and `::: \` are line-preserving forms. A div name may touch the colons (`:::note`), but `fmt` writes the spaced `::: note`, so write that. A raw HTML fence uses ` ```=html ` and renders raw only when allowed by the host. Comment blocks use `%%%`. Line numbers and highlights are ordinary attributes on the block, `{.line-numbers data-line-start=10 data-highlight=1,3-5}`; the host reads them (C2-H-211 to C2-H-213).

## Tables and captions

```crv
|= Name |={>} Qty |
| Apples | 3 |
^ Inventory
```

`|=` marks a header cell; the brace prefix holds alignment. A GFM separator row is data in 0.2. `{header-rows=N}` on a pipe table puts its first N rows in the head (C2-B-186). Captions follow an eligible table, image, code, or math block. A caption continues only on lines indented past its `^`; an unindented line starts the next block. See the [table rules](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/syntax-blocks.md#tables) for spans, attributes, and delimited CSV or TSV tables.

## Attributes, definitions, includes

```crv
{.lead}
An introduction.

[guide]: https://example.com/guide

Read [guide][].
```

Attribute lines attach forward without an intervening blank line. Reference definitions require their own block boundary. A link definition may put its title or attribute block on one line indented below it, and an abbreviation expansion continues on indented lines. An include looks like `{{ chapter.crv #intro }}` and expands only when the host enables a resolver and root. `{{ #intro }}` with no path is reserved: it renders as text and lint reports `reserved-syntax`. See [includes](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/includes.md).

## Snippets

```crv
{$ver}: 0.2.1

Install {{ $ver }} today.

{{ $ver }}
```
```html
<p>Install 0.2.1 today.</p>
<p>0.2.1</p>
```

A snippet definition is one line at column 0 outside every container: `{$name}:`, one space, and a one-line inline value. A name starts with an ASCII letter, digit or `_` and continues with those and `-`. Attributes go in the marker (`{$rel .badge}: ...`); an id there makes the line text. `{{ $name }}` needs one or more spaces on each side, copies the value inline, and alone on its line becomes its own paragraph, so a bare `{{ $name }}` line is a snippet use, never an include. Lint reports unknown, unused and duplicate names. See [snippets](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/syntax-blocks.md) (C2-B-236, C2-B-237, C2-I-128).

## Extension lines and names

```crv
See :badge[New].

::youtube[dQw4w9WgXcQ]{title=Talk width=640}
```
```html
<p>See <span class="ext-badge">New</span>.</p>
<div class="ext-youtube" title="Talk" width="640">dQw4w9WgXcQ</div>
```

A line holding only `::name[label]` and glued attribute blocks is a leaf extension line: a block of its own for content with no body, such as a video, map or widget. It stands wherever a block may start, in containers too, and takes an attribute line above it. Under paragraph text it is a lazy line and stays text, so put a blank line before it. Without a registered extension the core writes a `<div class="ext-name">` holding the label; a host extension decides the real output (see [extensions](extensions.md)). Use a `::: name` div when the content has blocks.

An extension name never ends in `-` or `_`, so `:a-[x]` is text. No inline extension starts directly behind a colon: `std::vec[0]` is text, and `\::name[x]` gives a literal colon before an extension. An empty `{}` behind the bracket adds nothing, and `fmt` drops it. See C2-B-238, C2-B-239, and C2-I-094.

## Notes

```crv
Text.[^1]

[^1]: {%%}
```

A note marker needs content on its line. For a note with no text, write an empty braced comment, `{%%}`: it renders nothing and keeps the reference resolved. An imported note whose only content was its backlink gets the same body (C2-M-063).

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

Line 1 may open frontmatter with a bare `---`. After line 1, `---` glued to a format word (`yaml`, `toml`, `json`) opens a metadata block only at column 0 at the top level, after a blank line or an attribute line; a bare `---`, an indented opener and one inside a container stay text. The payload is opaque and renders nothing. `{#id}` above it is a lookup key, not a link target. Attribute lines that start on line 1 and sit directly above a typed opener make it the document frontmatter. A missing closer runs to the end of the document and reports `unclosed-frontmatter`. Only the line-1 block declares `carve-version`. See [frontmatter](https://github.com/markup-carve/carve/blob/0.2.1/spec/0.2/syntax-blocks.md#frontmatter) (C2-B-232, C2-B-233) and the [metadata blocks page](https://github.com/markup-carve/carve/blob/0.2.1/docs/metadata-blocks.md).

## Changed in 0.2

`+` continuation, bare underline/strike/highlight, hyphen or underscore thematic breaks, tilde code fences, and GFM separator headers no longer have their 0.1 meanings. Captions and terms no longer take unindented lines: only a paragraph does, and every other block except a fenced one continues only on lines indented past its marker. For source migration, read [migration](traps-migration.md).

## Rendered example

```crv
A paragraph with /emphasis/.
```
```html
<p>A paragraph with <em>emphasis</em>.</p>
```
