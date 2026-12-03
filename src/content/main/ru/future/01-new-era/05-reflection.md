# 5. Рефлексия и генерация типов

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Представим сетевое приложение. В Player есть данные игрока и локальное состояние сессии. Хотелось бы описать DTO на основе явно выбранных полей, не переписывая каждое объявление вручную и не передавая все поля объекта в сеть.

## Сведения о типах при компиляции

```cvolo
// Prospective syntax:
var size = typeof<Player>().Size;
var count = typeof<Player>().Fields.Length;
```

Это кандидатная запись: текущий исторически проверенный `typeof(T)` даёт Type, а `sizeof<T>()`, `alignof<T>()`, `offsetof<T>(Member)` уже служат для layout. Более богатый статический дескриптор отличает тип и реальные поля, их имена, атрибуты, происхождение и доступность; размер и offset известны только для разрешённого layout активной платформы. Объединённое поле embed перечисляется один раз. Описание открытого generic не обязано иметь конкретный размер. Дескриптор не равен runtime FieldInfo и не даёт прав читать private.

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

Все формы reflection API (typeof<T>(), Where, HasAttribute, ToPack) здесь кандидаты. Serializable — пользовательская метка из примера, не автоматический сериализатор. Сначала получаем доступные описания полей, затем выбираем помеченные, преобразуем в именованный pack и раскрываем его. PlayerDto становится обычной специализацией `Dto<Id: uint, Name: string, Current: int, Maximum: int>`. SessionToken не включается.


```diagram
{
  "title": "От Player к PlayerDto",
  "width": 660,
  "controls": [
    {
      "kind": "steps",
      "id": "scenario",
      "label": "Этап",
      "options": [
        {
          "label": "Исходный тип",
          "value": "0"
        },
        {
          "label": "Фильтр",
          "value": "1"
        },
        {
          "label": "Пакет",
          "value": "2"
        },
        {
          "label": "Конкретный DTO",
          "value": "3"
        }
      ],
      "default": "0",
      "playback": {
        "interval": 1500
      }
    }
  ],
  "body": {
    "kind": "column",
    "gap": 12,
    "children": {
      "$switch": "scenario",
      "cases": {
        "0": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "Player",
            "text": "Id · Name · Current · Maximum · SessionToken",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Дескрипторы",
            "text": "Происхождение, типы и атрибуты",
            "tone": "read",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "Выбрано",
            "text": "Id · Name · Current · Maximum",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Исключено",
            "text": "SessionToken: нет Serializable",
            "tone": "neutral",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "SerializableFields<Player>",
            "text": "Id: uint · Name: string · Current: int · Maximum: int",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Dto<..N>",
            "text": "Раскрытие обычных полей",
            "tone": "owner",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "PlayerDto",
            "text": "Id · Name · Current · Maximum",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Layout",
            "text": "Новые слоты; смещения вычисляются заново",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Новый тип не наследует автоматически методы, конструкторы, nominal evidence, private состояние, offsets и lifecycle атрибуты источника. Проекция значений — отдельная операция; обратная проекция DTO в Player не может заполнить отсутствующий SessionToken. JSON и HTTP работают во время выполнения с заранее скомпилированным конкретным типом; рефлексия не делает сетевой API автоматически безопасным или стабильным. Ручной DTO остаётся нормальным способом определить публичную схему.

Именованные пакеты также позволяют строить Pick/Omit или Partial и исследовать SoA (структуру массивов), но набор операций и FieldSpec ещё не утверждены. SoA не позволяет получить обычный ref на структуру, собранную из несмежных массивов; borrow, длины и lifetime остаются обычными обязанностями.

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

Инспектор или редактор может получать имя поля от пользователя уже после запуска. Для этого предполагается отдельный opt-in API с метаданными только запрошенных/зарегистрированных типов. Это runtime цикл, а не статическое раскрытие. Имена API и типы результатов открыты; отсутствие поля должно иметь явный Option/Result контракт.

```cvolo
var name = Console.ReadLine();
int? result = Reflection.ReadField<Player, int>(ref player, name);
```

Типизированное чтение — кандидат: несовпадающий тип, отсутствие или недоступность поля дают None либо явно определённую ошибку. Ресурсное поле нельзя скрытно скопировать; borrow/write требуют lifetime, capability и проверки доступности. Метаданные не дают private bypass, произвольный invoke, boxing или право конструировать статический тип из строки. Runtime схемы используют динамические данные или выбор заранее скомпилированных типов. Не предполагаются JIT и Reflection.Emit.

Далее: [гарантии и статическое вычисление](06-guarantees.md).

**Источники проекта:** [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Runtime%20Reflection.md).
