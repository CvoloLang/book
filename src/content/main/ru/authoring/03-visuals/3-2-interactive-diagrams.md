# 3.2 Интерактивные визуализации

Параметры и вычисления изменяют схему без перезагрузки страницы. Выбранное состояние экспортируется в SVG. Это учебные модели, а не результаты запуска компилятора.

## Галерея

### Специализация типа

```diagram cvis
diagram "Entity<Player, History>"
{
    control history "History": tabs
    {
        options = [{ label = "true"; value = "true"; }, { label = "false"; value = "false"; }];
        default = "true";
    }

    control view "Представление": tabs
    {
        options = [{ label = "Memory layout"; value = "layout"; }, { label = "Fields"; value = "fields"; }, { label = "Code"; value = "code"; }];
        default = "layout";
    }

    val layoutFields = (history == "true" ? [{ name = "LastModified"; id = "field-lastmodified"; size = 8; alignment = 8; tone = "success"; }, { name = "Health"; id = "field-health"; size = 4; alignment = 4; tone = "read"; }, { name = "Damage"; id = "field-damage"; size = 4; alignment = 4; tone = "read"; }, { name = "Version"; id = "field-version"; size = 4; alignment = 4; tone = "write"; }] : [{ name = "Health"; id = "field-health"; size = 4; alignment = 4; tone = "read"; }, { name = "Damage"; id = "field-damage"; size = 4; alignment = 4; tone = "read"; }]);
    val size = layout(layoutFields, "size");
    val alignment = layout(layoutFields, "alignment");
    val padding = layout(layoutFields, "padding");

    column
    {
        gap = 13;
        children = [
            { kind = "text"; title = concat("Entity<Player, ", history, ">"); },
            { kind = "row"; children = [{ kind = "metric"; id = "metric-1"; title = "Size"; code = concat(formatNumber(size), " B"); tone = "neutral"; width = 180; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-2"; title = "Alignment"; code = concat(formatNumber(alignment), " B"); tone = "neutral"; width = 180; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-3"; title = "Padding"; code = concat(formatNumber(padding), " B"); tone = "neutral"; width = 180; style = { valueSize = 25; }; }]; gap = 20; },
            { kind = "divider"; width = 640; height = 12; },
            (view == "layout" ? { kind = "memory-layout"; id = "physical"; title = "PHYSICAL LAYOUT"; width = 640; scale = 25; segments = layout(layoutFields, "segments"); } : (view == "fields" ? { kind = "table"; widths = [110, 340, 150]; rows = (history == "true" ? [["Offset", "Field", "Size"], [0, "LastModified", "8 B"], [8, "Health", "4 B"], [12, "Damage", "4 B"], [16, "Version", "4 B"], [20, "Padding", "4 B"]] : [["Offset", "Field", "Size"], [0, "Health", "4 B"], [4, "Damage", "4 B"]]); } : { kind = "node"; id = "expansion"; title = "Условное представление"; width = 640; code = (history == "true" ? "long LastModified;\nPlayer Data;\nuint Version;" : "Player Data;"); style = { fontSize = 15; fillOpacity = 0.03; }; })),
            { kind = "divider"; width = 640; height = 12; },
            { kind = "text"; text = "CONDITIONAL COMPOSITION"; },
            { kind = "row"; children = [{ kind = "node"; id = "version"; title = "Version"; width = 300; text = (history == "true" ? "✓ History = true" : "Excluded"); tone = (history == "true" ? "success" : "neutral"); style = { fillOpacity = 0.05; }; }, { kind = "node"; id = "last-modified"; title = "LastModified"; width = 300; text = (history == "true" ? "✓ History = true" : "Excluded"); tone = (history == "true" ? "success" : "neutral"); style = { fillOpacity = 0.05; }; }]; gap = 12; },
            { kind = "text"; text = "Учебная модель: Player — 8 B, long — 8 B, uint — 4 B. Фактический ABI зависит от платформы."; }
        ];
    }
}
```

