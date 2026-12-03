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

```diagram
{
  "title": "Контракт IHealth",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Конкретный тип",
      "options": [
        {
          "label": "Player",
          "value": "0"
        },
        {
          "label": "Другой тип",
          "value": "1"
        },
        {
          "label": "Неверный тип",
          "value": "2"
        },
        {
          "label": "Недоступное поле",
          "value": "3"
        }
      ],
      "default": "0"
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
            "title": "IHealth",
            "text": "int Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Player",
            "text": "int Health; uint Id;",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Подходит",
            "text": "Выбрано реальное поле Player.Health",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "IHealth",
            "text": "int Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Enemy",
            "text": "uint Id; int Health;",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Подходит",
            "text": "Порядок полей не имеет значения",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "IHealth",
            "text": "int Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Other",
            "text": "float Health;",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Не подходит",
            "text": "Неявное преобразование не используется",
            "tone": "error",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "IHealth",
            "text": "int Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Other",
            "text": "private int Health;",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Не подходит",
            "text": "Контракт не предоставляет доступ",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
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

Чистый `struct protocol` не может получить методы даже через наследование. Обычный `protocol` может объединять поля и методы. Совместимые повторные требования наследуются один раз, несовместимые конфликтуют. `IValue<int>` как data-only контракт может совпадать с владельцами разной generic-арности; обычные protocol и interface сохраняют собственные правила. Ограничение на обычную структуру `where T : Identity` означает номинальную связь, а не совпадение полей.

## Возврат того же конкретного типа

```cvolo
IHealth Restore(IHealth value)
{
    value.Health = 100;
    return value;
}
```

Для входного `Player` результатом является `Player`, включая `Id`. Это сокращённая форма идеи `T Restore<T>(T value) where T : IHealth`, а не возвращаемый абстрактный объект. Другой подходящий тип вернуть нельзя. Передача по значению использует Copy/Move всего владельца; `ref` остаётся читающим заимствованием, `refvar` — обычным изменяемым заимствованием. Контракт не ограничивает заимствование только полем Health и не обещает потокобезопасность. Неоднозначные входные привязки и ref-возвраты требуют отдельного решения.

Далее: [обобщённые пакеты](02-packs.md).

**Источники проекта:** [Generic Interfaces](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Generic%20Interfaces.md) · [Generic Extension Method Constraints](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Generic%20Extension%20Method%20Constraints.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md).
