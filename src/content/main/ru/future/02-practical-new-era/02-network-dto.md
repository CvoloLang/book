# 2. Сетевой DTO из явного набора полей

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

При передаче состояния игрока нужен стабильный публичный контракт, а не все внутренние данные. В исходном INC описан сценарий HTTP/JSON с фильтрацией полей по пользовательскому атрибуту. Здесь выделим саму границу между типом и значением.

## Схема на этапе компиляции

```cvolo
struct Player
{
    [Serializable]
    public uint Id;

    [Serializable]
    public int Health;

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

Serializable — пользовательская метка; API typeof<T>(), Where, HasAttribute и ToPack остаются кандидатами. Для показанного набора PlayerDto соответствует Dto<Id: uint, Health: int>. Изменение метки меняет статическую схему, не значение уже работающего объекта.

```diagram cvis
diagram "Выбор полей DTO"
{
    control markHealth "Пометить Health": toggle
    {
        default = true;
    }

    control healthValue "Health": number
    {
        min = 0;
        max = 100;
        default = 80;
    }

    edges = markHealth ? [{ from = "id"; to = "dtoId"; fromSide = "bottom"; toSide = "top"; }, { from = "health"; to = "dtoHealth"; fromSide = "bottom"; toSide = "top"; }] : [{ from = "id"; to = "dtoId"; fromSide = "bottom"; toSide = "top"; }];

    column
    {
        gap = 20;

        text "Исходное значение (Player)";

        row
        {
            gap = 12;
            children = [
                { kind = "node"; id = "id"; title = "Id: uint"; text = "42"; width = 150; tone = "owner"; },
                { kind = "node"; id = "health"; title = "Health: int"; text = formatNumber(healthValue); width = 150; tone = markHealth ? "owner" : "neutral"; },
                { kind = "node"; id = "secret"; title = "SessionToken"; text = "Только локально"; width = 150; tone = "neutral"; }
            ];
        }

        code
        {
            language = "cvolo";
            code = markHealth ? "alias PlayerDto = Dto<Id: uint, Health: int>;" : "alias PlayerDto = Dto<Id: uint>;";
            width = 540;
        }

        row
        {
            gap = 12;
            children = markHealth ? [
                { kind = "node"; id = "dtoId"; title = "Id"; text = "42"; width = 150; tone = "success"; },
                { kind = "node"; id = "dtoHealth"; title = "Health"; text = formatNumber(healthValue); width = 150; tone = "success"; }
            ] : [{ kind = "node"; id = "dtoId"; title = "Id"; text = "42"; width = 150; tone = "success"; }];
        }

        text "Учебная проекция скалярных значений. Изменение метки меняет схему компиляции; Health меняет только значение. SessionToken не передаётся.";
    }
}
```

## Значение на этапе выполнения

```cvolo
// Explicit projection:
val dto = PlayerDto { ..player };
```

Форма вызова кандидата должна создать самостоятельный DTO. Для двух скалярных полей это обычное копирование при соблюдении Copy. Обратная проекция не проходит: Player требует SessionToken, даже если его можно было бы заполнить default. При добавлении владеющего поля следует отдельно проверять законность partial move, а не обещать сохранение источника целиком.

В проектном HTTP/JSON примере Deserialize<PlayerDto> читает уже известный тип, приложение явно создаёт Player с локальным SessionToken, меняет здоровье и сериализует DTO. Это не runtime создание типа из полученного JSON. Реальные HTTP/JSON API, обработка ошибок и схема формата требуют библиотечного контракта, поэтому здесь не вводятся новые функции SDK.

## Проверяемые ожидания

Непомеченное поле не попадает в pack; скрытая метка не предоставляет доступ; новое поле DTO получает собственный layout; методы и конструкторы Player не переносятся. Генерация типа не делает автоматически безопасной сериализацию и не обещает совместимость при изменении схемы. Для сетевого протокола нужны отдельные правила формата и версии.

## Полный пример из проектного INC

Ниже сохранён первоначальный линейный сценарий с композиционным Player. Он демонстрирует целую цепочку: объявление компонентов → выбор полей → конкретный PlayerDto → runtime HTTP/JSON → явное создание и изменение Player → отправка выбранных полей.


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

int main()
{
    var response = Http.Get("/api/player/42");
    var dto = Json.Deserialize<PlayerDto>(response.Body);

    var player = Player
    {
        Id: dto.Id,
        Name: dto.Name,
        Current: dto.Current,
        Maximum: dto.Maximum,
        SessionToken: 12345
    };

    player.Current = player.Maximum;

    var updated = PlayerDto
    {
        Id: player.Id,
        Name: player.Name,
        Current: player.Current,
        Maximum: player.Maximum
    };

    Http.Post("/api/player/42", Json.Serialize(ref updated));

    return 0;
}
```


Это исходный перспективный пример, а не проверенная программа. Http и Json — иллюстративные API, Serializable — пользовательская метка; обработка ошибок и зависимости опущены в источнике. Строковые и другие поля подчиняются действующей Copy/Move классификации: не утверждается, что каждый перенос Name оставляет исходный объект полностью доступным. Конкретные правила инициализации и использования ресурса следует проверить перед превращением примера в исполняемый тест.

При чтении DTO SessionToken отсутствует намеренно; он создаётся локально. Десериализация не строит новые типы из runtime JSON. Изменение Current и Maximum не требует изменения формы DTO. Пример не вводит автоматическую проекцию: оба направления формирования значений здесь записаны явно. Это показывает исходную мотивацию генерации типов без зависимости от ещё не утверждённой формы структурной конверсии.

См. [рефлексию](../01-new-era/05-reflection.md) и [проекцию](../01-new-era/03-composition.md).

**Связанные INC:** [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Structural Type Conversion](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Type%20Conversion.md) · [RequireConstructor Attribute](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20RequireConstructor%20Attribute.md).
