# 3.20 Галерея визуализаций

Эта глава объединяет возможности библиотеки в законченных примерах. Все схемы декларативны: отдельные движки для UML, последовательностей, автоматов и панелей не нужны. Откройте «Посмотреть исходник» в меню каждой схемы, чтобы получить её JSON, и экспортируйте текущее состояние в SVG.

## Автомат состояний

Нажимайте на следующее доступное состояние: ожидание → выполнение → завершено → ожидание. Скрытый `tabs` хранит состояние; три действия проверяют допустимость перехода, а `pressed` выделяет текущее состояние. Это конечный автомат, описанный обычными узлами и связями, а не встроенный процессор автоматов.

```diagram cvis
diagram "Автомат состояний задачи"
{
    control state "Состояние": tabs
    {
        default = "idle";
        visibleWhen = false;
        options = [{ value = "idle"; label = "Ожидание"; }, { value = "running"; label = "Выполнение"; }, { value = "done"; label = "Завершено"; }];
    }

    action goIdle "Ожидание" hidden when (state == "done")
    {
        state = "idle";
    }

    action goRunning "Выполнение" hidden when (state == "idle")
    {
        state = "running";
    }

    action goDone "Завершено" hidden when (state == "running")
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
            title = "Ожидание";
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
            title = "Выполнение";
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
            title = "Завершено";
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

## Диаграмма последовательностей

Три вертикальные линии обозначают участников, четыре направленных сообщения — порядок обмена. Выбирайте шаг или включите воспроизведение. Прозрачные прямоугольники задают порты сообщений; явная координатная компоновка гарантирует горизонтальные связи. Шаги показывают заранее определённую последовательность, не исполняя запросы. При смене шага импульс проходит вдоль выбранного сообщения от отправителя к получателю; неподвижные порты позволяют начать анимацию сразу.

```diagram cvis
diagram "Последовательность запроса"
{
    control stage "Сообщение": steps
    {
        default = 0;
        options = [{ value = 0; label = "Запрос"; }, { value = 1; label = "Чтение"; }, { value = 2; label = "Результат"; }, { value = 3; label = "Ответ"; }];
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

## Синхронизированная панель

Измените заполнение буфера. Две разные диаграммы используют одинаковое определение `used` и общий `shared.scope`; значение второй синхронизируется, хотя её собственный ползунок скрыт. Экспорт любой диаграммы содержит её текущее состояние.

```diagram cvis
diagram "Заполнение буфера, КиБ"
{
    control used "Занято, КиБ": slider
    {
        min = 0;
        max = 100;
        default = 40;
    }

    shared = { scope = "gallery-buffer"; controls = ["used"]; };

    chart donut
    {
        id = "gallery-buffer";
        slice used "Занято"
        {
            value = used;
            style = { fill = "#2563EB"; };
        }

        slice free "Свободно"
        {
            value = 100 - used;
            style = { fill = "#64748B"; };
        }
    }
}
```

```diagram cvis
diagram "Ёмкость буфера, КиБ"
{
    control used "Занято, КиБ": slider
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
        xValues = ["Занято","Свободно"];
        yDomain = [0, 100];

        series capacitySeries "Ёмкость"
        {
            values = [used, 100 - used];
            style = { fill = "#2563EB"; };
        }
    }
}
```

## Иллюстрированная палитра

Изображение, цветовые прямоугольники, подписи и инспектор составлены обычными контейнерами. Цвета выбраны автором для примера; автоматического извлечения палитры нет.

```diagram cvis
diagram "Иллюстрированная палитра"
{
    group
    {
        width = 540;
        title = "Лесная палитра";

        image
        {
            src = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAgCAIAAADbtmxLAAABEElEQVR42u3XvQ6CMBAA4PbiW7j5MgbewrAaV2Pi7m5cjW+hz8FsdHPxIYwDCalwvV6P/g12Agq9L9crBX1/f1RJDVRh7Q9ytVmySPPnqj9+LS4BMrQ+7oJoxqcSUKeRmdDwNpN3DfmaiGSgXRB7ssKvsrEmqg9kuYlnkr+HmCZihaNdMCUkx1Q1NRrYBoWohVw1NWoi0qbR3d5Lc9ocCE3fbudror0M1Q806BUuSDBZg0dssTkmCF46dFSn6aeGJmoebcu8k6inYN9DfA2dJwiSHi8NbYIsGkdR59KgSYJkdcM06eV+m32mzEWnZT+KzNeuwAQlaMwxoQSNObLHlMWjSFZZGg0XlEzDAqXUKKW+tC11xIRjtkYAAAAASUVORK5CYII=";
            alt = "Лесной пейзаж";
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

## UML-подобная схема

Контракты и зависимости можно показать через узлы, кодовые подписи и направленные связи. Это концептуальный пример, не описание существующих типов Cvolo и не парсер UML.

```diagram cvis
diagram "Связь типов (концептуальная)"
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
            label = "использует";
        }

        repository.bottom -> cache.left
        {
            mode = "bezier";
            tone = "read";
        }
    }
}
```

## Сеть пересекающихся интересов

Свободная раскладка карточек сохраняет топологию референса. Выберите участника, чтобы выделить только его связи; нажмите карточку для просмотра соседей. Координаты, порты и направления заданы явно.

```diagram cvis
diagram "Сеть пересекающихся интересов"
{
    control focus "Подсветить связи": select
    {
        default = "all";
        options = [{ value = "all"; label = "Все участники"; }, { value = "victor"; label = "Виктор"; }, { value = "dorian"; label = "Дориан"; }, { value = "miriam"; label = "Мириам"; }, { value = "clara"; label = "Клара"; }, { value = "elias"; label = "Элиас"; }, { value = "leoni"; label = "Леони"; }, { value = "camille"; label = "Камий"; }, { value = "noa"; label = "Ноа"; }, { value = "celine"; label = "Селин"; }, { value = "roman"; label = "Роман"; }];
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
                title = "Виктор";
                description = "Связи: Дориан, Мириам, Клара";
                x = 82;
                y = 12;
                width = 120;
                height = 44;
                style = { stroke = "#5893B0"; fill = "#5893B0"; fillOpacity = ((focus == "victor") ? 0.3 : 0.12); strokeWidth = ((focus == "victor") ? 2.8 : 1.5); radius = 9; };
            }

            node dorian
            {
                title = "Дориан";
                description = "Связи: Виктор, Элиас";
                x = 342;
                y = 12;
                width = 120;
                height = 44;
                style = { stroke = "#BA945B"; fill = "#BA945B"; fillOpacity = ((focus == "dorian") ? 0.3 : 0.12); strokeWidth = ((focus == "dorian") ? 2.8 : 1.5); radius = 9; };
            }

            node miriam
            {
                title = "Мириам";
                description = "Связи: Виктор, Леони";
                x = 8;
                y = 98;
                width = 120;
                height = 44;
                style = { stroke = "#6A9D89"; fill = "#6A9D89"; fillOpacity = ((focus == "miriam") ? 0.3 : 0.12); strokeWidth = ((focus == "miriam") ? 2.8 : 1.5); radius = 9; };
            }

            node clara
            {
                title = "Клара";
                description = "Связи: Виктор";
                x = 180;
                y = 98;
                width = 120;
                height = 44;
                style = { stroke = "#6A9D89"; fill = "#6A9D89"; fillOpacity = ((focus == "clara") ? 0.3 : 0.12); strokeWidth = ((focus == "clara") ? 2.8 : 1.5); radius = 9; };
            }

            node elias
            {
                title = "Элиас";
                description = "Связи: Дориан, Камий";
                x = 424;
                y = 98;
                width = 120;
                height = 44;
                style = { stroke = "#6A9D89"; fill = "#6A9D89"; fillOpacity = ((focus == "elias") ? 0.3 : 0.12); strokeWidth = ((focus == "elias") ? 2.8 : 1.5); radius = 9; };
            }

            node leoni
            {
                title = "Леони";
                description = "Связи: Мириам, Ноа, Селин";
                x = 8;
                y = 188;
                width = 120;
                height = 44;
                style = { stroke = "#5893B0"; fill = "#5893B0"; fillOpacity = ((focus == "leoni") ? 0.3 : 0.12); strokeWidth = ((focus == "leoni") ? 2.8 : 1.5); radius = 9; };
            }

            node camille
            {
                title = "Камий";
                description = "Связи: Элиас, Селин";
                x = 424;
                y = 188;
                width = 120;
                height = 44;
                style = { stroke = "#6A9D89"; fill = "#6A9D89"; fillOpacity = ((focus == "camille") ? 0.3 : 0.12); strokeWidth = ((focus == "camille") ? 2.8 : 1.5); radius = 9; };
            }

            node noa
            {
                title = "Ноа";
                description = "Связи: Леони, Роман";
                x = 8;
                y = 278;
                width = 120;
                height = 44;
                style = { stroke = "#9587B7"; fill = "#9587B7"; fillOpacity = ((focus == "noa") ? 0.3 : 0.12); strokeWidth = ((focus == "noa") ? 2.8 : 1.5); radius = 9; };
            }

            node celine
            {
                title = "Селин";
                description = "Связи: Леони, Камий";
                x = 216;
                y = 278;
                width = 120;
                height = 44;
                style = { stroke = "#9587B7"; fill = "#9587B7"; fillOpacity = ((focus == "celine") ? 0.3 : 0.12); strokeWidth = ((focus == "celine") ? 2.8 : 1.5); radius = 9; };
            }

            node roman
            {
                title = "Роман";
                description = "Связи: Ноа";
                x = 8;
                y = 368;
                width = 120;
                height = 44;
                style = { stroke = "#9587B7"; fill = "#9587B7"; fillOpacity = ((focus == "roman") ? 0.3 : 0.12); strokeWidth = ((focus == "roman") ? 2.8 : 1.5); radius = 9; };
            }
        }

        text "Направления стрелок условны: они показывают способ представления связей, а не утверждают причинность.";
    }
}
```

## Научная и культурная среда

Круги и отдельные текстовые подписи размещены на общей координатной плоскости. Цвет показывает категорию, а внешняя дуга использует `bezier`. Выберите круг для просмотра его связей.

```diagram cvis
diagram "Научная и культурная среда"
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
                title = "Виктор";
                description = "Связи: Дориан, Клара, Мириам";
                x = 156;
                y = 18;
                width = 20;
                style = { fill = "#9587B7"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Виктор";
                x = 110;
                y = 0;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle dorian
            {
                title = "Дориан";
                description = "Связи: Виктор, Элиас";
                x = 380;
                y = 18;
                width = 20;
                style = { fill = "#9587B7"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Дориан";
                x = 334;
                y = 0;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle clara
            {
                title = "Клара";
                description = "Связи: Виктор, Аделаида";
                x = 44;
                y = 95;
                width = 20;
                style = { fill = "#9587B7"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Клара";
                x = 70;
                y = 91;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle miriam
            {
                title = "Мириам";
                description = "Связи: Виктор, Леони";
                x = 268;
                y = 95;
                width = 20;
                style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Мириам";
                x = 294;
                y = 91;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle elias
            {
                title = "Элиас";
                description = "Связи: Дориан, Селин, Камий";
                x = 490;
                y = 95;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Элиас";
                x = 448;
                y = 73;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle noa
            {
                title = "Ноа";
                description = "Связи: Леони, Роман";
                x = 104;
                y = 222;
                width = 20;
                style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Ноа";
                x = 56;
                y = 204;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle leoni
            {
                title = "Леони";
                description = "Связи: Мириам, Ноа, Селин";
                x = 276;
                y = 222;
                width = 20;
                style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Леони";
                x = 230;
                y = 204;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle celine
            {
                title = "Селин";
                description = "Связи: Леони, Элиас, Камий";
                x = 460;
                y = 235;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Селин";
                x = 350;
                y = 255;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle roman
            {
                title = "Роман";
                description = "Связи: Ноа";
                x = 96;
                y = 344;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Роман";
                x = 50;
                y = 370;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle camille
            {
                title = "Камий";
                description = "Связи: Селин, Элиас";
                x = 480;
                y = 344;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Камий";
                x = 434;
                y = 370;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle adelaide
            {
                title = "Аделаида";
                description = "Связи: Клара";
                x = 44;
                y = 420;
                width = 20;
                style = { fill = "#9587B7"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Аделаида";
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
                text = "Наука";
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
                text = "Управление";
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
                text = "Наследие";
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
                text = "Творчество";
                x = 434;
                y = 480;
                width = 108;
                style = { fontSize = 12; padding = 0; textAlign = "start"; };
            }
        }

        text "Ручное расположение узлов, цветовые категории и криволинейная внешняя связь.";
    }
}
```

## Независимые круги общения

На одном холсте расположены независимые подсети без искусственных рёбер между группами. Разделитель и заголовки — обычные векторные и текстовые элементы.

```diagram cvis
diagram "Независимые круги общения"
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
                text = "Творчество и ремесло";
                x = 8;
                y = 4;
                width = 270;
                style = { fontSize = 15; padding = 0; textAlign = "start"; };
            }

            circle esme
            {
                title = "Эсме";
                description = "Связи: Оуэн, Изабель";
                x = 66;
                y = 60;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Эсме";
                x = 20;
                y = 40;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle owen
            {
                title = "Оуэн";
                description = "Связи: Эсме";
                x = 66;
                y = 190;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Оуэн";
                x = 20;
                y = 216;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle isabel
            {
                title = "Изабель";
                description = "Связи: Эсме, Джулия, Мартин";
                x = 230;
                y = 120;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Изабель";
                x = 122;
                y = 151;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle julia
            {
                title = "Джулия";
                description = "Связи: Изабель";
                x = 238;
                y = 222;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Джулия";
                x = 192;
                y = 248;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle martin
            {
                title = "Мартин";
                description = "Связи: Изабель, Маргарет";
                x = 398;
                y = 60;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Мартин";
                x = 352;
                y = 40;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle margaret
            {
                title = "Маргарет";
                description = "Связи: Мартин, Джаспер";
                x = 480;
                y = 135;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Маргарет";
                x = 364;
                y = 149;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle jasper
            {
                title = "Джаспер";
                description = "Связи: Маргарет";
                x = 480;
                y = 222;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Джаспер";
                x = 434;
                y = 248;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle anton
            {
                title = "Антон";
                description = "Связи: Ирина, Дмитрий";
                x = 130;
                y = 330;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Антон";
                x = 84;
                y = 310;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle irina
            {
                title = "Ирина";
                description = "Связи: Антон";
                x = 34;
                y = 410;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Ирина";
                x = 0;
                y = 436;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle dmitry
            {
                title = "Дмитрий";
                description = "Связи: Антон";
                x = 226;
                y = 410;
                width = 20;
                style = { fill = "#BA945B"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Дмитрий";
                x = 180;
                y = 436;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle kira
            {
                title = "Кира";
                description = "Связи: Нина";
                x = 354;
                y = 370;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Кира";
                x = 308;
                y = 396;
                width = 112;
                style = { fontSize = 13; padding = 0; };
            }

            circle nina
            {
                title = "Нина";
                description = "Связи: Кира";
                x = 486;
                y = 370;
                width = 20;
                style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
            }

            text
            {
                text = "Нина";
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
                text = "Екатеринбург";
                x = 8;
                y = 286;
                width = 245;
                style = { fontSize = 14; padding = 0; textAlign = "start"; };
            }

            text
            {
                text = "Рига";
                x = 308;
                y = 286;
                width = 244;
                style = { fontSize = 14; padding = 0; textAlign = "start"; };
            }
        }

        text "Три показанные на референсе группы; связи между ними не добавлены.";
    }
}
```

## Семейство Фрост

Родословная с общими развилками строится на `canvas` из карточек и структурированных `path`. Линии проходят между рамками, а не через имена. Отдельные карточки доступны в инспекторе.

```diagram cvis
diagram "Семейство Фрост"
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
                title = "Эдмунд";
                text = "T−99";
                description = "Первое поколение";
                x = 100;
                y = 8;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node beatrice
            {
                title = "Беатрис";
                text = "T−96";
                description = "Первое поколение";
                x = 380;
                y = 8;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node henry
            {
                title = "Генри";
                text = "64 года";
                description = "Второе поколение";
                x = 50;
                y = 132;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node eleanor
            {
                title = "Элеонора";
                text = "62 года";
                description = "Второе поколение";
                x = 242;
                y = 132;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node julian
            {
                title = "Джулиан";
                text = "60 лет";
                description = "Второе поколение";
                x = 434;
                y = 132;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node nicholas
            {
                title = "Николас";
                text = "35 лет";
                description = "Третье поколение";
                x = 60;
                y = 264;
                width = 136;
                height = 64;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node adelaide
            {
                title = "Аделаида";
                text = "31 год";
                description = "Третье поколение";
                x = 304;
                y = 264;
                width = 136;
                height = 64;
                style = { stroke = "#BA945B"; fill = "#BA945B"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }
        }

        text "Условная родословная из референса. T0 — условное настоящее; линии обозначают семейные отношения, а не направление влияния.";
    }
}
```

## Взаимная зависимость

Противоположные стрелки идут по разным вертикальным маршрутам благодаря прозрачным портам (`rect`). Подпись остаётся между ними, третья связь выходит из нижней стороны лаборатории.

```diagram cvis
diagram "Взаимная зависимость"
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
                title = "Финансирующий фонд";
                text = "Требует договор с лабораторией";
                x = 90;
                y = 10;
                width = 400;
                height = 76;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node laboratory
            {
                title = "Лаборатория";
                text = "Требует финансирование";
                x = 90;
                y = 158;
                width = 400;
                height = 76;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node landlord
            {
                title = "Владелец помещения";
                text = "Не продлевает аренду на нужный срок";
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
                text = "Взаимная зависимость";
                x = 180;
                y = 108;
                width = 220;
                style = { fontSize = 13; padding = 0; };
            }
        }

        text "Иллюстративная схема условий из референса: взаимные требования фонда и лаборатории, отдельное ограничение аренды.";
    }
}
```

## Визуальная идентичность на протяжении серии

Несколько независимых карточек связаны с общей широкой панелью через фиксированные порты. Пунктирные линии отделяют стадии от изменяемых характеристик; автоматическая разводка не требуется.

```diagram cvis
diagram "Визуальная идентичность на протяжении серии"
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
                title = "Стабильность";
                text = "Привычная среда";
                x = 12;
                y = 10;
                width = 210;
                height = 72;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node phase1
            {
                title = "Переход";
                text = "Новые места";
                x = 236;
                y = 10;
                width = 210;
                height = 72;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node phase2
            {
                title = "Ограничения";
                text = "Иные ресурсы";
                x = 460;
                y = 10;
                width = 210;
                height = 72;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node phase3
            {
                title = "Новая жизнь";
                text = "Новые условия";
                x = 684;
                y = 10;
                width = 210;
                height = 72;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node continuity
            {
                title = "Преемственность личности";
                text = "Вкус · знания · интересы · отношения";
                x = 12;
                y = 142;
                width = 882;
                height = 72;
                style = { stroke = "#409D8F"; fill = "#409D8F"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node change0
            {
                title = "Имущество";
                x = 12;
                y = 270;
                width = 210;
                height = 52;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node change1
            {
                title = "Привычки";
                x = 236;
                y = 270;
                width = 210;
                height = 52;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node change2
            {
                title = "Окружение";
                x = 460;
                y = 270;
                width = 210;
                height = 52;
                style = { stroke = "#8191A3"; fill = "#8191A3"; fillOpacity = 0.1; strokeWidth = 1.5; radius = 9; padding = 8; fontSize = 15; };
            }

            node change3
            {
                title = "Внешность";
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
                text = "Изменяемые характеристики";
                x = 12;
                y = 330;
                width = 882;
                style = { fontSize = 13; padding = 0; };
            }
        }

        text "Условная модель преемственности, не утверждённая последовательность будущих событий.";
    }
}
```

## Состояние Аделаиды и доступные средства

Пять числовых контролов, вычисляемые показатели и пропорциональная составная полоса. Свободные средства не могут быть отрицательными; при противоречивых входных данных доступные деньги ограничиваются стоимостью активов, а нулевые активы не вызывают деления на ноль.

```diagram cvis
diagram "Состояние Аделаиды и доступные средства"
{
    control assets "Стоимость активов": number
    {
        min = 0;
        max = 2000000;
        step = 1000;
        default = 1000000;
    }

    control cash "Доступные деньги": number
    {
        min = 0;
        max = 2000000;
        step = 1000;
        default = 120000;
    }

    control obligations "Обязательства": number
    {
        min = 0;
        max = 2000000;
        step = 1000;
        default = 35000;
    }

    control reserve "Личный резерв": number
    {
        min = 0;
        max = 2000000;
        step = 1000;
        default = 45000;
    }

    control project "Стоимость проекта": number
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

    action resetValues "Восстановить значения"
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
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "free"; title = "Свободные средства"; code = formatNumber(free, 0); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }, { kind = "metric"; id = "shortfall"; title = "Недостаток средств"; code = formatNumber(shortfall, 0); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; textColor = ((shortfall > 0) ? "#D85858" : "#459879"); }; }]; },
            { kind = "canvas"; width = 520; height = 48; children = [{ kind = "polygon"; id = "free-share"; x = 0; y = 6; points = [{ x = 0; y = 0; }, { x = freeWidth; y = 0; }, { x = freeWidth; y = 12; }, { x = 0; y = 12; }]; style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; }; description = concat("Свободные: ", formatNumber(free, 0)); }, { kind = "polygon"; id = "reserved-share"; x = freeWidth; y = 6; points = [{ x = 0; y = 0; }, { x = reservedWidth; y = 0; }, { x = reservedWidth; y = 12; }, { x = 0; y = 12; }]; style = { fill = "#B2945E"; fillOpacity = 1; strokeWidth = 0; }; description = concat("Зарезервированные: ", formatNumber(reserved, 0)); }, { kind = "polygon"; id = "other-share"; x = (freeWidth + reservedWidth); y = 6; points = [{ x = 0; y = 0; }, { x = otherWidth; y = 0; }, { x = otherWidth; y = 12; }, { x = 0; y = 12; }]; style = { fill = "#959BA5"; fillOpacity = 1; strokeWidth = 0; }; description = concat("Прочие активы: ", formatNumber(other, 0)); }, { kind = "rect"; x = 0; y = 29; width = 10; height = 10; style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; }; }, { kind = "text"; text = "Свободные"; width = 150; style = { fontSize = 12; padding = 0; textAlign = "start"; }; x = 16; y = 25; }, { kind = "rect"; x = 156; y = 29; width = 10; height = 10; style = { fill = "#B2945E"; fillOpacity = 1; strokeWidth = 0; }; }, { kind = "text"; text = "Зарезервированные"; width = 178; style = { fontSize = 12; padding = 0; textAlign = "start"; }; x = 172; y = 25; }, { kind = "rect"; x = 348; y = 29; width = 10; height = 10; style = { fill = "#959BA5"; fillOpacity = 1; strokeWidth = 0; }; }, { kind = "text"; text = "Прочие активы"; width = 150; style = { fontSize = 12; padding = 0; textAlign = "start"; }; x = 364; y = 25; }]; },
            { kind = "text"; text = ((cash > assets) ? "Деньги превышают активы: для модели учтена только стоимость активов." : ((committed > available) ? "Обязательства и резерв превышают доступные деньги." : ((shortfall > 0) ? "Для проекта необходимы дополнительные средства." : "Свободных средств достаточно."))); width = 520; style = { fontSize = 13; padding = 0; textAlign = "start"; }; },
            { kind = "text"; text = "Условная модель в денежных единицах. Стоимость активов не равна свободным деньгам."; }
        ];
    }
}
```

## Неделя Эсме Кларк

Шесть сегментов занимают ровно 168 часов. Слайдер изменяет распределение творческого времени, сохраняя сумму 18 часов.

```diagram cvis
diagram "Неделя Эсме Кларк"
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
                    description = concat("Сон", ": ", 56, " ч");
                }

                polygon hours1
                {
                    x = 173.33333333333334;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 117.61904761904762; y = 0; }, { x = 117.61904761904762; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#B2945E"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Оплачиваемая работа", ": ", 38, " ч");
                }

                polygon hours2
                {
                    x = 290.95238095238096;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 21.666666666666668; y = 0; }, { x = 21.666666666666668; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#959BA5"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Дорога", ": ", 7, " ч");
                }

                polygon hours3
                {
                    x = 312.6190476190476;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 77.38095238095238; y = 0; }, { x = 77.38095238095238; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#A58CB6"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Быт и обязательства", ": ", 25, " ч");
                }

                polygon hours4
                {
                    x = 390;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 74.28571428571429; y = 0; }, { x = 74.28571428571429; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#6A9D89"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Отдых и встречи", ": ", 24, " ч");
                }

                polygon hours5
                {
                    x = 464.2857142857143;
                    y = 3;
                    points = [{ x = 0; y = 0; }, { x = 55.714285714285715; y = 0; }, { x = 55.714285714285715; y = 12; }, { x = 0; y = 12; }];
                    style = { fill = "#5893B0"; fillOpacity = 1; strokeWidth = 0; };
                    description = concat("Творчество и заказы", ": ", 18, " ч");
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
                    text = "Сон";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 20;
                }

                text
                {
                    text = "56 ч";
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
                    text = "Оплачиваемая работа";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 50;
                }

                text
                {
                    text = "38 ч";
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
                    text = "Дорога";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 80;
                }

                text
                {
                    text = "7 ч";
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
                    text = "Быт и обязательства";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 110;
                }

                text
                {
                    text = "25 ч";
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
                    text = "Отдых и встречи";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 140;
                }

                text
                {
                    text = "24 ч";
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
                    text = "Творчество и заказы";
                    width = 420;
                    style = { fontSize = 13; padding = 0; textAlign = "start"; };
                    x = 18;
                    y = 170;
                }

                text
                {
                    text = "18 ч";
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
                    title = "Собственная книга";
                    code = concat(formatNumber(bookHours, 0), " ч");
                    width = 248;
                    style = { fontSize = 14; valueSize = 24; padding = 8; };
                }

                metric commissions
                {
                    title = "Сторонние заказы";
                    code = concat(formatNumber((18 - bookHours), 0), " ч");
                    width = 248;
                    style = { fontSize = 14; valueSize = 24; padding = 8; };
                }
            }
        }

        text "168 часов в неделю. Слайдер распределяет оставшиеся 18 часов, не меняя общий бюджет времени.";
    }
}
```

## Интерактивный пересчёт хронологии

Один слайдер пересчитывает девять относительных дат по правилу T0 минус смещение. Три исторических события остаются неизменными.

```diagram cvis
diagram "Интерактивный пересчёт хронологии"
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
                text = "Рождение Джорджа Белла";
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
                text = "Школа-предшественница Aster University";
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
                text = "Начало совместной жизни основателей семьи Фрост";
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
                text = "Научная статья Элиаса";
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
                text = "Знакомство Виктора и Дориана";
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
                text = "Наследство Маргарет";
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
                text = "Институт Вейла";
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
                text = "Знакомство Клары и Аделаиды";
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
                text = "Реальные исторические даты не изменяются.";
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
                text = "Финансовый кризис";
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
                text = "COVID-19: признание пандемией ВОЗ";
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

        text "Условный T0 изменяет только относительные даты. Исторические даты остаются фиксированными.";
    }
}
```

## Сравнение независимых измерений

Вычисляются абсолютная разность, объединённая неопределённость, нормированное расхождение и порог k = 2. `digits` сохраняет заданное число десятичных знаков. Формула отображается элементом `math` с синтаксисом LaTeX.

```diagram cvis
diagram "Сравнение независимых измерений"
{
    control a "Измерение A, мм": number
    {
        min = 0;
        max = 1000;
        step = 0.01;
        default = 100.12;
    }

    control b "Измерение B, мм": number
    {
        min = 0;
        max = 1000;
        step = 0.01;
        default = 100.29;
    }

    control ua "Неопределённость A, мм": number
    {
        min = 0;
        max = 10;
        step = 0.01;
        default = 0.08;
    }

    control ub "Неопределённость B, мм": number
    {
        min = 0;
        max = 10;
        step = 0.01;
        default = 0.1;
    }

    val delta = abs((a - b));
    val combined = sqrt((pow(ua, 2) + pow(ub, 2)));
    val limit = (2 * combined);

    action resetValues "Восстановить значения"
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
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "difference"; title = "Разность измерений"; code = concat(formatNumber(delta, 4), " мм"); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }, { kind = "metric"; id = "uncertainty"; title = "Неопределённость разности"; code = concat(formatNumber(combined, 4), " мм"); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }]; },
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "normalized"; title = "Нормированное расхождение"; code = ((combined > 0) ? formatNumber((delta / combined), 3) : "—"); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }, { kind = "metric"; id = "boundary"; title = "Условная граница (k = 2)"; code = concat(formatNumber(limit, 4), " мм"); width = 248; style = { fontSize = 14; valueSize = 24; padding = 8; }; }]; },
            { kind = "text"; text = ((combined == 0) ? "При нулевой неопределённости нормированное расхождение не определено." : ((delta <= limit) ? "Разность не превышает условную границу сравнения." : "Разность превышает условную границу сравнения.")); width = 520; style = { fontSize = 13; padding = 0; textAlign = "start"; }; },
            { kind = "text"; text = "Модель предполагает независимые неопределённости и измерение одной величины. Она не доказывает подлинность объектов."; }
        ];
    }
}
```

## Четыре независимые хронологии

Временные полосы реализованы штатным `timeline` с общей числовой осью. Годы выбраны исключительно для демонстрации расположения интервалов.

```diagram cvis
diagram "Четыре независимые хронологии"
{
    column
    {
        chart timeline histories
        {
            width = 600;
            height = 280;
            xDomain = [1500, 2026];

            interval history0 "Род"
            {
                start = 1500;
                end = 2026;
                style = { fill = "#B2945E"; stroke = "#B2945E"; };
            }

            interval history1 "Капитал"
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

        text "Условные числовые координаты начала и конца интервалов, не канонические даты.";
    }
}
```

## Соперники меняются ролями

`interpolation: "smooth"` строит сглаженную кривую через исходные отсчёты, не выходя за их локальные границы. Маркеры остаются на исходных значениях.

```diagram cvis
diagram "Соперники меняются ролями"
{
    column
    {
        chart line rivals
        {
            width = 600;
            height = 300;
            xValues = ["Книга I", "I → II", "Книга II", "II → III", "Книга III"];
            yDomain = [0, 10];
            interpolation = "smooth";

            series victor "Виктор"
            {
                values = [1, 2, 5, 8, 9];
                style = { stroke = "#5893B0"; strokeWidth = 3; };
            }

            series dorian "Дориан"
            {
                values = [9, 8, 5, 2, 1];
                style = { stroke = "#B2945E"; strokeWidth = 3; };
            }
        }

        text "Концептуальная модель, а не численная психологическая оценка.";
    }
}
```

## Дуга ощущения контроля

Тот же режим работает для `area`. Измените последнюю точку: заполненный контур перестраивается с существующей анимацией вершин.

```diagram cvis
diagram "Дуга ощущения контроля"
{
    control recovery "Новая цель": slider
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
            xValues = ["Подготовка", "Контроль", "Утрата", "Новая цель"];
            yDomain = [0, 10];
            interpolation = "smooth";

            series controlSeries "Ощущение контроля"
            {
                values = [4, 9, 1, recovery];
                style = { stroke = "#5893B0"; fill = "#5893B0"; fillOpacity = 0.14; strokeWidth = 3; };
            }
        }

        text "Условная литературная модель, не психологическое измерение.";
    }
}
```

## Физика простого маятника

Координаты груза вычисляются через `sin` и `cos` из длины, времени и периода. `playbackRate = 1` продвигает время по кадрам браузера без переходов между дискретными состояниями; стержень и груз вычисляются из одного угла. Исходник написан на TOML с именованными выражениями в `[data]`.

```diagram toml
title = "Физика простого маятника"
caption = "Модель малых углов, g = 9,81 м/с². Время идёт непрерывно до 60 с; воспроизведение можно остановить или перемотать. При изменении длины рассчитывается траектория новой модели."
[[controls]]
kind = "slider"
id = "length"
label = "Длина маятника B, м"
min = 0.25
max = 1.5
step = 0.05
default = 1

