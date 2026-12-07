# 3.3 Step-by-step visualizations

The `steps` control presents an ordered sequence of states. Readers can navigate using arrows or select a specific step. Unlike ordinary tabs, the order of steps is meaningful.

## Ownership transfer

```diagram cvis
diagram "Ownership transfer"
{
    control phase "Step": steps
    {
        options = [{ label = "Before move"; value = "before"; }, { label = "Transfer"; value = "transfer"; }, { label = "After move"; value = "after"; }];
        default = "before";
    }

    edges = (phase == "before" ? [{ from = "first"; to = "resource"; fromSide = "bottom"; toSide = "top"; }] : (phase == "transfer" ? [{ from = "first"; to = "second"; fromSide = "right"; toSide = "left"; label = "Move"; }, { from = "first"; to = "resource"; fromSide = "bottom"; toSide = "top"; style = { dashed = true; }; }] : [{ from = "second"; to = "resource"; fromSide = "bottom"; toSide = "top"; }]));

    column
    {
        column
        {
            gap = 64;
            children = [
                { kind = "row"; gap = 100; children = [{ kind = "node"; id = "first"; code = "first"; text = (phase == "before" ? "Owner" : (phase == "transfer" ? "Transferring" : "Moved")); tone = (phase == "before" ? "owner" : (phase == "transfer" ? "owner" : "neutral")); moved = (phase == "before" ? false : (phase == "transfer" ? false : true)); width = 220; }, { kind = "node"; id = "second"; code = "second"; text = (phase == "before" ? "Not an owner" : (phase == "transfer" ? "Receiving" : "New owner")); tone = (phase == "before" ? "neutral" : (phase == "transfer" ? "owner" : "owner")); moved = false; width = 220; }]; },
                { kind = "node"; id = "resource"; title = "Resource"; tone = "owner"; width = 300; }
            ];
        }

        text { text = (phase == "before" ? "The resource belongs to first." : (phase == "transfer" ? "The transfer is an illustrative step, not an intermediate runtime state." : "The resource now belongs to second. first no longer owns it.")); }
    }
}
```

## Format

`steps` uses the same `id`, `label`, `options` and `default` as `tabs`. Use conditional expressions and `edges` to change labels, elements, styles and edges for each step. SVG export captures the selected step, while `all` exports every finite variant. Diagrams are declarative and do not execute Cvolo code.
