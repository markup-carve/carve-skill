# Foundational traps

## Inline marks

Carve uses `/emphasis/` and `*strong*`. Markdown `**strong**` is not the native strong form. Underline, strike, and highlight require `{_text_}`, `{~text~}`, and `{=text=}`. Superscript and subscript require `{^text^}` and `{,text,}`. A bare delimiter cannot open directly behind a word character or close directly before one: `/a/b/` is text and `{/a/b/}` is emphasis (C2-I-047 to C2-I-053). Bare punctuation can be literal even when the same symbol has a braced form. See [C2-I inline delimiters](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-inline.md#emphasis-and-strong).

In multiline image alt text, escape a list marker with content at the start of each later line so the writer preserves it as text (C2-W-097). `%%` in alt text is text, not a comment, as in `![100 %% wool](a.png)` (C2-I-074).

## Paragraph boundaries

A heading, quote, first list, definition, or attribute-looking line directly under paragraph text can continue that paragraph. Add a blank line before the new block. A table row, a star thematic break, or a code, div, or comment fence interrupts the paragraph. Inside an open list, so does a sibling marker, or an indented bullet, bare dot, or ordered marker of value 1 (`1.`, `a.`, `i.`), which starts a nested list (C2-B-015). Inside a quote, a list or description marker counts only with the `>` of every quote its list sits in (C2-B-020). A table row, star break or fence without the `>` ends the quote. In a div, an indented list marker needs a list or description opened in that div (C2-B-235). A `::` or `:` marker does so only in an open description list. Check [C2-B paragraphs](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md#paragraphs-and-interrupters) when editing inside an open container.

## Headings and ids

`= Heading` is the canonical simple heading form. Hash headings remain accepted. An explicit `{#id}` belongs on a line above the heading. Generated ids and references follow the 0.2 HTML and inline chapters; do not assume Markdown slug rules. Use `</#id>` only after checking the actual generated or explicit target.

## Lists and comments

A list marker needs content. For an empty item, description or term, write a comment: `- %%`, `:: %%`, or `: %%` below its term (C2-B-145). A `+` on the marker line, as in `- +`, joins the very next line to the marker without adding a blank line. That line must start at column 0 and cannot be a sibling marker, an attribute line, or a `%%` line comment; otherwise the `+` is text. In 0.2.3 a task box on the joined line stays text, so write `- [ ] task` on one line. `+` is not a bullet. An effective column-0 `+` attaches the next eligible block to an open list item or quote; otherwise it is text. Indent ordinary following blocks to the item's content column. `%%` starts a line comment at the line start or after a space (`a%%b` is visible text); `%%%` opens a comment block and `{% ... %}` is an inline comment. A comment can affect line ownership, so inspect nearby boundaries after editing.

## Typography and symbols

Smart punctuation and named symbols are specified in [inline syntax](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-inline.md) and [smart punctuation data](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/data/smart-punctuation.json). In the 0.2.3 cut, `--->`, `<---`, `<--->`, `===>`, `<===`, and `<===>` render as long arrows; `<=>` stays text. Render a symbol example before promising a particular glyph. Escape a punctuation run when literal bytes matter.

A straight quote directly behind `:` or `=` opens in 0.2.3, except `'` before a digit, which is an apostrophe. In later releases it closes before whitespace, the end of the content, a closing mark or bracket, or one of `.,;:!?)]`: `"Note:" x` gives `“Note:” x`, and `key:"value"` still opens (C2-I-104). A straight quote is not in that list, so type the curly glyphs at the end of `'He said "Note:"'`, or wherever the guess is wrong.

```crv
a ---> b, c <===> d, e <=> f.
```
```html
<p>a ⟶ b, c ⟺ d, e &lt;=&gt; f.</p>
```

## Worked 0.2 example

```crv
A /word/ and *word*.
```
```html
<p>A <em>word</em> and <strong>word</strong>.</p>
```
