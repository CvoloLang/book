# 3.15 Coordinate composition and vector primitives

Coordinate composition complements automatic `row`, `column` and `grid`. Each direct child of a `canvas` has local `x` and `y` coordinates relative to the top-left corner. Later children paint over earlier children. The container grows to fit its contents; explicit width and height are minimums.

## Branching history

A branch history requires no special Git component: lines, a cubic curve, circles and ordinary labels form a single composition.

```diagram cvis
diagram "Branching history"
{
    canvas(width: 560, height: 240)
    {
        text "main"(x: 15, y: 8)
        {
            style = { fontSize = 18; textAlign = "start"; };
        }

        line(x: 30, y: 60)
        {
            points = [[0, 0], [500, 0]];
            style = { stroke = "#16A34A"; strokeWidth = 3; };
        }

        path(x: 200, y: 60)
        {
            commands = [
                { op = "M"; x = 0; y = 0; },
                { op = "C"; x1 = 0; y1 = 65; x2 = 65; y2 = 100; x = 140; y = 100; },
                { op = "L"; x = 330; y = 100; }
            ];
            style = { stroke = "#3B82F6"; strokeWidth = 3; };
        }

        circle(x: 43, y: 53, width: 14)
        {
            style = { fill = "#16A34A"; fillOpacity = 1; strokeWidth = 0; };
        }
        circle(x: 118, y: 53, width: 14)
        {
            style = { fill = "#16A34A"; fillOpacity = 1; strokeWidth = 0; };
        }
        circle(x: 193, y: 53, width: 14)
        {
            style = { fill = "#16A34A"; fillOpacity = 1; strokeWidth = 0; };
        }
        circle(x: 453, y: 53, width: 14)
        {
            style = { fill = "#16A34A"; fillOpacity = 1; strokeWidth = 0; };
        }
        circle(x: 333, y: 153, width: 14)
        {
            style = { fill = "#3B82F6"; fillOpacity = 1; strokeWidth = 0; };
        }
        circle(x: 413, y: 153, width: 14)
        {
            style = { fill = "#3B82F6"; fillOpacity = 1; strokeWidth = 0; };
        }
        circle(x: 493, y: 153, width: 14)
        {
            style = { fill = "#3B82F6"; fillOpacity = 1; strokeWidth = 0; };
        }

        text "Stable baseline"(x: 320, y: 18)
        {
            style = { textColor = "#16A34A"; textAlign = "start"; };
        }

        text "feature/visuals"(x: 300, y: 180)
        {
            style = { textColor = "#3B82F6"; fontSize = 16; textAlign = "start"; };
        }

        polyline(x: 200, y: 80)
        {
            points = [[0, 0], [0, 120], [30, 120]];
            style = { dashed = true; stroke = "#94A3B8"; };
        }

        text "Checkpoint"(x: 35, y: 205);
    }
}
```

## Geometry and state

Lines and polylines use point arrays; polygons close automatically. Paths accept only structured M, L, Q, C and Z commands. An arc uses a diameter (`width`), start angle and sweep angle in degrees; positive angles advance clockwise from the right.

Change the line position. Its stable identifier lets the existing motion engine move it while retaining its meaning. Clicking the line opens its description. Arbitrary path-shape morphing is not part of this contract.

```diagram cvis
diagram "Moving line"
{
    control stage "Position": steps
    {
        default = 0;
        options = [
            { value = 0; label = "Top"; },
            { value = 1; label = "Bottom"; }
        ];
    }

    canvas(width: 360, height: 180)
    {
        rect(x: 12, y: 12, width: 336, height: 156)
        {
            style = { radius = 8; fillOpacity = 0; stroke = "#94A3B8"; strokeOpacity = 0.5; };
        }

        line "Marker"(x: 30, y: stage == 0 ? 40 : 140)
        {
            id = "moving-line";
            description = "The horizontal line keeps its identity while moving.";
            points = [[0, 0], [300, 0]];
            style = { stroke = "#3B82F6"; strokeWidth = 4; };
        }

        polygon(x: 150, y: 65)
        {
            points = [[30, 0], [60, 25], [30, 50], [0, 25]];
            style = { fill = "#A78BFA"; fillOpacity = 0.2; stroke = "#A78BFA"; };
        }

        arc(x: 50, y: 65, width: 50)
        {
            startAngle = 0;
            sweepAngle = 270;
            style = { stroke = "#16A34A"; strokeWidth = 3; };
        }

        polyline(x: 260, y: 70)
        {
            points = [[0, 40], [20, 0], [50, 40]];
            style = { stroke = "#F59E0B"; strokeWidth = 3; };
        }
    }
}
```
