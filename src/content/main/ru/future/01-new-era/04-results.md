# 4. Объединения и перечисления

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Когда функции нужно вернуть один из нескольких результатов, мы можем выразить это явным union. Новая композиция позволяет переиспользовать наборы вариантов и констант без копирования деклараций.

## Явный контракт результата

```cvolo
union HealthUnion<T, U>
{
    public T First;
    public U Second;
}

HealthUnion<IHealth, Enemy> Restore(IHealth value, bool enemy)
{
    if (enemy)
    {
        return (Second: Enemy());
    }

    return (First: value);
}
```

Форма contextual initializer и создание Enemy здесь иллюстративны; предполагается, что тип Enemy и его допустимый конструктор объявлены. При входном Player результат имеет тип HealthUnion<Player, Enemy>. При входном Enemy — HealthUnion<Enemy, Enemy>, причём First и Second остаются двумя разными именованными вариантами. Тип результата задан в сигнатуре, не выводится из всех return. Нельзя вернуть неуказанный тип. Уже скалярных generics достаточно; variadic не требуется.

## Варианты по типам и именованные объединения

```cvolo
union Union<..N>
{
    public ..N;
}
```

Раскрытие в теле union — согласованное направление генерации (грамматика ещё проверяется). Безымянные варианты объединяют повтор канонического payload type, включая alias. Generic-аргументы и номинальная идентичность сохраняются. Singleton остаётся union. Q06 разрешает неявное внедрение в единственный допустимый безымянный вариант точного типа по обычным правилам владения и создания. Точная грамматика селектора ещё проверяется.


```cvolo
union FileError
{
    public int Code;
    public void NotFound;
}

union NetworkError
{
    public string Message;
    public void Timeout;
}

union Error embed FileError, NetworkError
{
    public void Unknown;
}
```

Embed импортирует эффективные варианты union-операндов, включая зависимые операнды после подстановки. Primitive, struct и enum не допускаются. Генерация в теле pack создаёт целые payload. Повтор канонического происхождения объединяется; разные имена сохраняются. Теги источника и назначения не обязаны совпадать. Жив только активный payload, если он есть.


```diagram cvis
diagram "Явный результат и генерируемые варианты"
{
    control scenario "Специализация": tabs
    {
        default = "0";
        options = [{ label = "Player, Enemy"; value = "0"; }, { label = "Enemy, Enemy"; value = "1"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "HealthUnion<Player, Enemy>"; text = "First: Player · Second: Enemy"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Генерируемые"; text = "Player · Enemy"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Хранение"; text = "Один активный payload, не два поля"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "HealthUnion<Enemy, Enemy>"; text = "First: Enemy · Second: Enemy"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Генерируемые"; text = "Enemy (один канонический тип)"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Идентичность"; text = "Остаётся HealthUnion<Enemy, Enemy>"; tone = "success"; width = 540; }
            ]
        );
    }
}
```

Q60–69: эффективные варианты следуют порядку источников, затем локальных объявлений. Независимые одноимённые варианты объединяются только при доказанной совместимости типа, доступа, модификаторов, атрибутов и lifecycle; Q46 отложен. Именованные и безымянные варианты не объединяются по payload type. Ноль эффективных вариантов запрещён. Выбирается минимальный достаточный поддерживаемый discriminator с учётом резервных состояний. Удаление singleton tag и NPO по форме допустимы только при доказанной безопасности представления и состояния; привилегий Option/Result не дают. Точное кодирование ещё проверяется. Raw unsafe union вне scope.

```diagram cvis
diagram "Генерация вариантов и композиция union"
{
    control scenario "Форма": tabs
    {
        default = "0";
        options = [{ label = "Embed"; value = "0"; }, { label = "Целый payload"; value = "1"; }, { label = "Именованный и безымянный"; value = "2"; }, { label = "Singleton"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "union Error embed FileError"; text = "Импортирует Code:int и NotFound:void"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Варианты"; text = "Code · NotFound; нет целого FileError payload"; tone = "owner"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "Union<FileError, string>"; text = "Каждый элемент pack создаёт целый payload"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Варианты"; text = "FileError · string; без раскрытия вложенных вариантов"; tone = "owner"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "Union<Code: int, int, int>"; text = "Имя и канонический тип — разные селекторы"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Варианты"; text = "Code:int · безымянный int; повтор безымянного int объединён"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Union<int, int>"; text = "Один эффективный безымянный вариант int"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Идентичность"; text = "Отличается от Union<int> и int"; tone = "success"; width = 540; }
            ]
        );
    }
}
```

## Перечисления

```cvolo
enum BaseError : int
{
    Unknown = 0,
    NotFound = 1
}

enum NetworkError : int embed BaseError
{
    Timeout = 2,
    Disconnected = 3
}
```

NetworkError получает исходные числовые значения, а не перенумерованные варианты. Итоговый enum остаётся отдельным номинальным типом и хранит одно интегральное значение. Нет неявного преобразования из BaseError. Конфликт одинакового имени с другим числом недопустим; точные правила storage, alias и автоматической нумерации требуют утверждения.


