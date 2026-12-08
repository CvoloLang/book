# 5. Рефлексия и генерация типов

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Представим сетевое приложение. В Player есть данные игрока и локальное состояние сессии. Хотелось бы описать DTO на основе явно выбранных полей, не переписывая каждое объявление вручную и не передавая все поля объекта в сеть.

## Сведения о типах при компиляции

```cvolo
// Prospective syntax:
var size = typeof<Player>().Size;
var count = typeof<Player>().Fields.Length;
```

Отдельная статическая форма typeof<T>() утверждена: текущий исторически проверенный `typeof(T)` даёт Type, а `sizeof<T>()`, `alignof<T>()`, `offsetof<T>(Member)` уже служат для layout. Более богатый статический дескриптор отличает тип и реальные поля, их имена, атрибуты, происхождение и доступность; размер и offset известны только для разрешённого layout активной платформы. Объединённое поле embed перечисляется один раз. Описание открытого generic не обязано иметь конкретный размер. Статический дескриптор не равен runtime FieldInfo. Q45 открывает полные метаданные доступного типа, включая private-члены; операции над значениями имеют отдельные ограничения и проверки безопасности.

## Из описания в конкретный тип

```cvolo
struct Identity
{
    [Serializable]
    public uint Id;

    [Serializable]
    public string Name;
}

struct Health
{
    [Serializable]
    public int Current;

    [Serializable]
    public int Maximum;
}

struct Entity<..N> embed ..N;

struct Player embed Entity<Identity, Health>
{
    public uint SessionToken;
}

struct Dto<..N>
{
    public ..N;
}

alias ..SerializableFields<T> = typeof<T>().Fields
    .Where(field => field.IsPublic)
    .Where(field => field.HasAttribute<SerializableAttribute>())
    .ToPack();

alias PlayerDto = Dto<..SerializableFields<Player>>;
```

Форма typeof<T>() и семантика явного ToPack() утверждены; точные сигнатуры коллекций и selector ещё проверяются. Serializable — пользовательская метка из примера, не автоматический сериализатор. Сначала получаем полные метаданные доступного типа, затем выбираем помеченные, преобразуем в именованный pack и раскрываем его. PlayerDto становится обычной специализацией `Dto<Id: uint, Name: string, Current: int, Maximum: int>`. SessionToken не включается.


```diagram cvis
diagram "От Player к PlayerDto"
{
    control stage "Этап": steps
    {
        default = "0";
        options = [{ label = "Дескрипторы"; value = "0"; }, { label = "Фильтр"; value = "1"; }, { label = "ToPack"; value = "2"; }, { label = "DTO"; value = "3"; }];
    }

    column
    {
        gap = 18;

        tree
        {
            levelGap = 40;
            siblingGap = 12;
            root = {
                node = { kind = "node"; id = "player"; title = "typeof<Player>()"; width = 200; tone = "owner"; };
                children = [
                    { node = { kind = "node"; id = "identity"; title = "Identity"; width = 140; tone = "read"; }; children = [
                        { node = { kind = "node"; id = "id"; title = "Id"; text = "uint"; width = 95; tone = stage == "0" ? "read" : "success"; link = "id"; }; },
                        { node = { kind = "node"; id = "name"; title = "Name"; text = "string"; width = 95; tone = stage == "0" ? "read" : "success"; link = "name"; }; }
                    ]; },
                    { node = { kind = "node"; id = "health"; title = "Health"; width = 140; tone = "read"; }; children = [
                        { node = { kind = "node"; id = "current"; title = "Current"; text = "int"; width = 95; tone = stage == "0" ? "read" : "success"; link = "current"; }; },
                        { node = { kind = "node"; id = "maximum"; title = "Maximum"; text = "int"; width = 95; tone = stage == "0" ? "read" : "success"; link = "maximum"; }; }
                    ]; },
                    { node = { kind = "node"; id = "session"; title = "SessionToken"; text = stage == "0" ? "uint" : "Исключён"; width = 140; tone = stage == "0" ? "read" : "neutral"; }; }
                ];
            };
        }

        code
        {
            language = "cvolo";
            width = 580;
            code = stage == "0" ? "typeof<Player>().Fields" : stage == "1" ? ".Where(field => field.IsPublic)\n.Where(field => field.HasAttribute<SerializableAttribute>())" : stage == "2" ? ".ToPack()\n// Id: uint, Name: string, Current: int, Maximum: int" : "struct PlayerDto\n{\n    public uint Id;\n    public string Name;\n    public int Current;\n    public int Maximum;\n}";
        }

        text "Дерево группирует дескрипторы по происхождению, а не по вложенным физическим объектам. Итоговый код показывает эффективную форму, не переписывает исходник.";
    }
}
```

