# 3.15 Координатная компоновка и векторные примитивы

Свободная компоновка дополняет автоматические `row`, `column` и `grid`. В `canvas` каждый непосредственный дочерний элемент получает локальные координаты `x` и `y` относительно левого верхнего угла. Поздние элементы рисуются поверх ранних. Контейнер расширяется по содержимому; заданные ширина и высота являются минимумами.

## Ветвление

Для истории веток не требуется специальный Git-компонент: линии, кубическая кривая, круги и обычные подписи образуют одну композицию.

```diagram cvis
diagram "Ветвление истории"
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

        text "Стабильная основа"(x: 320, y: 18)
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

        text "Контрольная точка"(x: 35, y: 205);
    }
}
```

## Геометрия и состояние

Линии и ломаные описываются массивом точек, многоугольники замыкаются автоматически. Контуры принимают только структурированные команды M, L, Q, C и Z. Дуга задаётся диаметром (`width`), начальным углом и углом развёртки в градусах; положительное направление — по часовой стрелке от правой стороны.

Измените положение линии. Стабильный идентификатор позволяет существующему механизму анимаций переместить её без повторного создания смысла элемента. Нажатие на линию открывает описание. Произвольная интерполяция формы контура не входит в этот контракт.

```diagram cvis
diagram "Перемещение линии"
{
    control stage "Положение": steps
    {
        default = 0;
        options = [
            { value = 0; label = "Сверху"; },
            { value = 1; label = "Снизу"; }
        ];
    }

    canvas(width: 360, height: 180)
    {
        rect(x: 12, y: 12, width: 336, height: 156)
        {
            style = { radius = 8; fillOpacity = 0; stroke = "#94A3B8"; strokeOpacity = 0.5; };
        }

        line "Маркер"(x: 30, y: stage == 0 ? 40 : 140)
        {
            id = "moving-line";
            description = "Горизонтальная линия сохраняет идентификатор при перемещении.";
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
