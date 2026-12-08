# 1. Контракты поведения и данных

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Представим библиотеку, которая умеет читать значение, восстанавливать здоровье игровых объектов и проверять их состояние. Мы не хотим заставлять игру наследовать библиотечный тип или хранить данные в определённом порядке. Для поведения и данных нужны разные контракты.

## Обобщённые интерфейсы


```cvolo
interface IValue<T>
{
    T Get();
}

struct Book
{
    int Value;
}

extension Book : IValue<int>
{
    int Get()
    {
        return Value;
    }
}
```

`Book` не является обобщённым типом, но явно реализует `IValue<int>`. Тип параметра интерфейса не обязан совпадать с параметрами владельца. `IValue<int>` и `IValue<bool>` — разные контракты даже при одинаковых сигнатурах. Подставляемые аргументы сохраняются в наследовании и требованиях `for`: например, `interface IBook<T> : IReader<T> for ITagged<T> { }` требует соответствующей специализации `IReader<T>` и структурного свидетельства `ITagged<T>`. Совпадение методов само по себе не создаёт номинальную реализацию интерфейса. Generic Interfaces частично представлены в историческом исходном коде; полный исходный INC не восстановлен.

## Ограничения отдельного метода

```cvolo
extension Container<T>
{
    void Assign<U>(refvar this, ref U source) where U : IValue<T>
    {
        // Method body.
    }
}
```

Ограничение относится только к `Assign<U>`, а не ко всем методам или экземплярам `Container<T>`. Можно выразить зависимость между типом контейнера и типом источника без отдельного типа контейнера. Выведенные и явные аргументы проверяются одинаково; новые правила выбора перегрузки не подразумеваются. Фрагмент показывает сигнатуру, не готовый алгоритм присваивания.

## Структурный контракт полей

```cvolo
struct protocol IHealth
{
    int Health;
}

struct Player
{
    public int Health;
    public uint Id;
}

void Kill(refvar IHealth value)
{
    value.Health = 0;
}

void KillGeneric<T>(refvar T value) where T : IHealth
{
    value.Health = 0;
}
```

`struct protocol` описывает доступные реальные поля с точным именем и каноническим типом. У `Player` есть дополнительное поле `Id`; порядок и смещения не важны. Независимая структура с `int Health` подходит, даже если не упоминает библиотеку. `float Health`, `int? Health`, недоступное поле или метод `Health()` не подходят. Объединение не является набором одновременно хранящихся полей.

Выберите владельца: схема показывает, что проверяется при вызове.

```diagram cvis
diagram "Контракт IHealth"
{
    control scenario "Конкретный тип": tabs
    {
        default = "0";
        options = [{ label = "Player"; value = "0"; }, { label = "Другой тип"; value = "1"; }, { label = "Неверный тип"; value = "2"; }, { label = "Недоступное поле"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "int Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Player"; text = "int Health; uint Id;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Подходит"; text = "Выбрано реальное поле Player.Health"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "int Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Enemy"; text = "uint Id; int Health;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Подходит"; text = "Порядок полей не имеет значения"; tone = "success"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "int Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Other"; text = "float Health;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Не подходит"; text = "Неявное преобразование не используется"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "int Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Other"; text = "private int Health;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Не подходит"; text = "Контракт не предоставляет доступ"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

## Данные и поведение в одном контракте

```cvolo
struct protocol IPosition
{
    float X;
    float Y;
}

struct protocol IEntity : IPosition, IHealth
{
    uint Id;
}

