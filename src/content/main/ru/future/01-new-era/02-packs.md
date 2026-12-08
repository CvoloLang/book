# 2. Обобщённые пакеты типов

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Обычный generic меняет тип заранее объявленного поля. Но что делать, если сам набор полей зависит от параметров? Пакет позволяет передать упорядоченный список типов и при необходимости имена будущих полей.

## Именованные элементы и раскрытие

```cvolo
struct Data<..N>
{
    public ..N;
}

alias Sample = Data<Count: int, Enabled: bool>;
```

У конкретного Data есть настоящие поля Count и Enabled. Пакет существует только при компиляции, не является массивом, tuple или runtime-объектом. Для прямого раскрытия имена обязательны. Два поля типа int с разными именами разрешены; повтор имени при генерации — ошибка. Порядок и наблюдаемые имена участвуют в идентичности специализации. В одном списке параметров не более одного пакета; фиксированные параметры могут быть до и после него. Пустой пакет разрешён, если итоговое объявление допустимо.

## Переиспользование набора

```cvolo
alias ..Fields =
{
    int Count;
    bool Enabled;
};

alias Sample = Data<..Fields>;
```

Пакетный alias хранит описание, а не значение; generic alias может подставлять параметры. Длина `..N.Length` и индекс — логические, не байтовые смещения. Точная форма индексирования ещё требует восстановления оригинального INC.

## Логическая группировка

```cvolo
struct Grouped<..N>
{
    public ..N Items;
}
```

Items — логическое пространство имён плоских полей. Q26–30 утверждают доступ через точку, имена Item0/Item2 для безымянных элементов по исходным позициям и запрещают групповые индексные и типовые селекторы. Прямой структурный контракт не ищет совпадение внутри произвольной группы.

## Преобразование типов элементов

```cvolo
struct Partial<..N>
{
    public ..N?;
}
```

Формы `..N[]` и `..N?` поэлементно образуют массивы и Option, сохраняя имена. Вложенный Option не схлопывается автоматически. Например, отсутствие поля в обновлении и явная установка None — разные состояния. Это генерация объявления, не изменение значений.

```diagram cvis
diagram "Пакет → реальные поля"
{
    control entries "Элементы": list
    {
        itemType = "string";
        maxLength = 5;
        default = ["Count: int", "Enabled: bool"];
    }

    control transform "Раскрытие": tabs
    {
        default = "plain";
        options = [{ label = "Обычное"; value = "plain"; }, { label = "Option"; value = "option"; }, { label = "Массив"; value = "array"; }];
    }

    val count = length(entries);

    action addField "Добавить поле" when count < 5
    {
        append entries(concat("Extra", count, ": int"));
    }

    action removeField "Удалить последний" when count > 0
    {
        remove entries;
    }

    action resetPack "Сброс"
    {
        reset entries;
        reset transform;
    }

    column
    {
        gap = 16;

        text "Упорядоченные статические элементы";

        row
        {
            gap = 8;
            children = count > 0 ? entries.map((entry, index) => {
                kind = "node";
                id = concat("entry-", index);
                title = entry;
                text = concat("#", index);
                tone = "read";
                width = 102;
            }) : [{ kind = "node"; title = "Пустой pack"; width = 220; tone = "neutral"; }];
        }

        code
        {
            language = "cvolo";
            code = transform == "plain" ? "struct Data<..N>\n{\n    public ..N;\n}" : transform == "option" ? "struct Partial<..N>\n{\n    public ..N?;\n}" : "struct Columns<..N>\n{\n    public ..N[];\n}";
            highlightLines = [3];
            width = 500;
        }

        text "Эффективные типы полей (имена сохранены)";

        row
        {
            gap = 8;
            children = count > 0 ? entries.map((entry, index) => {
                kind = "node";
                id = concat("field-", index);
                title = concat(entry, transform == "plain" ? "" : transform == "option" ? "?" : "[]");
                text = concat("#", index);
                tone = "owner";
                width = 102;
            }) : [{ kind = "node"; title = "Нет сгенерированных полей"; width = 250; tone = "neutral"; }];
        }

        text "Редактор использует уникальные учебные имена. Это образование типов, не runtime-хранение и не парсер произвольного синтаксиса.";
    }
}
```

Размер и порядок в памяти определяются обычным layout конкретного типа, а не индексом пакета. Владение, инициализация, перемещения и уничтожение работают с реальными полями. Статический foreach разбирается в [гарантиях и вычислениях](06-guarantees.md). Полный исходный Variadic Generics INC отсутствует; проверка исходной грамматики и реализации inference остаётся; действуют авторские решения о группах, default и control flow.

