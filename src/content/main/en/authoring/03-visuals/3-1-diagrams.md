# 3.1 Declarative diagrams

A `diagram` fence renders a JSON description as a vector illustration. It supports nested containers, memory cells, variable states and connections. Rendering takes place on the server; no browser graphics engine is required. The embedded figure follows the Book Cvolo theme.

Download a standalone SVG in either light or dark colors from the “⋯” menu at the top right of each diagram. Reference the saved file in ordinary Markdown: `![Description](diagram-light.svg)`.

## Examples

### Stack and heap

```diagram cvis
diagram "Stack and heap"
{
    address.bottom -> value.top;

    column
    {
        column
        {
            gap = 40;

            group
            {
                title = "STACK";
                width = 650;

                row
                {
                    gap = 32;
                    align = "start";

                    column
                    {
                        text
                        {
                            code = "point : Point";
                        }

                        cells
                        {
                            node
                            {
                                title = "X";
                                code = "10";
                                width = 136;
                            }

                            node
                            {
                                title = "Y";
                                code = "20";
                                width = 136;
                            }
                        }

                        text
                        {
                            text = "Fields inside the local value";
                        }
                    }

                    column
                    {
                        text
                        {
                            code = "other : Point";
                        }

                        node address
                        {
                            title = "Instance address";
                            tone = "owner";
                            width = 272;
                            height = 72;
                        }
                    }
                }
            }

            group
            {
                title = "HEAP";
                tone = "owner";
                width = 650;

                column
                {
                    gap = 8;

                    text
                    {
                        code = "Point";
                    }

                    cells value
                    {
                        node
                        {
                            title = "X";
                            code = "30";
                            tone = "owner";
                            width = 280;
                        }

                        node
                        {
                            title = "Y";
                            code = "40";
                            tone = "owner";
                            width = 280;
                        }
                    }
                }
            }
        }

        text "Fields are stored inside the local value on the left; the local variable on the right holds an internal address. Optimizations are omitted.";
    }
}
```

### Array and slice

```diagram cvis
diagram "Fixed array and slice"
{
    data.bottom -> buffer.top;

    column
    {
        column
        {
            gap = 40;

            group
            {
                title = "STACK";
                width = 670;

                row
                {
                    align = "start";
                    gap = 30;

                    column
                    {
                        gap = 10;

                        text
                        {
                            code = "int[4] damageEvents";
                        }

                        cells
                        {
                            node
                            {
                                title = "[0]";
                                code = "15";
                                width = 70;
                            }

                            node
                            {
                                title = "[1]";
                                code = "20";
                                width = 70;
                            }

                            node
                            {
                                title = "[2]";
                                code = "10";
                                width = 70;
                            }

                            node
                            {
                                title = "[3]";
                                code = "5";
                                width = 70;
                            }
                        }

                        text
                        {
                            text = "Elements inside the value";
                        }
                    }

                    column
                    {
                        gap = 10;

                        text
                        {
                            code = "int[] objectIds";
                        }

                        cells
                        {
                            node data
                            {
                                title = "Data address";
                                tone = "owner";
                                width = 155;
                            }

                            node
                            {
                                title = "Length";
                                code = "3";
                                width = 126;
                            }
                        }

                        text
                        {
                            text = "Address and element count";
                        }
                    }
                }
            }

            group
            {
                title = "HEAP";
                tone = "owner";
                width = 670;

                column
                {
                    gap = 10;

                    text
                    {
                        code = "heap int[3]";
                    }

                    cells buffer
                    {
                        node
                        {
                            title = "[0]";
                            code = "1";
                            tone = "owner";
                            width = 175;
                        }

                        node
                        {
                            title = "[1]";
                            code = "2";
                            tone = "owner";
                            width = 175;
                        }

                        node
                        {
                            title = "[2]";
                            code = "3";
                            tone = "owner";
                            width = 175;
                        }
                    }
                }
            }
        }

        text "A slice contains a data address and length. Elements live in the allocated buffer.";
    }
}
```

### Ownership transfer

```diagram cvis
diagram "Moving a value"
{
    first.bottom -> resource1.top;

    second.bottom -> resource2.top;

    resource1.right -> resource2.left
    {
        tone = "neutral";
    }

    column
    {
        row
        {
            gap = 38;
            align = "end";

            column
            {
                gap = 18;

                text
                {
                    title = "Before moving";
                }

                node first
                {
                    code = "first";
                    text = "Owner";
                    width = 260;
                    height = 78;
                }

                space
                {
                    height = 68;
                }

                node resource1
                {
                    title = "Resource";
                    tone = "owner";
                    width = 260;
                    height = 64;
                }
            }

            column
            {
                gap = 18;

                text
                {
                    title = "After moving";
                }

                node
                {
                    code = "first";
                    text = "Moved";
                    moved = true;
                    width = 260;
                    height = 78;
                }

                node second
                {
                    code = "second";
                    text = "New owner";
                    tone = "owner";
                    width = 260;
                    height = 68;
                }

                node resource2
                {
                    title = "Resource";
                    tone = "owner";
                    width = 260;
                    height = 64;
                }
            }
        }

        text "Ownership transfer without duplicating the resource.";
    }
}
```