protocol ICharacter : IEntity
{
    void Attack();
}
```

Чистый `struct protocol` не может получить методы даже через наследование. Обычный `protocol` может объединять поля и методы. Совместимые повторные требования наследуются один раз, несовместимые конфликтуют. Отдельно объявленный data-only контракт `IValue<int>` (не interface из независимого примера выше) может совпадать с владельцами разной generic-арности; обычные protocol и interface сохраняют собственные правила. Ограничение на обычную структуру `where T : Identity` означает номинальную связь, а не совпадение полей.

## Возврат того же конкретного типа

```cvolo
IHealth Restore(IHealth value)
{
    value.Health = 100;
    return value;
}
```

Для входного `Player` результатом является `Player`, включая `Id`. Это сокращённая форма идеи `T Restore<T>(T value) where T : IHealth`, а не возвращаемый абстрактный объект. Другой подходящий тип вернуть нельзя. Передача по значению использует Copy/Move всего владельца; `ref` остаётся читающим заимствованием, `refvar` — обычным изменяемым заимствованием. Контракт не ограничивает заимствование только полем Health и не обещает потокобезопасность. Q19/Q40–43: каждое прямое или вложенное входное вхождение структурного контракта связывается независимо. Аннотация результата требует ровно одного канонического совпадающего входного вхождения, даже если несколько вхождений связываются с одним владельцем. Общий generic T выражает равенство, разные параметры — независимость. Вывода только по результату нет. Q44 допускает ref-возвраты при наличии проверенной инфраструктуры безопасного возврата ссылок. Эти правила не заменяют обычную привязку поведенческих контрактов.

```diagram cvis
diagram "Независимые входные вхождения контракта"
{
    control scenario "Сигнатура": tabs
    {
        default = "0";
        options = [{ label = "Sum"; value = "0"; }, { label = "Один вход"; value = "1"; }, { label = "Неоднозначно"; value = "2"; }, { label = "Явные generics"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "first"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "second"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "first"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "first"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "second"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "first"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "code"; id = "signature"; language = "cvolo"; code = "int Sum(ref IHealth first, ref IHealth second)"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 60; children = [{ kind = "node"; id = "first"; title = "IHealth"; text = "Player"; tone = "owner"; width = 210; }, { kind = "node"; id = "second"; title = "IHealth"; text = "Enemy"; tone = "read"; width = 210; }]; }, { kind = "node"; id = "result"; title = "int"; text = "Конкретный результат"; tone = "success"; width = 300; }] :
        scenario == "1" ? [{ kind = "code"; id = "signature"; language = "cvolo"; code = "IHealth Restore(IHealth value)"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 60; children = [{ kind = "node"; id = "first"; title = "IHealth"; text = "Player"; tone = "owner"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Player"; text = "Конкретный результат"; tone = "success"; width = 300; }] :
        scenario == "2" ? [{ kind = "code"; id = "signature"; language = "cvolo"; code = "IHealth Pick(IHealth first, IHealth second)"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 60; children = [{ kind = "node"; id = "first"; title = "IHealth"; text = "Player"; tone = "owner"; width = 210; }, { kind = "node"; id = "second"; title = "IHealth"; text = "Enemy"; tone = "read"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Неоднозначно"; text = "Два подходящих вхождения"; tone = "error"; width = 300; }] :
        [{ kind = "code"; id = "signature"; language = "cvolo"; code = "T SelectFirst<T,U>(T first, U second)"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 60; children = [{ kind = "node"; id = "first"; title = "T"; text = "Player"; tone = "owner"; width = 210; }, { kind = "node"; id = "second"; title = "U"; text = "Enemy"; tone = "read"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Player"; text = "Конкретный результат"; tone = "success"; width = 300; }]);
    }
}
```

## Полный пример зависимого ограничения метода

В предыдущем согласованном INC сохранился законченный пример использования двух источников. В отличие от сокращённого фрагмента Assign, он показывает конкретный результат.


```cvolo
using System;

interface IValue<T>
{
    T Get();
}

struct IntSource
{
    public int Value;
}

extension IntSource : IValue<int>
{
    int Get()
    {
        return Value;
    }
}

struct LongSource
{
    public long Value;
}

extension LongSource : IValue<long>
{
    long Get()
    {
        return Value;
    }
}

struct Container<T>
{
    public T Value;
}

extension Container<T>
{
    void Assign<U>(refvar this, ref U source)
        where U : IValue<T>
    {
        Value = source.Get();
    }
}

int main()
{
    var ints = Container<int> { Value: 0 };
    var longs = Container<long> { Value: 0 };
    var a = IntSource { Value: 42 };
    var b = LongSource { Value: 77 };

    ints.Assign<IntSource>(ref a);
    longs.Assign<LongSource>(ref b);

    Console.WriteLine(ints.Value);
    Console.WriteLine(longs.Value);

    return 0;
}
```


Ожидаемый вывод — 42 и 77 (не результаты выполненного теста). Вызов для Container<int> с LongSource не удовлетворяет IValue<int>, несмотря на числовую совместимость int и long. Ограничение не распространяется на соседние методы. Метод использует отдельно подставленные аргументы владельца и собственные аргументы. Конкретный вызов не получает дополнительного runtime объекта контракта. Условия применимости Copy/Move и обычного receiver остаются действующими.

```diagram cvis
diagram "Специализация ограничения отдельного метода"
{
    control scenario "Вызов": tabs
    {
        default = "0";
        options = [{ label = "int + IntSource"; value = "0"; }, { label = "long + LongSource"; value = "1"; }, { label = "int + LongSource"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "owner"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "arg"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "bound"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "owner"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "arg"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "bound"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "owner"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "arg"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "bound"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 64; children = [{ kind = "node"; id = "owner"; title = "Container<int>"; text = "T = int"; tone = "owner"; width = 220; }, { kind = "node"; id = "arg"; title = "IntSource"; text = "IValue<int>"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "bound"; title = "U : IValue<int>"; text = "Подставленное ограничение"; tone = "success"; width = 300; }, { kind = "node"; id = "result"; title = "Допустимо"; text = "Value = 42"; tone = "success"; width = 300; }] :
        scenario == "1" ? [{ kind = "row"; gap = 64; children = [{ kind = "node"; id = "owner"; title = "Container<long>"; text = "T = long"; tone = "owner"; width = 220; }, { kind = "node"; id = "arg"; title = "LongSource"; text = "IValue<long>"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "bound"; title = "U : IValue<long>"; text = "Подставленное ограничение"; tone = "success"; width = 300; }, { kind = "node"; id = "result"; title = "Допустимо"; text = "Value = 77"; tone = "success"; width = 300; }] :
        [{ kind = "row"; gap = 64; children = [{ kind = "node"; id = "owner"; title = "Container<int>"; text = "T = int"; tone = "owner"; width = 220; }, { kind = "node"; id = "arg"; title = "LongSource"; text = "IValue<long>"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "bound"; title = "U : IValue<int>"; text = "Подставленное ограничение"; tone = "error"; width = 300; }, { kind = "node"; id = "result"; title = "Отказ"; text = "Другой закрытый интерфейс"; tone = "error"; width = 300; }]);
    }
}
```

## Один generic-контракт для независимых форм данных


```cvolo
using System;

struct protocol IValue<T>
{
    T Value;
}

struct Box<T>
{
    public T Value;
}

struct Counter
{
    public int Value;
}

struct Holder<T>
    where T : IValue<int>
{
    public T Item;
}

int Read(ref IValue<int> value)
{
    return value.Value;
}

int main()
{
    Box<int> box = Box<int>
    {
        Value: 42
    };

    Counter counter = Counter
    {
        Value: 7
    };

    Holder<Counter> holder = Holder<Counter>
    {
        Item: counter
    };

    Console.WriteLine(Read(ref box));
    Console.WriteLine(Read(ref counter));

    return 0;
}
```


Ожидаемый вывод — 42 и 7. Counter не имеет generic-параметров, но удовлетворяет IValue<int>. Box<bool> не удовлетворяет ему. Это специальное правило data-only protocol: исторический INC отдельно сохраняет существующую контекстную политику обычных protocol (width-lock для прямого dispatch и уже существующее исключение для constructed generic where). Номинальный interface не требует совпадения арности владельца и контракта: нужна явная реализация точной закрытой специализации. Обычные (включая смешанные) protocol сохраняют существующую контекстную политику; наследуемый data-only контракт добавляет требования полей без собственного width-lock.

Для наследования data-only protocol допустимы только data-only базы, даже если обычный protocol пока содержит только поля. Prerequisite for ограничивает владельца, но не импортирует членов. Повтор локального требования остаётся ошибкой; совпадающие наследуемые требования объединяются. В первом проекте поле и метод с одинаковым простым именем конфликтуют. Последние детальные правила сохранены из старой редакции для проверки перед freeze.

### Наследование импортирует члены, `for` — нет

В примере data-only контракт IIdentity требует Id, а IHealthy объявляет Health. Q39 позволяет передавать доказанный prerequisite того же владельца по обычным правилам доступа и заимствования.

```diagram cvis
diagram "Наследование и предварительное требование"
{
    control scenario "Отношение": tabs
    {
        default = "0";
        options = [{ label = "Наследование :"; value = "0"; }, { label = "Требование for"; value = "1"; }];
    }

    edges = (scenario == "0" ? [{ from = "identity"; to = "health"; fromSide = "bottom"; toSide = "top"; label = ":"; mode = "rounded"; }, { from = "identity"; to = "evidence"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "health"; to = "body"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "identity"; to = "health"; fromSide = "bottom"; toSide = "top"; label = "for"; mode = "rounded"; }, { from = "identity"; to = "evidence"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "evidence"; to = "body"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "node"; id = "identity"; title = "IIdentity"; text = "uint Id"; tone = "read"; width = 220; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "health"; title = "IHealthy"; text = "int Health"; tone = "owner"; width = 220; }, { kind = "node"; id = "evidence"; title = "Импортированный член"; text = "uint Id"; tone = "success"; width = 220; }]; }, { kind = "node"; id = "body"; title = "entity.Id"; text = "Доступ к члену"; tone = "success"; width = 420; }] :
        [{ kind = "node"; id = "identity"; title = "IIdentity"; text = "uint Id"; tone = "read"; width = 220; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "health"; title = "IHealthy"; text = "int Health"; tone = "owner"; width = 220; }, { kind = "node"; id = "evidence"; title = "Только evidence"; text = "uint Id"; tone = "neutral"; width = 220; }]; }, { kind = "node"; id = "body"; title = "GetId(ref entity)"; text = "Передача владельца; прямой Id запрещён"; tone = "success"; width = 420; }]);
    }
}
```

## Генерация требований, а не только полей


```cvolo
struct Record<..N>
{
    public ..N;
}

struct protocol IHealth
{
    int Health;
}

alias Player = Record<Name: string, Health: int>;
```


После раскрытия Player имеет настоящее Health. Групповое Items.Health не становится автоматически прямым Health.


```cvolo
struct protocol IRecord<..N>
{
    ..N;
}

struct protocol IOptionalRecord<..N>
{
    ..N?;
}
```


IRecord<Health: int, Name: string> требует два поля, а IOptionalRecord с теми же аргументами — соответствующие Option-типы. Это условная интеграция после Variadic Generics, не самостоятельное новое правило pack. Имена обязательны, вложенный Option сохраняется; требования не создают storage. Групповая форма требований ..N Items; не введена. Точный оригинальный variadic INC всё ещё отсутствует.


```diagram cvis
diagram "Генерация требований"
{
    control scenario "Контракт": tabs
    {
        default = "0";
        options = [{ label = "IRecord"; value = "0"; }, { label = "IOptionalRecord"; value = "1"; }, { label = "Группа"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Пакет"; text = "Health: int · Name: string"; tone = "read"; width = 540; },
                { kind = "node"; title = "Требования"; text = "int Health; string Name;"; tone = "success"; width = 540; },
                { kind = "node"; title = "Storage"; text = "Нет физического объекта протокола"; tone = "neutral"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Пакет"; text = "Health: int · Name: string"; tone = "read"; width = 540; },
                { kind = "node"; title = "Требования"; text = "int? Health; string? Name;"; tone = "success"; width = 540; },
                { kind = "node"; title = "Storage"; text = "Нет физического объекта протокола"; tone = "neutral"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Владелец"; text = "Items.Health"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Прямое требование"; text = "Health"; tone = "read"; width = 540; },
                { kind = "node"; title = "Не подходит"; text = "Группа не раскрывается в прямое имя"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


## Независимые пакеты

Библиотека Combat не обязана зависеть от GameData, а GameData — от Combat.

Пакет A:

```cvolo
namespace Combat;

public struct protocol IHealth
{
    int Health;
}

public void Kill(refvar IHealth value)
{
    value.Health = 0;
}
```

Пакет B:

```cvolo
namespace GameData;

public struct Player
{
    public int Health;
    public int Level;
}
```

Приложение:

```cvolo
using System;
using Combat;
using GameData;

int main()
{
    var player = Player
    {
        Health: 100,
        Level: 7
    };

    Kill(ref player);
    Console.WriteLine(player.Health);

    return 0;
}
```

Ожидается вывод 0; Level остаётся 7. Синтаксис аргумента Kill(ref player) сохранён из исторического примера, его соответствие актуальной грамматике вызова refvar требуется проверить, а не молча менять. Для недоступного Health из другого пакета вызов должен отклоняться. Специализация не предоставляет доступ, которого не было в исходном контексте библиотеки.

## Без обязательного Base


```cvolo
struct protocol IData
{
    int Value;
}

struct Data
{
    public int Value;
}

int Read(ref IData data)
{
    return data.Value;
}

int main()
{
    Data data = Data
    {
        Value: 7
    };

    return Read(ref data) - 7;
}
```


Ожидается exit code 0 в поддерживаемом режиме сборки без Base. Структурный контракт не требует reflection, SDK или runtime таблиц. Это требование старого INC, а не подтверждение текущей реализации.

Источники восстановленных деталей: [Structural Data Protocols — previous detailed INC](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Previous-Detailed/Inc%20-%20Structural%20Data%20Protocols.md), [Generic Extension Method Constraints - Agreed — previous detailed INC](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Previous-Detailed/Inc%20-%20Generic%20Extension%20Method%20Constraints%20-%20Agreed.md).

## Независимые параметры интерфейса и владельца

В восстановленном INC сохранён следующий пример generic dispatch:

```cvolo
interface IValue<T>
{
    T Get();
}

struct Book
{
    int Value;
}

extension Book : IValue<int>
{
    int Get()
    {
        return Value;
    }
}

T Read<T, B>(IValue<T> book, B evidence) where B : IValue<T>
{
    return book.Get();
}
```

Book не обязан иметь собственный параметр T. В Read контракт первого аргумента и ограничение второго аргумента зависят от общего T, но B обозначает собственный конкретный тип. Это не присваивание одного объекта интерфейса другому и не runtime boxing. Специализация IValue<int> отличается от IValue<bool>, даже если отдельные методы двух специализаций случайно имеют одинаковые сигнатуры.

## Наследование и предварительное требование


```cvolo
protocol ITagged<T>
{
    T Tag();
}

interface IReader<T>
{
    T Read();
}

interface IBook<T> : IReader<T> for ITagged<T>
{
}
```

IBook<int> наследует именно IReader<int> и требует соответствующий ITagged<int>. Это разные отношения: наследование формирует требования интерфейса, for проверяет предварительный контракт. Generic-параметры каждого источника подставляются по его собственной декларации, а не по совпадению имён или числа параметров владельца.


```diagram cvis
diagram "Два независимых контракта"
{
    control scenario "Сценарий": tabs
    {
        default = "0";
        options = [{ label = "Оба выполнены"; value = "0"; }, { label = "Неверный Tag"; value = "1"; }, { label = "Только сигнатуры"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "IBook<int>"; text = "Наследует IReader<int>"; tone = "read"; width = 540; },
                { kind = "node"; title = "Prerequisite"; text = "ITagged<int> выполнен"; tone = "success"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Допустимое свидетельство при выполнении всех остальных требований"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "IBook<int>"; text = "Наследует IReader<int>"; tone = "read"; width = 540; },
                { kind = "node"; title = "Prerequisite"; text = "ITagged<bool> вместо ITagged<int>"; tone = "error"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Совпадение имени не заменяет точную специализацию"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Владелец"; text = "Read и Tag совпадают по сигнатуре"; tone = "read"; width = 540; },
                { kind = "node"; title = "IBook<int>"; text = "Нет явной nominal conformance"; tone = "error"; width = 540; },
                { kind = "node"; title = "Результат"; text = "Не становится реализацией интерфейса автоматически"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

Одинаковое каноническое наследуемое требование не дублируется через ромб; несовместимые сигнатуры и циклы отклоняются. Протокол также может требовать специализированный nominal interface через for. Отсутствие полного оригинального INC не позволяет гарантировать все исторические детали inference, overload и package dispatch. Пример из восстановленного INC сохраняется как source evidence, не как результат запуска теста.

[История выбора модели](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/01%20-%20Generic%20Interfaces.md).

Далее: [обобщённые пакеты](02-packs.md).

**Источники проекта:** [Generic Interfaces](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Generic%20Interfaces.md) · [Generic Extension Method Constraints](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Generic%20Extension%20Method%20Constraints.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md).
