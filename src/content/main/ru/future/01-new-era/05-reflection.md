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

## Три разных представления информации

Существующий Type содержит id и name, но сам по себе не даёт полного перечня полей. Проект не предлагает заменить этот тип произвольным объектом компилятора или обязательно хранить расширенные метаданные в каждом приложении.

| Представление | Для чего нужно | Может ли определять новый статический тип? |
| --- | --- | --- |
| Статический дескриптор Type/Field | Семантические сведения, идентичность поля, допустимый доступ | Да, через разрешённое статическое преобразование |
| Именованный pack | Упорядоченные имена и типы будущих членов | Да, через раскрытие pack |
| Runtime metadata | Поиск по имени после запуска, инспектор и редактор | Нет |

Field descriptor отвечает на вопрос «какой конкретный слот этого владельца?», а не просто «какой тип у поля с таким именем?». ToPack намеренно меняет смысл: будущий член получает собственную идентичность и layout. Для объединённого embed-слота дескриптор один, origins могут быть несколькими. При несовместимых областях доступа отдельные скрытые поля сохраняют идентичность, но не становятся доступными внешнему коду.

Имя, количество, размер могут быть материализованы как скалярные константы без полной runtime таблицы. Нельзя по этой причине разрешить хранение произвольного статического дескриптора в runtime переменной. Начальное покрытие — типы и поля; параметры, методы, варианты union, константы enum и атрибуты нуждаются в собственных правилах. Выбор формы typeof, статических локальных привязок и представления последовательности дескрипторов остаётся открытым.

## Инспектор с типизированным чтением

Предположим, объект Player содержит доступные int Health=80 и uint Id=42, а также скрытое int Secret. Это отдельная учебная модель, не новое объявление Player из предыдущего примера. Инспектор запрашивает int через кандидатный ReadField. Выберите имя поля:


```diagram
{
  "title": "Runtime-поиск поля",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Имя",
      "default": "0",
      "options": [
        {
          "label": "Health",
          "value": "0"
        },
        {
          "label": "Id",
          "value": "1"
        },
        {
          "label": "Secret",
          "value": "2"
        },
        {
          "label": "Неизвестное имя",
          "value": "3"
        }
      ]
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
            "title": "Запрос",
            "text": "ReadField<Player, int>(ref player, name)",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Поле",
            "text": "int Health = 80",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Some(80) при законном Copy",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Запрос",
            "text": "Ожидается int",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Поле",
            "text": "uint Id = 42",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "None / ошибка точного типа",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Запрос",
            "text": "Внешний контекст без доступа",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "None / ошибка доступа; содержимое не показано",
            "tone": "error",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "title": "Запрос",
            "text": "Поле отсутствует",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "None / ошибка отсутствия",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Some/None здесь описывают возможный контракт, окончательный выбор Option/Result не сделан. Runtime metadata не предоставляет больше прав, чем обычный доступ. Для ресурса нельзя подменить чтение скрытым копированием. Возврат ссылки требует связи с lifetime конкретного владельца, а запись — действительного изменяемого receiver и законного lifecycle. При union требуется проверить активный вариант. Политика раскрытия скрытых имён в метаданных остаётся отдельной.

Таблицы предлагается включать явно для запрошенных или зарегистрированных типов, не для всех объектов. Регистрация закрытых generic-специализаций, retention при линковке, lifetime/immutability таблиц и ABI ещё открыты. Один 32-битный Type.id hash недостаточен для доказательства равенства типов; совпадение имён также не доказывает идентичность. Стоимость lookup и размер программы должны оцениваться, а не объявляться нулевыми или неизбежно большими.

## Полный сетевой сценарий

Полный исходный пример с HTTP/JSON восстановлен в [практической главе](../02-practical-new-era/02-network-dto.md). Он показывает, зачем нужно преобразование Type → Type, а не автоматический mapper значений. Отдельный CreateStruct/AddField или изменение AST в первой версии не требуются. Pick/Omit и общие/различающиеся наборы полей — направления библиотечных операций над дескрипторами, не уже утверждённые встроенные функции.

Пояснительные записки: [Compile-time Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/14%20-%20Compile-time%20Reflection%20Core.md), [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/15%20-%20Runtime%20Reflection.md), [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/16%20-%20Reflection%20Pack%20Transformations.md).

Далее: [гарантии и статическое вычисление](06-guarantees.md).

**Источники проекта:** [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Runtime%20Reflection.md).
