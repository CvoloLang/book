# 7. Пользовательские коллекции и владение

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Это проект последнего этапа 0.0.22, после архитектурного фундамента 0.0.21 и до Shared refvar 0.0.23. Цель — позволить пользовательским коллекциям участвовать в анализе хранения и владения без жёстко заданной реализации коллекции.

## Хранение не равно живому объекту

```cvolo
[OwningStorage(buffer)]
[StorageExtent(buffer, capacity)]
[ElementState(buffer, IsElementLive)]
public struct List<T>
{
    T* buffer;
    nuint count;
    nuint capacity;
}

public extension List<T>
{
    bool IsElementLive(ref this, nuint index)
    {
        return index < count;
    }
}
```

Это исключительно кандидатный API и пример описания префикса, **не полноценный безопасный List**. Буфер выделен на capacity элементов, но только первые count содержат живые объекты. Предикат IsElementLive не доказывает сам себе корректность count <= capacity, владение памятью, bounds или lifetime. Компилятор должен проверить контракт либо явно учитывать доверенную unsafe границу. Атрибуты сами не перемещают и не уничтожают ресурсы.

Попробуйте инициализировать слот и извлечь последний элемент. Здесь Capacity фиксирована в четыре слота, рост и payload намеренно не моделируются.

```diagram cvis
diagram "Живые элементы и выделенная память"
{
    control items "Живые ресурсы": list
    {
        itemType = "number";
        maxLength = 4;
        default = [1, 2];
    }

    control nextId "Next resource": number
    {
        min = 3;
        max = 999;
        default = 3;
        visibleWhen = false;
    }

    control taken "Переданные": list
    {
        itemType = "number";
        maxLength = 16;
        default = [];
    }

    control destroyed "Destroyed": number
    {
        min = 0;
        max = 999;
        default = 0;
        visibleWhen = false;
    }

    val count = length(items);

    action initialize "Инициализировать" when (count < 4 && nextId < 999)
    {
        append items(nextId);
        nextId += 1;
    }

    action take "Извлечь последний" when (count > 0 && length(taken) < 16)
    {
        append taken(at(items, count - 1));
        remove items;
    }

    action destroy "Уничтожить последний" when (count > 0 && destroyed < 999)
    {
        remove items;
        destroyed += 1;
    }

    action resetValues "Сброс модели"
    {
        reset items;
        reset nextId;
        reset taken;
        reset destroyed;
    }

    column
    {
        gap = 16;

        row
        {
            gap = 12;
            children = [
                { kind = "metric"; title = "Count / Capacity"; code = concat(count, " / 4"); width = 165; },
                { kind = "metric"; title = "Передано"; code = formatNumber(length(taken)); width = 150; },
                { kind = "metric"; title = "Уничтожено"; code = formatNumber(destroyed); width = 150; }
            ];
        }

        row
        {
            gap = 8;
            children = [0, 1, 2, 3].map(index => {
                kind = "node";
                id = concat("slot-", index);
                title = concat("[", index, "]");
                text = index < count ? concat("R", at(items, index)) : "Свободен";
                tone = index < count ? "owner" : "neutral";
                width = 115;
            });
        }

        text "Переданные ресурсы остаются у получателя:";

        column
        {
            gap = 6;
            children = length(taken) == 0 ? [{ kind = "node"; title = "—"; width = 160; tone = "neutral"; }] : [
                { kind = "node"; title = "Последний полученный"; code = concat("R", at(taken, length(taken) - 1)); width = 250; tone = "success"; }
            ];
        }

        text "Take не увеличивает Destroyed. В обоих случаях память остаётся выделенной. Очистка у получателя вне этой ограниченной учебной модели.";
    }
}
```

При take объект переносится, исходный слот становится недоступным без уничтожения перемещённого ресурса. Destroy уничтожает живой объект один раз; replace очищает старый и устанавливает новый в установленном порядке. Borrow не переносит владение, relocate сохраняет уникального владельца и инвалидирует затронутые ссылки.

## Свой способ представления
List может использовать count/capacity, RingBuffer — head/count/capacity, ObjectPool — free list или bitmap, Dictionary — теги и отдельные key/value слоты. LinkedList и BTree требуют нескольких областей и владеющих/невладеющих связей. Graph/arena может хранить невладеющие циклические ссылки при внешнем владельце. Это цели покрытия контрактов, не перечень реализованных проверенных коллекций.

