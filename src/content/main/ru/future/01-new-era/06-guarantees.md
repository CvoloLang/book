# 6. Гарантии и статическое вычисление

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Обобщённому алгоритму мало узнать имя типа. Иногда ему нужно доказать, что значение можно копировать, или что тип имеет нужное представление на целевой платформе. При этом произвольная функция, возвращающая true, не должна разрешать опасную операцию.

## Возможности компилятора

```cvolo
struct Pair<T>
{
    public T First;
    public T Second;
}

Pair<T> Duplicate<T>(T value) where typeof<T>().IsCopyType
{
    return Pair<T>
    {
        First = value,
        Second = value
    };
}
```

Q99 утверждает typeof<T>().IsCopyType как каноническое свойство компилятора. Выполненное распознанное ограничение даёт положительное доказательство Copy; пользовательский bool не даёт. Copy не означает побитовое копирование, сырую сериализацию, FFI или потокобезопасность.

## Логические комбинации

```cvolo
where T : IHealth && IPosition
where T : IHealth || IEnergy
where T : (IHealth || IEnergy) && IIdentity
```

AND предоставляет совместные доказанные требования. OR разрешает любую ветвь, но тело видит лишь гарантии, общие для всех допустимых ветвей. Если только IHealth имеет Health, при IHealth || IEnergy нельзя обращаться к Health без дополнительного доказательства. Одинакового имени члена в разных ветвях недостаточно: нужны совместимые гарантии и однозначное свидетельство доступа. Точные грамматика и правила пересечения требований открыты.

```diagram cvis
diagram "Гарантии в generic теле"
{
    control scenario "Ограничение": tabs
    {
        options = [{ label = "AND"; value = "0"; }, { label = "OR"; value = "1"; }];
        default = "0";
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "IPosition"; text = "X, Y"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Доступно"; text = "Health, X, Y"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "IEnergy"; text = "Energy"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Доступно"; text = "Ни Health, ни Energy не гарантированы"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

## Переиспользуемые ограничения

```cvolo
alias NetworkData<T> = where
    typeof<T>().IsCopyType && sizeof<T>() <= 1024;

alias NetworkEntity<T> = where
    T : IIdentity && NetworkData<T>;
