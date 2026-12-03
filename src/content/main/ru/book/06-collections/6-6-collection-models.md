# 6.6 Модели коллекций

Массивы и срезы предоставляют индексируемую последовательность элементов. Поверх такого хранения можно реализовать коллекции, определяющие дополнительные правила добавления, удаления и доступа к элементам.

Здесь рассматриваются **абстрактные модели коллекций**, а не готовые типы или методы стандартной библиотеки Cvolo. Названия кнопок обозначают операции модели. Схемы не компилируют исходный код, не моделируют реальный аллокатор и не устанавливают ограничения на ёмкость реализации. Все четыре редактора работают независимо; ограничение в шесть элементов выбрано для наглядности.

## Список

Список позволяет обращаться к элементам по индексу, добавлять элементы в конец, вставлять и удалять их в произвольной позиции. В этой модели вставка сдвигает последующие элементы вправо, удаление — влево. Попробуйте вставить значение 40 по индексу 1: исходные элементы с индексами 1 и 2 изменят положение.

Для реализации списка на непрерывном буфере необходимо отдельно учитывать количество используемых элементов и ёмкость выделенной памяти. Если свободного места нет, рост требует нового буфера и переноса или копирования элементов согласно их типам.

```diagram
{
  "title": "List",
  "width": 740,
  "controls": [
    {
      "kind": "list",
      "id": "items",
      "label": "Items",
      "itemType": "number",
      "maxLength": 6,
      "default": [
        10,
        20,
        30
      ]
    },
    {
      "kind": "number",
      "id": "value",
      "label": "Значение",
      "min": -999,
      "max": 999,
      "default": 40
    },
    {
      "kind": "number",
      "id": "index",
      "label": "Индекс",
      "min": 0,
      "max": 5,
      "default": 1
    }
  ],
  "data": {
    "count": {
      "$op": "length",
      "args": [
        {
          "$var": "items"
        }
      ]
    }
  },
  "actions": [
    {
      "id": "add",
      "label": "Add",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        }
      ]
    },
    {
      "id": "insert",
      "label": "Insert",
      "enabledWhen": {
        "$op": "and",
        "args": [
          {
            "$op": "lt",
            "args": [
              {
                "$ref": "count"
              },
              6
            ]
          },
          {
            "$op": "lte",
            "args": [
              {
                "$var": "index"
              },
              {
                "$ref": "count"
              }
            ]
          }
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        },
        {
          "target": "items",
          "op": "set",
          "value": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$var": "position"
                  },
                  {
                    "$var": "index"
                  }
                ]
              },
              "then": {
                "$var": "entry"
              },
              "else": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    {
                      "$var": "index"
                    }
                  ]
                },
                "then": {
                  "$var": "value"
                },
                "else": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$var": "position"
                        },
                        1
                      ]
                    }
                  ]
                }
              }
            }
          }
        }
      ]
    },
    {
      "id": "replace",
      "label": "Заменить",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$var": "index"
          },
          {
            "$ref": "count"
          }
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "set",
          "value": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "$if": {
                "$op": "eq",
                "args": [
                  {
                    "$var": "position"
                  },
                  {
                    "$var": "index"
                  }
                ]
              },
              "then": {
                "$var": "value"
              },
              "else": {
                "$var": "entry"
              }
            }
          }
        }
      ]
    },
    {
      "id": "remove",
      "label": "RemoveAt",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$var": "index"
          },
          {
            "$ref": "count"
          }
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove",
          "index": {
            "$var": "index"
          }
        }
      ]
    },
    {
      "id": "clear",
      "label": "Clear",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "set",
          "value": []
        }
      ]
    },
    {
      "id": "reset",
      "label": "Сбросить",
      "updates": [
        {
          "target": "items",
          "op": "reset"
        },
        {
          "target": "value",
          "op": "reset"
        },
        {
          "target": "index",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 14,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Количество",
            "code": {
              "$format": "number",
              "value": {
                "$ref": "count"
              }
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Лимит",
            "code": "6",
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "По индексу",
            "code": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$var": "index"
                  },
                  {
                    "$ref": "count"
                  }
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$var": "index"
                    }
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          }
        ]
      },
      {
        "kind": "text",
        "text": "Элементы по индексам"
      },
      {
        "kind": "row",
        "gap": 6,
        "children": {
          "$if": {
            "$op": "gt",
            "args": [
              {
                "$ref": "count"
              },
              0
            ]
          },
          "then": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "kind": "node",
              "id": {
                "$concat": [
                  "slot-",
                  {
                    "$var": "position"
                  }
                ]
              },
              "title": {
                "$format": "number",
                "value": {
                  "$var": "entry"
                }
              },
              "text": {
                "$concat": [
                  "[",
                  {
                    "$var": "position"
                  },
                  "]"
                ]
              },
              "width": 88,
              "tone": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    {
                      "$var": "index"
                    }
                  ]
                },
                "then": "owner",
                "else": "read"
              }
            }
          },
          "else": [
            {
              "kind": "node",
              "title": "Пустая коллекция",
              "width": 250
            }
          ]
        }
      }
    ]
  },
  "caption": "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации."
}
```

