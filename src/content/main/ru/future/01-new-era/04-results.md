# 4. Объединения и перечисления

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Когда функции нужно вернуть один из нескольких результатов, мы можем выразить это явным union. Новая композиция позволяет переиспользовать наборы вариантов и констант без копирования деклараций.

## Явный контракт результата

```cvolo
union HealthUnion<T, U>
{
    public T First;
    public U Second;
}

HealthUnion<IHealth, Enemy> Restore(IHealth value, bool enemy)
{
    if (enemy)
    {
        return (Second: Enemy());
    }

    return (First: value);
}
```

Форма contextual initializer и создание Enemy здесь иллюстративны; предполагается, что тип Enemy и его допустимый конструктор объявлены. При входном Player результат имеет тип HealthUnion<Player, Enemy>. При входном Enemy — HealthUnion<Enemy, Enemy>, причём First и Second остаются двумя разными именованными вариантами. Тип результата задан в сигнатуре, не выводится из всех return. Нельзя вернуть неуказанный тип. Уже скалярных generics достаточно; variadic не требуется.

## Варианты по типам и именованные объединения

```cvolo
union HealthUnion<T, U> embed T, U;
union Union<..N> embed ..N;
```

У генерируемых альтернатив повтор канонического типа (включая alias) учитывается один раз. Это не сокращает generic-аргументы и не меняет номинальную идентичность специализации. Одноальтернативный union остаётся union. Синтаксис выбора генерируемого варианта и неявное внедрение payload пока открыты.


```cvolo
union FileError
{
    public int Code;
    public void NotFound;
}

union NetworkError
{
    public string Message;
    public void Timeout;
}

union Error embed FileError, NetworkError
{
    public void Unknown;
}
```

В этом случае включаются именованные варианты исходных union, а не поля их payload. Повтор одного канонического источника учитывается один раз, независимые именованные альтернативы не схлопываются только из-за одинакового типа. Политика зависимого операнда, который сам разрешается в union (вложенный payload или включение набора), ещё не утверждена. Теги исходного и итогового union не обязаны совпадать. Активен ровно один payload; уничтожается только его живой ресурс.


```diagram
{
  "title": "Явный результат и генерируемые варианты",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Специализация",
      "options": [
        {
          "label": "Player, Enemy",
          "value": "0"
        },
        {
          "label": "Enemy, Enemy",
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
            "title": "HealthUnion<Player, Enemy>",
            "text": "First: Player · Second: Enemy",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Генерируемые",
            "text": "Player · Enemy",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Хранение",
            "text": "Один активный payload, не два поля",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "HealthUnion<Enemy, Enemy>",
            "text": "First: Enemy · Second: Enemy",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Генерируемые",
            "text": "Enemy (один канонический тип)",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Идентичность",
            "text": "Остаётся HealthUnion<Enemy, Enemy>",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```

В предложении эффективные альтернативы следуют записанному порядку источников, затем локальные варианты. Canonical-origin dedup отличается от generated-type dedup. Named и generated варианты не объединяются только по payload type. Слияние независимых одноимённых вариантов требует совместимых типа, видимости, атрибутов и lifecycle (политика ещё открыта). Специальная семантика Option/Result/Error, представление NPO, методы и nominal evidence не переносятся автоматически. При этом право на специальную семантику и пригодность итогового layout для NPO — разные вопросы: самостоятельная применимость NPO к составному union ещё обсуждается, как и допустимое число вариантов и кодирование discriminator. Raw unsafe union вне scope. Теги относятся к tagged union; неактивные варианты не являются одновременно живыми полями.

## Перечисления

```cvolo
enum BaseError : int
{
    Unknown = 0,
    NotFound = 1
}

enum NetworkError : int embed BaseError
{
    Timeout = 2,
    Disconnected = 3
}
```

NetworkError получает исходные числовые значения, а не перенумерованные варианты. Итоговый enum остаётся отдельным номинальным типом и хранит одно интегральное значение. Нет неявного преобразования из BaseError. Конфликт одинакового имени с другим числом недопустим; точные правила storage, alias и автоматической нумерации требуют утверждения.


