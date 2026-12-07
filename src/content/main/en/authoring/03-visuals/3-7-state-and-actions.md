# 3.7 State and actions

Controls, editors and buttons use the same state model. Author data is never executed as JavaScript. Expressions are deterministic and every update is validated against its control declaration.

## Stack and shared state


```diagram cvis
diagram "Stack operations"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Value": number
    {
        min = -9999;
        max = 9999;
        step = 1;
        default = 40;
    }

    shared = { scope = "stack-example"; controls = ["items"]; };

    val count = length(items);
    val topIndex = (count - 1);

    action push "Push" when (count < 6)
    {
        append items(value);
    }

    action pop "Pop" when (count > 0)
    {
        remove items;
    }

    action resetStack "Reset"
    {
        reset items;
        reset value;
    }

    column
    {
        gap = 12;
        children = [
            { kind = "text"; text = "Bottom → top"; },
            { kind = "row"; gap = 5; children = ((count > 0) ? items.map((entry, position) => { kind = "node"; id = concat("stack-", position); title = formatNumber(entry); text = ((position == topIndex) ? "Top" : concat("[", position, "]")); width = 92; tone = ((position == topIndex) ? "owner" : "read"); }) : [{ kind = "node"; title = "Empty stack"; width = 240; }]); },
            { kind = "text"; text = "Elements run from the bottom to the top of the stack. This example has a capacity of six."; }
        ];
    }
}
```

The next figure uses the same stack state. Changes in the first figure update both views; the `value` input remains local.

```diagram cvis
diagram "Stack summary"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    shared = { scope = "stack-example"; controls = ["items"]; };

    val count = length(items);
    val topIndex = (count - 1);

    row
    {
        gap = 12;
        children = [
            { kind = "metric"; id = "metric-1"; title = "Count"; code = formatNumber(count); width = 170; style = { valueSize = 23; }; },
            { kind = "metric"; id = "metric-2"; title = "Sum"; code = formatNumber(sum(items)); width = 170; style = { valueSize = 23; }; },
            { kind = "metric"; id = "metric-3"; title = "Top"; code = ((count > 0) ? formatNumber(at(items, topIndex)) : "—"); width = 170; style = { valueSize = 23; }; }
        ];
    }
}
```

`list` is a hidden variable holding homogeneous scalar items (`number`, `string` or `boolean`). `maxLength` specifies a capacity between 1 and 128; empty lists are valid. The `number`, `text` and `toggle` controls edit numeric, string and boolean values. Numeric input is committed when editing is finished.

Declare buttons in `actions`. Each button has an `id`, `label`, optional boolean `enabledWhen` expression and `updates` (1–8 operations). Updates run in order: `set`, `increment` (defaults to +1), `toggle`, `append`, `remove` (last item by default, or an explicit `index`), `reset`. An invalid update rejects the entire action. Actions support scalar controls and `list`; specialized editors manage their own state for now.

`shared.scope` names a scope within an article or standalone HTML page. `shared.controls` lists shared IDs. Matching shared controls must have identical types, defaults and constraints; labels may differ. Other values remain local. Shared state does not persist when navigating to another article. A standalone SVG exports only its own current view.

## Expressions and bitwise operations

```diagram cvis
diagram "Bitwise operations"
{
    control a "A": bits
    {
        count = 8;
        default = 182;
    }

    control b "B": bits
    {
        count = 8;
        default = 108;
    }

    control operation "Operation": tabs
    {
        options = [
            { label = "AND"; value = "AND"; },
            { label = "OR"; value = "OR"; },
            { label = "XOR"; value = "XOR"; }
        ];
        default = "AND";
    }

    val result = operation == "AND" ? bitAnd(a, b, 8) : operation == "OR" ? bitOr(a, b, 8) : bitXor(a, b, 8);

    column
    {
        gap = 12;

        row
        {
            gap = 12;

            metric "A"
            {
                id = "metric-1";
                code = formatNumber(a);
                width = 170;
                style = { valueSize = 23; };
            }

            metric "B"
            {
                id = "metric-2";
                code = formatNumber(b);
                width = 170;
                style = { valueSize = 23; };
            }

            metric "Result"
            {
                id = "metric-3";
                code = formatNumber(result);
                width = 170;
                style = { valueSize = 23; };
            }
        }

        row
        {
            gap = 4;
            children = [7, 6, 5, 4, 3, 2, 1, 0].map(bit => {
                kind = "node";
                id = concat("result-", bit);
                width = 68;
                title = formatNumber(bitAnd(shiftRight(result, bit, 8), 1, 8));
                text = formatNumber(bit);
                tone = bitAnd(shiftRight(result, bit, 8), 1, 8) == 1 ? "success" : "neutral";
            });
        }

        text "Operands and result are unsigned 8-bit values.";
    }
}
```

`$op` supports `add`, `sub`, `mul`, `div`, `mod`, `min`, `max`, comparisons `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, boolean operations `and`, `or`, `not`, and `length`, `at`, `slice`, `sum`. Comparisons do not coerce types. `at` and `slice` validate bounds; the end of a slice is exclusive.

Bit operations `bitAnd`, `bitOr`, `bitXor`, `bitNot`, `shiftLeft`, `shiftRight` have an explicit width of 1–32 bits as the final argument. Operands are unsigned and shifts are logical. Boolean `and` and `or` validate both operands; use `$if` for lazy branching.

`$map` takes an array of at most 128 items, an `as` name, an optional `index` name, and a `template`. Local variables are available through `$var`; shadowing is rejected. This is bounded element generation, not a scripting language.

## Conditional view

```diagram cvis
diagram "Conditional view"
{
    control name "Name": text
    {
        maxLength = 24;
        default = "Entry";
    }

    control details "Show details": toggle
    {
        default = true;
    }

    column
    {
        gap = 12;
        children =
        [
            { kind = "node"; title = concat("Type: ", name); tone = "owner"; },
            details ? { kind = "node"; id = "details"; text = "Additional details"; tone = "read"; } : { kind = "space"; height = 8; }
        ];
    }
}
```

`$if` takes a boolean expression and `then` / `else` branches; only the selected branch is evaluated. The `all` export enumerates finite `tabs`, `select`, `steps`, `toggle` choices, not button histories or arbitrary lists. Use JSON state overrides or the Book SVG menu for a specific state.
