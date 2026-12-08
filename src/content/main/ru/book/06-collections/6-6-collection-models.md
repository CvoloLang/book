# 6.6 Модели коллекций

Массивы и срезы предоставляют индексируемую последовательность элементов. Поверх такого хранения можно реализовать коллекции, определяющие дополнительные правила добавления, удаления и доступа к элементам.

Здесь рассматриваются **абстрактные модели коллекций**, а не готовые типы или методы стандартной библиотеки Cvolo. Названия кнопок обозначают операции модели. Схемы не компилируют исходный код, не моделируют реальный аллокатор и не устанавливают ограничения на ёмкость реализации. Все четыре редактора работают независимо; ограничение в шесть элементов выбрано для наглядности.

## Список

Список позволяет обращаться к элементам по индексу, добавлять элементы в конец, вставлять и удалять их в произвольной позиции. В этой модели вставка сдвигает последующие элементы вправо, удаление — влево. Попробуйте вставить значение 40 по индексу 1: исходные элементы с индексами 1 и 2 изменят положение.

Для реализации списка на непрерывном буфере необходимо отдельно учитывать количество используемых элементов и ёмкость выделенной памяти. Если свободного места нет, рост требует нового буфера и переноса или копирования элементов согласно их типам.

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
        min = 0;
        max = 5;
        default = 1;
    }

    val count = length(items);

    action add "Add" when (count < 6)
    {
        append items(value);
    }

    action insert "Insert" when ((count < 6) && (index <= count))
    {
        append items(value);
        items = (items).map((entry, position) => ((position < index) ? entry : ((position == index) ? value : items[(position - 1)])));
    }

    action replace "Заменить" when (index < count)
    {
        items = (items).map((entry, position) => ((position == index) ? value : entry));
    }

    action removeAt "RemoveAt" when (index < count)
    {
        remove items(index);
    }

    action clear "Clear" when (count > 0)
    {
        items = [];
    }

    action resetValues "Сбросить"
    {
        reset items;
        reset value;
        reset index;
    }

    column
    {
        gap = 14;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Количество"; code = formatNumber(count); width = 130; }, { kind = "metric"; id = "metric-2"; title = "Лимит"; code = "6"; width = 130; }, { kind = "metric"; id = "metric-3"; title = "По индексу"; code = ((index < count) ? formatNumber(items[index]) : "—"); width = 130; }]; },
            { kind = "text"; text = "Элементы по индексам"; },
            { kind = "row"; gap = 6; children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == index) ? "owner" : "read"); }) : [{ kind = "node"; title = "Пустая коллекция"; width = 250; }]); },
            { kind = "text"; text = "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации."; }
        ];
    }
}
```

## Стек (LIFO)

Стек возвращает последним добавленный элемент первым. `Push` помещает значение на вершину, `Pop` удаляет вершину. Например, стек подходит для хранения истории отменяемых действий. Пустой стек не имеет вершины; модель запрещает удаление из него.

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

    action resetValues "Сбросить"
    {
        reset items;
        reset value;
    }

    column
    {
        gap = 14;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Количество"; code = formatNumber(count); width = 130; }, { kind = "metric"; id = "metric-2"; title = "Лимит"; code = "6"; width = 130; }, { kind = "metric"; id = "metric-3"; title = "Top"; code = ((count > 0) ? formatNumber(items[(count - 1)]) : "—"); width = 130; }]; },
            { kind = "text"; text = "Дно → вершина"; },
            { kind = "row"; gap = 6; children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == (count - 1)) ? "owner" : "read"); }) : [{ kind = "node"; title = "Пустая коллекция"; width = 250; }]); },
            { kind = "text"; text = "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации."; }
        ];
    }
}
```

## Очередь (FIFO)