### Размер, выравнивание и padding

```diagram cvis
diagram "Оптимизация layout структуры"
{
    control type "Тип поля Value": tabs
    {
        options = [{ label = "byte"; value = "byte"; }, { label = "short"; value = "short"; }, { label = "int"; value = "int"; }, { label = "long"; value = "long"; }];
        default = "int";
    }

    control count "Количество элементов": slider
    {
        min = 1000;
        max = 1000000;
        step = 1000;
        default = 1000000;
    }

    val typeSize = (type == "byte" ? 1 : (type == "short" ? 2 : (type == "int" ? 4 : 8)));
    val before = [{ name = "K"; id = "field-k"; size = 1; alignment = 1; tone = "read"; style = { fill = "#3478cf"; fillOpacity = 0.95; textColor = "#ffffff"; radius = 4; }; }, { name = "Value"; id = "field-value"; size = typeSize; alignment = typeSize; tone = "success"; style = { fill = "#188b40"; fillOpacity = 0.95; textColor = "#ffffff"; radius = 4; }; }, { name = "F"; id = "field-f"; size = 1; alignment = 1; tone = "write"; style = { fill = "#bf740c"; fillOpacity = 0.95; textColor = "#ffffff"; radius = 4; }; }];
    val after = [{ name = "Value"; id = "field-value"; size = typeSize; alignment = typeSize; tone = "success"; style = { fill = "#188b40"; fillOpacity = 0.95; textColor = "#ffffff"; radius = 4; }; }, { name = "K"; id = "field-k"; size = 1; alignment = 1; tone = "read"; style = { fill = "#3478cf"; fillOpacity = 0.95; textColor = "#ffffff"; radius = 4; }; }, { name = "F"; id = "field-f"; size = 1; alignment = 1; tone = "write"; style = { fill = "#bf740c"; fillOpacity = 0.95; textColor = "#ffffff"; radius = 4; }; }];
    val beforeSize = layout(before, "size");
    val afterSize = layout(after, "size");
    val beforeBytes = (beforeSize * count);
    val afterBytes = (afterSize * count);
    val saved = (beforeBytes - afterBytes);
    val ratio = (saved / beforeBytes);
    val scale = (type == "byte" ? 100 : (type == "short" ? 88 : (type == "int" ? 48 : 24)));

    column
    {
        align = "start";
        gap = 12;
        children = [
            { kind = "memory-layout"; id = "before-layout"; title = concat("Исходный layout · ", concat(formatNumber(beforeSize), " B")); width = 640; scale = scale; segments = layout(before, "segments"); },
            { kind = "memory-layout"; id = "after-layout"; title = concat("Оптимизированный layout · ", concat(formatNumber(afterSize), " B")); width = 640; scale = scale; segments = layout(after, "segments"); },
            { kind = "row"; children = [{ kind = "node"; title = "Kind"; width = 140; height = 42; style = { color = "#3478cf"; fillOpacity = 0.16; fontSize = 14; }; }, { kind = "node"; title = "Value"; width = 140; height = 42; style = { color = "#188b40"; fillOpacity = 0.16; fontSize = 14; }; }, { kind = "node"; title = "Flags"; width = 140; height = 42; style = { color = "#bf740c"; fillOpacity = 0.16; fontSize = 14; }; }, { kind = "node"; title = "Padding"; width = 140; height = 42; style = { color = "#71717a"; fillOpacity = 0.16; fontSize = 14; }; }]; gap = 8; },
            { kind = "divider"; width = 640; height = 12; },
            { kind = "bar"; id = "before-bar"; title = concat("До: ", concat(formatNumber(beforeBytes / 1048576), " MiB")); value = beforeBytes; max = beforeBytes; width = 640; style = { fill = "#3478cf"; }; },
            { kind = "bar"; id = "after-bar"; title = concat("После: ", concat(formatNumber(afterBytes / 1048576), " MiB")); value = afterBytes; max = beforeBytes; width = 640; style = { fill = "#188b40"; }; },
            { kind = "divider"; width = 640; height = 12; },
            { kind = "row"; children = [{ kind = "metric"; id = "metric-1"; title = "Экономия памяти"; code = concat(formatNumber(ratio * 100), "%"); tone = "success"; width = 180; style = { valueSize = 25; textColor = "#16a34a"; }; }, { kind = "metric"; id = "metric-2"; title = "Экономия на массиве"; code = concat(formatNumber(saved / 1000000), " MB"); tone = "neutral"; width = 180; style = { valueSize = 25; }; }]; gap = 52; },
            { kind = "text"; text = concat("При условии, что размер и выравнивание ", type, " составляют ", typeSize, " B. ", "Модель естественного выравнивания."); }
        ];
    }
}
```