```

Шаблоны where — кандидат: они должны переносить доказательства, а не только итоговый bool. Обычные predicates могут отклонять тип, но не создавать гарантию безопасности. Возможности потоков и общей модели concurrency отложены.


```cvolo
struct Storage<..N> where ..N : Copyable
{
    public ..N;
}
```

Q102 различает where N : Copyable (один generic) и where ..N : Copyable (каждый элемент pack). Copyable — пример обычного контракта, не встроенное свойство Copy. Пустой pack удовлетворяет универсальному условию, но итоговое объявление проверяется отдельно.

## Статическое раскрытие цикла

```cvolo
foreach (val field in fields)
{
    writer.Write(field.Get(ref value));
}
```

fields — статическая последовательность дескрипторов; раскрытие определяется семантической категорией. Для Id, Name, Health модель соответствует трём конкретным runtime вызовам writer.Write. Обычный foreach остаётся runtime циклом. Действия writer не исполняются компилятором.

```diagram cvis
diagram "Статический цикл"
{
    control scenario "Этап": steps
    {
        options = [{ label = "Компиляция"; value = "0"; }, { label = "Выполнение"; value = "1"; }];
        default = "0";
        playback = { interval = 1500; };
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "Fields"; text = "Id · Name · Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Раскрытие"; text = "Три статически выбранные операции"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Runtime эффекты"; text = "Ещё не выполнены"; tone = "neutral"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Write #1"; text = "value.Id"; tone = "success"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Write #2"; text = "value.Name"; tone = "success"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Write #3"; text = "value.Health"; tone = "success"; width = 540; }
            ]
        );
    }
}
```

Val не является признаком фазы. Q95 утверждает ограниченное детерминированное вычисление, фильтры и простые переиспользуемые функции; полный CTFE отложен. Q96–98 утверждают обычные foreach, break, continue, return и defer. Точный набор операций и lowering ещё проверяются. Никаких скрытых runtime-эффектов при компиляции.

### Runtime-управление при статическом раскрытии

В модели ветвление происходит перед записью Name, после активации локального defer. Каждый путь сохраняет обычную очистку; статическая форма не меняется.

```diagram cvis
diagram "Статический foreach: управление выполнением"
{
    control scenario "Выполнение": tabs
    {
        default = "0";
        options = [{ label = "Normal"; value = "0"; }, { label = "Continue"; value = "1"; }, { label = "Break"; value = "2"; }, { label = "Return"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "id"; to = "name"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "name"; to = "health"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "id"; to = "d1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "name"; to = "d2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "health"; to = "d3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "id"; to = "name"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "name"; to = "health"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "id"; to = "d1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "name"; to = "d2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "health"; to = "d3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "id"; to = "name"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "id"; to = "d1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "name"; to = "d2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "id"; to = "name"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "id"; to = "d1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "name"; to = "d2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "code"; id = "source"; language = "cvolo"; code = "foreach (val field in fields)\n{\n    // normal\n    writer.Write(field);\n}"; highlightLines = [1, 2, 3]; width = 500; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "id"; title = "Id"; text = "Запись"; tone = "success"; width = 140; }, { kind = "node"; id = "name"; title = "Name"; text = "Запись"; tone = "success"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Запись"; tone = "success"; width = 140; }]; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "d1"; title = "defer Id"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d2"; title = "defer Name"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d3"; title = "defer Health"; text = "✓"; tone = "success"; width = 140; }]; }] :
        scenario == "1" ? [{ kind = "code"; id = "source"; language = "cvolo"; code = "foreach (val field in fields)\n{\n    // continue\n    writer.Write(field);\n}"; highlightLines = [2, 3]; width = 500; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "id"; title = "Id"; text = "Запись"; tone = "success"; width = 140; }, { kind = "node"; id = "name"; title = "Name"; text = "continue"; tone = "owner"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Запись"; tone = "success"; width = 140; }]; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "d1"; title = "defer Id"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d2"; title = "defer Name"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d3"; title = "defer Health"; text = "✓"; tone = "success"; width = 140; }]; }] :
        scenario == "2" ? [{ kind = "code"; id = "source"; language = "cvolo"; code = "foreach (val field in fields)\n{\n    // break\n    writer.Write(field);\n}"; highlightLines = [2, 3]; width = 500; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "id"; title = "Id"; text = "Запись"; tone = "success"; width = 140; }, { kind = "node"; id = "name"; title = "Name"; text = "break"; tone = "owner"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Нет входа"; tone = "neutral"; width = 140; }]; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "d1"; title = "defer Id"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d2"; title = "defer Name"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d3"; title = "defer Health"; text = "—"; tone = "neutral"; width = 140; }]; }] :
        [{ kind = "code"; id = "source"; language = "cvolo"; code = "foreach (val field in fields)\n{\n    // return\n    writer.Write(field);\n}"; highlightLines = [2, 3]; width = 500; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "id"; title = "Id"; text = "Запись"; tone = "success"; width = 140; }, { kind = "node"; id = "name"; title = "Name"; text = "return"; tone = "owner"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Нет входа"; tone = "neutral"; width = 140; }]; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "d1"; title = "defer Id"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d2"; title = "defer Name"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d3"; title = "defer Health"; text = "—"; tone = "neutral"; width = 140; }]; }]);
    }
}
```

## Шаблон ограничений как часть контракта библиотеки


```cvolo
alias NetworkData<T> = where
    typeof<T>().IsCopyType && sizeof<T>() <= 1024;

alias NetworkEntity<T> = where
    T : IIdentity && NetworkData<T>;

void Process<T>(ref T value) where NetworkEntity<T>
{
    // Access to proven members and operations.
}
```


Этот полный фрагмент из INC добавляет применение NetworkEntity<T> к функции Process. При допустимой специализации тело может опираться на составляющие требования, а не просто на то, что внешний bool равен true. Это кандидатная грамматика. Обсуждавшееся for where не принято; обычный method-local where не зависит от этой возможности.

Для pack универсальная проверка означает, что один неподходящий элемент отклоняет всю специализацию. Повтор одного типа с разными именами не отменяет проверки, а пустой pack удовлетворяет условию только в логическом смысле: результат должен оставаться допустимой декларацией. Для IHealth || IEnergy каждый элемент может удовлетворять своей ветви; общий выбор одной ветви для всего пакета не требуется.


```diagram cvis
diagram "Проверка каждого элемента"
{
    control scenario "Pack": tabs
    {
        default = "0";
        options = [{ label = "Все Copy"; value = "0"; }, { label = "Один ресурс"; value = "1"; }, { label = "Пустой"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Элементы"; text = "X: int · Y: int"; tone = "read"; width = 540; },
                { kind = "node"; title = "Copy evidence"; text = "Оба удовлетворяют"; tone = "success"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Допустимо при прочих правилах"; tone = "owner"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Элементы"; text = "Id: int · Image: owning Texture"; tone = "read"; width = 540; },
                { kind = "node"; title = "Copy evidence"; text = "Image не копируемый"; tone = "error"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Специализация отклоняется"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Элементы"; text = "Нет элементов"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "Универсальное условие"; text = "Выполнено"; tone = "success"; width = 540; },
                { kind = "node"; title = "Декларация"; text = "Допустимость результата проверяется отдельно"; tone = "read"; width = 540; }
            ]
        );
    }
}
```


Texture в модели обозначает условный Resource Move Type, а не существующий API. Compiler capability не равна произвольному пользовательскому предикату. Сходные названия CopyType, BitwiseCopyable, Zeroable или ThreadTransferable не означают одинаковых гарантий. Последние требуют отдельных правил; потоковые возможности отложены. Негация и статическое уточнение ветви OR также не входят в утверждённую первую семантику.

## Переиспользуемый фильтр дескрипторов


```cvolo
bool ShouldSerialize(Field field)
{
    if (!field.IsPublic)
    {
        return false;
    }

    return !field.HasAttribute<IgnoreAttribute>();
}
```


Это исходный пример исследуемой static-функции. Если Field — compile-time-only дескриптор, можно рассматривать классификацию по сигнатуре; альтернативой был явный [CompileTime] или keyword. Ни одна форма ещё не утверждена. Идея Where(ShouldSerialize) полезна, когда правила выбора повторяются в разных типах, но это не обещание исполнения любой обычной Cvolo-функции компилятором.

В первом этапе предполагаются ограниченные выражения, статически связанные лямбды и разрешённые запросы дескрипторов. Захват runtime-значения в фильтре недопустим; порядок вычисления, overflow, разрешённые вызовы, циклы/рекурсия и лимиты ещё требуют определения.


```diagram cvis
diagram "Фазы вычисления"
{
    control scenario "Источник значения": tabs
    {
        default = "0";
        options = [{ label = "Тип известен"; value = "0"; }, { label = "Скаляр"; value = "1"; }, { label = "Ввод пользователя"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Вход"; text = "Дескриптор поля, доступность, атрибут"; tone = "read"; width = 540; },
                { kind = "node"; title = "Фаза"; text = "Статический фильтр (кандидат)"; tone = "success"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Именованный pack после разрешённого преобразования"; tone = "owner"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Вход"; text = "sizeof<T>() на активном target"; tone = "read"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Статическое число; может стать runtime-константой"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Вход"; text = "Имя поля, полученное после запуска"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Статический alias"; text = "Runtime-зависимость недопустима"; tone = "error"; width = 540; },
                { kind = "node"; title = "Альтернатива"; text = "Явный runtime lookup"; tone = "read"; width = 540; }
            ]
        );
    }
}
```


Никаких скрытых runtime-эффектов при компиляции. Static foreach раскрывает конкретные операции в обычный CFG; Q97–98 сохраняют управление и очистку P02. Полный CTFE и AST macro вне начального scope.

Пояснительные записки: [Capabilities](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/17%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md), [Static Evaluation](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/18%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).

Далее: [пользовательские коллекции](07-collections.md).

**Источники проекта:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).

[Реестр авторских решений Q81–Q108](https://github.com/IgorShaposhnikov/Cvolo002123/blob/598979c1f6a52e1385f5fd57bac23fcb4b1f3b07/0.0.22/Detailed-Review/AUTHOR-AGREED-Q81-Q108-RU.md).
