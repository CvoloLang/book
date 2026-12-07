# 3.4 Интерактивные редакторы

Меняйте типы и имена полей, добавляйте, удаляйте и переставляйте их. Размер, выравнивание, padding и объявление структуры пересчитываются автоматически. Переместите `Value` вверх: размер в этой модели изменится с 12 до 8 байт.

## Редактор структуры

```diagram cvis
diagram "Редактор расположения структуры в памяти"
{
    control members "Поля структуры": fields
    {
        maxFields = 24;
        types = [{ name = "byte"; size = 1; alignment = 1; color = "#3478cf"; }, { name = "short"; size = 2; alignment = 2; color = "#0891b2"; }, { name = "int"; size = 4; alignment = 4; color = "#188b40"; }, { name = "long"; size = 8; alignment = 8; color = "#9333ea"; }, { name = "Point"; size = 8; alignment = 4; color = "#0d9488"; }];
        default = [{ name = "Kind"; type = "byte"; }, { name = "Value"; type = "int"; }, { name = "Flags"; type = "byte"; }];
    }

    val layoutFields = fields(members);

    column
    {
        gap = 15;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Size"; code = concat(formatNumber(layout(layoutFields, "size")), " B"); width = 190; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-2"; title = "Alignment"; code = concat(formatNumber(layout(layoutFields, "alignment")), " B"); width = 190; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-3"; title = "Padding"; code = concat(formatNumber(layout(layoutFields, "padding")), " B"); width = 190; style = { valueSize = 25; }; }]; },
            { kind = "divider"; width = 640; },
            { kind = "memory-layout"; id = "memory"; title = "Физическое расположение"; width = 640; segments = layout(layoutFields, "segments"); },
            { kind = "divider"; width = 640; },
            { kind = "node"; title = "Объявление структуры"; width = 640; code = concat("struct Entry\n{\n", fieldCode(members), "\n}"); style = { textAlign = "start"; fillOpacity = 0.03; fontSize = 15; }; },
            { kind = "text"; text = "Модель естественного выравнивания. Реальные правила ABI и компилятора могут отличаться."; }
        ];
    }
}
```

## Формат

Контрол `fields` объявляет `id`, `label`, `types`, `default` и необязательный `maxFields` (1–24, по умолчанию 24). Каждый тип задаёт `name`, `size`, `alignment` и необязательный HEX `color`. Начальный список содержит объекты `name` и `type`. Размеры типов задаются автором, а не определяются компилятором.

- `fields(control)` преобразует текущий список в поля с размером и выравниванием для `layout(fields, projection)`.
- `fieldCode(control)` генерирует строки объявлений полей.
- Упорядочивание по выравниванию — учебная эвристика, а не проход оптимизации компилятора.

SVG в меню экспортирует текущее состояние. Исходник Markdown сохраняет авторские начальные значения. CLI `all` использует начальный список, а явный JSON состояния позволяет экспортировать изменённый список.

Поля перетаскиваются за маркер слева. При управлении с клавиатуры используйте стрелки вверх и вниз на том же маркере. `Point` — пример пользовательского типа: размер 8 байт и выравнивание 4 заданы автором. Они не вычисляются по объявлению типа в компиляторе.

## Редактор массива

Меняйте длину и элементы. Размер рассчитан для 4-байтового `int`; сумма пересчитывается при редактировании.

```diagram cvis
diagram "Редактор массива"
{
    control a "Элементы массива": array
    {
        maxColumns = 1024;
        default = [[15, 20, 10, 5]];
    }

    column
    {
        gap = 15;
        children = [
            { kind = "row"; gap = 10; children = [{ kind = "metric"; id = "metric-1"; title = "Length"; code = formatNumber(numbers(a, "length")); width = 180; style = { valueSize = 23; }; }, { kind = "metric"; id = "metric-2"; title = "Sum"; code = formatNumber(numbers(a, "sum")); width = 180; style = { valueSize = 23; }; }, { kind = "metric"; id = "metric-3"; title = "Size"; code = concat(formatNumber((numbers(a, "length") * 4)), " B"); width = 180; style = { valueSize = 23; }; }]; },
            numbers(a, "grid"),
            { kind = "text"; text = "При увеличении длины новые элементы равны нулю. Значения ограничены целыми числами от −9999 до 9999."; }
        ];
    }
}
```