```cvolo
[Flags]
enum BasePermissions : uint
{
    None = 0,
    Read = 1,
    Write = 2
}

[Flags]
enum Permissions : uint embed BasePermissions
{
    Execute = 4,
    All = Read | Write | Execute
}
```

Для Flags предлагается сохранять маски и отдельно проверять атрибуты назначения, занятые биты и составные значения. NonExhaustive и эволюция наборов между пакетами остаются отдельным вопросом.

> **Граница релиза:** наблюдались две ошибки чтения payload с `=`. Формы `:` — контрольные сценарии, не подтверждённые ошибки. Регрессия независима от New Era; состояние исправления не проверено.

Q70–78: значения источников вычисляются в исходном scope. Пропущенный storage выводится как общий точный канонический integral type. Обычная неявная нумерация продолжается от последней эффективной константы, не максимума. Flags требуют явных совместимых деклараций; неявные флаги занимают бит выше старшего занятого. NonExhaustive должен быть явно указан в назначении, если требуется источником. Переполнение запрещено. Generic enum не вводится.

```diagram cvis
diagram "Нумерация enum и Flags"
{
    control scenario "Правило": tabs
    {
        default = "0";
        options = [{ label = "Обычный enum"; value = "0"; }, { label = "Flags"; value = "1"; }, { label = "Разное хранение"; value = "2"; }, { label = "NonExhaustive"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "Source: High=10, Low=2"; text = "Extended: Next, Following"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Результат"; text = "Next=3, Following=4; от последнего значения, не max+1"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "Маски источника: Read=1, Other=8"; text = "Назначение явно Flags; неявный Next"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Результат"; text = "Next=16; выше старшего занятого бита, не первый пробел"; tone = "success"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "Источники: int и uint"; text = "Даже если все числовые значения помещаются"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Отказ"; text = "Требуется точный общий канонический тип хранения"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Источник имеет NonExhaustive"; text = "В назначении атрибут пропущен"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Отказ"; text = "Назначение должно явно объявить NonExhaustive"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

## Ромбовидная композиция enum


```cvolo
enum Common : int
{
    None = 0
}

enum Local : int embed Common
{
    LocalFailure = 1
}

enum Remote : int embed Common
{
    RemoteFailure = 2
}

enum Failure : int embed Local, Remote
{
    Unexpected = 3
}
```


Common.None достигается двумя путями, но включается один раз. Failure содержит None=0, LocalFailure=1, RemoteFailure=2, Unexpected=3. Исходные числа не пересчитываются по порядку обхода. Все варианты образуют итоговый набор для switch/exhaustiveness; одна переменная Failure хранит одно интегральное значение, а не четыре поля.


```diagram cvis
diagram "Общие константы и происхождение"
{
    control scenario "Представление": tabs
    {
        default = "0";
        options = [{ label = "Граф"; value = "0"; }, { label = "Итог"; value = "1"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Common"; text = "None = 0"; tone = "read"; width = 540; },
                { kind = "node"; title = "Local / Remote"; text = "Оба включают Common"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Failure"; text = "Включает Local и Remote"; tone = "owner"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Failure"; text = "None=0 · LocalFailure=1 · RemoteFailure=2 · Unexpected=3"; tone = "success"; width = 540; },
                { kind = "node"; title = "None"; text = "Одна декларация, два пути происхождения"; tone = "read"; width = 540; },
                { kind = "node"; title = "Storage"; text = "Одно интегральное значение"; tone = "neutral"; width = 540; }
            ]
        );
    }
}
```


Предыдущий INC также требует согласованности существующих metadata Min/Max/Count/Name/Values с итоговым набором, если они доступны по действующим правилам. Совместимое слияние независимых одноимённых одинаковых чисел, aliases, implicit numbering, flags и NonExhaustive остаются проектными вопросами. Enum embed не создаёт nominal where relation или продвижение методов.

Источник: [Enum Embed Composition — previous detailed INC](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Previous-Detailed/Inc%20-%20Enum%20Embed%20Composition.md).

## Историческая регрессия — не новая возможность

```cvolo
union Te
{
    string Result;
    int s;
}

int main()
{
    val te = Te { s = 0 };
    Console.WriteLine(te.s);
    return 0;
}
```

```cvolo
union Te
{
    string Result;
}

int main()
{
    val te = Te { Result = "100" };
    Console.WriteLine(te.Result);
    return 0;
}
```

Ожидается stdout 0 для первого, stdout 100 и exit 0 для второго. В отчёте наблюдались некорректное число и access violation соответственно. Ревизия реально исполнявшегося компилятора и причина не установлены. Четыре исходных fixture включают обе формы разделителя; нужны проверки stdout и exit status, а не только успешная компиляция.

Далее: [рефлексия и генерация типов](05-reflection.md).

**Источники проекта:** [Explicit Contract Result Unions](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Explicit%20Contract%20Result%20Unions.md) · [Union Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Embed%20Composition.md) · [Enum Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Enum%20Embed%20Composition.md) · [Union Initializer Payload Regression](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Initializer%20Payload%20Regression.md).
