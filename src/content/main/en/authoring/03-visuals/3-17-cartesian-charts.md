# 3.17 Cartesian charts

The `chart` component uses a shared coordinate system. It lowers to ordinary vector elements and supports expressions, inspection and SVG export. All values here are illustrative, not Cvolo benchmark results.

## Line chart

`xValues` defines numeric coordinates or unique string categories; all series have the same number of values. Numeric axes are linear: the distance from 8 to 16 is twice the distance from 4 to 8. Specify `yDomain` to compare states on a fixed scale.

```diagram cvis
diagram "Execution time (illustrative units)"
{
    chart line timing
    {
        xValues = [1, 2, 4, 8, 16];
        yDomain = [0, 40];

        series baseline "Baseline"
        {
            values = [2, 4, 8, 16, 32];
        }

        series optimized "Optimized"
        {
            values = [1, 2, 3, 5, 9];
        }
    }
}
```

## Area chart

`area` fills the space between the line and zero. Negative values remain below zero; the domain must include zero. Color uses ordinary style properties.

```diagram cvis
diagram "Memory change"
{
    chart area memory
    {
        xValues = [0, 1, 2, 3, 4, 5];
        yDomain = [-8, 16];

        series allocated "Change, KiB"
        {
            values = [0, 8, 12, 4, -4, 0];
            style = { color = "#16A34A"; fill = "#16A34A"; };
        }
    }
}
```

## Grouped bars

`bar` places series side by side within each category. Edit Write; positive and negative bars use the same zero baseline. Click a bar to inspect its value. Series and index identifiers are stable across updates.

```diagram cvis
diagram "Adjustable resource budget"
{
    control write "Write": number
    {
        min = -4;
        max = 12;
        default = 4;
    }

    chart bar budget
    {
        xValues = ["Read", "Write", "Cache"];
        yDomain = [-4, 12];

        series planned "Planned"
        {
            values = [6, 6, 6];
        }

        series actual "Actual"
        {
            values = [4, write, -2];
        }
    }
}
```

## Scatter chart

`scatter` uses numeric X coordinates, including repeated coordinates. Each point is an independent inspection target.

```diagram cvis
diagram "Latency and request size"
{
    chart scatter latency
    {
        xValues = [1, 2, 2, 4, 5, 8, 13];
        yDomain = [0, 16];

        series sample "Latency, ms"
        {
            values = [2, 3, 5, 4, 7, 8, 12];
            style = { fill = "#A78BFA"; stroke = "#A78BFA"; };
        }
    }
}
```

## Function plot

`linspace` produces 61 equally spaced samples from −6 to 6. `map` evaluates the function at each X. Change amplitude and frequency with sliders or reset both with the button; the plot is recomputed from the same state. With compatible sample counts the curve interpolates its actual vertices; interrupted changes start from the displayed contour. `sin` and `cos` take radians. This is a sampled polyline approximation, not symbolic equation solving. `pow`, `sqrt` and `abs` are also available; results must be finite.

```diagram cvis
diagram "Interactive function y = a sin(bx)"
{
    slider amplitude = 1 in 0..3 step 0.5;
    slider frequency = 1 in 1..3 step 1;

    val samples = linspace(-6, 6, 61);

    action resetPlot "Reset"
    {
        reset amplitude;
        reset frequency;
    }

    chart line functionPlot
    {
        xValues = samples;
        yDomain = [-3, 3];

        series wave "y = a sin(bx)"
        {
            values = samples.map(x => amplitude * sin(frequency * x));
        }
    }
}
```

## Smooth interpolation

Set `interpolation: "smooth"` on `line` or `area` charts to interpolate the original samples with a bounded, shape-preserving cubic contour. The default is `linear`. The smooth curve is sampled into at most 126 vertices (128 including area closure). It passes through the input samples and stays between adjacent values. Markers and inspectors refer to input samples, not intermediate vertices. Compatible contours use the existing vertex animation. See the role transitions and control arc in the gallery (3.20).

## Contract and limits

- Chart `id` (up to 32 characters) and each series `id` (up to 16) are required; they form stable mark identifiers.
- 1–4 series; up to 64 numeric samples for line/area, up to 24 X values for categories, bar and scatter. Bar/scatter have at most 24 marks total. Global document limits apply after lowering.
- `showPoints` enables independent inspectable samples for line/area. They are visible by default when there are at most 24 points in total; `false` hides them. Dense plots use a polyline without markers.
- Line and area require at least two points and strictly increasing numeric X values; bar requires categories, scatter requires numbers.
- Values must be finite numbers between −10⁹ and 10⁹. An explicit `yDomain` contains all values and, for bar and area, zero.
- Width 360–1000, height 260–600; X-axis labels are thinned to avoid overlap. Use fewer categories or a larger chart for long labels.
- `series.style` and `styleRef` support colors, stroke and fill width/opacity as applicable. Export always reflects current state. Arbitrary contour morphing is not guaranteed.