Кандидаты методов: ElementInitialize, ElementTake, ElementDestroy, ElementReplace, ElementBorrow, OwnershipTransfer. Они описывают эффекты, которые требуется проверить; не являются альтернативными операциями присваивания. Успешный и неуспешный результат могут иметь разные эффекты; ссылка должна иметь доказанное происхождение и lifetime.

## Цена безопасности
Обычные неаннотированные типы сохраняют текущие правила. Для доказанного состояния не нужны лишние runtime проверки; при законной динамической неопределённости выполняется достаточная проверка до опасного действия; если доказательства или поддержанной проверки недостаточно, safe код отклоняется. Частично доступные владельцы должны переносить необходимое состояние живости и cleanup через поддержанные границы. Не требуется обязательный bitmap, GC, глобальный реестр или объект на каждый слот. Не обещается отсутствие накладных расходов при любых операциях.

Публичные атрибуты, их аргументы, proof limits, ABI и условные эффекты ещё требуют согласования; не использовать их как готовый SDK. Не активировать Shared refvar раньше отдельного релиза.

## Живость, доступность и доказательство

Память, слот, живой объект и ресурс — разные вещи. Даже если два zero-sized элемента имеют одинаковый адрес, логические слоты могут быть разными. IsElementLive возвращает bool о живости в допустимой области запроса. MaybeLive означает неопределённость анализа, не третье обязательное состояние runtime. False для индекса за пределами capacity не доказывает, что там есть свободный слот.

| Факт | Чего он не доказывает сам по себе |
| --- | --- |
| Выделенная память | Что объект инициализирован |
| Живой объект | Что разрешено читать через данный указатель |
| Совпадающий адрес | Что два места имеют одну логическую идентичность |
| Известный owner | Что нет пересекающегося borrow |
| Указанный предикат | Что его утверждение корректно |

Для безопасного обращения нужны соответствующие bounds, alignment, provenance, allocation lifetime и разрешённая capability. Известное нарушение отклоняется при компиляции; допустимая динамическая неопределённость требует достаточной проверки до операции, с текущими операндами без повторного вычисления. Если такой проверки нет и доказательства недостаточно, safe код отклоняется. Проверенный контракт и доверенное unsafe предположение не следует смешивать.