### AoS / SoA

```diagram cvis
diagram "Организация данных частиц"
{
    control storage "Представление": tabs
    {
        options = [
            { label = "AoS"; value = "aos"; },
            { label = "SoA"; value = "soa"; }
        ];
        default = "aos";
    }

    control field "Обрабатываемое поле": tabs
    {
        options = [
            { label = "X"; value = "X"; },
            { label = "Y"; value = "Y"; },
            { label = "Z"; value = "Z"; },
            { label = "Velocity"; value = "Velocity"; }
        ];
        default = "X";
    }

    column
    {
        children = [
            {
                kind = "column";
                children = [
                    {
                        kind = "text";
                        text = (storage == "aos" ? "Array of Structures (AoS)" : "Structure of Arrays (SoA)");
                        style = { fontSize = 17; };
                    },
                    {
                        kind = "grid";
                        columns = 4;
                        gap = 6;
                        children = (storage == "aos" ? [
                            {
                                kind = "node";
                                id = "particle-x-0";
                                title = "X[0]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-y-0";
                                title = "Y[0]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-z-0";
                                title = "Z[0]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-velocity-0";
                                title = "Velocity[0]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-x-1";
                                title = "X[1]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-y-1";
                                title = "Y[1]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-z-1";
                                title = "Z[1]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-velocity-1";
                                title = "Velocity[1]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-x-2";
                                title = "X[2]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-y-2";
                                title = "Y[2]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-z-2";
                                title = "Z[2]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-velocity-2";
                                title = "Velocity[2]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-x-3";
                                title = "X[3]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-y-3";
                                title = "Y[3]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-z-3";
                                title = "Z[3]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-velocity-3";
                                title = "Velocity[3]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            }
                        ] : [
                            {
                                kind = "node";
                                id = "particle-x-0";
                                title = "X[0]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-x-1";
                                title = "X[1]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-x-2";
                                title = "X[2]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-x-3";
                                title = "X[3]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-y-0";
                                title = "Y[0]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-y-1";
                                title = "Y[1]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-y-2";
                                title = "Y[2]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-y-3";
                                title = "Y[3]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-z-0";
                                title = "Z[0]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-z-1";
                                title = "Z[1]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-z-2";
                                title = "Z[2]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-z-3";
                                title = "Z[3]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-velocity-0";
                                title = "Velocity[0]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-velocity-1";
                                title = "Velocity[1]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-velocity-2";
                                title = "Velocity[2]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                kind = "node";
                                id = "particle-velocity-3";
                                title = "Velocity[3]";
                                width = 142;
                                height = 42;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            }
                        ]);
                    },
                    { kind = "divider"; width = 640; height = 12; },
                    { kind = "text"; text = "Физическая последовательность"; },
                    {
                        kind = "memory-layout";
                        id = "particle-memory";
                        scale = 36;
                        width = 640;
                        segments = (storage == "aos" ? [
                            {
                                name = "X";
                                id = "particle-x-0";
                                bytes = 1;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Y";
                                id = "particle-y-0";
                                bytes = 1;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Z";
                                id = "particle-z-0";
                                bytes = 1;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Velocity";
                                id = "particle-velocity-0";
                                bytes = 1;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "X";
                                id = "particle-x-1";
                                bytes = 1;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Y";
                                id = "particle-y-1";
                                bytes = 1;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Z";
                                id = "particle-z-1";
                                bytes = 1;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Velocity";
                                id = "particle-velocity-1";
                                bytes = 1;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "X";
                                id = "particle-x-2";
                                bytes = 1;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Y";
                                id = "particle-y-2";
                                bytes = 1;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Z";
                                id = "particle-z-2";
                                bytes = 1;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Velocity";
                                id = "particle-velocity-2";
                                bytes = 1;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "X";
                                id = "particle-x-3";
                                bytes = 1;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Y";
                                id = "particle-y-3";
                                bytes = 1;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Z";
                                id = "particle-z-3";
                                bytes = 1;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Velocity";
                                id = "particle-velocity-3";
                                bytes = 1;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            }
                        ] : [
                            {
                                name = "X";
                                id = "particle-x-0";
                                bytes = 1;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "X";
                                id = "particle-x-1";
                                bytes = 1;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "X";
                                id = "particle-x-2";
                                bytes = 1;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "X";
                                id = "particle-x-3";
                                bytes = 1;
                                style = {
                                    color = "#2563eb";
                                    fillOpacity = (field == "X" ? 0.75 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Y";
                                id = "particle-y-0";
                                bytes = 1;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Y";
                                id = "particle-y-1";
                                bytes = 1;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Y";
                                id = "particle-y-2";
                                bytes = 1;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Y";
                                id = "particle-y-3";
                                bytes = 1;
                                style = {
                                    color = "#0891b2";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.75 : (field == "Z" ? 0.12 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Z";
                                id = "particle-z-0";
                                bytes = 1;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Z";
                                id = "particle-z-1";
                                bytes = 1;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Z";
                                id = "particle-z-2";
                                bytes = 1;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Z";
                                id = "particle-z-3";
                                bytes = 1;
                                style = {
                                    color = "#0d9488";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.75 : 0.12)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Velocity";
                                id = "particle-velocity-0";
                                bytes = 1;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Velocity";
                                id = "particle-velocity-1";
                                bytes = 1;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Velocity";
                                id = "particle-velocity-2";
                                bytes = 1;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            },
                            {
                                name = "Velocity";
                                id = "particle-velocity-3";
                                bytes = 1;
                                style = {
                                    color = "#9333ea";
                                    fillOpacity = (field == "X" ? 0.12 : (field == "Y" ? 0.12 : (field == "Z" ? 0.12 : 0.75)));
                                    fontSize = 14;
                                    radius = 5;
                                };
                            }
                        ]);
                    },
                    {
                        kind = "text";
                        text = (storage == "aos" ? "Выбранные поля разделены другими полями структуры." : "Выбранные поля находятся подряд в отдельном массиве.");
                        width = 640;
                    }
                ];
                gap = 14;
            },
            { kind = "text"; text = "Условная модель с одинаковым размером полей. Выделение показывает обрабатываемое поле, а не гарантированное ускорение."; }
        ];
    }
}
```

