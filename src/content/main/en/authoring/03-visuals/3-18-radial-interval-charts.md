# 3.18 Radial and interval charts

All four modes use `chart`, ordinary styles, state and export. These examples use illustrative data, not compiler measurements.

## Pie chart

`pie` accepts `slices`: a stable `id`, `label`, nonnegative `value` and optional style. A sector's size represents its share of the total. The legend shows values and percentages; click a sector to inspect its data.

```diagram cvis
diagram "Memory distribution, KiB"
{
    chart pie
    {
        id = "memory-share";

        slices = [
            { id = "data"; label = "Data"; value = 48; style = { fill = "#2563EB"; }; },
            { id = "code"; label = "Code"; value = 32; style = { fill = "#8B5CF6"; }; },
            { id = "cache"; label = "Cache"; value = 16; style = { fill = "#16A34A"; }; },
            { id = "free"; label = "Free"; value = 4; style = { fill = "#64748B"; }; }
        ];
    }
}
```

## Donut chart

`donut` adds a hole; `holeRatio` specifies the ratio of inner to outer radius (0.2–0.85, default 0.55). Change buffer occupancy with the slider. The total remains 100; at 0 or 100 the chart has a full sector and the zero category stays in the legend. The hole is genuinely transparent, not painted with a background color.

```diagram cvis
diagram "Buffer occupancy"
{
    control used "Used": slider
    {
        min = 0;
        max = 100;
        default = 40;
    }

    chart donut buffer
    {
        holeRatio = 0.65;

        slice used "Used"
        {
            value = used;
            style = { fill = "#2563EB"; };
        }

        slice free "Free"
        {
            value = 100 - used;
            style = { fill = "#64748B"; };
        }
    }
}
```

## Timeline

`timeline` accepts `intervals` with ID, label, `start` and optional `end`. Each entry occupies its own lane. An omitted or equal end produces a diamond milestone. A shared `xDomain` fixes the numeric scale. The author specifies the unit of time in the heading.

```diagram cvis
diagram "Object lifetimes, ms"
{
    chart timeline lifetime
    {
        xDomain = [0, 100];

        interval request "Request"
        {
            start = 0;
            end = 90;
            style = { fill = "#2563EB"; };
        }

        interval allocation "Object"
        {
            start = 12;
            end = 68;
            style = { fill = "#8B5CF6"; };
        }

        interval borrow "Borrow"
        {
            start = 24;
            end = 52;
            style = { fill = "#16A34A"; };
        }

        interval release "Release"
        {
            start = 68;
            style = { fill = "#D97706"; };
        }
    }
}
```

## Gantt chart

`gantt` uses the same scale but requires `end > start` for every interval. Change build duration and commit the number by leaving the input: testing starts after the build, while documentation proceeds in parallel. These are authored state expressions, not an automatic task scheduler.

```diagram cvis
diagram "Project stages, days"
{
    control duration "Build duration": number
    {
        min = 2;
        max = 8;
        default = 4;
    }

    chart gantt plan
    {
        xDomain = [0, 16];

        interval design "Design"
        {
            start = 0;
            end = 3;
            style = { fill = "#2563EB"; };
        }

        interval build "Build"
        {
            start = 3;
            end = 3 + duration;
            style = { fill = "#8B5CF6"; };
        }

        interval tests "Testing"
        {
            start = 3 + duration;
            end = 6 + duration;
            style = { fill = "#16A34A"; };
        }

        interval docs "Documentation"
        {
            start = 4;
            end = 9;
            style = { fill = "#D97706"; };
        }
    }
}
```

## Limits

Radial charts accept 1–8 categories with a positive total; zero values never create fictitious sectors. Percentages are rounded to one decimal place. Contours use cubic curves with small geometric approximation error. Timelines accept 1–12 lanes and finite numeric coordinates between −10⁹ and 10⁹. Calendar parsing, automatic task dependencies and arbitrary contour morphing are outside the contract. Every visible sector and interval has a stable ID for inspection and existing transitions. Global document limits apply.
