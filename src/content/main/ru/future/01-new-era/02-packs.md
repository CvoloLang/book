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

Items — логическая группа плоских полей, а не ещё одна вложенная структура. Выбор по типу должен быть однозначным; два int не позволяют выбирать произвольное поле. Точный синтаксис доступа через группу остаётся открытым. Прямой структурный контракт не ищет совпадение внутри произвольной группы.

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
    control scenario "Раскрытие": tabs
    {
        default = "0";
        options = [{ label = "Обычное"; value = "0"; }, { label = "Option"; value = "1"; }, { label = "Повтор типа"; value = "2"; }, { label = "Повтор имени"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "N"; text = "Count: int, Enabled: bool"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Data"; text = "int Count; bool Enabled;"; tone = "owner"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "N"; text = "Count: int, Enabled: bool"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Partial"; text = "int? Count; bool? Enabled;"; tone = "owner"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "N"; text = "X: int, Y: int"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Data"; text = "Два независимых поля"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "N"; text = "X: int, X: bool"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Data"; text = "Конфликт имён; нет итогового типа"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

Размер и порядок в памяти определяются обычным layout конкретного типа, а не индексом пакета. Владение, инициализация, перемещения и уничтожение работают с реальными полями. Статический foreach разбирается в [гарантиях и вычислениях](06-guarantees.md). Полный исходный Variadic Generics INC отсутствует; формы группового доступа, правила аргументов/default и control flow нельзя считать замороженными.

## Фиксированные аргументы вокруг пакета

В восстановленной модели один pack может находиться между фиксированными параметрами. Рассмотрим схему привязки, а не новый вариант синтаксиса декларации. Если слева и справа требуется по одному типу, первый и последний аргументы связываются с ними, остальные — с пакетом. При двух аргументах середина пуста; при одном аргументе не хватает обязательной позиции. Точные правила default и inference ещё следует восстановить по оригиналу.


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

Плоские поля могут быть доступны через логическую группу, но адресуемый объект остаётся одним физическим слотом. Для пакета Count:int, Limit:int, Enabled:bool выбор по int неоднозначен; именованный выбор Count и Limit различает поля. Выбор bool в этой модели однозначен. Точное написание селекторов не восстановлено, поэтому в схеме намеренно нет нового Cvolo-синтаксиса.


```diagram cvis
diagram "Логическая группа Items"
{
    control scenario "Выбор": tabs
    {
        default = "0";
        options = [{ label = "По имени Count"; value = "0"; }, { label = "По типу int"; value = "1"; }, { label = "По типу bool"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Items"; text = "Count:int · Limit:int · Enabled:bool"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Конкретный слот Count"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Items"; text = "Count:int · Limit:int · Enabled:bool"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Два кандидата, требуется однозначный выбор"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Items"; text = "Count:int · Limit:int · Enabled:bool"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Единственный подходящий слот Enabled"; tone = "success"; width = 540; }
            ]
        );
    }
}
```


Длина пакета ..N.Length и логический индекс определяются последовательностью типов, а не размещением полей в байтах. Даже если оптимизация layout меняет физический порядок, это не меняет индекс в pack. Два способа обращения к одному слоту не создают отдельные borrow или drop-обязательства. Повторное использование alias не означает новый номинальный тип; порядок и наблюдаемые имена сохраняются. Неявный вывод произвольной формы из тела функции и runtime tuple как носитель pack не были выбраны.

Static foreach — упорядоченное раскрытие с отдельной привязкой текущего элемента; точные break/continue/return/defer остаются открытыми. Пакет нельзя получить из runtime списка типов. Смысл embed, union, reflection и требований к каждому элементу задаётся их собственными интеграциями, не скрытым расширением первоначального pack.

[История выбора модели](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/02%20-%20Variadic%20Generics.md).

Далее: [композиция типов](03-composition.md).

**Источники проекта:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md).
