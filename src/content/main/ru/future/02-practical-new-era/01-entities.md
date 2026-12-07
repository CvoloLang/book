# 1. Игровые сущности без общей базовой структуры

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

В игре есть игроки, снаряды и декорации. Все могут иметь координаты, но не все нуждаются в здоровье. Вместо общего объекта с неиспользуемыми полями можно собрать конкретный тип из компонентов.

## Описание компонентов и алгоритма

```cvolo
struct Position
{
    public float X;
    public float Y;
}

struct Health
{
    public int Current;
    public int Maximum;
}

struct Entity<..N> embed ..N
{
    public uint Id;
}

alias Player = Entity<Position, Health>;
alias Projectile = Entity<Position>;

struct protocol IPosition
{
    float X;
    float Y;
}

void Move(refvar IPosition value, float dx, float dy)
{
    value.X += dx;
    value.Y += dy;
}
```

Это учебная комбинация известных форм embed, pack и структурного контракта. Player и Projectile — разные закрытые специализации Entity, а aliases не создают ещё один номинальный тип. Обе содержат X, Y, Id; только Player содержит Current и Maximum. Move принимает оба типа без номинальной реализации IPosition.


```diagram
{
  "title": "Один алгоритм, разные владельцы",
  "caption": "Учебные координаты, без симуляции borrow checker.",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "owner",
      "label": "Тип",
      "default": "player",
      "options": [
        {
          "label": "Player",
          "value": "player"
        },
        {
          "label": "Projectile",
          "value": "projectile"
        }
      ]
    },
    {
      "kind": "number",
      "id": "x",
      "label": "X",
      "min": -100,
      "max": 100,
      "default": 10,
      "visibleWhen": false
    },
    {
      "kind": "number",
      "id": "y",
      "label": "Y",
      "min": -100,
      "max": 100,
      "default": 20,
      "visibleWhen": false
    }
  ],
  "actions": [
    {
      "id": "move",
      "label": "Move(+1, +2)",
      "enabledWhen": {
        "$op": "and",
        "args": [
          {
            "$op": "lt",
            "args": [
              {
                "$var": "x"
              },
              100
            ]
          },
          {
            "$op": "lt",
            "args": [
              {
                "$var": "y"
              },
              99
            ]
          }
        ]
      },
      "updates": [
        {
          "target": "x",
          "op": "increment"
        },
        {
          "target": "y",
          "op": "increment",
          "value": 2
        }
      ]
    },
    {
      "id": "reset",
      "label": "Сброс",
      "updates": [
        {
          "target": "x",
          "op": "reset"
        },
        {
          "target": "y",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 12,
    "children": [
      {
        "kind": "node",
        "title": "IPosition",
        "text": "float X; float Y;",
        "tone": "read",
        "width": 540
      },
      {
        "kind": "row",
        "gap": 8,
        "children": [
          {
            "kind": "metric",
            "title": "X",
            "code": {
              "$concat": [
                {
                  "$var": "x"
                }
              ]
            },
            "width": 150
          },
          {
            "kind": "metric",
            "title": "Y",
            "code": {
              "$concat": [
                {
                  "$var": "y"
                }
              ]
            },
            "width": 150
          }
        ]
      },
      {
        "kind": "node",
        "title": {
          "$if": {
            "$op": "eq",
            "args": [
              {
                "$var": "owner"
              },
              "player"
            ]
          },
          "then": "Player",
          "else": "Projectile"
        },
        "text": {
          "$if": {
            "$op": "eq",
            "args": [
              {
                "$var": "owner"
              },
              "player"
            ]
          },
          "then": "X, Y, Current, Maximum, Id",
          "else": "X, Y, Id"
        },
        "tone": "owner",
        "width": 540
      },
      {
        "kind": "node",
        "title": "Результат",
        "text": "Меняются только координаты; владелец сохраняет свой тип.",
        "tone": "success",
        "width": 540
      }
    ]
  }
}
```

Переключатель меняет демонстрируемую форму владельца, а не создаёт runtime specialization. Координаты общие для модели; это не два сохраняемых экземпляра игры.

## Что должно остаться верным

| Случай | Ожидаемый смысл |
| --- | --- |
| Player / Projectile | Оба удовлетворяют IPosition |
| Тип с int X вместо float X | Не удовлетворяет контракту |
| Скрытый X без права доступа | Не удовлетворяет контракту |
| Два совместимых public X через embed | Один физический слот |
| Два независимых private X | Отдельные слоты |
| Ссылка на Entity как на Position | Не возникает автоматически |

Алгоритм получает обычное изменяемое заимствование конкретного владельца. Он не получает гарантии независимого заимствования координат и здоровья. Порядок полей в памяти не является частью контракта. Динамическое добавление компонентов во время игры и runtime ECS не входят в этот проект. Слияние ресурсных полей, constructor lifecycle и authority extensions требуют отдельного согласования.

См. [контракты](../01-new-era/01-contracts.md) и [композицию](../01-new-era/03-composition.md).

**Связанные INC:** [Advanced Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Advanced%20Embed%20Composition.md) · [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md) · [Visibility and Protected Access](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Visibility%20and%20Protected%20Access.md).
