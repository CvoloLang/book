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
        options = [{ label = "Embed"; value = "0"; }, { label = "Целый payload"; value = "1"; }, { label = "Имя + тип"; value = "2"; }, { label = "Singleton"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "in0"; to = "out0"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "in0"; to = "out1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "in0"; to = "out0"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "in1"; to = "out1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "in0"; to = "out0"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "in1"; to = "out1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "in2"; to = "out1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "in0"; to = "out0"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "in1"; to = "out0"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "code"; id = "src"; language = "cvolo"; code = "union Error embed FileError"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 20; children = [{ kind = "node"; id = "in0"; title = "FileError"; text = "Исходный union"; tone = "read"; width = 155; }]; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "out0"; title = "Code: int"; text = "Вариант"; tone = "owner"; width = 190; }, { kind = "node"; id = "out1"; title = "NotFound: void"; text = "Вариант"; tone = "owner"; width = 190; }]; }, { kind = "node"; id = "note"; title = "Эффективная форма"; text = "Один активный вариант"; tone = "success"; width = 440; }] :
        scenario == "1" ? [{ kind = "code"; id = "src"; language = "cvolo"; code = "Union<FileError, string>"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 20; children = [{ kind = "node"; id = "in0"; title = "FileError"; text = "Элемент pack"; tone = "read"; width = 155; }, { kind = "node"; id = "in1"; title = "string"; text = "Элемент pack"; tone = "read"; width = 155; }]; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "out0"; title = "FileError"; text = "Вариант"; tone = "owner"; width = 190; }, { kind = "node"; id = "out1"; title = "string"; text = "Вариант"; tone = "owner"; width = 190; }]; }, { kind = "node"; id = "note"; title = "Эффективная форма"; text = "Один активный вариант"; tone = "success"; width = 440; }] :
        scenario == "2" ? [{ kind = "code"; id = "src"; language = "cvolo"; code = "Union<Code: int, int, int>"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 20; children = [{ kind = "node"; id = "in0"; title = "Code: int"; text = "Элемент pack"; tone = "read"; width = 155; }, { kind = "node"; id = "in1"; title = "int"; text = "Элемент pack"; tone = "read"; width = 155; }, { kind = "node"; id = "in2"; title = "int"; text = "Элемент pack"; tone = "read"; width = 155; }]; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "out0"; title = "Code: int"; text = "Вариант"; tone = "owner"; width = 190; }, { kind = "node"; id = "out1"; title = "unnamed int"; text = "Вариант"; tone = "owner"; width = 190; }]; }, { kind = "node"; id = "note"; title = "Эффективная форма"; text = "Один активный вариант"; tone = "success"; width = 440; }] :
        [{ kind = "code"; id = "src"; language = "cvolo"; code = "Union<int, int>"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 20; children = [{ kind = "node"; id = "in0"; title = "int"; text = "Элемент pack"; tone = "read"; width = 155; }, { kind = "node"; id = "in1"; title = "int"; text = "Элемент pack"; tone = "read"; width = 155; }]; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "out0"; title = "unnamed int"; text = "Вариант"; tone = "owner"; width = 190; }]; }, { kind = "node"; id = "note"; title = "Эффективная форма"; text = "Отдельный номинальный union"; tone = "success"; width = 440; }]);
    }
}
```

### Одна общая область payload

Выберите активный вариант отдельного учебного union. Это схема payload, не полный ABI layout. Дискриминатор показан отдельно, без назначения смещения или числового значения.

```diagram cvis
diagram "Активный payload и общая память"
{
    control active "Активный вариант": tabs
    {
        default = "code";
        options = [{ label = "Code"; value = "code"; }, { label = "Position"; value = "position"; }, { label = "Empty"; value = "empty"; }];
    }

    column
    {
        gap = 16;

        code
        {
            language = "cvolo";
            code = "union Value\n{\n    int Code;\n    long Position;\n    void Empty;\n}";
            highlightLines = active == "code" ? [3] : active == "position" ? [4] : [5];
            width = 520;
        }

        row
        {
            gap = 12;
            children = [
                { kind = "node"; id = "code"; title = "Code"; text = "int"; width = 150; tone = active == "code" ? "owner" : "neutral"; link = "code"; },
                { kind = "node"; id = "position"; title = "Position"; text = "long"; width = 150; tone = active == "position" ? "owner" : "neutral"; link = "position"; },
                { kind = "node"; id = "empty"; title = "Empty"; text = "void"; width = 150; tone = active == "empty" ? "owner" : "neutral"; link = "empty"; }
            ];
        }

        memoryLayout storage
        {
            title = "Условная общая область payload";
            width = 520;
            scale = 40;
            segments = active == "code" ? [
                { id = "live"; name = "Code"; bytes = 4; tone = "owner"; link = "code"; },
                { id = "unused"; name = "Не используется"; bytes = 4; tone = "neutral"; }
            ] : active == "position" ? [
                { id = "live"; name = "Position"; bytes = 8; tone = "owner"; link = "position"; }
            ] : [
                { id = "unused"; name = "Нет живого payload"; bytes = 8; tone = "neutral"; link = "empty"; }
            ];
        }

        node discriminator
        {
            title = "Discriminator";
            text = active == "code" ? "Code" : active == "position" ? "Position" : "Empty";
            width = 300;
            tone = "read";
        }

        text "Условные размеры payload 4/8 байт. Положение, размер и кодирование тега, padding определяются проверенным target layout.";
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

NetworkError получает исходные числовые значения, а не перенумерованные варианты. Итоговый enum остаётся отдельным номинальным типом и хранит одно интегральное значение. Нет неявного преобразования из BaseError. Конфликт одинакового имени с другим числом недопустим; совместимые одноимённые константы с одинаковым числом объединяются; разные имена с одним числом допустимы в обычном composed enum без Flags.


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

Для Flags предлагается сохранять маски и отдельно проверять атрибуты назначения, занятые биты и составные значения. NonExhaustive должен быть явно указан в назначении, если его требует источник; эволюция между пакетами не гарантирует бинарную совместимость.

> **Граница релиза:** наблюдались две ошибки чтения payload с `=`. Формы `:` — контрольные сценарии, не подтверждённые ошибки. Регрессия независима от New Era; состояние исправления не проверено.

Q70–78: значения источников вычисляются в исходном scope. Пропущенный storage выводится как общий точный канонический integral type. Обычная неявная нумерация продолжается от последней эффективной константы, не максимума. Flags требуют явных совместимых деклараций; неявные флаги занимают бит выше старшего занятого. NonExhaustive должен быть явно указан в назначении, если требуется источником. Переполнение запрещено. Generic enum не вводится.

```diagram cvis
diagram "Нумерация enum и Flags"
{
    control scenario "Правило": tabs
    {
        default = "0";
        options = [{ label = "Обычный"; value = "0"; }, { label = "Flags"; value = "1"; }, { label = "Разный storage"; value = "2"; }, { label = "NonExhaustive"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "low"; to = "next"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "next"; to = "following"; fromSide = "right"; toSide = "left"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "bit1"; to = "bit0"; fromSide = "left"; toSide = "right"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "a"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "source"; to = "dest"; fromSide = "bottom"; toSide = "top"; label = "embed"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 22; children = [{ kind = "node"; id = "high"; title = "High"; text = "10"; tone = "read"; width = 100; }, { kind = "node"; id = "low"; title = "Low"; text = "2"; tone = "read"; width = 100; }, { kind = "node"; id = "next"; title = "Next"; text = "3"; tone = "success"; width = 100; }, { kind = "node"; id = "following"; title = "Following"; text = "4"; tone = "success"; width = 100; }]; }, { kind = "node"; id = "rule"; title = "Последнее эффективное + 1"; text = "2 → 3 → 4"; tone = "success"; width = 400; }] :
        scenario == "1" ? [{ kind = "row"; gap = 10; children = [{ kind = "node"; id = "bit0"; title = "16"; text = "Новый"; tone = "success"; width = 85; }, { kind = "node"; id = "bit1"; title = "8"; text = "1"; tone = "owner"; width = 85; }, { kind = "node"; id = "bit2"; title = "4"; text = "0"; tone = "neutral"; width = 85; }, { kind = "node"; id = "bit3"; title = "2"; text = "0"; tone = "neutral"; width = 85; }, { kind = "node"; id = "bit4"; title = "1"; text = "1"; tone = "owner"; width = 85; }]; }, { kind = "node"; id = "rule"; title = "Выше старшего занятого бита"; text = "8 → 16"; tone = "success"; width = 400; }] :
        scenario == "2" ? [{ kind = "row"; gap = 60; children = [{ kind = "node"; id = "a"; title = "Source A"; text = "int"; tone = "read"; width = 180; }, { kind = "node"; id = "b"; title = "Source B"; text = "uint"; tone = "read"; width = 180; }]; }, { kind = "node"; id = "result"; title = "Отказ"; text = "Требуется одинаковый канонический storage"; tone = "error"; width = 420; }] :
        [{ kind = "node"; id = "source"; title = "Source"; text = "NonExhaustive"; tone = "read"; width = 300; }, { kind = "node"; id = "dest"; title = "Destination"; text = "Атрибут отсутствует"; tone = "error"; width = 300; }]);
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


Предыдущий INC также требует согласованности существующих metadata Min/Max/Count/Name/Values с итоговым набором, если они доступны по действующим правилам. Q70–78 определяют композицию, aliases, нумерацию, Flags и NonExhaustive. Точное поведение обычных metadata для равных числовых значений ещё проверяется. Enum embed не создаёт nominal where relation или продвижение методов.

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