### Матрицы

```diagram cvis
diagram "Умножение матриц"
{
    column
    {
        row
        {
            gap = 24;

            column
            {
                gap = 14;

                grid
                {
                    columns = 4;
                    gap = 5;

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#2563eb"; fillOpacity = 0.2; radius = 6; };
                    }
                }

                text
                {
                    title = "3 × 4";
                    style = { fontSize = 21; };
                }
            }

            text
            {
                title = "×";
                style = { fontSize = 28; };
            }

            column
            {
                gap = 14;

                grid
                {
                    columns = 2;
                    gap = 5;

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#d97706"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#d97706"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#d97706"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#d97706"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#d97706"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#d97706"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#d97706"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#d97706"; fillOpacity = 0.2; radius = 6; };
                    }
                }

                text
                {
                    title = "4 × 2";
                    style = { fontSize = 21; };
                }
            }

            text
            {
                title = "=";
                style = { fontSize = 28; };
            }

            column
            {
                gap = 14;

                grid
                {
                    columns = 2;
                    gap = 5;

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#16a34a"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#16a34a"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#16a34a"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#16a34a"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#16a34a"; fillOpacity = 0.2; radius = 6; };
                    }

                    node
                    {
                        title = "";
                        width = 45;
                        height = 45;
                        style = { color = "#16a34a"; fillOpacity = 0.2; radius = 6; };
                    }
                }

                text
                {
                    title = "3 × 2";
                    style = { fontSize = 21; };
                }
            }
        }

        text "Внутренние размерности должны совпадать: 3 × 4 умножается на 4 × 2, результат — 3 × 2.";
    }
}
```

