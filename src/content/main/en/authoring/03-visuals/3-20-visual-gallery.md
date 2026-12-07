# 3.20 Visual gallery

This chapter combines the library's capabilities into complete examples. All are declarative: UML-like diagrams, sequences, state machines and dashboards need no separate rendering engines. Open View source in each figure's menu to obtain its JSON or TOML, and export the current state as SVG.

## State machine

Activate the next enabled state: idle → running → done → idle. A hidden `tabs` control stores state; three actions enforce valid transitions, while `pressed` indicates the current state. This is a finite state machine composed from ordinary nodes and edges, not a built-in state-machine processor.

```diagram cvis
diagram "Task state machine"
{
    control state "State": tabs
    {
        default = "idle";
        visibleWhen = false;
        options = [{ value = "idle"; label = "Idle"; }, { value = "running"; label = "Running"; }, { value = "done"; label = "Done"; }];
    }

    action goIdle "Idle" hidden when (state == "done")
    {
        state = "idle";
    }

    action goRunning "Running" hidden when (state == "idle")
    {
        state = "running";
    }

    action goDone "Done" hidden when (state == "running")
    {
        state = "done";
    }

    idle.bottom -> running.left
    {
        mode = "bezier";
        tone = ((state == "idle") ? "owner" : "neutral");
        style = { strokeOpacity = ((state == "idle") ? 1 : 0.35); };
    }

    running.right -> done.bottom
    {
        mode = "bezier";
        tone = ((state == "running") ? "owner" : "neutral");
        style = { strokeOpacity = ((state == "running") ? 1 : 0.35); };
    }

    done.left -> idle.right
    {
        mode = "straight";
        tone = ((state == "done") ? "owner" : "neutral");
        style = { strokeOpacity = ((state == "done") ? 1 : 0.35); };
    }

    canvas
    {
        width = 510;
        height = 235;

        node idle
        {
            title = "Idle";
            x = 12;
            y = 20;
            width = 130;
            height = 56;
            tone = ((state == "idle") ? "owner" : "neutral");
            style = { fillOpacity = ((state == "idle") ? 0.28 : 0.06); };
            action = "goIdle";
            pressed = (state == "idle");
        }

        node running
        {
            title = "Running";
            x = 190;
            y = 145;
            width = 130;
            height = 56;
            tone = ((state == "running") ? "owner" : "neutral");
            style = { fillOpacity = ((state == "running") ? 0.28 : 0.06); };
            action = "goRunning";
            pressed = (state == "running");
        }

        node done
        {
            title = "Done";
            x = 368;
            y = 20;
            width = 130;
            height = 56;
            tone = ((state == "done") ? "owner" : "neutral");
            style = { fillOpacity = ((state == "done") ? 0.28 : 0.06); };
            action = "goDone";
            pressed = (state == "done");
        }
    }
}
```

## Sequence diagram

Three lifelines represent participants and four directed messages represent exchange order. Select a step or start playback. Transparent rectangles define message ports; explicit coordinate layout keeps connections horizontal. Steps illustrate an authored sequence rather than executing requests. A pulse follows the currently selected directed message on each step change; it starts immediately because the ports do not move.

```diagram cvis
diagram "Request sequence"
{
    control stage "Message": steps
    {
        default = 0;
        options = [{ value = 0; label = "Request"; }, { value = 1; label = "Read"; }, { value = 2; label = "Result"; }, { value = 3; label = "Response"; }];
        playback = { interval = 1000; };
    }

    motion = [{ kind = "flow"; from = concat("msg", stage, "A"); to = concat("msg", stage, "B"); delay = 0; }];

    msg0A.right -> msg0B.left
    {
        mode = "straight";
        gap = 0;
        tone = ((stage == 0) ? "read" : "neutral");
        style = { strokeOpacity = ((stage == 0) ? 1 : 0.32); strokeWidth = ((stage == 0) ? 2.5 : 1.2); dashed = false; };
    }

    msg1A.right -> msg1B.left
    {
        mode = "straight";
        gap = 0;
        tone = ((stage == 1) ? "read" : "neutral");
        style = { strokeOpacity = ((stage == 1) ? 1 : 0.32); strokeWidth = ((stage == 1) ? 2.5 : 1.2); dashed = false; };
    }

    msg2A.left -> msg2B.right
    {
        mode = "straight";
        gap = 0;
        tone = ((stage == 2) ? "read" : "neutral");
        style = { strokeOpacity = ((stage == 2) ? 1 : 0.32); strokeWidth = ((stage == 2) ? 2.5 : 1.2); dashed = true; };
    }

    msg3A.left -> msg3B.right
    {
        mode = "straight";
        gap = 0;
        tone = ((stage == 3) ? "read" : "neutral");
        style = { strokeOpacity = ((stage == 3) ? 1 : 0.32); strokeWidth = ((stage == 3) ? 2.5 : 1.2); dashed = true; };
    }

    canvas
    {
        width = 540;
        height = 320;

        node
        {
            title = "Client";
            x = 14;
            y = 8;
            width = 120;
            height = 44;
        }

        line
        {
            x = 74;
            y = 52;
            points = [{ x = 0; y = 0; }, { x = 0; y = 256; }];
            style = { dashed = true; strokeOpacity = 0.4; };
        }

        node
        {
            title = "Service";
            x = 210;
            y = 8;
            width = 120;
            height = 44;
        }

        line
        {
            x = 270;
            y = 52;
            points = [{ x = 0; y = 0; }, { x = 0; y = 256; }];
            style = { dashed = true; strokeOpacity = 0.4; };
        }

        node
        {
            title = "Storage";
            x = 406;
            y = 8;
            width = 120;
            height = 44;
        }

        line
        {
            x = 466;
            y = 52;
            points = [{ x = 0; y = 0; }, { x = 0; y = 256; }];
            style = { dashed = true; strokeOpacity = 0.4; };
        }

        rect msg0A
        {
            x = 70;
            y = 86;
            width = 8;
            height = 8;
            style = { fillOpacity = 0; strokeWidth = 0; };
        }

        rect msg0B
        {
            x = 266;
            y = 86;
            width = 8;
            height = 8;
            style = { fillOpacity = 0; strokeWidth = 0; };
        }

        text
        {
            x = 107;
            y = 64;
            width = 130;
            text = "Get()";
            style = { fontSize = 12; };
        }

        rect msg1A
        {
            x = 266;
            y = 148;
            width = 8;
            height = 8;
            style = { fillOpacity = 0; strokeWidth = 0; };
        }

        rect msg1B
        {
            x = 462;
            y = 148;
            width = 8;
            height = 8;
            style = { fillOpacity = 0; strokeWidth = 0; };
        }

        text
        {
            x = 303;
            y = 126;
            width = 130;
            text = "Read()";
            style = { fontSize = 12; };
        }

        rect msg2A
        {
            x = 462;
            y = 210;
            width = 8;
            height = 8;
            style = { fillOpacity = 0; strokeWidth = 0; };
        }

        rect msg2B
        {
            x = 266;
            y = 210;
            width = 8;
            height = 8;
            style = { fillOpacity = 0; strokeWidth = 0; };
        }

        text
        {
            x = 303;
            y = 188;
            width = 130;
            text = "Data";
            style = { fontSize = 12; };
        }

        rect msg3A
        {
            x = 266;
            y = 272;
            width = 8;
            height = 8;
            style = { fillOpacity = 0; strokeWidth = 0; };
        }

        rect msg3B
        {
            x = 70;
            y = 272;
            width = 8;
            height = 8;
            style = { fillOpacity = 0; strokeWidth = 0; };
        }

        text
        {
            x = 107;
            y = 250;
            width = 130;
            text = "OK";
            style = { fontSize = 12; };
        }
    }
}
```

## Synchronized dashboard

Change buffer occupancy. The two charts use the same `used` definition and `shared.scope`; the second synchronizes even though its own slider is hidden. Each export contains the current state of its figure.

