# 3.4 Interactive editors

Change field types and names, add, remove, and reorder fields. Size, alignment, padding and the declaration update automatically. Move `Value` to the top: the size in this model changes from 12 to 8 bytes.

## Structure editor

```diagram cvis
diagram "Structure layout editor"
{
    control members "Structure fields": fields
    {
        maxFields = 24;
        types = [{ name = "byte"; size = 1; alignment = 1; color = "#3478cf"; }, { name = "short"; size = 2; alignment = 2; color = "#0891b2"; }, { name = "int"; size = 4; alignment = 4; color = "#188b40"; }, { name = "long"; size = 8; alignment = 8; color = "#9333ea"; }, { name = "Point"; size = 8; alignment = 4; color = "#0d9488"; }];
        default = [{ name = "Kind"; type = "byte"; }, { name = "Value"; type = "int"; }, { name = "Flags"; type = "byte"; }];
    }

    val layoutFields = fields(members);

    column
    {
        gap = 15;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Size"; code = concat(formatNumber(layout(layoutFields, "size")), " B"); width = 190; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-2"; title = "Alignment"; code = concat(formatNumber(layout(layoutFields, "alignment")), " B"); width = 190; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-3"; title = "Padding"; code = concat(formatNumber(layout(layoutFields, "padding")), " B"); width = 190; style = { valueSize = 25; }; }]; },
            { kind = "divider"; width = 640; },
            { kind = "memory-layout"; id = "memory"; title = "Physical layout"; width = 640; segments = layout(layoutFields, "segments"); },
            { kind = "divider"; width = 640; },
            { kind = "node"; title = "Structure declaration"; width = 640; code = concat("struct Entry\n{\n", fieldCode(members), "\n}"); style = { textAlign = "start"; fillOpacity = 0.03; fontSize = 15; }; },
            { kind = "text"; text = "Natural alignment model. Actual ABI and compiler rules may differ."; }
        ];
    }
}
```

## Format

The `fields` control declares `id`, `label`, `types`, `default` and optional `maxFields` (1–24, default 24). Each type declares `name`, `size`, `alignment` and optional HEX `color`. Initial rows contain `name` and `type`. Type sizes are author-defined, not compiler-derived.

- `fields(control)` resolves the current rows into sized, aligned fields for `layout(fields, projection)`.
- `fieldCode(control)` generates field declaration lines.
- Ordering by alignment is an illustrative heuristic, not a compiler optimization pass.

SVG downloads reflect the current state. The Markdown source retains author defaults. CLI `all` uses the initial list; explicit JSON state can export a modified list.

Drag fields by the handle at the left. Keyboard users can focus the handle and press Up or Down. `Point` is a custom type with author-defined size 8 and alignment 4; these values are not inferred from a compiler declaration.

## Array editor

Edit the length and values. The size assumes a 4-byte `int`; the sum updates on input.

```diagram cvis
diagram "Array editor"
{
    control a "Array elements": array
    {
        maxColumns = 1024;
        default = [[15, 20, 10, 5]];
    }

    column
    {
        gap = 15;
        children = [
            { kind = "row"; gap = 10; children = [{ kind = "metric"; id = "metric-1"; title = "Length"; code = formatNumber(numbers(a, "length")); width = 180; style = { valueSize = 23; }; }, { kind = "metric"; id = "metric-2"; title = "Sum"; code = formatNumber(numbers(a, "sum")); width = 180; style = { valueSize = 23; }; }, { kind = "metric"; id = "metric-3"; title = "Size"; code = concat(formatNumber((numbers(a, "length") * 4)), " B"); width = 180; style = { valueSize = 23; }; }]; },
            numbers(a, "grid"),
            { kind = "text"; text = "Growing the array initializes new elements to zero. Values are integers from −9999 to 9999."; }
        ];
    }
}
```

## Matrix editor

Change rows, columns and values. The transposed matrix is shown below.

```diagram cvis
diagram "Matrix editor"
{
    control m "Dimensions and elements": matrix
    {
        maxRows = 32;
        maxColumns = 32;
        default = [[1, 2, 3], [4, 5, 6]];
    }

    column
    {
        gap = 15;
        children = [
            { kind = "metric"; id = "metric-1"; title = "Shape"; code = concat(numbers(m, "rows"), " × ", numbers(m, "columns")); width = 280; style = { valueSize = 23; }; },
            { kind = "text"; title = "A"; },
            numbers(m, "grid"),
            { kind = "divider"; width = 500; },
            { kind = "text"; title = "Aᵀ"; },
            numbers(m, "transpose"),
            { kind = "text"; text = "Transposition exchanges rows and columns. This is an illustrative numeric model."; }
        ];
    }
}
```

## Generic type editor

Bind generic arguments to the numeric model with existing `tabs` and `$switch` expressions.

```diagram cvis
diagram "Generic type editor"
{
    control type "T": tabs
    {
        options = [{ label = "byte"; value = "byte"; }, { label = "short"; value = "short"; }, { label = "int"; value = "int"; }, { label = "long"; value = "long"; }, { label = "Point"; value = "Point"; }];
        default = "int";
    }

    control bufferCapacity "Capacity": tabs
    {
        options = [{ label = "4"; value = 4; }, { label = "8"; value = 8; }, { label = "16"; value = 16; }];
        default = 8;
    }

    val elementSize = (type == "byte" ? 1 : (type == "short" ? 2 : (type == "int" ? 4 : (type == "long" ? 8 : 8))));
    val elementAlignment = (type == "byte" ? 1 : (type == "short" ? 2 : (type == "int" ? 4 : (type == "long" ? 8 : 4))));

    column
    {
        column
        {
            gap = 15;

            node
            {
                code = concat("Buffer<", type, ", ", bufferCapacity, ">");
                tone = "owner";
                width = 560;
            }

            row
            {
                gap = 10;

                metric
                {
                    id = "metric-1";
                    title = "Element";
                    code = concat(formatNumber(elementSize), " B");
                    width = 180;
                    style = { valueSize = 23; };
                }

                metric
                {
                    id = "metric-2";
                    title = "Alignment";
                    code = concat(formatNumber(elementAlignment), " B");
                    width = 180;
                    style = { valueSize = 23; };
                }

                metric
                {
                    id = "metric-3";
                    title = "Size";
                    code = concat(formatNumber((elementSize * bufferCapacity)), " B");
                    width = 180;
                    style = { valueSize = 23; };
                }
            }

            node
            {
                code = concat(type, "[", bufferCapacity, "] Data;");
                width = 560;
            }
        }

        text "Illustrative inline buffer without a header or additional fields; not a compiler result.";
    }
}
```

