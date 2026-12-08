# 3. Композиция и создание типов

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Композиция обычных полей создаёт вложенные значения. Расширенный embed позволяет собрать один тип из нескольких описаний состояния, не создавая отдельных родительских объектов.

## Несколько источников и generic embed

```cvolo
struct Player embed Position, Health, Identity
{
    public uint Level;
}

struct Versioned<T> embed T
{
    public uint Version;
}

struct Entity<..N> embed ..N
{
    public uint Id;
}
```

Player — самостоятельный владелец, а не набор указателей на Position, Health и Identity. Его поля имеют обычный layout; не появляется vtable, автоматическое приведение к предку или ссылка на родительский объект. История происхождения членов сохраняется для разрешения методов и номинальных ограничений. Общий канонический предок в ромбе включается один раз; циклы запрещены.

## Совместимые поля

```cvolo
struct A
{
    public int X;
    public int Y;
}

struct B
{
    public int Y;
    public int Z;
}

struct C embed A, B
{
}
```

При совместимом public Y у C один слот Y, а не два. Типы, доступ, изменяемость и lifecycle должны быть совместимы. Независимое скрытое состояние не объединяется по имени. Если ресурсные поля имеют несовместимую или недоказанную инициализацию/уничтожение, объединение недопустимо. Один слот означает один объект, одно состояние перемещения и одну обязанность уничтожения. Порядок действий конструкторов и деструкторов отдельных embed-источников ещё обсуждается: он не отменяет согласованный порядок уничтожения реальных полей и не разрешает уничтожать общий слот дважды.

```diagram cvis
diagram "Состояние A + B"
{
    control scenario "Поле B.Y": tabs
    {
        default = "0";
        options = [{ label = "Совместимое public"; value = "0"; }, { label = "Private"; value = "1"; }, { label = "Protected"; value = "2"; }, { label = "Другой тип"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "A"; text = "public int X; public int Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "B"; text = "public int Y; public int Z;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "C"; text = "X · Y (A и B) · Z"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "A"; text = "public int X; public int Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "B"; text = "private int Y; public int Z;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "C"; text = "X · A.Y · B.Y (private) · Z"; tone = "owner"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "A"; text = "public int X; public int Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "B"; text = "protected int Y; public int Z;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "C"; text = "X · A.Y · B.Y (protected) · Z"; tone = "owner"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "A"; text = "public int Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "B"; text = "public float Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "C"; text = "Конфликт совместно видимых полей"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

Это логическая схема слотов, не порядок байтов. Скрытые поля остаются частью размера независимо от того, вызываются ли их методы.

### Совместимое владеющее поле

Предположим, у обоих public Name доказана совместимость канонического типа, инициализации и очистки. Move и переинициализация выполняются по обычным правилам; модель не разрешает частичный move из агрегата с пользовательским деструктором.

```diagram cvis
diagram "Один владеющий слот и несколько путей происхождения"
{
    control scenario "Операция": steps
    {
        default = "0";
        options = [{ label = "Создание"; value = "0"; }, { label = "Move"; value = "1"; }, { label = "Переинициализация"; value = "2"; }, { label = "Выход"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "Identity.Name / Network.Name"; text = "Оба пути ведут к одному совместимому владеющему слоту"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Обязанность"; text = "Один живой ресурс; одна обязанность очистки"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "Name"; text = "Законный move передаёт ресурс новому владельцу"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Оба пути"; text = "Недоступны; повторное чтение или move запрещены"; tone = "error"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "Name"; text = "Обычная законная инициализация создаёт живое значение"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Оба пути"; text = "Снова доступны; слот по-прежнему один"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Фактический владелец"; text = "Очищает живой слот один раз"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Origins"; text = "Нет автоматических деструкторов источников и двойного drop"; tone = "success"; width = 540; }
            ]
        );
    }
}
```

## Видимость и происхождение методов

```cvolo
struct Identity
{
    public uint Id;
    protected uint Generation;
    private uint Secret;
}