Новый тип не наследует автоматически методы, конструкторы, nominal evidence, private состояние, offsets и lifecycle атрибуты источника. Проекция значений — отдельная операция; обратная проекция DTO в Player не может заполнить отсутствующий SessionToken. JSON и HTTP работают во время выполнения с заранее скомпилированным конкретным типом; рефлексия не делает сетевой API автоматически безопасным или стабильным. Ручной DTO остаётся нормальным способом определить публичную схему.

Именованные пакеты также позволяют строить Pick/Omit или Partial и исследовать SoA (структуру массивов), но набор операций и FieldSpec ещё не утверждены. SoA не позволяет получить обычный ref на структуру, собранную из несмежных массивов; borrow, длины и lifetime остаются обычными обязанностями.

### Преобразование группированных полей

Q84–86 требуют явного преобразования. Схема показывает семантику selector; точный синтаксис результата ещё проверяется.

```diagram cvis
diagram "Группированные поля в обычный pack"
{
    control scenario "Преобразование": steps
    {
        default = "0";
        options = [{ label = "Дескрипторы"; value = "0"; }, { label = "ToPack()"; value = "1"; }, { label = "Selector"; value = "2"; }, { label = "Коллизия"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "a"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "a"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "a"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "convert"; to = "x"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "convert"; to = "y"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "a"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "convert"; to = "x"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "convert"; to = "y"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 40; children = [{ kind = "node"; id = "a"; title = "Current.Health"; text = "int"; tone = "read"; width = 220; }, { kind = "node"; id = "b"; title = "Maximum.Health"; text = "int"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "convert"; title = "Логические пути"; text = "Явное отображение"; tone = "owner"; width = 300; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "x"; title = "—"; text = "int"; tone = "neutral"; width = 200; }, { kind = "node"; id = "y"; title = "—"; text = "int"; tone = "neutral"; width = 200; }]; }] :
        scenario == "1" ? [{ kind = "row"; gap = 40; children = [{ kind = "node"; id = "a"; title = "Current.Health"; text = "int"; tone = "read"; width = 220; }, { kind = "node"; id = "b"; title = "Maximum.Health"; text = "int"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "convert"; title = "ToPack()"; text = "Групповые пути"; tone = "error"; width = 300; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "x"; title = "—"; text = "int"; tone = "neutral"; width = 200; }, { kind = "node"; id = "y"; title = "—"; text = "int"; tone = "neutral"; width = 200; }]; }] :
        scenario == "2" ? [{ kind = "row"; gap = 40; children = [{ kind = "node"; id = "a"; title = "Current.Health"; text = "int"; tone = "read"; width = 220; }, { kind = "node"; id = "b"; title = "Maximum.Health"; text = "int"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "convert"; title = "ToPack(selector)"; text = "Явное отображение"; tone = "owner"; width = 300; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "x"; title = "CurrentHealth"; text = "int"; tone = "success"; width = 200; }, { kind = "node"; id = "y"; title = "MaximumHealth"; text = "int"; tone = "success"; width = 200; }]; }] :
        [{ kind = "row"; gap = 40; children = [{ kind = "node"; id = "a"; title = "Current.Health"; text = "int"; tone = "read"; width = 220; }, { kind = "node"; id = "b"; title = "Maximum.Health"; text = "int"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "convert"; title = "ToPack(selector)"; text = "Явное отображение"; tone = "owner"; width = 300; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "x"; title = "Health"; text = "int"; tone = "error"; width = 200; }, { kind = "node"; id = "y"; title = "Health"; text = "int"; tone = "error"; width = 200; }]; }]);
    }
}
```

## Явная runtime reflection

```cvolo
var type = Reflection.GetTypeInfo<Player>();

foreach (var field in type.Fields)
{
    Console.WriteLine(field.Name);
}

var name = Console.ReadLine();
var field = type.GetField(name);
```

Инспектор или редактор может получать имя поля от пользователя уже после запуска. Для этого предполагается отдельный opt-in API с метаданными только запрошенных/зарегистрированных типов. Это runtime цикл, а не статическое раскрытие. Точные сигнатуры API ещё проверяются. Поиск возвращает Option, типизированные операции — Result.

```cvolo
var name = Console.ReadLine();
// Candidate signature; typed access returns Result, not Option.
val result = Reflection.ReadField<Player, int>(ref player, name);
```

Поиск возвращает Option; операции со значениями возвращают Result при ошибке типа, владельца или ограничения. Точные сигнатуры ещё проверяются. Ресурсное поле нельзя скрытно скопировать; borrow/write требуют lifetime, capability и проверки доступности. Reflection может обходить обычную видимость с учётом ReflectionRestriction и всех правил ownership/lifetime; произвольный invoke, boxing и создание статического типа из строки не допускаются. Runtime схемы используют динамические данные или выбор заранее скомпилированных типов. Не предполагаются JIT и Reflection.Emit.

