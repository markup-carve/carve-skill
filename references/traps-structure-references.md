# Structure and reference traps

## Sections and headings

0.2 HTML renders headings and sections according to [C2-H](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/html.md#paragraphs-headings-and-sections). Generated ids, section boundaries, and repeated headings need actual render checks. `lint` reads `headingIds` (`--heading-ids`), so `broken-fragment-link` checks against the ids your render option generates; lint with the same value. A page that writes its own title as the `<h1>` sets the render option `headingShift` (`--heading-shift`, 0 to 5, default 0, [C2-H-208](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/html.md#options)): with 1, `=` renders as `<h2>`, at every depth and in expanded includes, while ids, cross-references, the tree and `fmt` output keep the authored levels. A shifted level above 6 renders as `<div role="heading" aria-level="N">` with one `heading-shift-above-6` warning. A source heading can use `=` or `#`; `=` is the simple canonical spelling. Put attributes above the heading.

## Definitions and links

A reference definition starts at a block boundary. A link definition can take a title, an attribute block or both on the next indented line. They can also occupy two consecutive indented lines, title first and attributes second. The brace line belongs to the definition. Classes of a definition and its reference add up. The reference's id and keys win over the definition's, and after 0.2.3 so does its language (C2-I-082). A reference use resolves by the 0.2 label rules; unresolved forms can remain text and report diagnostics. `</#id>` is a cross-reference, not a literal path. Link destinations and images follow the HTML URL policy, which the host chooses. See [inline references](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-inline.md#reference-resolution).

## Footnotes and captions

`[^note]` refers to a footnote definition. Captions begin `^ ` directly below an image, table, code block, quote, math block, figure group, or an include with `@code` (C2-B-147). A caption continues only on lines indented past its `^`, as a heading does; an unindented line starts the next block, and a second `^` line at the same column directly below a caption is text that `unattached-caption` reports. Inspect generated HTML for note placement and caption numbering. See [HTML footnotes](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/html.md#footnotes) and [block captions](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/syntax-blocks.md#captions).

When a registered extension claims a captioned code block, the caption stays with the extension node and its `<figure>` (C2-X-082). Check the rendered figure and cross-reference when an extension changes the block's output.

## Attributes and cells

An attribute line sits before its target with no blank line between; an inline attribute block follows its inline target. Cell alignment uses brace prefixes. Semantic span keys such as `kbd`, `abbr`, and `time` can change the HTML element, so verify the resulting tree and HTML. See [HTML attributes](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/html.md#attributes).

## Includes

Includes need a resolver and an allowed root. The CLI expands the includes of a file with that file's directory as the root; standard input has no root (C2-N-004). Selection by section, lines, region, or code mode changes which content is read. `fmt` does not expand directives; `carve flatten` is the one source-writing command that does. A failed resolution is diagnostic information. The accepted texts of one expansion add up to at most 8 MiB; a file that would pass that is read, then refused, and does not count. After 0.2.3 at most 1000 includes are tested, repeated and refused ones counted. An include refused by either cap stays unexpanded with `include-budget`. A host may lower the caps, never raise them (C2-N-065, C2-N-067). See [includes](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/includes.md) and [tooling](https://github.com/markup-carve/carve/blob/0.2.3/spec/0.2/tooling.md).

## Worked 0.2 example

```crv
|= Name |
| Ada |
```
```html
<table>
  <thead>
    <tr><th scope="col">Name</th></tr>
  </thead>
  <tbody>
    <tr><td>Ada</td></tr>
  </tbody>
</table>
```