## Фиксированные аргументы вокруг пакета

В восстановленной модели один pack может находиться между фиксированными параметрами. Рассмотрим схему привязки, а не новый вариант синтаксиса декларации. Если слева и справа требуется по одному типу, первый и последний аргументы связываются с ними, остальные — с пакетом. При двух аргументах середина пуста; при одном аргументе не хватает обязательной позиции. Имя в фиксированной позиции запрещено. Generic-списки с pack не имеют default в 0.0.22; автоматический variadic inference входит в scope, точные этапы привязки ещё проверяются.


```diagram cvis
diagram "Распределение generic-аргументов"
{
    control scenario "Аргументы": tabs
    {
        default = "0";
        options = [{ label = "A, B, C, D"; value = "0"; }, { label = "A, D"; value = "1"; }, { label = "A"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Фиксированный слева"; text = "A"; tone = "read"; width = 540; },
                { kind = "node"; title = "Pack"; text = "B, C"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Фиксированный справа"; text = "D"; tone = "read"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Фиксированный слева"; text = "A"; tone = "read"; width = 540; },
                { kind = "node"; title = "Pack"; text = "Пустой"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "Фиксированный справа"; text = "D"; tone = "read"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Обязательные позиции"; text = "Недостаточно аргументов"; tone = "error"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Нельзя изобрести недостающий тип"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


## Группа — не вложенная структура

Для Grouped<int, Weight: float, bool> реальные логические пути — Items.Item0, Items.Weight и Items.Item2. Доступ через точку выбирает фактический слот. Групповая индексация и выбор по типу не поддерживаются, даже если тип единственный.


```diagram cvis
diagram "Логическая группа Items"
{
    control selection "Доступ": tabs
    {
        default = "named";
        options = [{ label = "Items.Weight"; value = "named"; }, { label = "Items.Item0"; value = "synthetic"; }, { label = "Items[0]"; value = "index"; }, { label = "По типу"; value = "type"; }];
    }

    edges = selection == "named" ? [{ from = "access"; to = "weight"; fromSide = "bottom"; toSide = "top"; }] : selection == "synthetic" ? [{ from = "access"; to = "item0"; fromSide = "bottom"; toSide = "top"; }] : [];

    column
    {
        gap = 24;

        code
        {
            language = "cvolo";
            code = "alias Sample = Grouped<int, Weight: float, bool>;";
            width = 540;
        }

        node access
        {
            title = selection == "named" ? "sample.Items.Weight" : selection == "synthetic" ? "sample.Items.Item0" : selection == "index" ? "sample.Items[0]" : "Выбор по типу";
            text = selection == "named" || selection == "synthetic" ? "Точный логический путь" : "Недопустимый селектор";
            tone = selection == "named" || selection == "synthetic" ? "success" : "error";
            width = 300;
        }

        row
        {
            gap = 10;
            children = [
                { kind = "node"; id = "item0"; title = "Items.Item0"; text = "int"; width = 155; tone = selection == "synthetic" ? "owner" : "read"; },
                { kind = "node"; id = "weight"; title = "Items.Weight"; text = "float"; width = 155; tone = selection == "named" ? "owner" : "read"; },
                { kind = "node"; id = "item2"; title = "Items.Item2"; text = "bool"; width = 155; tone = "read"; }
            ];
        }

        text "Три обычных слота; Items не является хранимым объектом. Синтетические имена используют исходные позиции pack.";
    }
}
```


Длина пакета ..N.Length и логический индекс определяются последовательностью типов, а не размещением полей в байтах. Даже если оптимизация layout меняет физический порядок, это не меняет индекс в pack. Два способа обращения к одному слоту не создают отдельные borrow или drop-обязательства. Повторное использование alias не означает новый номинальный тип; порядок и наблюдаемые имена сохраняются. Неявный вывод произвольной формы из тела функции и runtime tuple как носитель pack не были выбраны.

Static foreach раскрывается по порядку с отдельной привязкой текущего элемента; Q96–98 сохраняют обычные break, continue, return и defer. Пакет нельзя получить из runtime списка типов. Смысл embed, union, reflection и требований к каждому элементу задаётся их собственными интеграциями, не скрытым расширением первоначального pack.

[История выбора модели](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/02%20-%20Variadic%20Generics.md).

Далее: [композиция типов](03-composition.md).

**Источники проекта:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md).
