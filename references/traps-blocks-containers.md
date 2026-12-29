# Block and container traps

## Ownership and columns

0.2 uses the block chapter's content columns and line shapes. A child block belongs to its open list item, quote, description, footnote, or div only when the relevant prefix and column rules accept it. A column-0 `+` after an open list item or quote can attach the next eligible flush-left block: `- Step` / `+` / `- detail` makes a nested list. A refused `+` is text: descriptions and footnotes take none, and neither does an indented or quote-prefixed `+` (C2-B-240, C2-B-242). For ordinary continuation, repeat `>` in a quote and indent to the content column in an item, then render to verify. `>` needs a following space or a line end: `>a` is text (C2-B-031). A footnote body is the exception: `fmt` writes its later blocks, and later markers of a list on its marker line, two columns from the footnote marker, unless the body starts with a `::` term (C2-W-024). See [line shapes](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/data/line-shapes.json), [container ownership](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md#container-ownership-and-stripping), and [plus attachment](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md#attaching-a-block-with-plus).

## Fences

Backticks open code fences; tilde runs are ordinary text. Colon fences open divs, including named admonitions. The canonical code fence language touches the marker, as in ` ```js `; one space is accepted. A matching closer must meet the length and indentation rules. A fence with no closer runs to the end of its container. Close every fence, and inside a list item indent it to the content column. In releases after 0.2.3, a column-0 `+` with a column-0 block on the next line ends an unclosed code fence or comment block that opens left of that column, such as one space in under `- a`; the block still reports as unclosed (C2-B-256). At the content column the body goes on past the `+`. Raw `=html` content requires a host option; the default HTML renderer escapes it. Attributes at the end of a fence line set attributes only: `::: {.warning}` is a plain div with a class, not a warning admonition, and ` ``` {.python} ` is a code block with a class and no language. Glued blocks such as `{.a}{.b}` count as one; other text after them drops them with `fence-title-syntax`. `:::{.warning}` with no space and no name is text. A raw fence and the sigil forms `::: |`, `::: \` and `::: >` take attributes only on the line above. Engines up to 0.2.2 drop fence-line attributes, so use the line above for documents that must work there. See [fences](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md#fences-divs-and-comment-blocks).

## Breaks, headings, and attributes

`***` is a thematic break. `---` and `___` do not have the 0.1 break meaning. Put a blank line before a heading or attribute line after prose. An attribute line attaches to the next eligible block. A blank line between them breaks that; a `%%` comment line does not.

## Tables

Use `|= Name |` for header cells and a brace prefix for alignment, such as `|={>}`. A GFM separator line is a body row, not a header declaration. Preserve the table's column count and span marks. A row's attributes follow its last pipe, glued as `fmt` writes them, `| a | b |{.c}`, or after one space. A `+` row continues the row above, cell by cell, joined with a space (after 0.2.3, with none behind a hard break). Content behind a hard break in a cell goes on a `+` row, and no inline form crosses that row: close a mark before the backslash and open it again below, `| *a*\ |` above `+ *b* |` (C2-B-223, C2-W-067). To make a CSV or TSV fence a table, give it the table attribute. See [table rules](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md#tables).

## Line-preserving content

`::: |` retains source lines as a line block; `::: \` is a hard-break block. They differ in how their bodies parse. `::: \` has no place for a name; for a named div, put `{.hardbreaks}` above `::: details` (C2-W-081). Use the [sigil div clauses](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md#sigil-divs) when a line break affects meaning.

## Worked 0.2 example

```crv
= Heading

A paragraph.
```
```html
<section id="Heading">
  <h1>Heading</h1>
  <p>A paragraph.</p>
</section>
```
