# 6. Гарантии и статическое вычисление

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Обобщённому алгоритму мало узнать имя типа. Иногда ему нужно доказать, что значение можно копировать, или что тип имеет нужное представление на целевой платформе. При этом произвольная функция, возвращающая true, не должна разрешать опасную операцию.

## Возможности компилятора

```cvolo
struct Pair<T>
{
    public T First;
    public T Second;
}

Pair<T> Duplicate<T>(T value) where T : CopyType
{
    return Pair<T>
    {
        First = value,
        Second = value
    };
}
```

CopyType — кандидат специального ограничения, альтернатива IsCopyType<T>(). Оно выражает уже существующую классификацию Copy/Resource Move. Если T нельзя копировать, такой алгоритм не подходит. Copy не означает безопасное побитовое копирование, сериализацию сырых байтов или потокобезопасность. `sizeof<T>() <= 64` — факт о layout, не доказательство корректности нативного ABI. Для GPU/FFI нужны также форматы полей, смещения, stride, endian и согласованный ABI.

## Логические комбинации

```cvolo
where T : IHealth && IPosition
where T : IHealth || IEnergy
where T : (IHealth || IEnergy) && IIdentity
```

AND предоставляет совместные доказанные требования. OR разрешает любую ветвь, но тело видит лишь гарантии, общие для всех допустимых ветвей. Если только IHealth имеет Health, при IHealth || IEnergy нельзя обращаться к Health без дополнительного доказательства. Точные грамматика и правила пересечения требований открыты.

```diagram
{
  "title": "Гарантии в generic теле",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Ограничение",
      "options": [
        {
          "label": "AND",
          "value": "0"
        },
        {
          "label": "OR",
          "value": "1"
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
            "text": "Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "IPosition",
            "text": "X, Y",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Доступно",
            "text": "Health, X, Y",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "IHealth",
            "text": "Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "IEnergy",
            "text": "Energy",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Доступно",
            "text": "Ни Health, ни Energy не гарантированы",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```

## Переиспользуемые ограничения

```cvolo
alias NetworkData<T> = where
    IsCopyType<T>() && sizeof<T>() <= 1024;

alias NetworkEntity<T> = where
    T : IIdentity && NetworkData<T>;
```

Шаблоны where — кандидат: они должны переносить доказательства, а не только итоговый bool. Обычные predicates могут отклонять тип, но не создавать гарантию безопасности. Возможности потоков и общей модели concurrency отложены.


```cvolo
struct Storage<..N> where ..N : CopyType
{
    public ..N;
}
```

Обсуждаются обе записи where ..N : CopyType и where N : CopyType. Проверяется каждый элемент, не хотя бы один. Пустой пакет удовлетворяет универсальному условию, но итоговый тип всё равно должен быть допустим. Для OR в пакете каждая запись может удовлетворять своей ветви.

## Статическое раскрытие цикла

```cvolo
foreach (var field in ..Fields)
{
    writer.Write(field.Get(ref value));
}
```

Fields — предполагаемая статическая последовательность дескрипторов. Для Id, Name, Health модель соответствует трём конкретным runtime вызовам writer.Write. Обычный foreach остаётся runtime циклом. Действия writer не исполняются компилятором.

```diagram
{
  "title": "Статический цикл",
  "width": 660,
  "controls": [
    {
      "kind": "steps",
      "id": "scenario",
      "label": "Этап",
      "options": [
        {
          "label": "Компиляция",
          "value": "0"
        },
        {
          "label": "Выполнение",
          "value": "1"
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
            "title": "Fields",
            "text": "Id · Name · Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Раскрытие",
            "text": "Три статически выбранные операции",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Runtime эффекты",
            "text": "Ещё не выполнены",
            "tone": "neutral",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "Write #1",
            "text": "value.Id",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Write #2",
            "text": "value.Name",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Write #3",
            "text": "value.Health",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Val сам по себе не означает compile-time. Не требуется обязательный comptime в уже статическом контексте alias/where. Предлагается сначала ограниченное детерминированное вычисление выражений и фильтров, затем исследование повторно используемых функций; точный маркер, captures, арифметика, лимиты, break/continue/return/defer остаются открытыми. Сеть, файлы, часы и произвольные runtime effects не должны выполняться скрытно. Runtime значение не может стать аргументом статического пакета.

Далее: [пользовательские коллекции](07-collections.md).

**Источники проекта:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).