[[controls]]
kind = "slider"
id = "time"
label = "Время модели, с"
min = 0
max = 60
step = 0.001
default = 0
playbackRate = 1

[[actions]]
id = "reset"
label = "Сбросить"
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
text = "Маятник A"
x = 25
y = 260
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "text"
id = "length-a"
text = { "$concat" = [{ "$format" = "number", value = 0.25, digits = 2 }, " м"] }
x = 25
y = 286
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "text"
id = "period-a"
text = { "$concat" = ["T = ", { "$format" = "number", value = { "$ref" = "periodA" }, digits = 2 }, " с"] }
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
text = "Маятник B"
x = 310
y = 260
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "text"
id = "length-b"
text = { "$concat" = [{ "$format" = "number", value = { "$var" = "length" }, digits = 2 }, " м"] }
x = 310
y = 286
width = 240
style = { fontSize = 14, padding = 0 }

[[body.children]]
kind = "text"
id = "period-b"
text = { "$concat" = ["T = ", { "$format" = "number", value = { "$ref" = "periodB" }, digits = 2 }, " с"] }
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
title = "Отношение периодов B/A"
code = { "$format" = "number", value = { "$op" = "div", args = [{ "$ref" = "periodB" }, { "$ref" = "periodA" }] }, digits = 2 }
x = 125
y = 407
width = 325
style = { fontSize = 14, valueSize = 22, padding = 0 }
```

## Отражение плана

Карточки и сетка составлены из простых прямоугольников, линий и текста. Переключатель меняет координаты выделения и подписи.

```diagram cvis
diagram "Отражение плана"
{
    control mirrored "Отразить правый план": toggle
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
                text = "Исходный план";
                x = 0;
                y = 188;
                width = 188;
                style = { fontSize = 14; padding = 0; };
            }

            text
            {
                text = "Преобразованный план";
                x = 350;
                y = 188;
                width = 188;
                style = { fontSize = 14; padding = 0; };
            }
        }

        text "Горизонтальное отражение переставляет левый и правый столбцы; верхнее направление остаётся прежним.";
    }
}
```

## Музыкальные интервалы

Нотный стан, ноты и подписи собираются из обычных векторных примитивов. В TOML массив `data.cards` и `$map` создают четыре вложенных холста из одного шаблона; именованные стили переиспользуются. Это не музыкальная нотация общего назначения.

```diagram toml
title = "Музыкальные интервалы"
caption = "Условные карточки интервалов C–D, C–E, C–F, C–G. Высота ноты задаётся геометрически; звукового воспроизведения нет."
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

## Где искать другие примеры

Разделы 3.4–3.6: редакторы, память и анимация. 3.7–3.9: состояние, компоненты и инспектор. 3.12–3.14: коллекции, архитектура, алгоритмы и деревья. 3.15–3.16: свободное размещение, Git-подобная история и соединения. 3.17–3.19: восемь типов графиков и встроенные изображения. Для интеграции вне Book используйте README пакета `@cvolo/visuals` и JSON Schema.
