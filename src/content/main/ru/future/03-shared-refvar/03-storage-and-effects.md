# 3. Контейнеры, эффекты и идентичность

> **Будущая концепция (0.0.23, REVIEW v5.2).** Это целевая семантика, не существующее поведение компилятора. Shared не активируется в INC 11 или New Era 0.0.22. Примеры перспективные; схемы — учебные модели, не исполнение Cvolo.

## Owned array и borrowed view

Одинаковый вид T[] или физический pointer/length layout не доказывает одинаковое владение. Роль определяется тем, как получено значение.

| Значение | Обязанность |
| --- | --- |
| heap T[n], владеющий descriptor | Один owner allocation и владеющих элементов; move передаёт ответственность |
| Локальный T[n] | Владеет inline-элементами, не отдельной heap allocation |
| View/slice/subslice | Borrow backing и диапазона, не освобождает backing |
| Wrapper с owned array | Переносит реальную обязанность владельца |
| Wrapper с borrowed view | Сохраняет зависимость, не приобретает владение |
| Неизвестный FFI descriptor | Не угадывать роль; без контракта не обещать safe retention |

Это целевое различение ролей, а не введение нового синтаксиса массивов или обязательного runtime tag. При невозможности надёжно различить роли операция остаётся неподдерживаемой до отдельного API-контракта.

## Почему функция может быть вызвана при живом borrow

Важны достижимость и действительные эффекты, а не имя функции. ReadPosition может не затрагивать Health; UpdatePhysics может изменять Position/Velocity без инвалидирования Health. Reserve может уничтожить старый backing; callback может сохранить ссылку дольше вызова. При непрозрачной реализации и достижимой области анализ не вправе предполагать отсутствие эффекта. Если изолированный локальный объект доказанно недостижим для вызова, отсутствие summary само по себе не делает этот объект недействительным.


```diagram
{
  "title": "Что делает вызываемая функция",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Вызов",
      "default": "0",
      "options": [
        {
          "label": "UpdatePhysics",
          "value": "0"
        },
        {
          "label": "Reserve",
          "value": "1"
        },
        {
          "label": "Opaque call",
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
            "title": "Зависимость",
            "text": "hp → Player.Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Verified effects",
            "text": "Стабильные записи Position/Velocity, без инвалидирования",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Поздний hp",
            "text": "Допустим при обычных доказательствах",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Зависимость",
            "text": "element → buffer.backing",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "May invalidate",
            "text": "Старая allocation может закончиться",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Поздний element",
            "text": "Отклонить",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Зависимость",
            "text": "Достижимая область",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Effects",
            "text": "Неизвестны; нельзя считать пустыми",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Позднее использование",
            "text": "Отклонить при отсутствии достаточной гарантии",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Эффекты включают чтение, запись, инвалидирование, перенос owner, сохранение/возврат borrow, escape, callbacks и thread effects. Для Some/None и обычных/ошибочных выходов нужны отдельные условия. Если ссылка может указывать на x или y, разрушительная замена потенциально затрагивает оба места; нельзя доказать сохранность x, выбрав удобный y. Обычная скалярная запись через такой путь не обязана уничтожать ни один ресурс. При импорте .cvlib проверенная сводка должна соответствовать реальному implementation/ABI, а не просто существовать в файле; иначе она непрозрачна. Unsafe/native обещание остаётся доверенной границей.

## Идентичность игровой сущности

В ECS полезно отличать корректность памяти от того, какая сущность сейчас хранится в слоте.


```diagram
{
  "title": "Swap-remove и идентичность",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Сценарий",
      "default": "0",
      "options": [
        {
          "label": "Storage invalidated",
          "value": "0"
        },
        {
          "label": "Slot stays live",
          "value": "1"
        },
        {
          "label": "Generation handle",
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
            "title": "Slot",
            "text": "Старый адрес больше недействителен",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "refvar",
            "text": "Поздний доступ отклоняется",
            "tone": "error",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Slot",
            "text": "Теперь содержит другую сущность",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "refvar",
            "text": "Memory safety не гарантирует прежний EntityId",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "API",
            "text": "Может вводить отдельную epoch policy",
            "tone": "neutral",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Handle",
            "text": "Старая generation",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Resolve",
            "text": "None / ошибка по контракту библиотеки",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Не каждый сменившийся EntityId является UAF; контейнер может отдельно инвалидировать borrow epoch. Generational handles — контракт библиотеки, не скрытая обёртка каждой refvar. Runtime ECS не вводится этой главой.

## Замена ресурса

v5.2 задаёт целевую наблюдаемую последовательность: место и RHS вычисляются по одному разу в существующем порядке, новый payload подготавливается, затем начинается уничтожение старого ресурса, после чего новый владелец устанавливается в место. Ошибка при вычислении RHS до начала destructive replacement не должна уничтожать старый destination только из-за попытки присваивания. Во время Replacing callback не получает право читать старый payload без отдельного доказанного контракта. Аномальный выход из destructor требует отдельно определённой recovery policy; до неё такие safe/unbound replacements не поддерживаются. Swap — другая операция, без уничтожения обоих значений при обмене.

Это target, который требуется сверить с реальным lowering и политикой catch/defer/abort до активации. Не предполагается автоматическое unwind.

[Исходный INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