struct Player embed Identity
{
}
```

В предлагаемой модели authorized extension Player может обращаться к Generation, но не к Secret. Внешнему коду доступен Id. Private должен принадлежать объявляющему типу, а protected — разрешённым номинальным потомкам в допустимом receiver-контексте. Кто именно вправе объявлять закрытые implementation extensions, как мигрировать старый file-private и как объединять internal поля — открытые решения.


```cvolo
extension Player
{
    void Reset(refvar this)
    {
        base<Health>.Reset();
        base<Energy>.Reset();
    }
}
```

В примере предполагается, что Health и Energy являются достижимыми источниками. `base<T>` явно выбирает поле или метод достижимого embed-источника (прямого или транзитивного) в реализации с receiver, даже если конфликта имён нет. Это не объект, не cast и не способ обойти private. Если два квалификатора выбирают объединённое поле, запись меняет один и тот же слот. Собственный метод назначения имеет приоритет; несвязанные конкурирующие методы не выбираются по порядку embed. Вызов, который требует физического старого владельца, нельзя просто перенести.

Исходный метод сохраняет лексические полномочия своей декларации при специализации на составном владельце. Произвольный внешний extension не получает private доступ по имени receiver. Варианты authority: declaring file, явная implementation association или module authorization. Internal остаётся модульным; для объединения internal полей необходимо эквивалентное право доступа. Protected не даёт права обращаться к произвольному предку или соседнему потомку.

## Структурная проекция

```cvolo
struct Position3D
{
    public float X;
    public float Y;
    public float Z;
}

struct Position2D
{
    public float X;
    public float Y;
}