### Архитектура

```diagram cvis
diagram "Архитектура приложения"
{
    edges = [
        { from = "ui"; to = "api"; fromSide = "bottom"; toSide = "top"; tone = "neutral"; arrow = false; style = { strokeWidth = 2; }; },
        { from = "api"; to = "local"; fromSide = "bottom"; toSide = "top"; tone = "neutral"; arrow = false; style = { strokeWidth = 2; }; },
        { from = "api"; to = "prod"; fromSide = "bottom"; toSide = "top"; tone = "neutral"; arrow = false; style = { strokeWidth = 2; }; },
        { from = "local"; to = "fixtures"; fromSide = "bottom"; toSide = "top"; tone = "neutral"; arrow = false; style = { strokeWidth = 2; }; },
        { from = "prod"; to = "db"; fromSide = "bottom"; toSide = "top"; tone = "neutral"; arrow = false; style = { strokeWidth = 2; }; }
    ];

    column
    {
        gap = 40;

        node ui
        {
            title = "Svelte 5 UI";
            text = "Общие страницы и компоненты";
            width = 390;
            style = { color = "#a855f7"; fillOpacity = 0.12; fontSize = 17; };
        }

        node api
        {
            title = "Repositories / API Client";
            text = "Единый API-контракт";
            width = 430;
            style = { color = "#64748b"; fillOpacity = 0.12; fontSize = 17; };
        }

        row
        {
            gap = 28;
            align = "start";

            column
            {
                gap = 32;

                node local
                {
                    title = "Local Dev API";
                    text = "npm run dev";
                    width = 275;
                    style = { color = "#0ea5e9"; fillOpacity = 0.12; };
                }

                node fixtures
                {
                    title = "Fixtures";
                    text = "Тестовые данные\nPlaywright / VRT";
                    width = 275;
                }
            }

            column
            {
                gap = 32;

                node prod
                {
                    title = "ASP.NET Core";
                    text = "npm run dev:api";
                    width = 275;
                    style = { color = "#16a34a"; fillOpacity = 0.12; };
                }

                node db
                {
                    title = "PostgreSQL / Redis";
                    text = "MQTT / BenchAgent\nРеальное оборудование";
                    width = 275;
                }
            }
        }
    }
}
```

### Ветвление

