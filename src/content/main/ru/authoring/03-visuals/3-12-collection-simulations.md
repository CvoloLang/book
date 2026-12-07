# 3.12 Моделирование коллекций

Эти интерактивные модели используют одно и то же ограниченное состояние `list` и декларативные действия. Они показывают логическое поведение коллекций, а не конкретную реализацию или стратегию выделения памяти. Все четыре модели независимы. Лимит в шесть элементов выбран для наглядности; движок поддерживает до 128 скалярных элементов в списке.

## List

Add добавляет в конец; Insert вставляет по индексу (включая Count); «Заменить» меняет существующее значение; RemoveAt удаляет элемент. При недопустимом индексе соответствующая кнопка недоступна.

Щёлкните по ячейке, чтобы выбрать её и подставить текущее значение в поле «Значение». Измените его и нажмите «Заменить». Повторный щелчок снимает выделение (индекс −1); действия по индексу отключаются до нового выбора. Также работают Enter и пробел.

```diagram cvis
diagram "List"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Значение": number
    {
        min = -999;
        max = 999;
        default = 40;
    }

    control index "Индекс": number
    {
        min = -1;
        max = 5;
        default = 1;
    }

    val count = length(items);

    action add "Add" when (count < 6)
    {
        append items(value);
    }

    action insert "Insert" when ((index >= 0) && ((count < 6) && (index <= count)))
    {
        append items(value);
        items = (items).map((entry, position) => ((position < index) ? entry : ((position == index) ? value : at(items, (position - 1)))));
    }

    action replace "Заменить" when ((index >= 0) && (index < count))
    {
        items = (items).map((entry, position) => ((position == index) ? value : entry));
    }

    action removeItem "RemoveAt" when ((index >= 0) && (index < count))
    {
        remove items(index);
    }

    action clear "Clear" when (count > 0)
    {
        items = [];
        index = -1;
    }

    action resetItems "Сбросить"
    {
        reset items;
        reset value;
        reset index;
    }

    action select0 "Выбрать ячейку 0" hidden when (0 < count)
    {
        value = ((index == 0) ? value : at(items, 0));
        index = ((index == 0) ? -1 : 0);
    }

    action select1 "Выбрать ячейку 1" hidden when (1 < count)
    {
        value = ((index == 1) ? value : at(items, 1));
        index = ((index == 1) ? -1 : 1);
    }

    action select2 "Выбрать ячейку 2" hidden when (2 < count)
    {
        value = ((index == 2) ? value : at(items, 2));
        index = ((index == 2) ? -1 : 2);
    }

    action select3 "Выбрать ячейку 3" hidden when (3 < count)
    {
        value = ((index == 3) ? value : at(items, 3));
        index = ((index == 3) ? -1 : 3);
    }

    action select4 "Выбрать ячейку 4" hidden when (4 < count)
    {
        value = ((index == 4) ? value : at(items, 4));
        index = ((index == 4) ? -1 : 4);
    }

    action select5 "Выбрать ячейку 5" hidden when (5 < count)
    {
        value = ((index == 5) ? value : at(items, 5));
        index = ((index == 5) ? -1 : 5);
    }

    column
    {
        column
        {
            gap = 14;

            row
            {
                gap = 12;

                metric metric1
                {
                    title = "Количество";
                    code = formatNumber(count);
                    width = 145;
                }

                metric metric2
                {
                    title = "Лимит";
                    code = "6";
                    width = 145;
                }

                metric metric3
                {
                    title = "По индексу";
                    code = (((index >= 0) && (index < count)) ? formatNumber(at(items, index)) : "—");
                    width = 145;
                }
            }

            text
            {
                text = "Элементы по индексам";
            }

            row
            {
                gap = 6;
                children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == index) ? "owner" : "read"); action = concat("select", position); pressed = (position == index); }) : [{ kind = "node"; title = "Пустая коллекция"; width = 250; }]);
            }
        }

        text "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации.";
    }
}
```

## Stack (LIFO)

Push добавляет в конец; Pop удаляет последний элемент. Top показывает вершину без удаления.

```diagram cvis
diagram "Stack (LIFO)"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Значение": number
    {
        min = -999;
        max = 999;
        default = 40;
    }

    val count = length(items);

    action push "Push" when (count < 6)
    {
        append items(value);
    }

    action pop "Pop" when (count > 0)
    {
        remove items;
    }

    action clear "Clear" when (count > 0)
    {
        items = [];
    }

    action resetItems "Сбросить"
    {
        reset items;
        reset value;
    }

    column
    {
        column
        {
            gap = 14;

            row
            {
                gap = 12;

                metric metric1
                {
                    title = "Количество";
                    code = formatNumber(count);
                    width = 145;
                }

                metric metric2
                {
                    title = "Лимит";
                    code = "6";
                    width = 145;
                }

                metric metric3
                {
                    title = "Top";
                    code = ((count > 0) ? formatNumber(at(items, (count - 1))) : "—");
                    width = 145;
                }
            }

            text
            {
                text = "Дно → вершина";
            }

            row
            {
                gap = 6;
                children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == (count - 1)) ? "owner" : "read"); }) : [{ kind = "node"; title = "Пустая коллекция"; width = 250; }]);
            }
        }

        text "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации.";
    }
}
```

## Queue (FIFO)

Enqueue добавляет в конец; Dequeue удаляет первый элемент. Front показывает следующий удаляемый элемент.