## Редактор матрицы

Изменяйте число строк, столбцов и значения. Внизу отображается транспонированная матрица.

```diagram cvis
diagram "Редактор матрицы"
{
    control m "Размерность и элементы": matrix
    {
        maxRows = 32;
        maxColumns = 32;
        default = [[1, 2, 3], [4, 5, 6]];
    }

    column
    {
        gap = 15;
        children = [
            { kind = "metric"; id = "metric-1"; title = "Размерность"; code = concat(numbers(m, "rows"), " × ", numbers(m, "columns")); width = 280; style = { valueSize = 23; }; },
            { kind = "text"; title = "A"; },
            numbers(m, "grid"),
            { kind = "divider"; width = 500; },
            { kind = "text"; title = "Aᵀ"; },
            numbers(m, "transpose"),
            { kind = "text"; text = "Транспонирование меняет строки и столбцы местами. Это учебная числовая модель."; }
        ];
    }
}
```

## Редактор параметров типа

Параметры обобщённого типа можно связать с числовой моделью посредством обычных `tabs` и `$switch`.

```diagram cvis
diagram "Редактор параметров типа"
{
    control type "T": tabs
    {
        options = [{ label = "byte"; value = "byte"; }, { label = "short"; value = "short"; }, { label = "int"; value = "int"; }, { label = "long"; value = "long"; }, { label = "Point"; value = "Point"; }];
        default = "int";
    }

    control bufferCapacity "Capacity": tabs
    {
        options = [{ label = "4"; value = 4; }, { label = "8"; value = 8; }, { label = "16"; value = 16; }];
        default = 8;
    }

    val elementSize = (type == "byte" ? 1 : (type == "short" ? 2 : (type == "int" ? 4 : (type == "long" ? 8 : 8))));
    val elementAlignment = (type == "byte" ? 1 : (type == "short" ? 2 : (type == "int" ? 4 : (type == "long" ? 8 : 4))));

    column
    {
        column
        {
            gap = 15;

            node
            {
                code = concat("Buffer<", type, ", ", bufferCapacity, ">");
                tone = "owner";
                width = 560;
            }

            row
            {
                gap = 10;

                metric
                {
                    id = "metric-1";
                    title = "Element";
                    code = concat(formatNumber(elementSize), " B");
                    width = 180;
                    style = { valueSize = 23; };
                }

                metric
                {
                    id = "metric-2";
                    title = "Alignment";
                    code = concat(formatNumber(elementAlignment), " B");
                    width = 180;
                    style = { valueSize = 23; };
                }

                metric
                {
                    id = "metric-3";
                    title = "Size";
                    code = concat(formatNumber((elementSize * bufferCapacity)), " B");
                    width = 180;
                    style = { valueSize = 23; };
                }
            }

            node
            {
                code = concat(type, "[", bufferCapacity, "] Data;");
                width = 560;
            }
        }

        text "Пример модели inline-буфера без заголовка и дополнительных полей. Это не результат компиляции.";
    }
}
```

## Memory playground

Совместите редактор структуры со слайдером количества элементов. Модель считает только inline-хранение, без внешних аллокаций.

