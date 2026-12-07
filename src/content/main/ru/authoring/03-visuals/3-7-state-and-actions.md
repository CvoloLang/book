# 3.7 Состояние и действия

Обычные контролы, редакторы и кнопки используют единую модель состояния. Данные автора не исполняются как JavaScript. Выражения вычисляются детерминированно, а каждое изменение проверяется по объявлению контрола.

## Стек и общая область состояния


```diagram cvis
diagram "Операции над стеком"
{
    control items "Элементы": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Значение": number
    {
        min = -9999;
        max = 9999;
        step = 1;
        default = 40;
    }

    shared = { scope = "stack-example"; controls = ["items"]; };

    val count = length(items);
    val topIndex = (count - 1);

    action push "Push" when (count < 6)
    {
        append items(value);
    }

    action pop "Pop" when (count > 0)
    {
        remove items;
    }

    action resetStack "Сбросить"
    {
        reset items;
        reset value;
    }

    column
    {
        gap = 12;
        children = [
            { kind = "text"; text = "Дно → вершина"; },
            { kind = "row"; gap = 5; children = ((count > 0) ? items.map((entry, position) => { kind = "node"; id = concat("stack-", position); title = formatNumber(entry); text = ((position == topIndex) ? "Top" : concat("[", position, "]")); width = 92; tone = ((position == topIndex) ? "owner" : "read"); }) : [{ kind = "node"; title = "Пустой стек"; width = 240; }]); },
            { kind = "text"; text = "Элементы расположены снизу стека к вершине. Максимальная ёмкость этого учебного примера — 6."; }
        ];
    }
}
```

Следующая схема использует то же состояние стека. Изменения из первой схемы обновляют оба представления; значение поля ввода `value` остаётся локальным.

```diagram cvis
diagram "Состояние стека"
{
    control items "Элементы": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    shared = { scope = "stack-example"; controls = ["items"]; };

    val count = length(items);
    val topIndex = (count - 1);

    row
    {
        gap = 12;
        children = [
            { kind = "metric"; id = "metric-1"; title = "Count"; code = formatNumber(count); width = 170; style = { valueSize = 23; }; },
            { kind = "metric"; id = "metric-2"; title = "Sum"; code = formatNumber(sum(items)); width = 170; style = { valueSize = 23; }; },
            { kind = "metric"; id = "metric-3"; title = "Top"; code = ((count > 0) ? formatNumber(at(items, topIndex)) : "—"); width = 170; style = { valueSize = 23; }; }
        ];
    }
}
```

`list` — скрытая переменная с однородными скалярными элементами (`number`, `string` или `boolean`). `maxLength` задаёт ёмкость от 1 до 128; пустой список допустим. Контролы `number`, `text` и `toggle` предоставляют ввод чисел, строк и логических значений. У числового ввода значение принимается после завершения редактирования.

Действия объявляются массивом `actions`. Кнопка получает `id`, `label`, необязательное булево выражение `enabledWhen` и `updates` (1–8 операций). Операции выполняются по порядку: `set`, `increment` (по умолчанию +1), `toggle`, `append`, `remove` (по умолчанию последний элемент, либо `index`), `reset`. При ошибке изменение отклоняется целиком. Действия поддерживают скалярные контролы и `list`; специализированные редакторы пока управляют своим состоянием самостоятельно.

`shared.scope` задаёт именованную область в пределах одной статьи или автономного HTML. `shared.controls` перечисляет общие ID. Совпадающие общие контролы должны иметь одинаковые тип, начальные значения и ограничения; подписи могут различаться. Прочие значения остаются локальными. Общее состояние не сохраняется при переходе к другой статье. Экспорт отдельного SVG содержит текущее состояние только выбранной схемы.

## Вычисления и битовые операции

```diagram cvis
diagram "Битовые операции"
{
    control a "A": bits
    {
        count = 8;
        default = 182;
    }

    control b "B": bits
    {
        count = 8;
        default = 108;
    }

    control operation "Операция": tabs
    {
        options = [
            { label = "AND"; value = "AND"; },
            { label = "OR"; value = "OR"; },
            { label = "XOR"; value = "XOR"; }
        ];
        default = "AND";
    }

    val result = operation == "AND" ? bitAnd(a, b, 8) : operation == "OR" ? bitOr(a, b, 8) : bitXor(a, b, 8);

    column
    {
        gap = 12;

        row
        {
            gap = 12;

            metric "A"
            {
                id = "metric-1";
                code = formatNumber(a);
                width = 170;
                style = { valueSize = 23; };
            }

            metric "B"
            {
                id = "metric-2";
                code = formatNumber(b);
                width = 170;
                style = { valueSize = 23; };
            }

            metric "Result"
            {
                id = "metric-3";
                code = formatNumber(result);
                width = 170;
                style = { valueSize = 23; };
            }
        }

        row
        {
            gap = 4;
            children = [7, 6, 5, 4, 3, 2, 1, 0].map(bit => {
                kind = "node";
                id = concat("result-", bit);
                width = 68;
                title = formatNumber(bitAnd(shiftRight(result, bit, 8), 1, 8));
                text = formatNumber(bit);
                tone = bitAnd(shiftRight(result, bit, 8), 1, 8) == 1 ? "success" : "neutral";
            });
        }

        text "Операнды и результат — беззнаковые 8-битовые значения.";
    }
}
```

`$op` поддерживает `add`, `sub`, `mul`, `div`, `mod`, `min`, `max`, сравнения `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, логические операции `and`, `or`, `not`, а также `length`, `at`, `slice`, `sum`. Сравнения не приводят типы автоматически. `at` и `slice` проверяют границы, `slice` принимает исключающую правую границу.

Битовые операции `bitAnd`, `bitOr`, `bitXor`, `bitNot`, `shiftLeft`, `shiftRight` используют явную разрядность от 1 до 32. Разрядность — последний аргумент. Операнды беззнаковые, сдвиги логические. Логические `and` и `or` проверяют оба операнда; для ленивого выбора используется `$if`.

`$map` принимает массив до 128 элементов, имена `as` и необязательное `index`, а также `template`. Локальные переменные доступны через `$var`; перекрытие существующих переменных запрещено. Это ограниченная генерация списка элементов, не язык сценариев.

## Условное представление

```diagram cvis
diagram "Условное представление"
{
    control name "Имя": text
    {
        maxLength = 24;
        default = "Entry";
    }

    control details "Показать детали": toggle
    {
        default = true;
    }

    column
    {
        gap = 12;
        children =
        [
            { kind = "node"; title = concat("Type: ", name); tone = "owner"; },
            details ? { kind = "node"; id = "details"; text = "Дополнительное пояснение"; tone = "read"; } : { kind = "space"; height = 8; }
        ];
    }
}
```

`$if` принимает булево выражение и ветви `then` / `else`; вычисляется только выбранная ветвь. `all` при экспорте перебирает конечные варианты `tabs`, `select`, `steps`, `toggle`, но не историю нажатий кнопок или произвольные списки. Для конкретного состояния используется JSON-переопределение или меню SVG в Book.
