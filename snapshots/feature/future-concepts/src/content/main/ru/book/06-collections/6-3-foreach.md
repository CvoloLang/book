# 6.3 Цикл foreach

При обработке всех элементов последовательности индекс часто используется только для получения очередного значения. В таких случаях вместо цикла `for` удобно использовать **`foreach`**.

Цикл `foreach` последовательно предоставляет элементы массива, среза или пользовательского типа, поддерживающего соответствующий способ перебора.

## Перебор массива

Рассчитаем суммарный урон за игровой кадр:

```cvolo
using System;

int main()
{
    int[4] damageEvents = { 15, 20, 10, 5 };
    var total = 0;

    foreach (val damage in damageEvents)
    {
        total += damage;
    }

    Console.WriteLine(total);
    return 0;
}
```

```output
50
```

В заголовке `foreach (val damage in damageEvents)`:

- `val damage` - локальная переменная текущей итерации, тип которой выводится компилятором;
- `in` отделяет объявление переменной от перебираемого выражения;
- `damageEvents` - массив, элементы которого последовательно обрабатываются.

Тело цикла заключается в фигурные скобки. При каждой итерации `damage` получает очередное значение. Для массива перебор начинается с первого элемента и заканчивается последним.

Сравним реализацию расчёта двумя способами:

```cvolo tab="foreach"
var total = 0;

foreach (val damage in damageEvents)
{
    total += damage;
}
```

```cvolo tab="for"
var total = 0;

for (var i = 0; i < 4; i += 1)
{
    total += damageEvents[i];
}
```

Если индекс не нужен для вычислений, первый вариант обычно читается проще. Если требуется обращаться к соседним элементам или выбирать произвольный шаг, обычный индексный цикл может быть удобнее.

```diagram
{
  "title": "Накопление суммы в foreach",
  "width": 720,
  "caption": "damage — локальное значение итерации. Исходный массив не изменяется.",
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Шаг",
      "options": [
        {
          "label": "До цикла",
          "value": 0
        },
        {
          "label": "[0] = 15",
          "value": 1
        },
        {
          "label": "[1] = 20",
          "value": 2
        },
        {
          "label": "[2] = 10",
          "value": 3
        },
        {
          "label": "[3] = 5",
          "value": 4
        }
      ],
      "default": 0
    }
  ],
  "body": {
    "kind": "column",
    "gap": 18,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "node",
            "id": "cell0",
            "title": "[0]",
            "width": 130,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "15",
                "1": "15",
                "2": "15",
                "3": "15",
                "4": "15"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "owner",
                "2": "success",
                "3": "success",
                "4": "success"
              }
            }
          },
          {
            "kind": "node",
            "id": "cell1",
            "title": "[1]",
            "width": 130,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "20",
                "1": "20",
                "2": "20",
                "3": "20",
                "4": "20"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "owner",
                "3": "success",
                "4": "success"
              }
            }
          },
          {
            "kind": "node",
            "id": "cell2",
            "title": "[2]",
            "width": 130,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "10",
                "1": "10",
                "2": "10",
                "3": "10",
                "4": "10"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "neutral",
                "3": "owner",
                "4": "success"
              }
            }
          },
          {
            "kind": "node",
            "id": "cell3",
            "title": "[3]",
            "width": 130,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "5",
                "1": "5",
                "2": "5",
                "3": "5",
                "4": "5"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "neutral",
                "3": "neutral",
                "4": "owner"
              }
            }
          }
        ]
      },
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "node",
            "id": "damage",
            "title": "damage",
            "width": 220,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "—",
                "1": "15",
                "2": "20",
                "3": "10",
                "4": "5"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "read",
                "2": "read",
                "3": "read",
                "4": "read"
              }
            }
          },
          {
            "kind": "node",
            "id": "total",
            "title": "total",
            "width": 220,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "0",
                "1": "15",
                "2": "35",
                "3": "45",
                "4": "50"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "owner",
                "1": "owner",
                "2": "owner",
                "3": "owner",
                "4": "owner"
              }
            }
          }
        ]
      }
    ]
  }
}
```

## Тип переменной цикла

Тип элемента можно указать явно. Обе записи ниже эквивалентны для массива `int`:

```cvolo tab="С выводом типа"
foreach (val damage in damageEvents)
{
    Console.WriteLine(damage);
}
```

```cvolo tab="С указанием типа"
foreach (int damage in damageEvents)
{
    Console.WriteLine(damage);
}
```

В обоих случаях переменная текущей итерации неизменяема. Явно заданный тип должен соответствовать типу элемента. Например, объявление `foreach (double damage in damageEvents)` для этого массива не является способом автоматически преобразовать все его элементы: компилятор сообщает о несовпадении типов.

## Перебор среза

Синтаксис не меняется при работе со срезом. Перепишем функцию расчёта урона из [раздела 6.1 «Срезы»](6-1-slices.md):

```cvolo
int CalculateDamage(int[] events)
{
    var total = 0;

    foreach (val damage in events)
    {
        total += damage;
    }

    return total;
}
```

Функция обрабатывает все элементы независимо от их количества. Для пустой последовательности тело цикла не выполняется, поэтому результатом будет `0`.

Для массивов и срезов компилятор преобразует `foreach` в индексный перебор. У массива фиксированного размера граница известна заранее, у среза используется его количество элементов. Дополнительный объект перечислителя для этих типов не создаётся.

## Управление выполнением цикла

Внутри `foreach` можно использовать `break` и `continue`, знакомые по главе 3. Например, обработаем события урона до исчерпания здоровья персонажа. Нулевые события будем пропускать:

```cvolo
using System;

int main()
{
    int[5] events = { 20, 0, 30, 60, 10 };
    var health = 100;

    foreach (val damage in events)
    {
        if (damage == 0)
        {
            continue;
        }

        health -= damage;

        if (health <= 0)
        {
            health = 0;
            break;
        }

        Console.WriteLine(health);
    }

    Console.WriteLine($"Итог: {health}");
    return 0;
}
```

```output
80
50
Итог: 0
```

`continue` пропускает обработку нулевого события и переходит к следующему элементу. `break` завершает весь цикл после исчерпания здоровья. Последнее событие со значением `10` не обрабатывается.

## Изменяемая локальная переменная

Если значение элемента нужно изменить только для промежуточного вычисления, используется `var`:

```cvolo
int[3] damageEvents = { 10, 20, 30 };

foreach (var damage in damageEvents)
{
    damage *= 2;
    Console.WriteLine(damage);
}

Console.WriteLine(damageEvents[0]);
```

```output
20
40
60
10
```

В данном примере `damage` - изменяемая локальная копия текущего элемента. Удвоение значения не изменяет исходный массив. На следующей итерации переменная получает значение другого элемента.

> **Важно:** `var` в заголовке `foreach` не означает доступ к исходному элементу для записи. Для изменения элементов коллекции предусмотрен `refvar`.

## Что дальше

В следующей статье рассмотрим [6.4 «Перебор по ссылке»](6-4-reference-iteration.md).