```diagram cvis
diagram "Queue (FIFO)"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Значение": number
    {
        min = -999;
        max = 999;
        default = 40;
    }

    control head "Идентификатор начала": number
    {
        min = 0;
        max = 999999;
        default = 0;
        visibleWhen = false;
    }

    val count = length(items);

    action enqueue "Enqueue" when (count < 6)
    {
        append items(value);
    }

    action dequeue "Dequeue" when (count > 0)
    {
        remove items(0);
        head = ((head + 1) % 1000000);
    }

    action clear "Clear" when (count > 0)
    {
        head = ((head + count) % 1000000);
        items = [];
    }

    action resetItems "Сбросить"
    {
        head = ((head + count) % 1000000);
        reset items;
        reset value;
    }

    column
    {
        column
        {
            gap = 14;

            row
            {
                gap = 12;

                metric metric1
                {
                    title = "Количество";
                    code = formatNumber(count);
                    width = 145;
                }

                metric metric2
                {
                    title = "Лимит";
                    code = "6";
                    width = 145;
                }

                metric metric3
                {
                    title = "Front";
                    code = ((count > 0) ? formatNumber(at(items, 0)) : "—");
                    width = 145;
                }
            }

            text
            {
                text = "Начало → конец";
            }

            row
            {
                gap = 6;
                children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("queue-", ((head + position) % 1000000)); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == 0) ? "owner" : "read"); }) : [{ kind = "node"; title = "Пустая коллекция"; width = 250; }]);
            }
        }

        text "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации.";
    }
}
```

## Deque

Добавление и удаление доступны с обоих концов. Front и Back показывают текущие значения.

```diagram cvis
diagram "Deque"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Значение": number
    {
        min = -999;
        max = 999;
        default = 40;
    }

    val count = length(items);

    action pushFront "PushFront" when (count < 6)
    {
        append items(value);
        items = (items).map((entry, position) => ((position < 0) ? entry : ((position == 0) ? value : at(items, (position - 1)))));
    }

    action pushBack "PushBack" when (count < 6)
    {
        append items(value);
    }

    action popFront "PopFront" when (count > 0)
    {
        remove items(0);
    }

    action popBack "PopBack" when (count > 0)
    {
        remove items;
    }

    action clear "Clear" when (count > 0)
    {
        items = [];
    }

    action resetItems "Сбросить"
    {
        reset items;
        reset value;
    }

    column
    {
        column
        {
            gap = 14;

            row
            {
                gap = 12;

                metric metric1
                {
                    title = "Количество";
                    code = formatNumber(count);
                    width = 145;
                }

                metric metric2
                {
                    title = "Лимит";
                    code = "6";
                    width = 145;
                }

                metric metric3
                {
                    title = "Front";
                    code = ((count > 0) ? formatNumber(at(items, 0)) : "—");
                    width = 145;
                }

                metric metric4
                {
                    title = "Back";
                    code = ((count > 0) ? formatNumber(at(items, (count - 1))) : "—");
                    width = 145;
                }
            }

            text
            {
                text = "Начало → конец";
            }

            row
            {
                gap = 6;
                children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = (((position == 0) || (position == (count - 1))) ? "owner" : "read"); }) : [{ kind = "node"; title = "Пустая коллекция"; width = 250; }]);
            }
        }

        text "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации.";
    }
}
```

## Как это устроено

Все действия составлены из `append`, `remove`, `set` и `reset`. Замена по индексу использует `$map` и `$if`. Вставка сначала добавляет элемент, затем перестраивает список через `$map`; обе операции атомарны. ID списка и дека обозначают позиции. FIFO использует скрытый счётчик начала очереди, чтобы сохранять идентичность оставшихся элементов даже при совпадении значений. Модели не претендуют на реализацию типов стандартной библиотеки Cvolo, гарантий сложности, роста ёмкости или физического кольцевого буфера.

## Идентичность элементов

В FIFO выше идентификаторы сохраняются благодаря счётчику начала очереди; далее показан перенос между отдельными областями. Для демонстрации реального перемещения можно задать состояния со стабильными идентификаторами запросов, даже если их значения совпадают.

```diagram cvis
diagram "FIFO: идентичность запросов"
{
    control stage "Шаг": steps
    {
        options = [{ label = "В очереди"; value = 0; }, { label = "Первый запрос обработан"; value = 1; }];
        default = 0;
    }

    motion = (stage == 0 ? [{ kind = "move"; from = "processedA"; to = "requestA"; }] : [{ kind = "move"; from = "requestA"; to = "processedA"; }]);

    column
    {
        column
        {
            gap = 34;

            group
            {
                title = "Очередь · начало слева";
                width = 580;

                row
                {
                    gap = 10;
                    children = (stage == 0 ? [{ kind = "node"; id = "requestA"; title = "A: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "requestB"; title = "B: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "requestC"; title = "C: 9"; width = 114; height = 52; tone = "read"; }] : [{ kind = "node"; id = "requestB"; title = "B: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "requestC"; title = "C: 9"; width = 114; height = 52; tone = "read"; }, { kind = "space"; width = 114; height = 52; }]);
                }
            }

            group
            {
                title = "Обработано";
                width = 580;
                children = [(stage == 0 ? { kind = "node"; title = "Нет запросов"; width = 114; height = 52; } : { kind = "node"; id = "processedA"; title = "A: 7"; width = 114; height = 52; tone = "success"; })];
            }
        }

        text "A и B имеют одинаковое значение 7, но различную идентичность. Уходит именно A; B и C сохраняют свои ID.";
    }
}
```