```cvolo
[Flags]
enum BasePermissions : uint
{
    None = 0,
    Read = 1,
    Write = 2
}

[Flags]
enum Permissions : uint embed BasePermissions
{
    Execute = 4,
    All = Read | Write | Execute
}
```

Для Flags предлагается сохранять маски и отдельно проверять атрибуты назначения, занятые биты и составные значения. NonExhaustive и эволюция наборов между пакетами остаются отдельным вопросом.

> **Граница релиза:** наблюдались две ошибки чтения payload с `=`. Формы `:` — контрольные сценарии, не подтверждённые ошибки. Регрессия независима от New Era; состояние исправления не проверено.

Выражения источника вычисляются в его исходном lexical scope; сохраняется готовое число. Предложение первой версии требует одинакового canonical integral storage; вывод пропущенного storage и implicit numbering остаются открытыми. Переполнение недопустимо, silent narrowing/widening/sign reinterpretation не предполагаются. Локальные явные константы могут ссылаться на уже включённые. Flags не наследуется автоматически: обсуждаются явный совместимый атрибут и проверка zero, masks, occupied bits. Generic enum не вводится.

## Ромбовидная композиция enum


```cvolo
enum Common : int
{
    None = 0
}

enum Local : int embed Common
{
    LocalFailure = 1
}

enum Remote : int embed Common
{
    RemoteFailure = 2
}

enum Failure : int embed Local, Remote
{
    Unexpected = 3
}
```


Common.None достигается двумя путями, но включается один раз. Failure содержит None=0, LocalFailure=1, RemoteFailure=2, Unexpected=3. Исходные числа не пересчитываются по порядку обхода. Все варианты образуют итоговый набор для switch/exhaustiveness; одна переменная Failure хранит одно интегральное значение, а не четыре поля.


```diagram
{
  "title": "Общие константы и происхождение",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Представление",
      "default": "0",
      "options": [
        {
          "label": "Граф",
          "value": "0"
        },
        {
          "label": "Итог",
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
            "title": "Common",
            "text": "None = 0",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Local / Remote",
            "text": "Оба включают Common",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Failure",
            "text": "Включает Local и Remote",
            "tone": "owner",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Failure",
            "text": "None=0 · LocalFailure=1 · RemoteFailure=2 · Unexpected=3",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "None",
            "text": "Одна декларация, два пути происхождения",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Storage",
            "text": "Одно интегральное значение",
            "tone": "neutral",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Предыдущий INC также требует согласованности существующих metadata Min/Max/Count/Name/Values с итоговым набором, если они доступны по действующим правилам. Совместимое слияние независимых одноимённых одинаковых чисел, aliases, implicit numbering, flags и NonExhaustive остаются проектными вопросами. Enum embed не создаёт nominal where relation или продвижение методов.

Источник: [Enum Embed Composition — previous detailed INC](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Previous-Detailed/Inc%20-%20Enum%20Embed%20Composition.md).

## Историческая регрессия — не новая возможность

```cvolo
union Te
{
    string Result;
    int s;
}

int main()
{
    val te = Te { s = 0 };
    Console.WriteLine(te.s);
    return 0;
}
```

```cvolo
union Te
{
    string Result;
}

int main()
{
    val te = Te { Result = "100" };
    Console.WriteLine(te.Result);
    return 0;
}
```

Ожидается stdout 0 для первого, stdout 100 и exit 0 для второго. В отчёте наблюдались некорректное число и access violation соответственно. Ревизия реально исполнявшегося компилятора и причина не установлены. Четыре исходных fixture включают обе формы разделителя; нужны проверки stdout и exit status, а не только успешная компиляция.

Далее: [рефлексия и генерация типов](05-reflection.md).

**Источники проекта:** [Explicit Contract Result Unions](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Explicit%20Contract%20Result%20Unions.md) · [Union Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Embed%20Composition.md) · [Enum Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Enum%20Embed%20Composition.md) · [Union Initializer Payload Regression](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Initializer%20Payload%20Regression.md).
