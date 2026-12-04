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

CopyType — кандидат специального ограничения, альтернатива IsCopyType<T>(). Оно выражает уже существующую классификацию Copy/Resource Move. Нужна положительная гарантия Copy от компилятора, а не просто отсутствие установленного Resource Move. Если T нельзя копировать, такой алгоритм не подходит. Copy не означает безопасное побитовое копирование, сериализацию сырых байтов или потокобезопасность. `sizeof<T>() <= 64` — факт о layout, не доказательство корректности нативного ABI. Для GPU/FFI нужны также форматы полей, смещения, stride, endian и согласованный ABI.

## Логические комбинации

```cvolo
where T : IHealth && IPosition
where T : IHealth || IEnergy
where T : (IHealth || IEnergy) && IIdentity
```

AND предоставляет совместные доказанные требования. OR разрешает любую ветвь, но тело видит лишь гарантии, общие для всех допустимых ветвей. Если только IHealth имеет Health, при IHealth || IEnergy нельзя обращаться к Health без дополнительного доказательства. Одинакового имени члена в разных ветвях недостаточно: нужны совместимые гарантии и однозначное свидетельство доступа. Точные грамматика и правила пересечения требований открыты.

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

## Шаблон ограничений как часть контракта библиотеки


```cvolo
alias NetworkData<T> = where
    IsCopyType<T>() && sizeof<T>() <= 1024;

alias NetworkEntity<T> = where
    T : IIdentity && NetworkData<T>;

void Process<T>(ref T value) where NetworkEntity<T>
{
    // Access to proven members and operations.
}
```


Этот полный фрагмент из INC добавляет применение NetworkEntity<T> к функции Process. При допустимой специализации тело может опираться на составляющие требования, а не просто на то, что внешний bool равен true. Это кандидатная грамматика. Обсуждавшееся for where не принято; обычный method-local where не зависит от этой возможности.

Для pack универсальная проверка означает, что один неподходящий элемент отклоняет всю специализацию. Повтор одного типа с разными именами не отменяет проверки, а пустой pack удовлетворяет условию только в логическом смысле: результат должен оставаться допустимой декларацией. Для IHealth || IEnergy каждый элемент может удовлетворять своей ветви; общий выбор одной ветви для всего пакета не требуется.


```diagram
{
  "title": "Проверка каждого элемента",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Pack",
      "default": "0",
      "options": [
        {
          "label": "Все Copy",
          "value": "0"
        },
        {
          "label": "Один ресурс",
          "value": "1"
        },
        {
          "label": "Пустой",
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
            "title": "Элементы",
            "text": "X: int · Y: int",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "CopyType",
            "text": "Оба удовлетворяют",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Допустимо при прочих правилах",
            "tone": "owner",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Элементы",
            "text": "Id: int · Image: owning Texture",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "CopyType",
            "text": "Image не копируемый",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Специализация отклоняется",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Элементы",
            "text": "Нет элементов",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Универсальное условие",
            "text": "Выполнено",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Декларация",
            "text": "Допустимость результата проверяется отдельно",
            "tone": "read",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Texture в модели обозначает условный Resource Move Type, а не существующий API. Compiler capability не равна произвольному пользовательскому предикату. Сходные названия CopyType, BitwiseCopyable, Zeroable или ThreadTransferable не означают одинаковых гарантий. Последние требуют отдельных правил; потоковые возможности отложены. Негация и статическое уточнение ветви OR также не входят в утверждённую первую семантику.

## Переиспользуемый фильтр дескрипторов


```cvolo
bool ShouldSerialize(Field field)
{
    if (!field.IsPublic)
    {
        return false;
    }

    return !field.HasAttribute<IgnoreAttribute>();
}
```


Это исходный пример исследуемой static-функции. Если Field — compile-time-only дескриптор, можно рассматривать классификацию по сигнатуре; альтернативой был явный [CompileTime] или keyword. Ни одна форма ещё не утверждена. Идея Where(ShouldSerialize) полезна, когда правила выбора повторяются в разных типах, но это не обещание исполнения любой обычной Cvolo-функции компилятором.

В первом этапе предполагаются ограниченные выражения, статически связанные лямбды и разрешённые запросы дескрипторов. Захват runtime-значения в фильтре недопустим; порядок вычисления, overflow, разрешённые вызовы, циклы/рекурсия и лимиты ещё требуют определения.


```diagram
{
  "title": "Фазы вычисления",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Источник значения",
      "default": "0",
      "options": [
        {
          "label": "Тип известен",
          "value": "0"
        },
        {
          "label": "Скаляр",
          "value": "1"
        },
        {
          "label": "Ввод пользователя",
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
            "title": "Вход",
            "text": "Дескриптор поля, доступность, атрибут",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Фаза",
            "text": "Статический фильтр (кандидат)",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Именованный pack после разрешённого преобразования",
            "tone": "owner",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Вход",
            "text": "sizeof<T>() на активном target",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Статическое число; может стать runtime-константой",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Вход",
            "text": "Имя поля, полученное после запуска",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Статический alias",
            "text": "Runtime-зависимость недопустима",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Альтернатива",
            "text": "Явный runtime lookup",
            "tone": "read",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Никаких скрытых HTTP, часов, файлов или mutable runtime globals при компиляции. Layout рассчитывается для целевой, не хост-платформы. Статический foreach раскрывает операции, но не исполняет их runtime эффекты; поведение break/continue/return/defer нужно отдельно согласовать. Не вводим общий AST macro или полный evaluator без необходимости.

Пояснительные записки: [Capabilities](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/17%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md), [Static Evaluation](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/18%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).

Далее: [пользовательские коллекции](07-collections.md).

**Источники проекта:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).