```diagram cvis
diagram "Constraint Evaluator"
{
    edges = [
        { from = "eval"; to = "yes"; fromSide = "bottom"; toSide = "top"; tone = "neutral"; arrow = false; },
        { from = "eval"; to = "no"; fromSide = "bottom"; toSide = "top"; tone = "neutral"; arrow = false; },
        { from = "eval"; to = "invalid"; fromSide = "bottom"; toSide = "top"; tone = "neutral"; arrow = false; }
    ];

    column
    {
        column
        {
            gap = 58;

            node eval
            {
                title = "Constraint Evaluator";
                text = "Вычисление выражения where";
                width = 380;
            }

            row
            {
                gap = 15;

                node yes
                {
                    title = "✓ Satisfied";
                    text = "Условие выполнено";
                    tone = "success";
                    width = 200;
                }

                node no
                {
                    title = "✕ Unsatisfied";
                    text = "Условие ложно";
                    tone = "error";
                    width = 200;
                }

                node invalid
                {
                    title = "! Invalid";
                    text = "Ошибка вычисления";
                    tone = "write";
                    width = 200;
                }
            }
        }

        text "Три возможных результата вычисления условия.";
    }
}
```

### Множества типов

```diagram cvis
diagram "Множество типов"
{
    column
    {
        group
        {
            title = "Все типы Cvolo";
            width = 660;

            row
            {
                gap = 22;

                ellipse
                {
                    title = "NetworkData";
                    tone = "success";
                    style = { fillOpacity = 0.07; };

                    grid
                    {
                        columns = 2;
                        gap = 10;

                        node
                        {
                            title = "int";
                            tone = "success";
                            width = 110;
                            style = { fillOpacity = 0.14; };
                        }

                        node
                        {
                            title = "Position";
                            tone = "success";
                            width = 110;
                            style = { fillOpacity = 0.14; };
                        }

                        node
                        {
                            title = "Header";
                            tone = "success";
                            width = 110;
                            style = { fillOpacity = 0.14; };
                        }

                        node
                        {
                            title = "PlayerDto";
                            tone = "success";
                            width = 110;
                            style = { fillOpacity = 0.14; };
                        }
                    }
                }

                column
                {
                    gap = 35;

                    node
                    {
                        title = "Texture";
                        text = "Resource";
                        tone = "error";
                        width = 140;
                    }

                    node
                    {
                        title = "LargeData";
                        text = "Too large";
                        tone = "error";
                        width = 140;
                    }
                }
            }
        }

        text "Иллюстрация контракта типов; не проверка компилятора.";
    }
}
```

### Владение между потоками

```diagram cvis
diagram "Передача владения между потоками"
{
    moved.right -> texture.left
    {
        label = "Move";
        tone = "success";
        style = { strokeWidth = 2.5; };
    }

    column
    {
        row
        {
            gap = 104;

            group
            {
                title = "Thread A";
                tone = "read";
                width = 270;

                node moved
                {
                    title = "Moved";
                    width = 205;
                    style = { dashed = true; fillOpacity = 0.035; };
                }

                space
                {
                    height = 32;
                }
            }

            group
            {
                title = "Thread B";
                tone = "success";
                width = 270;

                node texture
                {
                    title = "Texture";
                    tone = "success";
                    width = 205;
                }

                text
                {
                    text = "New owner";
                }
            }
        }

        text "Модель передачи ресурса, а не совместного доступа.";
    }
}
```

### Карточка диагностики

```diagram cvis
diagram "Пример будущей диагностики"
{
    column
    {
        group
        {
            tone = "neutral";
            width = 650;
            style = { fillOpacity = 0.08; };

            text
            {
                title = "Packet payload must not exceed 1024 bytes";
                style = { textColor = "#ef4444"; fontSize = 17; };
            }

            node
            {
                code = "main.cvl:42:9\nvar Packet<LargeData> packet;\n^^^^^^^^^^^^^^^^^^^^^";
                width = 600;
                style = { fontSize = 14; strokeOpacity = 0; fillOpacity = 0.05; };
            }

            divider
            {
                width = 600;
                height = 12;
            }

            text
            {
                text = "Actual payload size: 2048 bytes\nRequired maximum: 1024 bytes\nConstraint declared in Packet.cvl:6";
                width = 600;
            }
        }

        text "Концепт сообщения об ошибке, а не фактический вывод Cvolo.";
    }
}
```

## Формат интерактивности