## Стек (LIFO)

Стек возвращает последним добавленный элемент первым. `Push` помещает значение на вершину, `Pop` удаляет вершину. Например, стек подходит для хранения истории отменяемых действий. Пустой стек не имеет вершины; модель запрещает удаление из него.

```diagram
{
  "title": "Stack (LIFO)",
  "width": 740,
  "controls": [
    {
      "kind": "list",
      "id": "items",
      "label": "Items",
      "itemType": "number",
      "maxLength": 6,
      "default": [
        10,
        20,
        30
      ]
    },
    {
      "kind": "number",
      "id": "value",
      "label": "Значение",
      "min": -999,
      "max": 999,
      "default": 40
    }
  ],
  "data": {
    "count": {
      "$op": "length",
      "args": [
        {
          "$var": "items"
        }
      ]
    }
  },
  "actions": [
    {
      "id": "push",
      "label": "Push",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        }
      ]
    },
    {
      "id": "pop",
      "label": "Pop",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove"
        }
      ]
    },
    {
      "id": "clear",
      "label": "Clear",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "set",
          "value": []
        }
      ]
    },
    {
      "id": "reset",
      "label": "Сбросить",
      "updates": [
        {
          "target": "items",
          "op": "reset"
        },
        {
          "target": "value",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 14,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Количество",
            "code": {
              "$format": "number",
              "value": {
                "$ref": "count"
              }
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Лимит",
            "code": "6",
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "Top",
            "code": {
              "$if": {
                "$op": "gt",
                "args": [
                  {
                    "$ref": "count"
                  },
                  0
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$ref": "count"
                        },
                        1
                      ]
                    }
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          }
        ]
      },
      {
        "kind": "text",
        "text": "Дно → вершина"
      },
      {
        "kind": "row",
        "gap": 6,
        "children": {
          "$if": {
            "$op": "gt",
            "args": [
              {
                "$ref": "count"
              },
              0
            ]
          },
          "then": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "kind": "node",
              "id": {
                "$concat": [
                  "slot-",
                  {
                    "$var": "position"
                  }
                ]
              },
              "title": {
                "$format": "number",
                "value": {
                  "$var": "entry"
                }
              },
              "text": {
                "$concat": [
                  "[",
                  {
                    "$var": "position"
                  },
                  "]"
                ]
              },
              "width": 88,
              "tone": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$ref": "count"
                        },
                        1
                      ]
                    }
                  ]
                },
                "then": "owner",
                "else": "read"
              }
            }
          },
          "else": [
            {
              "kind": "node",
              "title": "Пустая коллекция",
              "width": 250
            }
          ]
        }
      }
    ]
  },
  "caption": "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации."
}
```

## Очередь (FIFO)

Очередь возвращает первым ранее добавленный элемент. `Enqueue` добавляет значение в конец, `Dequeue` удаляет начало. Например, очередь может хранить ожидающие обработки события. Реализация на кольцевом буфере не обязана сдвигать данные при каждом удалении.