## Memory playground

Combine the structure editor with an element-count slider. The model accounts for inline storage only, excluding external allocations.

```diagram cvis
diagram "Memory playground"
{
    control members "Structure fields": fields
    {
        maxFields = 24;
        types = [{ name = "byte"; size = 1; alignment = 1; color = "#3478cf"; }, { name = "short"; size = 2; alignment = 2; color = "#0891b2"; }, { name = "int"; size = 4; alignment = 4; color = "#188b40"; }, { name = "long"; size = 8; alignment = 8; color = "#9333ea"; }, { name = "Point"; size = 8; alignment = 4; color = "#0d9488"; }];
        default = [{ name = "Kind"; type = "byte"; }, { name = "Value"; type = "int"; }, { name = "Flags"; type = "byte"; }];
    }

    control count "Element count": slider
    {
        min = 100;
        max = 1000000;
        step = 100;
        default = 100000;
    }

    val layoutFields = fields(members);

    column
    {
        gap = 15;
        children = [
            { kind = "row"; gap = 10; children = [{ kind = "metric"; id = "metric-1"; title = "Size"; code = concat(formatNumber(layout(layoutFields, "size")), " B"); width = 180; style = { valueSize = 23; }; }, { kind = "metric"; id = "metric-2"; title = "Padding"; code = concat(formatNumber(layout(layoutFields, "padding")), " B"); width = 180; style = { valueSize = 23; }; }, { kind = "metric"; id = "metric-3"; title = "Total"; code = concat(formatNumber((layout(layoutFields, "size") * count) / 1048576), " MiB"); width = 180; style = { valueSize = 23; }; }]; },
            { kind = "memory-layout"; id = "memory"; title = "One element"; width = 640; segments = layout(layoutFields, "segments"); },
            { kind = "node"; title = "Padding across the array"; code = concat(formatNumber((layout(layoutFields, "padding") * count) / 1048576), " MiB"); width = 640; },
            { kind = "text"; text = "Natural alignment model. Actual ABI and compiler rules may differ."; }
        ];
    }
}
```

## Code playground

Edit field declarations and click Apply. For example, `Point Position;` and `byte Flags;`. Invalid input preserves the last valid layout.

```diagram cvis
diagram "Code playground"
{
    control members "Fields (Type Name;)": fields
    {
        maxFields = 24;
        types = [{ name = "byte"; size = 1; alignment = 1; color = "#3478cf"; }, { name = "short"; size = 2; alignment = 2; color = "#0891b2"; }, { name = "int"; size = 4; alignment = 4; color = "#188b40"; }, { name = "long"; size = 8; alignment = 8; color = "#9333ea"; }, { name = "Point"; size = 8; alignment = 4; color = "#0d9488"; }];
        default = [{ name = "Kind"; type = "byte"; }, { name = "Value"; type = "int"; }, { name = "Flags"; type = "byte"; }];
        editor = "code";
    }

    val layoutFields = fields(members);

    column
    {
        gap = 15;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Size"; code = concat(formatNumber(layout(layoutFields, "size")), " B"); width = 190; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-2"; title = "Alignment"; code = concat(formatNumber(layout(layoutFields, "alignment")), " B"); width = 190; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-3"; title = "Padding"; code = concat(formatNumber(layout(layoutFields, "padding")), " B"); width = 190; style = { valueSize = 25; }; }]; },
            { kind = "divider"; width = 640; },
            { kind = "memory-layout"; id = "memory"; title = "Physical layout"; width = 640; segments = layout(layoutFields, "segments"); },
            { kind = "divider"; width = 640; },
            { kind = "node"; title = "Structure declaration"; width = 640; code = concat("struct Entry\n{\n", fieldCode(members), "\n}"); style = { textAlign = "start"; fillOpacity = 0.03; fontSize = 15; }; },
            { kind = "text"; text = "Only Type Name; declarations from the type catalog are supported. No code is executed."; }
        ];
    }
}
```

## Numeric editor format

The `array` and `matrix` controls accept a rectangular numeric `default`, `maxRows` and `maxColumns`. An array has one row. `numbers(control, projection, rowOffset?, columnOffset?)` supports `grid`, `transpose`, `rows`, `columns`, `length` and `sum` projections. For `fields`, `"editor": "code"` replaces field rows with a declaration editor. SVG exports reflect each editor's applied state.

## Large arrays and matrices

Arrays support up to 1024 elements; matrices up to 32 × 32. The input editor is paginated without discarding hidden values. Sum, length and size refer to the full data set. SVG previews show the first 12 array elements or a 4 × 4 matrix window by default. Set `columnOffset` and `rowOffset` in `numbers(control, projection, rowOffset?, columnOffset?)` to select a different window. Paging the input editor updates the SVG window and export. Explicit `rowOffset` and `columnOffset` expressions take precedence. Shrinking a dimension discards out-of-range values.