// Proposed 0.0.22 syntax:
val projected = Position2D { ..position };
```

Согласованная явная форма Position2D { ..position } создаёт новое значение, выбирая все поля назначения по доступному имени и точному типу; Z не нужен. Недостающее поле назначения — ошибка даже при наличии default. Неявные числовые преобразования, private bypass и ref-cast не применяются. Копируемые поля копируются, владение ресурсами переносится только при законном частичном move. Форма типизированной проекции в фигурных скобках согласована; проверка парсера остаётся. Нет неявного потребления всего источника.

Источник вычисляется один раз. Нужны доступное чтение источника и законная инициализация назначения. Наличие обычного конструктора само по себе не запрещает проекцию, если прямое создание допустимо. Target(source) сохраняет обычное разрешение конструкторов; произвольный конструктор не используется как fallback при несовпадении полей. При частичной инициализации действуют обычные правила cleanup. Извлечение ресурса не допускается, если оно оставляет частично живым любой содержащий агрегат с пользовательским деструктором; embed и объединение слотов не обходят это правило. Методы и номинальные свидетельства не переносятся.

### Выбор полей из нескольких источников

Сначала явные поля, затем источники проекции. Каждое выражение вычисляется один раз в написанном порядке. Перекрытые поля не читаются и не перемещаются неявно. В модели обычные Copy-поля и немаркированное назначение.

```diagram cvis
diagram "Проекция с явными полями и несколькими источниками"
{
    control scenario "Сценарий": steps
    {
        default = "0";
        options = [{ label = "Однозначные источники"; value = "0"; }, { label = "Конфликт"; value = "1"; }, { label = "Явное переопределение"; value = "2"; }, { label = "Недостающее поле"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "Player { ..position, ..identity }"; text = "position: X,Y; identity: Id; назначение: X,Y,Id"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Результат"; text = "X,Y,Id; у каждого выбранного поля один источник"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "Player { ..position, ..other, ..identity }"; text = "position: X,Y; other: X; identity: Id"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Отказ"; text = "Два источника X; нет выбора первого или последнего"; tone = "error"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "Player { X = 100, ..position, ..other, ..identity }"; text = "Явный X перекрывает оба проецируемых X"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Результат"; text = "X=100, Y из position, Id из identity; other вычисляется один раз с предупреждением"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Player { ..position }"; text = "Нет подходящего источника Id"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Отказ"; text = "Нет подстановки default/zero для Id"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

## Контролируемое создание

```cvolo
[RequireConstructor]
struct Percentage
{
    public int Value;
}

extension Percentage
{
    Percentage(int value)
    {
        Value = value > 100 ? 100 : value;
    }
}
```

Атрибут-кандидат требует разрешённого конструктора: прямой aggregate initializer или проекция не должны обходить это требование. Это не readonly: корректно созданное значение можно переносить, возвращать и изменять по обычным правилам. Пример ограничивает верхнее значение, не обещает полный инвариант процента на всё время жизни. Default, массивы, вложенная инициализация и embed не должны создавать скрытые пути обхода; точный lifecycle и полномочия конструктора остаются открытыми.

Перенос уже корректного значения не является созданием: copy/move/borrow/return не требуют повторного вызова конструктора. Немаркированные типы сохраняют обычные допустимые способы создания. Union может принять корректный marked payload, но не создавать его в обход атрибута. Q16: RequireConstructor не распространяется через embed; реальные вложенные маркированные значения требуют законного создания или переноса. Неявный default/zero маркированного типа запрещён даже при наличии конструктора без параметров; явный законный вызов допустим. Delegation, unsafe и точные полномочия остаются предметом проверки; неподдержанные safe пути создания запрещаются.

### Создание не равно переносу

Примеры показывают различие правил Q15/Q16. Для конструктора и последующей мутации предполагаются обычные законные полномочия. Распознавание атрибута и точную грамматику ещё нужно проверить в компиляторе.

```diagram cvis
diagram "RequireConstructor: создание и перенос"
{
    control scenario "Сценарий": steps
    {
        default = "0";
        options = [{ label = "Неявный default"; value = "0"; }, { label = "Явный конструктор"; value = "1"; }, { label = "Обычная мутация"; value = "2"; }, { label = "Embed"; value = "3"; }, { label = "Вложенное поле"; value = "4"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "Percentage value;"; text = "Нет явного разрешённого вызова конструктора"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Отказ"; text = "Даже при наличии конструктора без параметров"; tone = "error"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "Percentage(150)"; text = "Разрешённый конструктор ограничивает Value до 100"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Живое значение"; text = "Value = 100"; tone = "success"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "value.Value = 150"; text = "Предполагается изменяемая привязка и допустимый доступ"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Живое значение"; text = "Value = 150; не readonly и не постоянный инвариант"; tone = "success"; width = 540; }
            ] :
            scenario == "3" ? [
                { kind = "node"; id = "slot-0"; title = "Player embed Health"; text = "Маркированный источник не является вложенным объектом Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Создание"; text = "У Player собственная политика; реальные поля проверяются"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Entity с полем Health"; text = "Реальное маркированное значение нужно законно создать или перенести"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Отказ"; text = "Неразрешённое агрегатное создание Health"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

## Объявления без тела

```cvolo
struct Player embed Position, Health;
```

Точка с запятой обозначает законченное объявление без локальных членов, эквивалентное пустым фигурным скобкам при допустимом итоговом типе, а не forward declaration. Это финальное улучшение синтаксиса группы Generics/Embed. Пустые union/enum не становятся законными автоматически; вариант для extension ещё обсуждается.

Полный набор независимых примеров из исходного INC:

```cvolo
struct A;
struct B<T> embed T;
public struct Record<..N> embed ..N;
```

```cvolo
public struct Marker;
public struct SerializableAttribute;
struct Player embed Position, Health;
union Error embed FileError, NetworkError;
union HealthUnion<T, U> embed T, U;
union Union<..N> embed ..N;
enum ErrorCode : int embed FileErrorCode, NetworkErrorCode;
struct protocol IEntity : IPosition, IHealth;
protocol ICharacter : IEntity, IAttack;
interface IApplication : IStartable, IDisposable;
```

Каждая форма зависит от поддержки соответствующей категории. Empty struct не обязательно имеет нулевой размер. Extension A; остаётся кандидатом, а не автоматическим conformance. Значение ; для функций, делегатов и namespace не меняется; void F(); не становится пустой исполняемой функцией. Braced syntax с допустимой завершающей ; сохраняется. Эквивалентные формы имеют одинаковую семантику и ABI.

## Номинальное ограничение и структурное совпадение


```cvolo
uint GetId<T>(ref T value)
    where T : Identity
{
    return value.Id;
}
```


Это требование точной Identity или достижимого канонического embed-предка. Другая структура с uint Id не подходит автоматически; для этого нужен структурный контракт. Тело специализируется на T. Ни присваивание Player в Identity, ни ref Identity на Player, ни передача Player в функцию с конкретным ref Identity не следуют из embed. Даже одинаковые offsets не создают такую возможность.

## Два метода могут изменять один слот

В подробном INC сохранился важный пример совместного Current:


```cvolo
struct Health
{
    public int Current;
}

struct Energy
{
    public int Current;
}

extension Health
{
    void Reset(refvar this)
    {
        Current = 100;
    }
}

extension Energy
{
    void Reset(refvar this)
    {
        Current = 50;
    }
}

struct Player embed Health, Energy
{
    public int Level;
}

extension Player
{
    void Reset(refvar this)
    {
        base<Health>.Reset();
        base<Energy>.Reset();
        Level = 1;
    }
}
```


При совместимых public полях результат Reset — Current=50, Level=1. Первый вызов записывает 100, второй — 50 в тот же физический слот. Health и Energy здесь не независимые подобъекты. Конкурирующие методы без собственного разрешающего метода не выбираются по порядку embed; разные перегрузки могут сосуществовать. Associated functions и конструкторы не продвигаются автоматически.


```diagram cvis
diagram "Один Current и два происхождения"
{
    control scenario "Этап": tabs
    {
        default = "0";
        options = [{ label = "До Reset"; value = "0"; }, { label = "Health.Reset"; value = "1"; }, { label = "Energy.Reset"; value = "2"; }, { label = "Завершение"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Player"; text = "Current · Level"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Origins"; text = "Health.Current = Energy.Current (один слот)"; tone = "read"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Current"; text = "100"; tone = "write"; width = 540; },
                { kind = "node"; title = "Level"; text = "Ещё не присвоен этим методом"; tone = "neutral"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; title = "Current"; text = "50"; tone = "write"; width = 540; },
                { kind = "node"; title = "Level"; text = "Ещё не присвоен этим методом"; tone = "neutral"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Current"; text = "50"; tone = "success"; width = 540; },
                { kind = "node"; title = "Level"; text = "1"; tone = "success"; width = 540; }
            ]
        );
    }
}
```


Если одноимённые поля имеют разные области доступа, результат другой:

```cvolo
struct A
{
    public int X;
}

struct B
{
    protected int X;
}

struct C embed A, B
{
}

extension C
{
    void Set(refvar this)
    {
        base<A>.X = 100;
        base<B>.X = 200;
    }
}
```

При разрешённом protected доступе это два слота, A.X=100 и B.X=200. Квалификатор не создаёт ссылку на предка, не предоставляет private доступ и не разделяет borrow одного объединённого слота. Политика authority и protected receiver всё ещё открыта.

Источники: [Advanced Embed Composition — previous detailed INC](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Previous-Detailed/Inc%20-%20Advanced%20Embed%20Composition.md).

Далее: [объединения и перечисления](04-results.md).

**Источники проекта:** [Advanced Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Advanced%20Embed%20Composition.md) · [Visibility and Protected Access](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Visibility%20and%20Protected%20Access.md) · [Structural Type Conversion](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Type%20Conversion.md) · [RequireConstructor Attribute](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20RequireConstructor%20Attribute.md) · [Bodyless Type Declarations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Bodyless%20Type%20Declarations.md).