```diagram cvis
diagram "Buffer usage, KiB"
{
    control used "Used, KiB": slider
    {
        min = 0;
        max = 100;
        default = 40;
    }

    shared = { scope = "gallery-buffer"; controls = ["used"]; };

    chart donut
    {
        id = "gallery-buffer";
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

```diagram cvis
diagram "Buffer capacity, KiB"
{
    control used "Used, KiB": slider
    {
        min = 0;
        max = 100;
        default = 40;
        visibleWhen = false;
    }

    shared = { scope = "gallery-buffer"; controls = ["used"]; };

    chart bar
    {
        id = "gallery-capacity";
        xValues = ["Used","Free"];
        yDomain = [0, 100];

        series capacitySeries "Capacity"
        {
            values = [used, 100 - used];
            style = { fill = "#2563EB"; };
        }
    }
}
```

## Illustrated palette

An image, color swatches, labels and inspection are composed from ordinary containers. Colors are author-selected for the example; there is no automatic palette extraction.

```diagram cvis
diagram "Illustrated color palette"
{
    group
    {
        width = 540;
        title = "Forest palette";

        image
        {
            src = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAgCAIAAADbtmxLAAABEElEQVR42u3XvQ6CMBAA4PbiW7j5MgbewrAaV2Pi7m5cjW+hz8FsdHPxIYwDCalwvV6P/g12Agq9L9crBX1/f1RJDVRh7Q9ytVmySPPnqj9+LS4BMrQ+7oJoxqcSUKeRmdDwNpN3DfmaiGSgXRB7ssKvsrEmqg9kuYlnkr+HmCZihaNdMCUkx1Q1NRrYBoWohVw1NWoi0qbR3d5Lc9ocCE3fbudror0M1Q806BUuSDBZg0dssTkmCF46dFSn6aeGJmoebcu8k6inYN9DfA2dJwiSHi8NbYIsGkdR59KgSYJkdcM06eV+m32mzEWnZT+KzNeuwAQlaMwxoQSNObLHlMWjSFZZGg0XlEzDAqXUKKW+tC11xIRjtkYAAAAASUVORK5CYII=";
            alt = "Forest landscape";
            width = 420;
            height = 150;
            fit = "cover";
        }

        row
        {
            gap = 8;

            column
            {
                gap = 6;

                rect swatch0
                {
                    width = 100;
                    height = 42;
                    style = { fill = "#DCE8E5"; fillOpacity = 1; strokeWidth = 0; };
                    description = "#DCE8E5";
                }

                text
                {
                    text = "#DCE8E5";
                    width = 100;
                    style = { fontSize = 12; };
                }
            }

            column
            {
                gap = 6;

                rect swatch1
                {
                    width = 100;
                    height = 42;
                    style = { fill = "#91B5A0"; fillOpacity = 1; strokeWidth = 0; };
                    description = "#91B5A0";
                }

                text
                {
                    text = "#91B5A0";
                    width = 100;
                    style = { fontSize = 12; };
                }
            }

            column
            {
                gap = 6;

                rect swatch2
                {
                    width = 100;
                    height = 42;
                    style = { fill = "#477C77"; fillOpacity = 1; strokeWidth = 0; };
                    description = "#477C77";
                }

                text
                {
                    text = "#477C77";
                    width = 100;
                    style = { fontSize = 12; };
                }
            }

            column
            {
                gap = 6;

                rect swatch3
                {
                    width = 100;
                    height = 42;
                    style = { fill = "#244D48"; fillOpacity = 1; strokeWidth = 0; };
                    description = "#244D48";
                }

                text
                {
                    text = "#244D48";
                    width = 100;
                    style = { fontSize = 12; };
                }
            }
        }
    }
}
```

## UML-like relationship diagram

Contracts and dependencies can be expressed with nodes, code labels and directed links. This is a conceptual example, not a description of existing Cvolo types or a UML parser.

```diagram cvis
diagram "Type relationship (conceptual)"
{
    canvas(width: 530, height: 240)
    {
        node repository "Repository"(x: 12, y: 12, width: 180, height: 90)
        {
            code = "Load(id)";
        }

        node storage "Storage"(x: 330, y: 12, width: 180, height: 90)
        {
            code = "Read(key)";
        }

        node cache "Cache"(x: 330, y: 138, width: 180, height: 90)
        {
            code = "TryGet(key)";
        }

        repository.right -> storage.left
        {
            mode = "straight";
            label = "uses";
        }

        repository.bottom -> cache.left
        {
            mode = "bezier";
            tone = "read";
        }
    }
}
```

## Network of overlapping interests

Free placement of cards retains the reference topology. Select a participant to emphasize their connections, or click a card to inspect its neighbors. Coordinates, ports and directions are explicit.

```diagram cvis
diagram "Network of overlapping interests"
{
    control focus "Highlight connections": select
    {
        default = "all";
        options = [{ value = "all"; label = "All participants"; }, { value = "victor"; label = "Victor"; }, { value = "dorian"; label = "Dorian"; }, { value = "miriam"; label = "Miriam"; }, { value = "clara"; label = "Clara"; }, { value = "elias"; label = "Elias"; }, { value = "leoni"; label = "Leoni"; }, { value = "camille"; label = "Camille"; }, { value = "noa"; label = "Noa"; }, { value = "celine"; label = "Celine"; }, { value = "roman"; label = "Roman"; }];
    }

    victor.right -> dorian.left
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "victor") || (focus == "dorian"))) ? 0.92 : 0.15); strokeWidth = (((focus == "victor") || (focus == "dorian")) ? 2.8 : 1.6); };
    }

    victor.bottom -> miriam.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "victor") || (focus == "miriam"))) ? 0.92 : 0.15); strokeWidth = (((focus == "victor") || (focus == "miriam")) ? 2.8 : 1.6); };
    }

    victor.bottom -> clara.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "victor") || (focus == "clara"))) ? 0.92 : 0.15); strokeWidth = (((focus == "victor") || (focus == "clara")) ? 2.8 : 1.6); };
    }

    dorian.bottom -> elias.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "dorian") || (focus == "elias"))) ? 0.92 : 0.15); strokeWidth = (((focus == "dorian") || (focus == "elias")) ? 2.8 : 1.6); };
    }

    miriam.bottom -> leoni.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "miriam") || (focus == "leoni"))) ? 0.92 : 0.15); strokeWidth = (((focus == "miriam") || (focus == "leoni")) ? 2.8 : 1.6); };
    }

    elias.bottom -> camille.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "elias") || (focus == "camille"))) ? 0.92 : 0.15); strokeWidth = (((focus == "elias") || (focus == "camille")) ? 2.8 : 1.6); };
    }

    leoni.bottom -> noa.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "leoni") || (focus == "noa"))) ? 0.92 : 0.15); strokeWidth = (((focus == "leoni") || (focus == "noa")) ? 2.8 : 1.6); };
    }

    noa.bottom -> roman.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "noa") || (focus == "roman"))) ? 0.92 : 0.15); strokeWidth = (((focus == "noa") || (focus == "roman")) ? 2.8 : 1.6); };
    }

    leoni.right -> celine.left
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "leoni") || (focus == "celine"))) ? 0.92 : 0.15); strokeWidth = (((focus == "leoni") || (focus == "celine")) ? 2.8 : 1.6); };
    }

    camille.bottom -> celine.right
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = (((focus == "all") || ((focus == "camille") || (focus == "celine"))) ? 0.92 : 0.15); strokeWidth = (((focus == "camille") || (focus == "celine")) ? 2.8 : 1.6); };
    }

    column
    {
        canvas
        {
            width = 552;
            height = 424;

            node victor
            {
                title = "Victor";
                description = "Connected to: Dorian, Miriam, Clara";
                x = 82;
                y = 12;
                width = 120;
                height = 44;
                style = { stroke = "#5893B0"; fill = "#5893B0"; fillOpacity = ((focus == "victor") ? 0.3 : 0.12); strokeWidth = ((focus == "victor") ? 2.8 : 1.5); radius = 9; };
            }

            node dorian
            {
                title = "Dorian";
                description = "Connected to: Victor, Elias";
                x = 342;
                y = 12;
                width = 120;
                height = 44;
                style = { stroke = "#BA945B"; fill = "#BA945B"; fillOpacity = ((focus == "dorian") ? 0.3 : 0.12); strokeWidth = ((focus == "dorian") ? 2.8 : 1.5); radius = 9; };
            }

            node miriam
            {
                title = "Miriam";
                description = "Connected to: Victor, Leoni";
                x = 8;
                y = 98;
                width = 120;
                height = 44;
                style = { stroke = "#6A9D89"; fill = "#6A9D89"; fillOpacity = ((focus == "miriam") ? 0.3 : 0.12); strokeWidth = ((focus == "miriam") ? 2.8 : 1.5); radius = 9; };
            }

            node clara
            {
                title = "Clara";
                description = "Connected to: Victor";
                x = 180;
                y = 98;
                width = 120;
                height = 44;
                style = { stroke = "#6A9D89"; fill = "#6A9D89"; fillOpacity = ((focus == "clara") ? 0.3 : 0.12); strokeWidth = ((focus == "clara") ? 2.8 : 1.5); radius = 9; };
            }

            node elias
            {
                title = "Elias";
                description = "Connected to: Dorian, Camille";
                x = 424;
                y = 98;
                width = 120;
                height = 44;
                style = { stroke = "#6A9D89"; fill = "#6A9D89"; fillOpacity = ((focus == "elias") ? 0.3 : 0.12); strokeWidth = ((focus == "elias") ? 2.8 : 1.5); radius = 9; };
            }

            node leoni
            {
                title = "Leoni";
                description = "Connected to: Miriam, Noa, Celine";
                x = 8;
                y = 188;
                width = 120;
                height = 44;
                style = { stroke = "#5893B0"; fill = "#5893B0"; fillOpacity = ((focus == "leoni") ? 0.3 : 0.12); strokeWidth = ((focus == "leoni") ? 2.8 : 1.5); radius = 9; };
            }

            node camille
            {
                title = "Camille";
                description = "Connected to: Elias, Celine";
                x = 424;
                y = 188;
                width = 120;
                height = 44;
                style = { stroke = "#6A9D89"; fill = "#6A9D89"; fillOpacity = ((focus == "camille") ? 0.3 : 0.12); strokeWidth = ((focus == "camille") ? 2.8 : 1.5); radius = 9; };
            }

            node noa
            {
                title = "Noa";
                description = "Connected to: Leoni, Roman";
                x = 8;
                y = 278;
                width = 120;
                height = 44;
                style = { stroke = "#9587B7"; fill = "#9587B7"; fillOpacity = ((focus == "noa") ? 0.3 : 0.12); strokeWidth = ((focus == "noa") ? 2.8 : 1.5); radius = 9; };
            }

            node celine
            {
                title = "Celine";
                description = "Connected to: Leoni, Camille";
                x = 216;
                y = 278;
                width = 120;
                height = 44;
                style = { stroke = "#9587B7"; fill = "#9587B7"; fillOpacity = ((focus == "celine") ? 0.3 : 0.12); strokeWidth = ((focus == "celine") ? 2.8 : 1.5); radius = 9; };
            }

            node roman
            {
                title = "Roman";
                description = "Connected to: Noa";
                x = 8;
                y = 368;
                width = 120;
                height = 44;
                style = { stroke = "#9587B7"; fill = "#9587B7"; fillOpacity = ((focus == "roman") ? 0.3 : 0.12); strokeWidth = ((focus == "roman") ? 2.8 : 1.5); radius = 9; };
            }
        }

        text "Arrow directions are illustrative; they demonstrate connection geometry rather than asserting causality.";
    }
}
```

## Scientific and cultural community

Circles and separate text labels share a coordinate canvas. Color denotes category and the outer curved connection uses `bezier`. Select a circle to inspect its neighbors.

```diagram cvis
diagram "Scientific and cultural community"
{
    victor.right -> dorian.left
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    victor.left -> clara.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    victor.bottom -> miriam.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    clara.bottom -> adelaide.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    miriam.bottom -> leoni.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    leoni.left -> noa.right
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    noa.bottom -> roman.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    leoni.right -> celine.left
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    dorian.right -> elias.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    elias.bottom -> celine.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    celine.bottom -> camille.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    elias.right -> camille.right
    {
        mode = "bezier";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    column
    {
        canvas
        {
            width = 560;
            height = 510;

            circle victor
            {
                title = "Victor";
                description = "Connected to: Dorian, Clara, Miriam";
                x = 156;
                y = 18;
                width = 20;
                style = { fill = "#9587B7"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Victor";
                x = 110;
                y = 0;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle dorian
            {
                title = "Dorian";
                description = "Connected to: Victor, Elias";
                x = 380;
                y = 18;
                width = 20;
                style = { fill = "#9587B7"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Dorian";
                x = 334;
                y = 0;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle clara
            {
                title = "Clara";
                description = "Connected to: Victor, Adelaide";
                x = 44;
                y = 95;
                width = 20;
                style = { fill = "#9587B7"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Clara";
                x = 70;
                y = 91;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle miriam
            {
                title = "Miriam";
                description = "Connected to: Victor, Leoni";
                x = 268;
                y = 95;
                width = 20;
                style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Miriam";
                x = 294;
                y = 91;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle elias
            {
                title = "Elias";
                description = "Connected to: Dorian, Celine, Camille";
                x = 490;
                y = 95;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Elias";
                x = 448;
                y = 73;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle noa
            {
                title = "Noa";
                description = "Connected to: Leoni, Roman";
                x = 104;
                y = 222;
                width = 20;
                style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Noa";
                x = 56;
                y = 204;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle leoni
            {
                title = "Leoni";
                description = "Connected to: Miriam, Noa, Celine";
                x = 276;
                y = 222;
                width = 20;
                style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Leoni";
                x = 230;
                y = 204;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle celine
            {
                title = "Celine";
                description = "Connected to: Leoni, Elias, Camille";
                x = 460;
                y = 235;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Celine";
                x = 350;
                y = 255;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle roman
            {
                title = "Roman";
                description = "Connected to: Noa";
                x = 96;
                y = 344;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Roman";
                x = 50;
                y = 370;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle camille
            {
                title = "Camille";
                description = "Connected to: Celine, Elias";
                x = 480;
                y = 344;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Camille";
                x = 434;
                y = 370;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle adelaide
            {
                title = "Adelaide";
                description = "Connected to: Clara";
                x = 44;
                y = 420;
                width = 20;
                style = { fill = "#9587B7"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Adelaide";
                x = 0;
                y = 446;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle
            {
                x = 12;
                y = 485;
                width = 10;
                style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Science";
                x = 26;
                y = 480;
                width = 108;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
            }

            circle
            {
                x = 148;
                y = 485;
                width = 10;
                style = { fill = "#9587B7"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Management";
                x = 162;
                y = 480;
                width = 108;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
            }

            circle
            {
                x = 284;
                y = 485;
                width = 10;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Heritage";
                x = 298;
                y = 480;
                width = 108;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
            }

            circle
            {
                x = 420;
                y = 485;
                width = 10;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Creative";
                x = 434;
                y = 480;
                width = 108;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
            }
        }

        text "Manual node placement, color categories and a curved outer connection.";
    }
}
```

## Independent social circles

Independent subgraphs share a canvas without artificial intergroup edges. The separator and headings are ordinary vector and text elements.

```diagram cvis
diagram "Independent social circles"
{
    esme.bottom -> owen.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    esme.right -> isabel.left
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    isabel.bottom -> julia.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    isabel.right -> martin.left
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    martin.right -> margaret.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    margaret.bottom -> jasper.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    anton.left -> irina.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    anton.right -> dmitry.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    kira.right -> nina.left
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeOpacity = 0.8; strokeWidth = 1.8; };
    }

    column
    {
        canvas
        {
            width = 560;
            height = 468;

            text
            {
                text = "Arts and crafts";
                x = 8;
                y = 4;
                width = 270;
                style = { fontSize = 15; padding = 0; textAlign = "start"; };
            }

            circle esme
            {
                title = "Esme";
                description = "Connected to: Owen, Isabel";
                x = 66;
                y = 60;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Esme";
                x = 20;
                y = 40;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle owen
            {
                title = "Owen";
                description = "Connected to: Esme";
                x = 66;
                y = 190;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Owen";
                x = 20;
                y = 216;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle isabel
            {
                title = "Isabel";
                description = "Connected to: Esme, Julia, Martin";
                x = 230;
                y = 120;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Isabel";
                x = 122;
                y = 151;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle julia
            {
                title = "Julia";
                description = "Connected to: Isabel";
                x = 238;
                y = 222;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Julia";
                x = 192;
                y = 248;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle martin
            {
                title = "Martin";
                description = "Connected to: Isabel, Margaret";
                x = 398;
                y = 60;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Martin";
                x = 352;
                y = 40;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle margaret
            {
                title = "Margaret";
                description = "Connected to: Martin, Jasper";
                x = 480;
                y = 135;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Margaret";
                x = 364;
                y = 149;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle jasper
            {
                title = "Jasper";
                description = "Connected to: Margaret";
                x = 480;
                y = 222;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Jasper";
                x = 434;
                y = 248;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle anton
            {
                title = "Anton";
                description = "Connected to: Irina, Dmitry";
                x = 130;
                y = 330;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Anton";
                x = 84;
                y = 310;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle irina
            {
                title = "Irina";
                description = "Connected to: Anton";
                x = 34;
                y = 410;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Irina";
                x = 0;
                y = 436;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle dmitry
            {
                title = "Dmitry";
                description = "Connected to: Anton";
                x = 226;
                y = 410;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Dmitry";
                x = 180;
                y = 436;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle kira
            {
                title = "Kira";
                description = "Connected to: Nina";
                x = 354;
                y = 370;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Kira";
                x = 308;
                y = 396;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle nina
            {
                title = "Nina";
                description = "Connected to: Kira";
                x = 486;
                y = 370;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Nina";
                x = 440;
                y = 396;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            line
            {
                x = 8;
                y = 282;
                points = [{ x = 0; y = 0; }, { x = 544; y = 0; }];
                style = { strokeOpacity = 0.35; strokeWidth = 1; };
            }

            text
            {
                text = "Yekaterinburg";
                x = 8;
                y = 286;
                width = 245;
                style = { fontSize = 14; padding = 0; textAlign = "start"; };
            }

            text
            {
                text = "Riga";
                x = 308;
                y = 286;
                width = 244;
                style = { fontSize = 14; padding = 0; textAlign = "start"; };
            }
        }

        text "Three groups visible in the reference; no links are added between them.";
    }
}
```

## Frost family

A family tree with shared junctions uses a `canvas`, cards and structured `path` elements. Lines run between frames instead of crossing names. Individual cards support inspection.

```diagram cvis
diagram "Frost family"
{
    column
    {
        canvas
        {
            width = 620;
            height = 344;

            path foundersBranch
            {
                x = 0;
                y = 0;
                commands = [{ op = "M"; x = 236; y = 40; }, { op = "L"; x = 380; y = 40; }, { op = "M"; x = 308; y = 40; }, { op = "L"; x = 308; y = 102; }, { op = "M"; x = 118; y = 132; }, { op = "L"; x = 118; y = 102; }, { op = "L"; x = 502; y = 102; }, { op = "L"; x = 502; y = 132; }];
                style = { stroke = "#8191A3"; strokeWidth = 1.8; strokeOpacity = 0.85; };
            }

            path henryBranch
            {
                x = 0;
                y = 0;
                commands = [{ op = "M"; x = 186; y = 164; }, { op = "L"; x = 242; y = 164; }, { op = "M"; x = 214; y = 164; }, { op = "L"; x = 214; y = 232; }, { op = "M"; x = 128; y = 264; }, { op = "L"; x = 128; y = 232; }, { op = "L"; x = 372; y = 232; }, { op = "L"; x = 372; y = 264; }];
                style = { stroke = "#8191A3"; strokeWidth = 1.8; strokeOpacity = 0.85; };
            }

            node edmund
            {
                title = "Edmund";
                text = "T−99";
                description = "First generation";
                x = 100;
                y = 8;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node beatrice
            {
                title = "Beatrice";
                text = "T−96";
                description = "First generation";
                x = 380;
                y = 8;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node henry
            {
                title = "Henry";
                text = "64 years";
                description = "Second generation";
                x = 50;
                y = 132;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node eleanor
            {
                title = "Eleanor";
                text = "62 years";
                description = "Second generation";
                x = 242;
                y = 132;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node julian
            {
                title = "Julian";
                text = "60 years";
                description = "Second generation";
                x = 434;
                y = 132;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node nicholas
            {
                title = "Nicholas";
                text = "35 years";
                description = "Third generation";
                x = 60;
                y = 264;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node adelaide
            {
                title = "Adelaide";
                text = "31 years";
                description = "Third generation";
                x = 304;
                y = 264;
                width = 136;
                height = 64;
                style = { stroke = "#BA945B"; fill = "#BA945B"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }
        }

        text "Illustrative family tree from the reference. T0 is the notional present; lines represent family relationships, not direction of influence.";
    }
}
```

## Mutual dependency

Opposing arrows follow separate vertical routes using transparent ports (`rect`). Their label remains between the arrows, and the third connection leaves the laboratory at the bottom.

```diagram cvis
diagram "Mutual dependency"
{
    fundOut.bottom -> labIn.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeWidth = 1.8; strokeOpacity = 0.85; };
    }

    labOut.top -> fundIn.bottom
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeWidth = 1.8; strokeOpacity = 0.85; };
    }

    laboratory.bottom -> landlord.top
    {
        mode = "straight";
        gap = 2;
        style = { stroke = "#8191A3"; strokeWidth = 1.8; strokeOpacity = 0.85; };
    }

    column
    {
        canvas
        {
            width = 580;
            height = 378;

            node fund
            {
                title = "Funding organization";
                text = "Requires a laboratory agreement";
                x = 90;
                y = 10;
                width = 400;
                height = 76;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node laboratory
            {
                title = "Laboratory";
                text = "Requires funding";
                x = 90;
                y = 158;
                width = 400;
                height = 76;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node landlord
            {
                title = "Property owner";
                text = "Will not extend the lease for the required term";
                x = 34;
                y = 300;
                width = 512;
                height = 68;
                style = { stroke = "#BA945B"; fill = "#BA945B"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            rect fundOut
            {
                x = 138;
                y = 78;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect labIn
            {
                x = 138;
                y = 158;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect labOut
            {
                x = 434;
                y = 158;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect fundIn
            {
                x = 434;
                y = 78;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            text
            {
                text = "Mutual dependency";
                x = 180;
                y = 108;
                width = 220;
                style = { fontSize = 13; padding = 0; };
            }
        }

        text "Illustrative conditions from the reference: mutual requirements of the fund and laboratory, with a separate lease constraint.";
    }
}
```

## Visual identity across a series

Independent cards connect to a wide central panel through fixed ports. Dashed lines distinguish stages from changeable characteristics; no automatic routing is required.

```diagram cvis
diagram "Visual identity across a series"
{
    edges = [
        { from = "phase0"; to = "continuityIn0"; fromSide = "bottom"; toSide = "top"; mode = "straight"; arrow = false; gap = 2; style = { stroke = "#409D8F"; strokeWidth = 1.6; strokeOpacity = 0.9; dashed = true; }; },
        { from = "continuityOut0"; to = "change0"; fromSide = "bottom"; toSide = "top"; mode = "straight"; arrow = false; gap = 2; style = { stroke = "#8191A3"; strokeWidth = 1.8; strokeOpacity = 0.85; }; },
        { from = "phase1"; to = "continuityIn1"; fromSide = "bottom"; toSide = "top"; mode = "straight"; arrow = false; gap = 2; style = { stroke = "#409D8F"; strokeWidth = 1.6; strokeOpacity = 0.9; dashed = true; }; },
        { from = "continuityOut1"; to = "change1"; fromSide = "bottom"; toSide = "top"; mode = "straight"; arrow = false; gap = 2; style = { stroke = "#8191A3"; strokeWidth = 1.8; strokeOpacity = 0.85; }; },
        { from = "phase2"; to = "continuityIn2"; fromSide = "bottom"; toSide = "top"; mode = "straight"; arrow = false; gap = 2; style = { stroke = "#409D8F"; strokeWidth = 1.6; strokeOpacity = 0.9; dashed = true; }; },
        { from = "continuityOut2"; to = "change2"; fromSide = "bottom"; toSide = "top"; mode = "straight"; arrow = false; gap = 2; style = { stroke = "#8191A3"; strokeWidth = 1.8; strokeOpacity = 0.85; }; },
        { from = "phase3"; to = "continuityIn3"; fromSide = "bottom"; toSide = "top"; mode = "straight"; arrow = false; gap = 2; style = { stroke = "#409D8F"; strokeWidth = 1.6; strokeOpacity = 0.9; dashed = true; }; },
        { from = "continuityOut3"; to = "change3"; fromSide = "bottom"; toSide = "top"; mode = "straight"; arrow = false; gap = 2; style = { stroke = "#8191A3"; strokeWidth = 1.8; strokeOpacity = 0.85; }; }
    ];

    column
    {
        canvas
        {
            width = 906;
            height = 354;

            node phase0
            {
                title = "Stability";
                text = "Familiar setting";
                x = 12;
                y = 10;
                width = 210;
                height = 72;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node phase1
            {
                title = "Transition";
                text = "New places";
                x = 236;
                y = 10;
                width = 210;
                height = 72;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node phase2
            {
                title = "Constraints";
                text = "Different resources";
                x = 460;
                y = 10;
                width = 210;
                height = 72;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node phase3
            {
                title = "New life";
                text = "New conditions";
                x = 684;
                y = 10;
                width = 210;
                height = 72;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node continuity
            {
                title = "Personal continuity";
                text = "Taste · knowledge · interests · relationships";
                x = 12;
                y = 142;
                width = 882;
                height = 72;
                style = { stroke = "#409D8F"; fill = "#409D8F"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node change0
            {
                title = "Property";
                x = 12;
                y = 270;
                width = 210;
                height = 52;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node change1
            {
                title = "Habits";
                x = 236;
                y = 270;
                width = 210;
                height = 52;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node change2
            {
                title = "Environment";
                x = 460;
                y = 270;
                width = 210;
                height = 52;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node change3
            {
                title = "Appearance";
                x = 684;
                y = 270;
                width = 210;
                height = 52;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            rect continuityIn0
            {
                x = 113;
                y = 142;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect continuityOut0
            {
                x = 113;
                y = 206;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect continuityIn1
            {
                x = 337;
                y = 142;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect continuityOut1
            {
                x = 337;
                y = 206;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect continuityIn2
            {
                x = 561;
                y = 142;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect continuityOut2
            {
                x = 561;
                y = 206;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect continuityIn3
            {
                x = 785;
                y = 142;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            rect continuityOut3
            {
                x = 785;
                y = 206;
                width = 8;
                height = 8;
                style = { fillOpacity = 0; strokeWidth = 0; };
            }

            text
            {
                text = "Changeable characteristics";
                x = 12;
                y = 330;
                width = 882;
                style = { fontSize = 13; padding = 0; };
            }
        }

        text "Conceptual model of continuity, not a confirmed sequence of future events.";
    }
}
```

## Adelaide's assets and available funds

Five numeric controls, computed metrics and a proportional stacked strip. Free funds cannot be negative; inconsistent cash is capped at asset value, and zero assets never cause division by zero.

```diagram cvis
diagram "Adelaide's assets and available funds"
{
    control assets "Asset value": number
    {
        min = 0;
        max = 2000000;
        step = 1000;
        default = 1000000;
    }

    control cash "Available cash": number
    {
        min = 0;
        max = 2000000;
        step = 1000;
        default = 120000;
    }

    control obligations "Obligations": number
    {
        min = 0;
        max = 2000000;
        step = 1000;
        default = 35000;
    }

    control reserve "Personal reserve": number
    {
        min = 0;
        max = 2000000;
        step = 1000;
        default = 45000;
    }

    control project "Project cost": number
    {
        min = 0;
        max = 2000000;
        step = 1000;
        default = 65000;
    }

    val available = min(assets, cash);
    val committed = (obligations + reserve);
    val reserved = min(available, committed);
    val free = max(0, (available - committed));
    val shortfall = max(0, (project - free));
    val other = (assets - available);
    val freeWidth = ((assets > 0) ? (520 * (free / assets)) : 0);
    val reservedWidth = ((assets > 0) ? (520 * (reserved / assets)) : 0);
    val otherWidth = ((assets > 0) ? max(0, (520 - (freeWidth + reservedWidth))) : 0);

    action resetValues "Reset values"
    {
        reset assets;
        reset cash;
        reset obligations;
        reset reserve;
        reset project;
    }

    column
    {
        gap = 8;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "free"; title = "Free funds"; code = formatNumber(free, 0); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }, { kind = "metric"; id = "shortfall"; title = "Funding shortfall"; code = formatNumber(shortfall, 0); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; textColor = ((shortfall > 0) ? "#D85858" : "#459879"); }; }]; },
            { kind = "canvas"; width = 520; height = 48; children = [{ kind = "polygon"; id = "free-share"; x = 0; y = 6; points = [{ x = 0; y = 0; }, { x = freeWidth; y = 0; }, { x = freeWidth; y = 12; }, { x = 0; y = 12; }]; style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; }; description = concat("Free: ", formatNumber(free, 0)); }, { kind = "polygon"; id = "reserved-share"; x = freeWidth; y = 6; points = [{ x = 0; y = 0; }, { x = reservedWidth; y = 0; }, { x = reservedWidth; y = 12; }, { x = 0; y = 12; }]; style = { fill = "#B2945E"; fillOpacity = 1; strokeWidth = 0; }; description = concat("Reserved: ", formatNumber(reserved, 0)); }, { kind = "polygon"; id = "other-share"; x = (freeWidth + reservedWidth); y = 6; points = [{ x = 0; y = 0; }, { x = otherWidth; y = 0; }, { x = otherWidth; y = 12; }, { x = 0; y = 12; }]; style = { fill = "#959BA5"; fillOpacity = 1; strokeWidth = 0; }; description = concat("Other assets: ", formatNumber(other, 0)); }, { kind = "rect"; x = 0; y = 29; width = 10; height = 10; style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; }; }, { kind = "text"; text = "Free"; width = 150; style = { fontSize = 12; padding = 0; textAlign = "start"; }; x = 16; y = 25; }, { kind = "rect"; x = 156; y = 29; width = 10; height = 10; style = { fill = "#B2945E"; fillOpacity = 1; strokeWidth = 0; }; }, { kind = "text"; text = "Reserved"; width = 178; style = { fontSize = 12; padding = 0; textAlign = "start"; }; x = 172; y = 25; }, { kind = "rect"; x = 348; y = 29; width = 10; height = 10; style = { fill = "#959BA5"; fillOpacity = 1; strokeWidth = 0; }; }, { kind = "text"; text = "Other assets"; width = 150; style = { fontSize = 12; padding = 0; textAlign = "start"; }; x = 364; y = 25; }]; },
            { kind = "text"; text = ((cash > assets) ? "Cash exceeds assets: the model uses only the asset value." : ((committed > available) ? "Obligations and reserve exceed available cash." : ((shortfall > 0) ? "The project requires additional funds." : "Free funds cover the project."))); width = 520; style = { fontSize = 13; padding = 0; textAlign = "start"; }; },
            { kind = "text"; text = "Illustrative monetary model. Asset value is not the same as freely available cash."; }
        ];
    }
}
```

## Esme Clark's week

Six segments total exactly 168 hours. The slider divides creative time while preserving its 18-hour total.

```diagram cvis
diagram "Esme Clark's week"
{
    slider bookHours = 10 in 0..18 step 1;

    column
    {
        column
        {
            gap = 8;

            canvas
            {
                width = 520;
                height = 208;

                polygon hours0
                {
                    x = 0;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 173.33333333333334; y = 0; }, { x = 173.33333333333334; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#8595AE"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Sleep", ": ", 56, " h");
                }

                polygon hours1
                {
                    x = 173.33333333333334;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 117.61904761904762; y = 0; }, { x = 117.61904761904762; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#B2945E"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Paid work", ": ", 38, " h");
                }

                polygon hours2
                {
                    x = 290.95238095238096;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 21.666666666666668; y = 0; }, { x = 21.666666666666668; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#959BA5"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Travel", ": ", 7, " h");
                }

                polygon hours3
                {
                    x = 312.6190476190476;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 77.38095238095238; y = 0; }, { x = 77.38095238095238; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#A58CB6"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Household and duties", ": ", 25, " h");
                }

                polygon hours4
                {
                    x = 390;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 74.28571428571429; y = 0; }, { x = 74.28571428571429; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Leisure and meetings", ": ", 24, " h");
                }

                polygon hours5
                {
                    x = 464.2857142857143;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 55.714285714285715; y = 0; }, { x = 55.714285714285715; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Creative work and commissions", ": ", 18, " h");
                }

                circle
                {
                    x = 1;
                    y = 25;
                    width = 10;
                    style = { fill = "#8595AE"; fillOpacity = 1; strokeWidth = 0; };
                }

                text
                {
                    text = "Sleep";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 20;
                }

                text
                {
                    text = "56 h";
                    width = 70;
                    style = { fontSize = 13; padding = 0; textAlign = "end"; };
                    x = 448;
                    y = 20;
                }

                circle
                {
                    x = 1;
                    y = 55;
                    width = 10;
                    style = { fill = "#B2945E"; fillOpacity = 1; strokeWidth = 0; };
                }

                text
                {
                    text = "Paid work";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 50;
                }

                text
                {
                    text = "38 h";
                    width = 70;
                    style = { fontSize = 13; padding = 0; textAlign = "end"; };
                    x = 448;
                    y = 50;
                }

                circle
                {
                    x = 1;
                    y = 85;
                    width = 10;
                    style = { fill = "#959BA5"; fillOpacity = 1; strokeWidth = 0; };
                }

                text
                {
                    text = "Travel";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 80;
                }

                text
                {
                    text = "7 h";
                    width = 70;
                    style = { fontSize = 13; padding = 0; textAlign = "end"; };
                    x = 448;
                    y = 80;
                }

                circle
                {
                    x = 1;
                    y = 115;
                    width = 10;
                    style = { fill = "#A58CB6"; fillOpacity = 1; strokeWidth = 0; };
                }

                text
                {
                    text = "Household and duties";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 110;
                }

                text
                {
                    text = "25 h";
                    width = 70;
                    style = { fontSize = 13; padding = 0; textAlign = "end"; };
                    x = 448;
                    y = 110;
                }

                circle
                {
                    x = 1;
                    y = 145;
                    width = 10;
                    style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
                }

                text
                {
                    text = "Leisure and meetings";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 140;
                }

                text
                {
                    text = "24 h";
                    width = 70;
                    style = { fontSize = 13; padding = 0; textAlign = "end"; };
                    x = 448;
                    y = 140;
                }

                circle
                {
                    x = 1;
                    y = 175;
                    width = 10;
                    style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
                }

                text
                {
                    text = "Creative work and commissions";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 170;
                }

                text
                {
                    text = "18 h";
                    width = 70;
                    style = { fontSize = 13; padding = 0; textAlign = "end"; };
                    x = 448;
                    y = 170;
                }
            }

            row
            {
                gap = 12;

                metric ownBook
                {
                    title = "Own book";
                    code = concat(formatNumber(bookHours, 0), " h");
                    width = 248;
                    style = { fontSize = 14; valueSize = 24; padding = 8; };
                }

                metric commissions
                {
                    title = "Commissions";
                    code = concat(formatNumber((18 - bookHours), 0), " h");
                    width = 248;
                    style = { fontSize = 14; valueSize = 24; padding = 8; };
                }
            }
        }

        text "168 hours in a week. The slider divides the remaining 18 hours without changing the total time budget.";
    }
}
```

## Interactive chronology

A single slider recomputes nine relative dates as T0 minus an offset. Three historical events remain fixed.

```diagram cvis
diagram "Interactive chronology"
{
    slider year = 2034 in 2020..2040 step 1;

    column
    {
        canvas
        {
            width = 590;
            height = 555;

            text
            {
                text = "Birth of George Bell";
                width = 475;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 4;
            }

            text
            {
                text = "T−116";
                width = 475;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
                x = 4;
                y = 23;
            }

            text dateGeorge
            {
                title = formatNumber((year - 116), 0);
                x = 490;
                y = 4;
                width = 96;
                style = { fontSize = 16; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "Predecessor school of Aster University";
                width = 475;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 49;
            }

            text
            {
                text = "T−96";
                width = 475;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
                x = 4;
                y = 68;
            }

            text dateSchool
            {
                title = formatNumber((year - 96), 0);
                x = 490;
                y = 49;
                width = 96;
                style = { fontSize = 16; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "Frost family founders begin life together";
                width = 475;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 94;
            }

            text
            {
                text = "T−70";
                width = 475;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
                x = 4;
                y = 113;
            }

            text dateFounders
            {
                title = formatNumber((year - 70), 0);
                x = 490;
                y = 94;
                width = 96;
                style = { fontSize = 16; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "Elias's research paper";
                width = 475;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 139;
            }

            text
            {
                text = "T−30";
                width = 475;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
                x = 4;
                y = 158;
            }

            text datePaper
            {
                title = formatNumber((year - 30), 0);
                x = 490;
                y = 139;
                width = 96;
                style = { fontSize = 16; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "Meridian Research Forum";
                width = 475;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 184;
            }

            text
            {
                text = "T−28";
                width = 475;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
                x = 4;
                y = 203;
            }

            text dateForum
            {
                title = formatNumber((year - 28), 0);
                x = 490;
                y = 184;
                width = 96;
                style = { fontSize = 16; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "Victor and Dorian meet";
                width = 475;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 229;
            }

            text
            {
                text = "T−20";
                width = 475;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
                x = 4;
                y = 248;
            }

            text dateMeeting
            {
                title = formatNumber((year - 20), 0);
                x = 490;
                y = 229;
                width = 96;
                style = { fontSize = 16; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "Margaret's inheritance";
                width = 475;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 274;
            }

            text
            {
                text = "T−17";
                width = 475;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
                x = 4;
                y = 293;
            }

            text dateInheritance
            {
                title = formatNumber((year - 17), 0);
                x = 490;
                y = 274;
                width = 96;
                style = { fontSize = 16; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "Vale Institute";
                width = 475;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 319;
            }

            text
            {
                text = "T−14";
                width = 475;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
                x = 4;
                y = 338;
            }

            text dateInstitute
            {
                title = formatNumber((year - 14), 0);
                x = 490;
                y = 319;
                width = 96;
                style = { fontSize = 16; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "Clara and Adelaide meet";
                width = 475;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 364;
            }

            text
            {
                text = "T−8";
                width = 475;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
                x = 4;
                y = 383;
            }

            text dateFriends
            {
                title = formatNumber((year - 8), 0);
                x = 490;
                y = 364;
                width = 96;
                style = { fontSize = 16; padding = 0; textAlign = "end"; };
            }

            line
            {
                x = 4;
                y = 412;
                points = [{ x = 0; y = 0; }, { x = 582; y = 0; }];
                style = { strokeOpacity = 0.4; strokeWidth = 1; };
            }

            text
            {
                text = "Historical dates do not change.";
                width = 582;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 425;
            }

            text
            {
                text = "Human Genome Project";
                width = 430;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 455;
            }

            text history0
            {
                title = "2003";
                width = 135;
                x = 451;
                y = 455;
                style = { fontSize = 14; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "Financial crisis";
                width = 430;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 483;
            }

            text history1
            {
                title = "2007–2009";
                width = 135;
                x = 451;
                y = 483;
                style = { fontSize = 14; padding = 0; textAlign = "end"; };
            }

            text
            {
                text = "COVID-19: WHO pandemic characterization";
                width = 430;
                style = { fontSize = 13; padding = 0; textAlign = "start"; };
                x = 4;
                y = 511;
            }

            text history2
            {
                title = "2020";
                width = 135;
                x = 451;
                y = 511;
                style = { fontSize = 14; padding = 0; textAlign = "end"; };
            }
        }

        text "The notional T0 changes relative dates only. Historical dates remain fixed.";
    }
}
```

## Comparing independent measurements

Compute the absolute difference, combined uncertainty, normalized difference and k = 2 threshold. `digits` retains a specified number of decimal places. The formula uses a `math` element with LaTeX syntax.

```diagram cvis
diagram "Comparing independent measurements"
{
    control a "Measurement A, mm": number
    {
        min = 0;
        max = 1000;
        step = 0.01;
        default = 100.12;
    }

    control b "Measurement B, mm": number
    {
        min = 0;
        max = 1000;
        step = 0.01;
        default = 100.29;
    }

    control ua "Uncertainty A, mm": number
    {
        min = 0;
        max = 10;
        step = 0.01;
        default = 0.08;
    }

    control ub "Uncertainty B, mm": number
    {
        min = 0;
        max = 10;
        step = 0.01;
        default = 0.1;
    }

    val delta = abs((a - b));
    val combined = sqrt((pow(ua, 2) + pow(ub, 2)));
    val limit = (2 * combined);

    action resetValues "Reset values"
    {
        reset a;
        reset b;
        reset ua;
        reset ub;
    }

    column
    {
        gap = 8;
        children = [
            { kind = "math"; width = 520; style = { fontSize = 18; padding = 8; }; latex = "u_d = \\sqrt{u_A^2+u_B^2}"; },
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "difference"; title = "Measurement difference"; code = concat(formatNumber(delta, 4), " mm"); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }, { kind = "metric"; id = "uncertainty"; title = "Combined uncertainty"; code = concat(formatNumber(combined, 4), " mm"); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }]; },
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "normalized"; title = "Normalized difference"; code = ((combined > 0) ? formatNumber((delta / combined), 3) : "—"); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }, { kind = "metric"; id = "boundary"; title = "Comparison threshold (k = 2)"; code = concat(formatNumber(limit, 4), " mm"); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }]; },
            { kind = "text"; text = ((combined == 0) ? "Normalized difference is undefined for zero uncertainty." : ((delta <= limit) ? "The difference does not exceed the comparison threshold." : "The difference exceeds the comparison threshold.")); width = 520; style = { fontSize = 13; padding = 0; textAlign = "start"; }; },
            { kind = "text"; text = "The model assumes independent uncertainties and measurement of the same quantity. It does not establish object authenticity."; }
        ];
    }
}
```

## Four independent chronologies

The built-in `timeline` renders intervals on a common numeric axis. Years are illustrative positions, not established dates.

```diagram cvis
diagram "Four independent chronologies"
{
    column
    {
        chart timeline histories
        {
            width = 600;
            height = 280;
            xDomain = [1500, 2026];

            interval history0 "Family"
            {
                start = 1500;
                end = 2026;
                style = { fill = "#B2945E"; stroke = "#B2945E"; };
            }

            interval history1 "Capital"
            {
                start = 1600;
                end = 2026;
                style = { fill = "#6A9D89"; stroke = "#6A9D89"; };
            }

            interval history2 "Vertex"
            {
                start = 1720;
                end = 2026;
                style = { fill = "#A58CB6"; stroke = "#A58CB6"; };
            }

            interval history3 "Halyard"
            {
                start = 1900;
                end = 2026;
                style = { fill = "#5893B0"; stroke = "#5893B0"; };
            }
        }

        text "Illustrative numeric interval coordinates, not canonical dates.";
    }
}
```

## Rivals exchange roles

`interpolation: "smooth"` builds a smoothed curve through original samples without exceeding local endpoint bounds. Markers remain at the original values.

```diagram cvis
diagram "Rivals exchange roles"
{
    column
    {
        chart line rivals
        {
            width = 600;
            height = 300;
            xValues = ["Book I", "I → II", "Book II", "II → III", "Book III"];
            yDomain = [0, 10];
            interpolation = "smooth";

            series victor "Victor"
            {
                values = [1, 2, 5, 8, 9];
                style = { stroke = "#5893B0"; strokeWidth = 3; };
            }

            series dorian "Dorian"
            {
                values = [9, 8, 5, 2, 1];
                style = { stroke = "#B2945E"; strokeWidth = 3; };
            }
        }

        text "Conceptual model, not a numerical psychological assessment.";
    }
}
```

## Arc of perceived control

The same mode supports `area`. Change the last sample to update the filled contour with existing vertex animation.

```diagram cvis
diagram "Arc of perceived control"
{
    control recovery "New goal": slider
    {
        min = 3;
        max = 9;
        default = 6;
    }

    column
    {
        chart area controlArc
        {
            width = 600;
            height = 300;
            xValues = ["Preparation", "Control", "Loss", "New goal"];
            yDomain = [0, 10];
            interpolation = "smooth";

            series controlSeries "Perceived control"
            {
                values = [4, 9, 1, recovery];
                style = { stroke = "#5893B0"; fill = "#5893B0"; fillOpacity = 0.14; strokeWidth = 3; };
            }
        }

        text "Illustrative literary model, not a psychological measurement.";
    }
}
```

## Simple pendulum physics

Bob coordinates use `sin` and `cos` with length, time and period. `playbackRate = 1` advances time on browser frames without discrete-state transitions; the rod and bob share the same angle. The source uses TOML with named expressions in `[data]`.

```diagram toml
title = "Simple pendulum physics"
caption = "Small-angle model, g = 9.81 m/s². Time advances continuously up to 60 s; pause or seek at any moment. Changing the length recomputes the trajectory of the new model."
[[controls]]
kind = "slider"
id = "length"
label = "Length of pendulum B, m"
min = 0.25
max = 1.5
step = 0.05
default = 1

[[controls]]
kind = "slider"
id = "time"
label = "Model time, s"
min = 0
max = 60
step = 0.001
default = 0
playbackRate = 1

[[actions]]
id = "reset"
label = "Reset"
updates = [{ target = "length", op = "reset" }, { target = "time", op = "reset" }]

[data]
tau = 6.283185307179586
g = 9.81
lengthA = 0.25
lengthB = { "$var" = "length" }
rodA = 36.25
rodB = { "$op" = "mul", args = [145, { "$ref" = "lengthB" }] }
periodA = { "$op" = "mul", args = [{ "$ref" = "tau" }, { "$op" = "sqrt", args = [{ "$op" = "div", args = [{ "$ref" = "lengthA" }, { "$ref" = "g" }] }] }] }
angleA = { "$op" = "mul", args = [0.22, { "$op" = "cos", args = [{ "$op" = "div", args = [{ "$op" = "mul", args = [{ "$ref" = "tau" }, { "$var" = "time" }] }, { "$ref" = "periodA" }] }] }] }
dxA = { "$op" = "mul", args = [{ "$ref" = "rodA" }, { "$op" = "sin", args = [{ "$ref" = "angleA" }] }] }
dyA = { "$op" = "mul", args = [{ "$ref" = "rodA" }, { "$op" = "cos", args = [{ "$ref" = "angleA" }] }] }
periodB = { "$op" = "mul", args = [{ "$ref" = "tau" }, { "$op" = "sqrt", args = [{ "$op" = "div", args = [{ "$ref" = "lengthB" }, { "$ref" = "g" }] }] }] }
angleB = { "$op" = "mul", args = [0.22, { "$op" = "cos", args = [{ "$op" = "div", args = [{ "$op" = "mul", args = [{ "$ref" = "tau" }, { "$var" = "time" }] }, { "$ref" = "periodB" }] }] }] }
dxB = { "$op" = "mul", args = [{ "$ref" = "rodB" }, { "$op" = "sin", args = [{ "$ref" = "angleB" }] }] }
dyB = { "$op" = "mul", args = [{ "$ref" = "rodB" }, { "$op" = "cos", args = [{ "$ref" = "angleB" }] }] }

[body]
kind = "canvas"
width = 575
height = 465

[[body.children]]
kind = "line"
x = 85
y = 22
points = [{ x = 0, y = 0 }, { x = 120, y = 0 }]
style = { stroke = "#8191A3", strokeWidth = 5 }

[[body.children]]
kind = "line"
x = 145
y = 26
points = [{ x = 0, y = 0 }, { x = 0, y = { "$ref" = "rodA" } }]
style = { stroke = "#8191A3", strokeOpacity = 0.55, dashed = true, strokeWidth = 1.2 }

[[body.children]]
kind = "line"
id = "rod-a"
x = 80
y = 26
points = [{ x = 65, y = 0 }, { x = { "$op" = "add", args = [65, { "$ref" = "dxA" }] }, y = { "$ref" = "dyA" } }]
style = { stroke = "#5893B0", strokeWidth = 3 }

[[body.children]]
kind = "circle"
id = "bob-a"
x = { "$op" = "add", args = [133, { "$ref" = "dxA" }] }
y = { "$op" = "add", args = [14, { "$ref" = "dyA" }] }
width = 24
style = { fill = "#5893B0", fillOpacity = 1, strokeWidth = 0 }

[[body.children]]
kind = "text"
text = "Pendulum A"
x = 25
y = 260
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "text"
id = "length-a"
text = { "$concat" = [{ "$format" = "number", value = 0.25, digits = 2 }, " m"] }
x = 25
y = 286
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "text"
id = "period-a"
text = { "$concat" = ["T = ", { "$format" = "number", value = { "$ref" = "periodA" }, digits = 2 }, " s"] }
x = 25
y = 310
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "line"
x = 370
y = 22
points = [{ x = 0, y = 0 }, { x = 120, y = 0 }]
style = { stroke = "#8191A3", strokeWidth = 5 }

[[body.children]]
kind = "line"
x = 430
y = 26
points = [{ x = 0, y = 0 }, { x = 0, y = { "$ref" = "rodB" } }]
style = { stroke = "#8191A3", strokeOpacity = 0.55, dashed = true, strokeWidth = 1.2 }

[[body.children]]
kind = "line"
id = "rod-b"
x = 365
y = 26
points = [{ x = 65, y = 0 }, { x = { "$op" = "add", args = [65, { "$ref" = "dxB" }] }, y = { "$ref" = "dyB" } }]
style = { stroke = "#5893B0", strokeWidth = 3 }

[[body.children]]
kind = "circle"
id = "bob-b"
x = { "$op" = "add", args = [418, { "$ref" = "dxB" }] }
y = { "$op" = "add", args = [14, { "$ref" = "dyB" }] }
width = 24
style = { fill = "#5893B0", fillOpacity = 1, strokeWidth = 0 }

[[body.children]]
kind = "text"
text = "Pendulum B"
x = 310
y = 260
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "text"
id = "length-b"
text = { "$concat" = [{ "$format" = "number", value = { "$var" = "length" }, digits = 2 }, " m"] }
x = 310
y = 286
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "text"
id = "period-b"
text = { "$concat" = ["T = ", { "$format" = "number", value = { "$ref" = "periodB" }, digits = 2 }, " s"] }
x = 310
y = 310
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "math"
latex = 'T \approx 2\pi\sqrt{\frac{L}{g}}'
x = 0
y = 345
width = 575
style = { fontSize = 18, padding = 0 }

[[body.children]]
kind = "metric"
id = "ratio"
title = "Period ratio B/A"
code = { "$format" = "number", value = { "$op" = "div", args = [{ "$ref" = "periodB" }, { "$ref" = "periodA" }] }, digits = 2 }
x = 125
y = 407
width = 325
style = { fontSize = 14, valueSize = 22, padding = 0 }
```

## Mirroring a plan

Cards and grids use rectangles, lines and text. A toggle changes selection coordinates and labels.

```diagram cvis
diagram "Mirroring a plan"
{
    control mirrored "Mirror the right plan": toggle
    {
        default = true;
    }

    column
    {
        canvas
        {
            width = 540;
            height = 215;

            text
            {
                text = "N";
                x = 22;
                y = 5;
                width = 144;
                style = { fontSize = 14; padding = 0; };
            }

            text
            {
                text = "N";
                x = 374;
                y = 5;
                width = 144;
                style = { fontSize = 14; padding = 0; };
            }

            rect
            {
                x = 22;
                y = 32;
                width = 144;
                height = 144;
                style = { fillOpacity = 0; stroke = "#8191A3"; strokeWidth = 1.4; };
            }

            line
            {
                x = 94;
                y = 32;
                points = [{ x = 0; y = 0; }, { x = 0; y = 144; }];
                style = { stroke = "#8191A3"; strokeWidth = 1; };
            }

            line
            {
                x = 22;
                y = 104;
                points = [{ x = 0; y = 0; }, { x = 144; y = 0; }];
                style = { stroke = "#8191A3"; strokeWidth = 1; };
            }

            text
            {
                text = "R";
                x = 22;
                y = 52;
                width = 72;
                style = { fontSize = 20; padding = 0; };
            }

            text
            {
                text = "S";
                x = 94;
                y = 52;
                width = 72;
                style = { fontSize = 20; padding = 0; };
            }

            text
            {
                text = "Q";
                x = 22;
                y = 124;
                width = 72;
                style = { fontSize = 20; padding = 0; };
            }

            text
            {
                text = "P";
                x = 94;
                y = 124;
                width = 72;
                style = { fontSize = 20; padding = 0; };
            }

            circle leftMark
            {
                x = 38;
                y = 48;
                width = 40;
                style = { fillOpacity = 0; stroke = "#B2945E"; strokeWidth = 3; };
            }

            rect
            {
                x = 374;
                y = 32;
                width = 144;
                height = 144;
                style = { fillOpacity = 0; stroke = "#8191A3"; strokeWidth = 1.4; };
            }

            line
            {
                x = 446;
                y = 32;
                points = [{ x = 0; y = 0; }, { x = 0; y = 144; }];
                style = { stroke = "#8191A3"; strokeWidth = 1; };
            }

            line
            {
                x = 374;
                y = 104;
                points = [{ x = 0; y = 0; }, { x = 144; y = 0; }];
                style = { stroke = "#8191A3"; strokeWidth = 1; };
            }

            text
            {
                text = (mirrored ? "S" : "R");
                x = 374;
                y = 52;
                width = 72;
                style = { fontSize = 20; padding = 0; };
            }

            text
            {
                text = (mirrored ? "R" : "S");
                x = 446;
                y = 52;
                width = 72;
                style = { fontSize = 20; padding = 0; };
            }

            text
            {
                text = (mirrored ? "P" : "Q");
                x = 374;
                y = 124;
                width = 72;
                style = { fontSize = 20; padding = 0; };
            }

            text
            {
                text = (mirrored ? "Q" : "P");
                x = 446;
                y = 124;
                width = 72;
                style = { fontSize = 20; padding = 0; };
            }

            circle rightMark
            {
                x = (390 + (mirrored ? 72 : 0));
                y = 48;
                width = 40;
                style = { fillOpacity = 0; stroke = "#B2945E"; strokeWidth = 3; };
            }

            line
            {
                x = 218;
                y = 104;
                points = [{ x = 0; y = 0; }, { x = 104; y = 0; }];
                style = { stroke = "#8191A3"; strokeWidth = 2; };
            }

            polyline
            {
                x = 306;
                y = 94;
                points = [{ x = 0; y = 0; }, { x = 16; y = 10; }, { x = 0; y = 20; }];
                style = { stroke = "#8191A3"; strokeWidth = 2; };
            }

            text
            {
                text = "Source plan";
                x = 0;
                y = 188;
                width = 188;
                style = { fontSize = 14; padding = 0; };
            }

            text
            {
                text = "Transformed plan";
                x = 350;
                y = 188;
                width = 188;
                style = { fontSize = 14; padding = 0; };
            }
        }

        text "A horizontal reflection exchanges left and right columns while preserving the north direction.";
    }
}
```

## Musical intervals

Staff lines, notes and labels use ordinary vector primitives. In TOML, the `data.cards` array and `$map` generate four nested canvases from one template with reusable named styles. This is not a general-purpose music notation engine.

```diagram toml
title = "Musical intervals"
caption = "Illustrative interval cards C–D, C–E, C–F and C–G. Note height is geometric; there is no audio playback."
[styles.frame]
radius = 12
fill = "#8191A3"
fillOpacity = 0.08
stroke = "#8191A3"
strokeWidth = 1.2

[styles.staff]
stroke = "#8191A3"
strokeWidth = 1

[styles.note]
fill = "#8191A3"
fillOpacity = 1
strokeWidth = 0

[styles.stem]
stroke = "#8191A3"
strokeWidth = 2

[data]
cards = [["A", "C–G", "N", 4], ["B", "C–D", "E", 1], ["C", "C–F", "S", 3], ["D", "C–E", "W", 2]]
noteOffset = { "$op" = "mul", args = [6, { "$op" = "at", args = [{ "$var" = "card" }, 3] }] }

[body]
kind = "canvas"
width = 560
height = 220

[body.children]
"$map" = { "$ref" = "cards" }
as = "card"
index = "i"

[body.children.template]
kind = "canvas"
x = { "$op" = "add", args = [4, { "$op" = "mul", args = [139, { "$var" = "i" }] }] }
y = 0
width = 132
height = 220

[[body.children.template.children]]
kind = "rect"
x = 0
y = 2
width = 132
height = 208
styleRef = "frame"

[[body.children.template.children]]
kind = "text"
text = { "$op" = "at", args = [{ "$var" = "card" }, 0] }
x = 0
y = 12
width = 132
style = { fontSize = 20, padding = 0 }

[[body.children.template.children]]
kind = "path"
x = 15
y = 61
commands = [
  { op = "M", x = 0, y = 0 },
  { op = "L", x = 102, y = 0 },
  { op = "M", x = 0, y = 12 },
  { op = "L", x = 102, y = 12 },
  { op = "M", x = 0, y = 24 },
  { op = "L", x = 102, y = 24 },
  { op = "M", x = 0, y = 36 },
  { op = "L", x = 102, y = 36 },
  { op = "M", x = 0, y = 48 },
  { op = "L", x = 102, y = 48 },
]
styleRef = "staff"

[[body.children.template.children]]
kind = "line"
x = 25
y = 121
points = [{ x = 0, y = 0 }, { x = 29, y = 0 }]
styleRef = "staff"

[[body.children.template.children]]
kind = "circle"
x = 31
y = 116
width = 10
styleRef = "note"

[[body.children.template.children]]
kind = "line"
x = 39
y = 82
points = [{ x = 0, y = 0 }, { x = 0, y = 39 }]
styleRef = "stem"

[[body.children.template.children]]
kind = "circle"
x = 78
y = { "$op" = "sub", args = [116, { "$ref" = "noteOffset" }] }
width = 10
styleRef = "note"

[[body.children.template.children]]
kind = "line"
x = 86
y = { "$op" = "sub", args = [82, { "$ref" = "noteOffset" }] }
points = [{ x = 0, y = 0 }, { x = 0, y = 39 }]
styleRef = "stem"

[[body.children.template.children]]
kind = "text"
text = { "$op" = "at", args = [{ "$var" = "card" }, 1] }
x = 0
y = 145
width = 132
style = { fontSize = 19, padding = 0 }

[[body.children.template.children]]
kind = "text"
text = { "$op" = "at", args = [{ "$var" = "card" }, 2] }
x = 0
y = 177
width = 132
style = { fontSize = 18, padding = 0 }
```

## More examples

Sections 3.4–3.6 cover editors, memory and motion. 3.7–3.9 cover state, components and inspection. 3.12–3.14 cover collections, architecture, algorithms and trees. 3.15–3.16 cover free placement, Git-like history and connections. 3.17–3.19 cover eight chart types and embedded images. For integration outside Book, use the `@cvolo/visuals` package README and JSON Schema.
