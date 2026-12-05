# 1. Shared refvar: несколько ссылок на одно место

> **Будущая концепция (0.0.23, REVIEW v5.2).** Это целевая семантика, не существующее поведение компилятора. Shared не активируется в INC 11 или New Era 0.0.22. Примеры перспективные; схемы — учебные модели, не исполнение Cvolo.

В последовательной программе несколько частей алгоритма могут работать с одним объектом. Цель Shared — не отклонять такое обращение только из-за пересечения writable-ссылок, если доказаны все обязательные условия безопасности.


```cvolo
var health = 100;
refvar first = ref health;
refvar second = ref health;
ref reader = ref health;
first -= 20;
second += 5;
// ACCEPT: health == 85; reader observes latest value.
```

После двух операций health равен 85. reader наблюдает текущее значение, а не снимок: ref означает право только читать через этот путь, а не глобальную неизменяемость объекта.


```diagram
{
  "title": "Три ссылки, одно значение",
  "width": 660,
  "controls": [
    {
      "kind": "number",
      "id": "health",
      "label": "Health",
      "default": 100,
      "min": -1000,
      "max": 1000,
      "visibleWhen": false
    }
  ],
  "actions": [
    {
      "id": "first",
      "label": "first -= 20",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$var": "health"
          },
          -981
        ]
      },
      "updates": [
        {
          "target": "health",
          "op": "increment",
          "value": -20
        }
      ]
    },
    {
      "id": "second",
      "label": "second += 5",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$var": "health"
          },
          996
        ]
      },
      "updates": [
        {
          "target": "health",
          "op": "increment",
          "value": 5
        }
      ]
    },
    {
      "id": "reset",
      "label": "Сброс",
      "updates": [
        {
          "target": "health",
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
            "kind": "node",
            "id": "borrow-0",
            "title": "first (refvar)",
            "text": {
              "$concat": [
                {
                  "$var": "health"
                }
              ]
            },
            "tone": "write",
            "width": 180
          },
          {
            "kind": "node",
            "id": "borrow-1",
            "title": "second (refvar)",
            "text": {
              "$concat": [
                {
                  "$var": "health"
                }
              ]
            },
            "tone": "write",
            "width": 180
          },
          {
            "kind": "node",
            "id": "borrow-2",
            "title": "reader (ref)",
            "text": {
              "$concat": [
                {
                  "$var": "health"
                }
              ]
            },
            "tone": "read",
            "width": 180
          }
        ]
      },
      {
        "kind": "metric",
        "title": "health",
        "code": {
          "$concat": [
            {
              "$var": "health"
            }
          ]
        },
        "width": 240
      },
      {
        "kind": "text",
        "text": "reader видит изменения, но сам не записывает."
      }
    ]
  }
}
```

Это обычное изменение значения, не перемещение владельца. Запись через reader по-прежнему запрещена. Shared не означает право освободить ресурс через произвольный borrow.


```cvolo
var int[] numbers = heap int[5];
refvar a = ref numbers[0];
refvar b = ref numbers[0];
a = 1;
b = 2;
// ACCEPT only while backing remains live, in bounds and properly owned.
```

Одинаковые индексы сами по себе не делают последовательные записи недопустимыми. Но оба обращения должны быть в bounds, ссылаться на живой initialized payload, иметь разрешённую capability и действительный backing. Неизвестное равенство индексов не является основанием считать их разными. 

## Совместный доступ не равен недействительной ссылке


```cvolo
refvar hp = ref world.Player.Health;
world.UpdatePhysics();      // ACCEPT if verified not to invalidate the dependent storage/resource.
hp -= 10;
```

Это разрешается только если действительная реализация UpdatePhysics проверена и не инвалидирует зависимый storage/resource. Изменение соседнего значения или стабильная запись сами по себе не уничтожают ссылку.


```cvolo
refvar enemy = ref world.Enemies[0];
world.RemoveAllEnemies();   // REJECT when this may invalidate enemy's backing.
enemy.Health -= 10;
```

Если RemoveAllEnemies может инвалидировать backing, а ссылка используется позже, код отклоняется. Даже совпадающий адрес после новой allocation не восстанавливает старую ссылку.


```diagram
{
  "title": "Изменение против инвалидирования",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Операция",
      "default": "0",
      "options": [
        {
          "label": "Stable write",
          "value": "0"
        },
        {
          "label": "Reallocate",
          "value": "1"
        },
        {
          "label": "Последнее использование прошло",
          "value": "2"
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
            "title": "Borrow",
            "text": "refvar на живой слот",
            "tone": "write",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Операция",
            "text": "Меняется скаляр, слот остаётся живым",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Последующее использование допустимо при прочих доказательствах",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Borrow",
            "text": "Ссылка на старый backing",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Операция",
            "text": "Старая allocation заканчивается",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Позднее использование запрещено",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Borrow",
            "text": "Ни одной живой копии больше нет (доказано)",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Операция",
            "text": "Переразмещение",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Не блокируется этой ссылкой",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Последовательный Shared не даёт права на параллельную запись. Он также не добавляет LLVM noalias, readonly или invariant.load на основании одного вида ссылки. Старый Exclusive сохраняется как проектная политика до release gate; отдельная глава объясняет её после активации Shared.

[Исходный INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
