# 3.16 Connection geometry

The optional `mode` selects a connection shape. The default `orthogonal` uses automatic orthogonal routing. `rounded` rounds corners along that route while retaining obstacle avoidance. If the route intersects a text annotation, the original clipped shaft is retained.

`straight` connects ports directly, and `bezier` uses a cubic curve. These modes do not avoid obstacles: the author is responsible for node placement. `fromSide` and `toSide` specify ports. Other edge options, including arrowheads, gaps and styles, remain available.

## Compare modes

```diagram cvis
diagram "Connection geometry"
{
    control stage "Mode": steps
    {
        default = 0;
        options = [
            { value = 0; label = "Orthogonal"; },
            { value = 1; label = "Straight"; },
            { value = 2; label = "Rounded"; },
            { value = 3; label = "Bezier"; }
        ];
    }

    canvas(width: 430, height: 200)
    {
        node source "Source"(x: 16, y: 16, width: 116, height: 52);
        node target "Target"(x: 300, y: 120, width: 116, height: 52);
    }

    source.right -> target.left
    {
        mode = stage == 0 ? "orthogonal" : stage == 1 ? "straight" : stage == 2 ? "rounded" : "bezier";
        tone = "read";
    }
}
```

## Motion and flow

Compatible unlabelled paths interpolate their coordinates. A changed command sequence or a label uses a cross-fade. Interrupted state changes start from the currently displayed geometry. A `flow` effect uses bounded samples along the curve rather than its control polygon. SVG export retains only the final state.

```diagram cvis
diagram "Flow along a curve"
{
    control stage "State": steps
    {
        default = 0;
        options = [
            { value = 0; label = "Ready"; },
            { value = 1; label = "Transfer"; }
        ];
    }

    canvas(width: 430, height: 230)
    {
        node from "Producer"(x: 12, y: 20, width: 122, height: 54);
        node to "Consumer"(x: 290, y: stage == 0 ? 70 : 155, width: 122, height: 54);
    }

    from.right -> to.left
    {
        mode = "bezier";
        tone = "owner";
    }

    motion = stage == 1 ? [{ kind = "flow"; from = "from"; to = "to"; }] : [];
}
```
