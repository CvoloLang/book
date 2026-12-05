# 7. Пользовательский RingBuffer и состояние живости

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

Обычный List описывает живой префикс через count. Кольцевому буферу этого недостаточно: живые элементы могут переходить через конец выделенной памяти. Новый storage contract должен позволять сохранить собственное представление, а не требовать от каждого контейнера одинаковые поля.

## Инвариант примера

Для учебной ёмкости 4, head=3 и count=2 живы позиции 3 и 0. Tail=(head+count) mod 4 равен 1. Enqueue и Take меняют реальное состояние живости; их кнопки недоступны при полном и пустом буфере соответственно. Модель не задаёт публичный синтаксис RingBuffer или реализацию allocator.


```diagram
{
  "title": "Кольцевой буфер: живость и порядок",
  "caption": "Четыре слота. Моделируются только head/count и живость, не содержимое и не borrow.",
  "width": 660,
  "controls": [
    {
      "kind": "number",
      "id": "head",
      "label": "Head",
      "min": 0,
      "max": 3,
      "default": 3,
      "visibleWhen": false
    },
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
      "id": "push",
      "label": "Enqueue",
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
      "id": "pop",
      "label": "Take",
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
          "target": "head",
          "op": "set",
          "value": {
            "$op": "mod",
            "args": [
              {
                "$op": "add",
                "args": [
                  {
                    "$var": "head"
                  },
                  1
                ]
              },
              4
            ]
          }
        },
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
          "target": "head",
          "op": "reset"
        },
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
        "kind": "row",
        "gap": 10,
        "children": [
          {
            "kind": "metric",
            "title": "Head",
            "code": {
              "$concat": [
                {
                  "$var": "head"
                }
              ]
            },
            "width": 150
          },
          {
            "kind": "metric",
            "title": "Count",
            "code": {
              "$concat": [
                {
                  "$var": "count"
                }
              ]
            },
            "width": 150
          },
          {
            "kind": "metric",
            "title": "Tail",
            "code": {
              "$concat": [
                {
                  "$op": "mod",
                  "args": [
                    {
                      "$op": "add",
                      "args": [
                        {
                          "$var": "head"
                        },
                        {
                          "$var": "count"
                        }
                      ]
                    },
                    4
                  ]
                }
              ]
            },
            "width": 150
          }
        ]
      },
      {
        "kind": "row",
        "gap": 8,
        "children": [
          {
            "kind": "node",
            "id": "ring-0",
            "title": "[0]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              0,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              0,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
            "id": "ring-1",
            "title": "[1]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              1,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              1,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
            "id": "ring-2",
            "title": "[2]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              2,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              2,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
            "id": "ring-3",
            "title": "[3]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              3,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              3,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
        "kind": "node",
        "title": "Распределение",
        "text": "Все четыре слота остаются выделенными.",
        "tone": "read",
        "width": 540
      }
    ]
  }
}
```

## Что должен описывать контракт

| Операция | Обязательное изменение |
| --- | --- |
| Enqueue | Допустимый свободный слот становится живым, без drop неинициализированного payload |
| Take | Передаёт живой объект, прежний слот становится недоступным |
| Destroy | Уничтожает живой объект ровно один раз |
| Borrow | Даёт ссылку с доказанным происхождением и lifetime, не переносит ownership |
| Relocate | Переносит уникальное владение, инвалидирует затронутые ссылки |

Пустой Take не имеет эффекта успешного извлечения; потреблённые независимо от результата аргументы не восстанавливаются автоматически. При wraparound нельзя ошибочно считать живым весь префикс. Доказанная живость не является доказательством bounds, alignment, provenance или отсутствия пересекающегося borrow. Указатель и предикат сами по себе не доказывают корректность контейнера.

Кандидатные OwningStorage, StorageExtent, ElementState и method effect attributes описаны в [главе коллекций](../01-new-era/07-collections.md). Для RingBuffer не фиксируем имена полей и форму атрибутов: аргументы, purity, проверка инвариантов, error outcomes и ABI ещё открыты. Нет обязательного bitmap, GC или скрытого объекта на слот. Модель не доказывает возможность проверить произвольный алгоритм.

**Связанные INC:** [Extensible Storage and Ownership Contracts](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Extensible%20Storage%20and%20Ownership%20Contracts.md).