## Три разных представления информации

Существующий Type содержит id и name, но сам по себе не даёт полного перечня полей. Проект не предлагает заменить этот тип произвольным объектом компилятора или обязательно хранить расширенные метаданные в каждом приложении.

| Представление | Для чего нужно | Может ли определять новый статический тип? |
| --- | --- | --- |
| Статический дескриптор Type/Field | Семантические сведения, идентичность поля, допустимый доступ | Да, через разрешённое статическое преобразование |
| Именованный pack | Упорядоченные имена и типы будущих членов | Да, через раскрытие pack |
| Runtime metadata | Поиск по имени после запуска, инспектор и редактор | Нет |

Field descriptor отвечает на вопрос «какой конкретный слот этого владельца?», а не просто «какой тип у поля с таким именем?». ToPack намеренно меняет смысл: будущий член получает собственную идентичность и layout. Для объединённого embed-слота дескриптор один, origins могут быть несколькими. Отдельные скрытые поля сохраняют идентичность и обычные правила лексического доступа. Рефлексивные операции отдельно регулируются Q45 и ReflectionRestriction.

Имя, количество, размер могут быть материализованы как скалярные константы без полной runtime таблицы. Нельзя по этой причине разрешить хранение произвольного статического дескриптора в runtime переменной. Начальное покрытие — типы и поля; параметры, методы, варианты union, константы enum и атрибуты нуждаются в собственных правилах. Обычные статические привязки val/var утверждены; точное представление последовательности остаётся открытым.

## Инспектор с типизированным чтением

Предположим, объект Player содержит доступные int Health=80 и uint Id=42, а также private int Secret с ReflectionRestriction(Read). Это отдельная учебная модель, не новое объявление Player из предыдущего примера. Инспектор запрашивает int через кандидатный ReadField. Выберите имя поля:


```diagram cvis
diagram "Runtime-поиск поля"
{
    control scenario "Имя": tabs
    {
        default = "0";
        options = [{ label = "Health"; value = "0"; }, { label = "Id"; value = "1"; }, { label = "Secret"; value = "2"; }, { label = "Неизвестное имя"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Запрос"; text = "ReadField<Player, int>(ref player, name)"; tone = "read"; width = 540; },
                { kind = "node"; title = "Поле"; text = "int Health = 80"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Result.Ok(80) при законном Copy"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Запрос"; text = "Ожидается int"; tone = "read"; width = 540; },
                { kind = "node"; title = "Поле"; text = "uint Id = 42"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Result: ошибка точного типа"; tone = "error"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; title = "Запрос"; text = "ReflectionRestriction(Read)"; tone = "read"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Result: чтение запрещено; значение не показано"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Запрос"; text = "Поле отсутствует"; tone = "read"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Option.None"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


Q45/Q89–93 разделяют поиск метаданных (Option) и операции над значениями (Result). Полные метаданные доступного типа включают private-члены, но действуют ReflectionRestriction, ownership, lifetime, borrow и безопасность представления. Ресурс нельзя скрытно копировать; возврат ссылки требует доказанного происхождения и lifetime, union — активного варианта.

Таблицы предлагается включать явно для запрошенных или зарегистрированных типов, не для всех объектов. Регистрация закрытых generic-специализаций, retention при линковке, lifetime/immutability таблиц и ABI ещё открыты. Один 32-битный Type.id hash недостаточен для доказательства равенства типов; совпадение имён также не доказывает идентичность. Стоимость lookup и размер программы должны оцениваться, а не объявляться нулевыми или неизбежно большими.

## Полный сетевой сценарий

Полный исходный пример с HTTP/JSON восстановлен в [практической главе](../02-practical-new-era/02-network-dto.md). Он показывает, зачем нужно преобразование Type → Type, а не автоматический mapper значений. Отдельный CreateStruct/AddField или изменение AST в первой версии не требуются. Pick/Omit и общие/различающиеся наборы полей — направления библиотечных операций над дескрипторами, не уже утверждённые встроенные функции.

Пояснительные записки: [Compile-time Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/14%20-%20Compile-time%20Reflection%20Core.md), [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/15%20-%20Runtime%20Reflection.md), [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/16%20-%20Reflection%20Pack%20Transformations.md).

Далее: [гарантии и статическое вычисление](06-guarantees.md).

**Источники проекта:** [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Runtime%20Reflection.md).

[Реестр авторских решений Q81–Q108](https://github.com/IgorShaposhnikov/Cvolo002123/blob/598979c1f6a52e1385f5fd57bac23fcb4b1f3b07/0.0.22/Detailed-Review/AUTHOR-AGREED-Q81-Q108-RU.md).