```diagram cvis
diagram "Расход памяти для массива структур"
{
    control members "Поля структуры": fields
    {
        maxFields = 24;
        types = [{ name = "byte"; size = 1; alignment = 1; color = "#3478cf"; }, { name = "short"; size = 2; alignment = 2; color = "#0891b2"; }, { name = "int"; size = 4; alignment = 4; color = "#188b40"; }, { name = "long"; size = 8; alignment = 8; color = "#9333ea"; }, { name = "Point"; size = 8; alignment = 4; color = "#0d9488"; }];
        default = [{ name = "Kind"; type = "byte"; }, { name = "Value"; type = "int"; }, { name = "Flags"; type = "byte"; }];
    }

    control count "Количество элементов": slider
    {
        min = 100;
        max = 1000000;
        step = 100;
        default = 100000;
    }

    val layoutFields = fields(members);

    column
    {
        gap = 15;
        children = [
            { kind = "row"; gap = 10; children = [{ kind = "metric"; id = "metric-1"; title = "Size"; code = concat(formatNumber(layout(layoutFields, "size")), " B"); width = 180; style = { valueSize = 23; }; }, { kind = "metric"; id = "metric-2"; title = "Padding"; code = concat(formatNumber(layout(layoutFields, "padding")), " B"); width = 180; style = { valueSize = 23; }; }, { kind = "metric"; id = "metric-3"; title = "Total"; code = concat(formatNumber((layout(layoutFields, "size") * count) / 1048576), " MiB"); width = 180; style = { valueSize = 23; }; }]; },
            { kind = "memory-layout"; id = "memory"; title = "Один элемент"; width = 640; segments = layout(layoutFields, "segments"); },
            { kind = "node"; title = "Padding во всём массиве"; code = concat(formatNumber((layout(layoutFields, "padding") * count) / 1048576), " MiB"); width = 640; },
            { kind = "text"; text = "Модель естественного выравнивания. Реальные правила ABI и компилятора могут отличаться."; }
        ];
    }
}
```

## Code playground

Введите объявления полей и нажмите «Применить». Например, `Point Position;` и `byte Flags;`. Если объявление неверно, сохраняется последнее корректное расположение.

```diagram cvis
diagram "Редактирование объявлений"
{
    control members "Поля (Type Name;)": fields
    {
        maxFields = 24;
        types = [{ name = "byte"; size = 1; alignment = 1; color = "#3478cf"; }, { name = "short"; size = 2; alignment = 2; color = "#0891b2"; }, { name = "int"; size = 4; alignment = 4; color = "#188b40"; }, { name = "long"; size = 8; alignment = 8; color = "#9333ea"; }, { name = "Point"; size = 8; alignment = 4; color = "#0d9488"; }];
        default = [{ name = "Kind"; type = "byte"; }, { name = "Value"; type = "int"; }, { name = "Flags"; type = "byte"; }];
        editor = "code";
    }

    val layoutFields = fields(members);

    column
    {
        gap = 15;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Size"; code = concat(formatNumber(layout(layoutFields, "size")), " B"); width = 190; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-2"; title = "Alignment"; code = concat(formatNumber(layout(layoutFields, "alignment")), " B"); width = 190; style = { valueSize = 25; }; }, { kind = "metric"; id = "metric-3"; title = "Padding"; code = concat(formatNumber(layout(layoutFields, "padding")), " B"); width = 190; style = { valueSize = 25; }; }]; },
            { kind = "divider"; width = 640; },
            { kind = "memory-layout"; id = "memory"; title = "Физическое расположение"; width = 640; segments = layout(layoutFields, "segments"); },
            { kind = "divider"; width = 640; },
            { kind = "node"; title = "Объявление структуры"; width = 640; code = concat("struct Entry\n{\n", fieldCode(members), "\n}"); style = { textAlign = "start"; fillOpacity = 0.03; fontSize = 15; }; },
            { kind = "text"; text = "Поддерживаются только объявления полей Type Name; из каталога. Никакой код не исполняется."; }
        ];
    }
}
```

## Числовые редакторы

Контролы `array` и `matrix` принимают прямоугольный массив чисел `default`, `maxRows` и `maxColumns`. У массива одна строка. `numbers(control, projection, rowOffset?, columnOffset?)` с `pick` поддерживает `grid`, `transpose`, `rows`, `columns`, `length`, `sum`. Для `fields` режим `"editor": "code"` заменяет список полей редактором деклараций. SVG отражает принятое состояние каждого редактора.

## Большие массивы и матрицы

Массив поддерживает до 1024 элементов, матрица — до 32 × 32. Значения редактируются постранично, без удаления скрытых элементов. Сумма, длина и размер относятся ко всем данным. По умолчанию SVG показывает первые 12 элементов массива или область 4 × 4 матрицы. Положение окна задаётся выражениями `columnOffset` и `rowOffset` в `numbers(control, projection, rowOffset?, columnOffset?)`. Переключение страниц полей ввода обновляет окно SVG и экспорт. Явные `rowOffset` и `columnOffset` имеют приоритет. Уменьшение размерности отбрасывает выходящие за её пределы значения.
