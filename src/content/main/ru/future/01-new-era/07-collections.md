# 7. Пользовательские коллекции и владение

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Это проект последнего этапа 0.0.22, после архитектурного фундамента 0.0.21 и до Shared refvar 0.0.23. Цель — позволить пользовательским коллекциям участвовать в анализе хранения и владения без жёстко заданной реализации коллекции.

## Хранение не равно живому объекту

```cvolo
[OwningStorage(buffer)]
[StorageExtent(buffer, capacity)]
[ElementState(buffer, IsElementLive)]
public struct List<T>
{
    T* buffer;
    nuint count;
    nuint capacity;
}

public extension List<T>
{
    bool IsElementLive(ref this, nuint index)
    {
        return index < count;
    }
}
```

Это исключительно кандидатный API и пример описания префикса, **не полноценный безопасный List**. Буфер выделен на capacity элементов, но только первые count содержат живые объекты. Предикат IsElementLive не доказывает сам себе корректность count <= capacity, владение памятью, bounds или lifetime. Компилятор должен проверить контракт либо явно учитывать доверенную unsafe границу. Атрибуты сами не перемещают и не уничтожают ресурсы.

Попробуйте инициализировать слот и извлечь последний элемент. Здесь Capacity фиксирована в четыре слота, рост и payload намеренно не моделируются.

```diagram
{
  "title": "Живые элементы и выделенная память",
  "caption": "Учебный префикс из четырёх слотов, не реализация List<T>.",
  "width": 660,
  "controls": [
    {
      "kind": "number",
      "id": "count",
      "label": "Count",
      "min": 0,
      "max": 4,
      "default": 2,
      "visibleWhen": false
    }
  ],
  "actions": [
    {
      "id": "append",
      "label": "Инициализировать",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$var": "count"
          },
          4
        ]
      },
      "updates": [
        {
          "target": "count",
          "op": "increment"
        }
      ]
    },
    {
      "id": "take",
      "label": "Извлечь последний",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$var": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "count",
          "op": "increment",
          "value": -1
        }
      ]
    },
    {
      "id": "reset",
      "label": "Сброс",
      "updates": [
        {
          "target": "count",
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
        "kind": "metric",
        "title": "Count / Capacity",
        "code": {
          "$concat": [
            {
              "$var": "count"
            },
            " / 4"
          ]
        },
        "width": 200
      },
      {
        "kind": "row",
        "gap": 8,
        "children": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "[0]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  0,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "Живой",
              "else": "Свободен"
            },
            "tone": {
              "$if": {
                "$op": "lt",
                "args": [
                  0,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "owner",
              "else": "neutral"
            },
            "width": 135
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "[1]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  1,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "Живой",
              "else": "Свободен"
            },
            "tone": {
              "$if": {
                "$op": "lt",
                "args": [
                  1,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "owner",
              "else": "neutral"
            },
            "width": 135
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "[2]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  2,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "Живой",
              "else": "Свободен"
            },
            "tone": {
              "$if": {
                "$op": "lt",
                "args": [
                  2,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "owner",
              "else": "neutral"
            },
            "width": 135
          },
          {
            "kind": "node",
            "id": "slot-3",
            "title": "[3]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  3,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "Живой",
              "else": "Свободен"
            },
            "tone": {
              "$if": {
                "$op": "lt",
                "args": [
                  3,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "owner",
              "else": "neutral"
            },
            "width": 135
          }
        ]
      },
      {
        "kind": "text",
        "text": "Память остаётся выделенной; меняется живость слота."
      }
    ]
  }
}
```

При take объект переносится, исходный слот становится недоступным без уничтожения перемещённого ресурса. Destroy уничтожает живой объект один раз; replace очищает старый и устанавливает новый в установленном порядке. Borrow не переносит владение, relocate сохраняет уникального владельца и инвалидирует затронутые ссылки.

## Свой способ представления
List может использовать count/capacity, RingBuffer — head/count/capacity, ObjectPool — free list или bitmap, Dictionary — теги и отдельные key/value слоты. LinkedList и BTree требуют нескольких областей и владеющих/невладеющих связей. Graph/arena может хранить невладеющие циклические ссылки при внешнем владельце. Это цели покрытия контрактов, не перечень реализованных проверенных коллекций.

Кандидаты методов: ElementInitialize, ElementTake, ElementDestroy, ElementReplace, ElementBorrow, OwnershipTransfer. Они описывают эффекты, которые требуется проверить; не являются альтернативными операциями присваивания. Успешный и неуспешный результат могут иметь разные эффекты; ссылка должна иметь доказанное происхождение и lifetime.

## Цена безопасности
Обычные неаннотированные типы сохраняют текущие правила. Для доказанного состояния не нужны лишние runtime проверки; при законной динамической неопределённости выполняется достаточная проверка до опасного действия; если доказательства или поддержанной проверки недостаточно, safe код отклоняется. Частично доступные владельцы должны переносить необходимое состояние живости и cleanup через поддержанные границы. Не требуется обязательный bitmap, GC, глобальный реестр или объект на каждый слот. Не обещается отсутствие накладных расходов при любых операциях.

Публичные атрибуты, их аргументы, proof limits, ABI и условные эффекты ещё требуют согласования; не использовать их как готовый SDK. Не активировать Shared refvar раньше отдельного релиза.

Далее: [просмотр итогового типа](08-tooling.md).

**Источники проекта:** [Extensible Storage and Ownership Contracts](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Extensible%20Storage%20and%20Ownership%20Contracts.md).