```diagram
{
  "title": "Queue (FIFO)",
  "width": 740,
  "controls": [
    {
      "kind": "list",
      "id": "items",
      "label": "Items",
      "itemType": "number",
      "maxLength": 6,
      "default": [
        10,
        20,
        30
      ]
    },
    {
      "kind": "number",
      "id": "value",
      "label": "Значение",
      "min": -999,
      "max": 999,
      "default": 40
    },
    {
      "kind": "number",
      "id": "head",
      "label": "Идентификатор начала",
      "min": 0,
      "max": 999999,
      "default": 0,
      "visibleWhen": false
    }
  ],
  "data": {
    "count": {
      "$op": "length",
      "args": [
        {
          "$var": "items"
        }
      ]
    }
  },
  "actions": [
    {
      "id": "enqueue",
      "label": "Enqueue",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        }
      ]
    },
    {
      "id": "dequeue",
      "label": "Dequeue",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove",
          "index": 0
        },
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
              1000000
            ]
          }
        }
      ]
    },
    {
      "id": "clear",
      "label": "Clear",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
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
                  {
                    "$ref": "count"
                  }
                ]
              },
              1000000
            ]
          }
        },
        {
          "target": "items",
          "op": "set",
          "value": []
        }
      ]
    },
    {
      "id": "reset",
      "label": "Сбросить",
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
                  {
                    "$ref": "count"
                  }
                ]
              },
              1000000
            ]
          }
        },
        {
          "target": "items",
          "op": "reset"
        },
        {
          "target": "value",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 14,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Количество",
            "code": {
              "$format": "number",
              "value": {
                "$ref": "count"
              }
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Лимит",
            "code": "6",
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "Front",
            "code": {
              "$if": {
                "$op": "gt",
                "args": [
                  {
                    "$ref": "count"
                  },
                  0
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    0
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          }
        ]
      },
      {
        "kind": "text",
        "text": "Начало → конец"
      },
      {
        "kind": "row",
        "gap": 6,
        "children": {
          "$if": {
            "$op": "gt",
            "args": [
              {
                "$ref": "count"
              },
              0
            ]
          },
          "then": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "kind": "node",
              "id": {
                "$concat": [
                  "queue-",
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
                            "$var": "position"
                          }
                        ]
                      },
                      1000000
                    ]
                  }
                ]
              },
              "title": {
                "$format": "number",
                "value": {
                  "$var": "entry"
                }
              },
              "text": {
                "$concat": [
                  "[",
                  {
                    "$var": "position"
                  },
                  "]"
                ]
              },
              "width": 88,
              "tone": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    0
                  ]
                },
                "then": "owner",
                "else": "read"
              }
            }
          },
          "else": [
            {
              "kind": "node",
              "title": "Пустая коллекция",
              "width": 250
            }
          ]
        }
      }
    ]
  },
  "caption": "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации."
}
```

## Дек

Дек допускает добавление и удаление с обоих концов. Проверьте, как операции `PushFront`, `PushBack`, `PopFront` и `PopBack` влияют на последовательность. Дек может реализовать правила стека или очереди в зависимости от выбранных операций.

```diagram
{
  "title": "Deque",
  "width": 740,
  "controls": [
    {
      "kind": "list",
      "id": "items",
      "label": "Items",
      "itemType": "number",
      "maxLength": 6,
      "default": [
        10,
        20,
        30
      ]
    },
    {
      "kind": "number",
      "id": "value",
      "label": "Значение",
      "min": -999,
      "max": 999,
      "default": 40
    }
  ],
  "data": {
    "count": {
      "$op": "length",
      "args": [
        {
          "$var": "items"
        }
      ]
    }
  },
  "actions": [
    {
      "id": "pushFront",
      "label": "PushFront",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        },
        {
          "target": "items",
          "op": "set",
          "value": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$var": "position"
                  },
                  0
                ]
              },
              "then": {
                "$var": "entry"
              },
              "else": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    0
                  ]
                },
                "then": {
                  "$var": "value"
                },
                "else": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$var": "position"
                        },
                        1
                      ]
                    }
                  ]
                }
              }
            }
          }
        }
      ]
    },
    {
      "id": "pushBack",
      "label": "PushBack",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        }
      ]
    },
    {
      "id": "popFront",
      "label": "PopFront",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove",
          "index": 0
        }
      ]
    },
    {
      "id": "popBack",
      "label": "PopBack",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove"
        }
      ]
    },
    {
      "id": "clear",
      "label": "Clear",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "set",
          "value": []
        }
      ]
    },
    {
      "id": "reset",
      "label": "Сбросить",
      "updates": [
        {
          "target": "items",
          "op": "reset"
        },
        {
          "target": "value",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 14,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Количество",
            "code": {
              "$format": "number",
              "value": {
                "$ref": "count"
              }
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Лимит",
            "code": "6",
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "Front",
            "code": {
              "$if": {
                "$op": "gt",
                "args": [
                  {
                    "$ref": "count"
                  },
                  0
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    0
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-4",
            "title": "Back",
            "code": {
              "$if": {
                "$op": "gt",
                "args": [
                  {
                    "$ref": "count"
                  },
                  0
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$ref": "count"
                        },
                        1
                      ]
                    }
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          }
        ]
      },
      {
        "kind": "text",
        "text": "Начало → конец"
      },
      {
        "kind": "row",
        "gap": 6,
        "children": {
          "$if": {
            "$op": "gt",
            "args": [
              {
                "$ref": "count"
              },
              0
            ]
          },
          "then": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "kind": "node",
              "id": {
                "$concat": [
                  "slot-",
                  {
                    "$var": "position"
                  }
                ]
              },
              "title": {
                "$format": "number",
                "value": {
                  "$var": "entry"
                }
              },
              "text": {
                "$concat": [
                  "[",
                  {
                    "$var": "position"
                  },
                  "]"
                ]
              },
              "width": 88,
              "tone": {
                "$if": {
                  "$op": "or",
                  "args": [
                    {
                      "$op": "eq",
                      "args": [
                        {
                          "$var": "position"
                        },
                        0
                      ]
                    },
                    {
                      "$op": "eq",
                      "args": [
                        {
                          "$var": "position"
                        },
                        {
                          "$op": "sub",
                          "args": [
                            {
                              "$ref": "count"
                            },
                            1
                          ]
                        }
                      ]
                    }
                  ]
                },
                "then": "owner",
                "else": "read"
              }
            }
          },
          "else": [
            {
              "kind": "node",
              "title": "Пустая коллекция",
              "width": 250
            }
          ]
        }
      }
    ]
  },
  "caption": "Целые значения; в этом примере не более шести элементов. Лимит не является ёмкостью реализации."
}
```