Очередь возвращает первым ранее добавленный элемент. `Enqueue` добавляет значение в конец, `Dequeue` удаляет начало. Например, очередь может хранить ожидающие обработки события. Реализация на кольцевом буфере не обязана сдвигать данные при каждом удалении.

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

    action resetValues "Сбросить"
    {
        head = ((head + count) % 1000000);
        reset items;
        reset value;
    }

    column
    {
        gap = 14;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Количество"; code = formatNumber(count); width = 130; }, { kind = "metric"; id = "metric-2"; title = "Лимит"; code = "6"; width = 130; }, { kind = "metric"; id = "metric-3"; title = "Front"; code = ((count > 0) ? formatNumber(items[0]) : "—"); width = 130; }]; },
            { kind = "text"; text = "Начало → конец"; },
            { kind = "row"; gap = 6; children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("queue-", ((head + position) % 1000000)); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == 0) ? "owner" : "read"); }) : [{ kind = "node"; title = "Пустая коллекция"; width = 250; }]); },
            { kind = "text"; text = "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации."; }
        ];
    }
}
```

## Дек

Дек допускает добавление и удаление с обоих концов. Проверьте, как операции `PushFront`, `PushBack`, `PopFront` и `PopBack` влияют на последовательность. Дек может реализовать правила стека или очереди в зависимости от выбранных операций.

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
        items = (items).map((entry, position) => ((position < 0) ? entry : ((position == 0) ? value : items[(position - 1)])));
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

    action resetValues "Сбросить"
    {
        reset items;
        reset value;
    }

    column
    {
        gap = 14;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Количество"; code = formatNumber(count); width = 130; }, { kind = "metric"; id = "metric-2"; title = "Лимит"; code = "6"; width = 130; }, { kind = "metric"; id = "metric-3"; title = "Front"; code = ((count > 0) ? formatNumber(items[0]) : "—"); width = 130; }, { kind = "metric"; id = "metric-4"; title = "Back"; code = ((count > 0) ? formatNumber(items[(count - 1)]) : "—"); width = 130; }]; },
            { kind = "text"; text = "Начало → конец"; },
            { kind = "row"; gap = 6; children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = (((position == 0) || (position == (count - 1))) ? "owner" : "read"); }) : [{ kind = "node"; title = "Пустая коллекция"; width = 250; }]); },
            { kind = "text"; text = "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации."; }
        ];
    }
}
```

## Значение и идентичность

Два элемента могут содержать одинаковое значение, но представлять разные объекты или события. Следующая схема показывает, что после удаления первого запроса второй не становится первым объектом: меняется позиция, но не идентичность.

```diagram cvis
diagram "FIFO: идентичность запросов"
{
    control phase "Шаг": steps
    {
        options = [{ label = "В очереди"; value = 0; }, { label = "Первый запрос обработан"; value = 1; }];
        default = 0;
    }

    motion = (phase == 0 ? [{ kind = "move"; from = "processed-a"; to = "request-a"; }] : [{ kind = "move"; from = "request-a"; to = "processed-a"; }]);

    column
    {
        gap = 20;
        children = [
            { kind = "group"; title = "Очередь · начало слева"; width = 580; children = [{ kind = "row"; gap = 10; children = (phase == 0 ? [{ kind = "node"; id = "request-a"; title = "A: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "request-b"; title = "B: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "request-c"; title = "C: 9"; width = 114; height = 52; tone = "read"; }] : [{ kind = "node"; id = "request-b"; title = "B: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "request-c"; title = "C: 9"; width = 114; height = 52; tone = "read"; }, { kind = "space"; width = 114; height = 52; }]); }]; },
            { kind = "group"; title = "Обработано"; width = 580; children = [(phase == 0 ? { kind = "node"; title = "Нет запросов"; width = 114; height = 52; } : { kind = "node"; id = "processed-a"; title = "A: 7"; width = 114; height = 52; tone = "success"; })]; },
            { kind = "text"; text = "A и B имеют одинаковое значение 7, но различную идентичность. Уходит именно A; B и C сохраняют свои ID."; }
        ];
    }
}
```

## Итоги

При реализации коллекции необходимо отдельно выбрать представление, правила изменения размера, владение элементами и контракт доступа. Эти решения определяют стоимость операций и безопасность ссылок. Для Cvolo следует соблюдать правила перемещения, заимствования и времени жизни, рассмотренные в [главе 4](../04-types/index.md).

В следующей главе рассмотрим [необязательные значения и обработку ошибок](../07-errors/index.md).