### Operation sequence

```diagram cvis
diagram "From Markdown to SVG"
{
    column
    {
        gap = 26;

        node markdown "Markdown"
        {
            text = "diagram block";
            width = 260;
        }

        node extract
        {
            code = "extractCodeBlocks";
            text = "Extract the fence";
            width = 260;
        }

        node parse "Diagram parser"
        {
            text = "Validate the model";
            width = 260;
        }

        node render "SVG renderer"
        {
            text = "Layout and rendering";
            width = 260;
        }

        node book "Book Cvolo"
        {
            text = "Rendered diagram";
            width = 260;
        }

        markdown.bottom -> extract.top
        {
            tone = "neutral";
        }
        extract.bottom -> parse.top
        {
            tone = "neutral";
        }
        parse.bottom -> render.top
        {
            tone = "neutral";
        }
        render.bottom -> book.top
        {
            tone = "neutral";
        }
    }
}
```

## Format

The fence contains strict JSON without comments or trailing commas. The root requires a `body` element and optionally accepts `title`, `caption` and an `edges` array.

| `kind` | Purpose |
| --- | --- |
| `row` | Horizontal children |
| `column` | Vertical children |
| `group` | Framed container with a title and vertical layout |
| `node` | Box with title, code or description |
| `cells` | Contiguous row of rectangular `node` cells |
| `text` | Unframed text |
| `space` | Empty alignment space |

Common fields: `id` (unique edge anchor), `title` (bold text), `code` (monospace), `text` (description), `tone` (semantic color), `moved` (dashed border and struck-through code), `width`, `height` (minimum SVG units), `gap` (child spacing), `align` (`start`, `center`, `end` on the cross-axis), and `children`.

Tones: `neutral`, `owner` (violet), `read` (blue), `write` (amber), `success` (green), `error` (red). Edges require `from` and `to` IDs, optionally `tone`, `fromSide`, `toSide` (`top`, `right`, `bottom`, `left`). The engine searches for short orthogonal routes between boxes. If no route is found, increase the `gap` or explicitly choose sides. Crossings between multiple edges are not optimized yet. Text widths are estimated without relying on installed fonts.

Example source:

````markdown
```diagram cvis
diagram "Example"
{
    column
    {
        gap = 28;

        node a
        {
            code = "owner";
        }

        node b "Resource"
        {
            tone = "owner";
        }

        a.bottom -> b.top;
    }
}
```
````

## Command-line export

```bash
npm run diagrams:export -- path/to/article.md ./images both
```

The command extracts every `diagram` block into separate SVG files. A JSON file containing a single diagram is also accepted. Use `light` or `dark` instead of `both` to export one variant.

Run `npm run diagrams:test` for tests. Invalid properties, duplicate IDs and missing edge targets produce diagnostics at build time. On viewports up to 767 CSS pixels, wide diagrams scroll horizontally within the graphic area; on larger screens SVG fits the available width. Interactive cards fill the article width.

First-version limits: 60 elements, 40 edges, 10 nesting levels; no interactive graphs, animations or fully automatic layout of arbitrary graphs. Use explicit rows, columns and gaps for complex figures.

## Styling

The root accepts a minimum `width` and `style` (background, border, opacity and radius). Element and edge styles support:

| Property | Purpose |
| --- | --- |
| `color` | HEX accent |
| `fill`, `stroke`, `textColor` | Independent HEX colors |
| `fillOpacity`, `strokeOpacity` | Opacity from 0 to 1 |
| `strokeWidth`, `radius` | Border width and corner radius |
| `fontSize`, `valueSize` | Text and value sizes |
| `textAlign` | start, center, end |
| `dashed` | Dashed border |

Use #RGB, #RGBA, #RRGGBB or #RRGGBBAA. HEX alpha multiplies explicit opacity; set `fillOpacity: 1` for an opaque fill. Edges support `label` and `arrow: false` for connectors without arrowheads. Properties apply to relevant primitives, not arbitrary CSS.

See [interactive visualizations](3-2-interactive-diagrams.md).

The title and “⋯” menu remain in the card header outside the scrolling graphic. On mobile viewports (up to 767 CSS pixels), diagrams retain their original size and scroll horizontally if needed; larger viewports fit the available width. The menu lets readers override the mode for each diagram. Standalone SVG exports retain their title.

## Figure alignment and arrow spacing

Set root `"align": "left"` to align the card to the left of the article. `center` and `right` are also supported. Without this property, static diagrams are centered and interactive figures fill the available width. Explicit alignment keeps the natural card width within the article. `body.align` still controls internal layout, not card placement. An edge `gap` sets endpoint clearance in SVG units (0–24). Arrows default to 5; connectors without arrowheads default to 0. Clearance is reduced automatically on short segments.

Choose View source in the “⋯” menu to open the complete Markdown fence in a full-size viewer with JSON highlighting. Copy it from the viewer or the menu. Diagrams follow the article locale; repository SVG snapshots use English.

Unframed text annotations are soft routing obstacles. If a detour would make the route unnecessarily complex, a connector passes behind the annotation: the shaft is clipped around the text without adding an opaque background. Framed nodes remain obstacles. Text width is estimated.