```diagram cvis
diagram "Обращение к слоту"
{
    control scenario "Что известно": tabs
    {
        default = "0";
        options = [{ label = "Доказано"; value = "0"; }, { label = "Динамический индекс"; value = "1"; }, { label = "Известно пусто"; value = "2"; }, { label = "Нет доказательства"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Операция"; text = "Живой слот, bounds и borrow доказаны"; tone = "read"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Разрешено; лишняя проверка не нужна"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Операция"; text = "Достаточная поддерживаемая проверка существует"; tone = "read"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Проверка до доступа; failure по panic policy"; tone = "owner"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; title = "Операция"; text = "Чтение перемещённого объекта"; tone = "error"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Ошибка компиляции"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Операция"; text = "Неизвестное происхождение или overlap"; tone = "error"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Safe код отклоняется, если нет достаточной проверки"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


### Выведенная и декларированная живость

Q104–106 отдают приоритет выводу и проверяемым необязательным контрактам. Модель не утверждает отложенную политику проверок и unsafe trust (Q108).

```diagram cvis
diagram "Предикат живости не является утверждением истины"
{
    control scenario "Сценарий": tabs
    {
        default = "0";
        options = [{ label = "Вывод"; value = "0"; }, { label = "Декларация"; value = "1"; }, { label = "Ложный факт"; value = "2"; }, { label = "Вне bounds"; value = "3"; }, { label = "Мутация"; value = "4"; }];
    }

    edges = (scenario == "0" ? [{ from = "index"; to = "s1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "s1"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "index"; to = "s1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "s1"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "index"; to = "s4"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "s4"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "3" ? [{ from = "index"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "index"; to = "s1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "s1"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "3"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "1"; tone = "read"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Доказанная живость"; text = "Выведено из кода"; tone = "success"; width = 500; }] :
        scenario == "1" ? [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "3"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "1"; tone = "read"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Доказанная живость"; text = "Проверенный предикат"; tone = "success"; width = 500; }] :
        scenario == "2" ? [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "3"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "4"; tone = "read"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Отказ"; text = "true ≠ Live"; tone = "error"; width = 500; }] :
        scenario == "3" ? [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "3"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "6"; tone = "error"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Отказ"; text = "Нет допустимого слота"; tone = "error"; width = 500; }] :
        [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "2"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "1"; tone = "read"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Перепроверить доказательство"; text = "Зависимые факты инвалидированы"; tone = "owner"; width = 500; }]);
    }
}
```

## Успех и неуспех — разные эффекты

Результат Some при извлечении переносит объект из действительного живого слота, не уничтожая перенесённый ресурс. Результат None, когда извлечения не было, не должен получать эффект успешного Take. Если аргумент операции был потреблён на обеих ветвях, неуспех не восстанавливает его автоматически. Аналогично необходимо различать Ok/Err по реально описанным эффектам. Точные outcome clauses атрибутов не утверждены.


```diagram cvis
diagram "Условный Take"
{
    control scenario "Результат": tabs
    {
        default = "0";
        options = [{ label = "Some"; value = "0"; }, { label = "None"; value = "1"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "До"; text = "Слот содержит ресурс R"; tone = "owner"; width = 540; },
                { kind = "node"; title = "После"; text = "Слот недоступен; R принадлежит результату"; tone = "success"; width = 540; },
                { kind = "node"; title = "Уничтожение"; text = "Владелец результата отвечает за R"; tone = "read"; width = 540; }
            ] :
            [
                { kind = "node"; title = "До"; text = "Извлекаемого объекта нет"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "После"; text = "Успешного переноса не было"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "Аргументы"; text = "Потребление по общей части контракта сохраняется"; tone = "read"; width = 540; }
            ]
        );
    }
}
```


Рекомендация Q107 (не утверждена): временное нарушение представления при внутреннем изменении предполагалось допускать только при учёте реальных lifetime-переходов и восстановлении инварианта на требуемых границах наблюдения. Нельзя передать callback или destructor состояние, в котором count заявляет живой объект, а тот уже перемещён. Изменение счётчика или тега само по себе не создаёт и не восстанавливает объект. Не вводится новая политика panic unwinding.

## Разные контейнеры — один смысл операций

| Представление | Что должна позволить выразить будущая модель |
| --- | --- |
| Fixed array | Частичное перемещение через поддерживаемую границу, cleanup живых элементов |
| HeapArray | Собственный allocator instance, живые слоты, логическая ZST-идентичность |
| List | Живой префикс, сдвиг, рост, замена без обязательного bitmap |
| RingBuffer | Wraparound, пустой/полный буфер, перенос активного элемента |
| ObjectPool | Независимое освобождение/повторное использование слота; stale handles |
| Dictionary | Теги, tombstones, key/value, rehash и cleanup ошибок |
| LinkedList | Владеющая цепочка и невладеющие обратные ссылки, detach/splice |
| BTree | Передача median и child owners при split/merge, частичный cleanup |
| Graph/arena | Внешний owner и невладеющие циклы без автоматического GC |

Для ObjectPool показанная ниже схема использует условный bitmap только для иллюстрации: API может использовать free list или другое состояние. Освобождение слота не освобождает всю allocation. Старый handle не получает автоматически доступ к новому объекту в том же слоте; конкретная generation policy остаётся контейнерной.


```diagram cvis
diagram "Повторное использование слота"
{
    control scenario "Состояние": tabs
    {
        default = "0";
        options = [{ label = "До release"; value = "0"; }, { label = "Release"; value = "1"; }, { label = "Reuse"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Slot 1"; text = "Живой объект A"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Handle"; text = "Ссылается на A в допустимых условиях"; tone = "read"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Slot 1"; text = "Свободен; A уничтожен по контракту release"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "Handle"; text = "Больше не даёт доступ к A"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Slot 1"; text = "Новый объект B"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Старый handle"; text = "Нельзя считать ссылкой на B только по индексу"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


Набор контейнеров — цели проверки, а не список готовых реализаций. Типовые атрибуты связываются с декларациями регионов и предикатов; method attributes описывают реальные эффекты. Эффект на весь регион может быть консервативным may-effect, а не доказательством изменения ровно одного элемента. Отдельно нужны правила выбора места, purity, lifetime, trust, условных эффектов и package ABI. При переносе частично доступного владельца необходимые факты живости и cleanup следуют за ним только по согласованным границам.

Измерять следует реальные allocations, checks, metadata и стоимость операций. Не требуется дополнительный bitmap для доказанного префикса, но это не обещание нулевой стоимости любого динамического доступа. См. [практическую модель RingBuffer](../02-practical-new-era/07-ring-buffer.md).

Далее: [просмотр итогового типа](08-tooling.md).

**Источники проекта:** [Extensible Storage and Ownership Contracts](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Extensible%20Storage%20and%20Ownership%20Contracts.md).