## Значение и идентичность

Два элемента могут содержать одинаковое значение, но представлять разные объекты или события. Следующая схема показывает, что после удаления первого запроса второй не становится первым объектом: меняется позиция, но не идентичность.

```diagram
{
  "title": "FIFO: идентичность запросов",
  "width": 680,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Шаг",
      "options": [
        {
          "label": "В очереди",
          "value": 0
        },
        {
          "label": "Первый запрос обработан",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "motion": {
    "$switch": "step",
    "cases": {
      "0": [
        {
          "kind": "move",
          "from": "processed-a",
          "to": "request-a"
        }
      ],
      "1": [
        {
          "kind": "move",
          "from": "request-a",
          "to": "processed-a"
        }
      ]
    }
  },
  "body": {
    "kind": "column",
    "gap": 34,
    "children": [
      {
        "kind": "group",
        "title": "Очередь · начало слева",
        "width": 580,
        "children": [
          {
            "kind": "row",
            "gap": 10,
            "children": {
              "$switch": "step",
              "cases": {
                "0": [
                  {
                    "kind": "node",
                    "id": "request-a",
                    "title": "A: 7",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "request-b",
                    "title": "B: 7",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "request-c",
                    "title": "C: 9",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  }
                ],
                "1": [
                  {
                    "kind": "node",
                    "id": "request-b",
                    "title": "B: 7",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "request-c",
                    "title": "C: 9",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  },
                  {
                    "kind": "space",
                    "width": 114,
                    "height": 52
                  }
                ]
              }
            }
          }
        ]
      },
      {
        "kind": "group",
        "title": "Обработано",
        "width": 580,
        "children": [
          {
            "$switch": "step",
            "cases": {
              "0": {
                "kind": "node",
                "title": "Нет запросов",
                "width": 114,
                "height": 52
              },
              "1": {
                "kind": "node",
                "id": "processed-a",
                "title": "A: 7",
                "width": 114,
                "height": 52,
                "tone": "success"
              }
            }
          }
        ]
      }
    ]
  },
  "caption": "A и B имеют одинаковое значение 7, но различную идентичность. Уходит именно A; B и C сохраняют свои ID."
}
```

## Итоги

При реализации коллекции необходимо отдельно выбрать представление, правила изменения размера, владение элементами и контракт доступа. Эти решения определяют стоимость операций и безопасность ссылок. Для Cvolo следует соблюдать правила перемещения, заимствования и времени жизни, рассмотренные в [главе 4](../04-types/index.md).

В следующей главе рассмотрим [необязательные значения и обработку ошибок](../07-errors/index.md).
