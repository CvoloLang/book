# 2. Владение, lifetime и графы объектов

> **Будущая концепция (0.0.23, REVIEW v5.2).** Это целевая семантика, не существующее поведение компилятора. Shared не активируется в INC 11 или New Era 0.0.22. Примеры перспективные; схемы — учебные модели, не исполнение Cvolo.

## Ссылка не владеет ресурсом

Один живой move-only ресурс имеет одну ответственность за уничтожение. Скопированный ref, поле структуры, Option или union не получает эту ответственность только потому, что содержит адрес. У каждого сохранённого borrow остаются ограничения происхождения и времени жизни.

Рассмотрим временную шкалу из v5.2: владелец x живёт от t0 до t9; r создаётся в t1; копия r записана в holder.edge в t2; последнее использование локального r происходит в t3, но holder.edge ещё используется до t7. Владелец не может закончить жизнь раньше последнего допустимого использования сохранённого borrow.


```diagram
{
  "title": "Последнее использование относится к значению",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Сценарий",
      "default": "0",
      "options": [
        {
          "label": "Drop после t7",
          "value": "0"
        },
        {
          "label": "Drop в t4",
          "value": "1"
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
            "title": "t1–t3",
            "text": "Локальный r",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "t2–t7",
            "text": "Копия holder.edge",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "t9",
            "text": "Owner drop",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "t3",
            "text": "Локальное имя больше не используется",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "t4",
            "text": "Owner drop",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "t7",
            "text": "Сохранённый holder.edge ещё нужен — отклонить",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Зависимость сохраняется через generic wrappers, Option, union, captures, callbacks и возврат. Функция может вернуть borrow от действительного входного или более долгоживущего backing при доказанном origin и lifetime. Возврат ссылки на локальный stack или локально владеющую heap allocation сам по себе не переносит владение.

## Циклические ссылки и единственный владелец

В исходном INC показан RingOwner, владеющий пулом узлов. Next/Prev — невладеющие связи; цикл не означает цикл владения.


```diagram
{
  "title": "Владеющий корень графа",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Действие",
      "default": "0",
      "options": [
        {
          "label": "Граф жив",
          "value": "0"
        },
        {
          "label": "Перенести root",
          "value": "1"
        },
        {
          "label": "Вернуть только ref",
          "value": "2"
        },
        {
          "label": "Drop с внешней ссылкой",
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
            "title": "RingOwner",
            "text": "Владеет Pool и узлами 1, 2, 3",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Borrow links",
            "text": "1 → 2 → 3 → 1",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Цикл допустим при доказанном lifetime",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Старый owner",
            "text": "Перемещён",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Новый owner",
            "text": "Тот же стабильный backing; все обязанности переданы",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Допустимо, если зависимые ссылки остаются valid",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Локальный root",
            "text": "Не передан",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Option<ref Node> не владеет узлами",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Выход",
            "text": "Недействительный borrowed return отклоняется",
            "tone": "error",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "title": "Внешний borrow",
            "text": "Будет использован позже",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Root drop",
            "text": "Инвалидирует зависимый backing",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Отклонить",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Возврат owning root может переносить реальные обязанности и проверенные внутренние связи; возврат одного borrowed Node не может. При уничтожении графа все внешние зависимости должны закончиться, а внутренние связи могут завершаться совместно лишь при проверенной последовательности teardown. Это не GC. На ветке None или раннего return несвязанные локальные allocations уничтожаются по их собственным состояниям, а не освобождаются от cleanup из-за unbound или типа результата.

## Владелец перемещён — адрес обязательно изменился?

Нет. Перенос owning heap descriptor может оставить allocation на месте, если новый владелец покрывает lifetime всех сохранённых ссылок. Перенос inline-значения может инвалидировать старый адрес его дочернего поля. Замена вложенного ресурса может инвалидировать его borrows, даже если внешний слот сохранился. Освобождение и повторная allocation на том же адресе — новый storage epoch.

[Исходный INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