`controls` объявляет до шести параметров: `tabs` — явно выделенные варианты, `select` — список, `slider` — ползунок с `min`, `max`, `step`, `default`. Варианты содержат `label` и `value` (строку или число). `data` хранит именованные вычисления и значения. Автор задаёт данные, а не исполняемый JavaScript.

| Выражение | Назначение |
| --- | --- |
| `{"$var":"count"}` | Значение параметра |
| `{"$ref":"bytes"}` | Значение из data |
| `{"$switch":"type","cases":{...}}` | Выбор по параметру |
| `{"$op":"mul","args":[a,b]}` | add, sub, mul, div, min, max |
| `{"$format":"bytes","value":n}` | bytes, kib, mib, mb, percent, number |
| `{"$concat":[a,b]}` | Соединение строк |
| `{"$layout":[...],"pick":"segments"}` | Расчёт выравнивания; pick: segments, size, alignment, padding |

В `$layout` поля описываются `name`, `size`, `alignment`, необязательными `tone` и `style`. Порядок полей сохраняется, внутренний и конечный padding вычисляются автоматически. Сравнивайте layout при одинаковом количестве SVG-единиц на байт (`scale`). Модель не исполняет компилятор и не учитывает специальные правила ABI, packing или оптимизацию Cvolo.

### Пример исходного блока

````markdown
```diagram cvis
diagram "Array memory"
{
    control count "Count": slider
    {
        min = 1;
        max = 100;
        default = 10;
    }

    val bytes = (count * 4);

    bar
    {
        id = "array-usage";
        title = concat(formatNumber(bytes), " B");
        value = count;
        max = 100;
        width = 360;
        style = { fill = "#3478CF"; fillOpacity = 0.9; };
    }
}
```
````

## Новые примитивы

- `memory-layout`: `segments` из объектов `name`, `bytes`, `tone`, `style`, `padding`; ширина сегмента пропорциональна числу байт. `scale` задаёт единицы SVG на байт.
- `grid`: `columns` и `children`, компоновка по строкам.
- `table`: `rows` (строки и числа) и `widths` (минимальные ширины колонок).
- `metric`: крупное значение в `code` и подпись в `title`.
- `bar`: числовые `value`, `max`, название через `title`.
- `divider`: горизонтальная линия.
- `ellipse`: контейнер-множество с дочерними элементами.

## Экспорт

Кнопки SVG в меню «⋯» обновляются при изменении параметров. Для экспорта из командной строки:

```bash
npm run diagrams:export -- article.md ./images both all
npm run diagrams:export -- diagram.json ./images dark '{"count":10000}'
npm run diagrams:html -- article.md ./visuals.html ru
```

`all` перебирает конечные варианты (до 48 комбинаций), оставляя слайдеры в значениях по умолчанию. JSON параметров предназначен для одной схемы с соответствующими параметрами. SVG сохраняет только выбранное состояние. HTML включает схемы, стили и интерактивный код для локального открытия без Book и сетевых запросов.

## Ограничения

Текст измеряется приближённо; длинные подписи могут потребовать большей ширины. Пересечения отдельных стрелок и подписей не оптимизируются полностью. Таблицы и сетки используют общий движок. Слайдеры не исполняют код. Будущий редактор полей структуры может использовать `computeMemoryLayout` из `model.ts`; редактирование полей пока не входит в текущий формат.

Заголовок и меню «⋯» находятся в шапке карточки и не прокручиваются вместе с графикой. На мобильных экранах (до 767 CSS-пикселей) используется исходный размер схемы с горизонтальной прокруткой при необходимости, на более широких — масштабирование по ширине. В меню можно вручную переключить режим для конкретной схемы. Заголовок экспортируется и в самостоятельный SVG.

В меню «⋯» выберите «Посмотреть исходник», чтобы открыть полный Markdown-блок визуализации. При закрытии окна выбранные параметры сохраняются. Независимый движок расположен в `packages/visuals`.
