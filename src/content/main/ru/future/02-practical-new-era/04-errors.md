# 4. Явные результаты и составные ошибки

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

Файловая и сетевая библиотеки могут описывать собственные ошибки. Приложению нужен общий набор вариантов без повторного объявления каждого. Union embed собирает набор альтернатив, а не объединяет все payload в один объект.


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

union RequestError embed FileError, NetworkError
{
    public void Unknown;
}
```

RequestError — самостоятельный union. Он содержит Code, NotFound, Message, Timeout, Unknown. Отдельная именованная альтернатива void не теряется лишь потому, что другая тоже void. Теги исходных типов не обязаны совпадать с тегами назначения. Не следует предполагать автоматическое приведение FileError к RequestError: явные правила переноса между union ещё нужны.

## Когда одинаковые типы значат разное

```cvolo
union HealthUnion<T, U>
{
    public T First;
    public U Second;
}

union GeneratedHealthUnion<T, U> embed T, U;
```

Для Enemy, Enemy именованный HealthUnion сохраняет First и Second, поскольку это разные значения контракта результата. GeneratedHealthUnion имеет один генерируемый вариант Enemy; его generic identity всё равно содержит два аргумента.


```diagram
{
  "title": "Альтернативы и активный payload",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Сценарий",
      "default": "0",
      "options": [
        {
          "label": "Ошибка файла",
          "value": "0"
        },
        {
          "label": "Ошибка сети",
          "value": "1"
        },
        {
          "label": "Одинаковый тип",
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
            "title": "RequestError",
            "text": "Code · NotFound · Message · Timeout · Unknown",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Активный вариант",
            "text": "NotFound (void)",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Остальные",
            "text": "Не являются живыми payload",
            "tone": "neutral",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "RequestError",
            "text": "Code · NotFound · Message · Timeout · Unknown",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Активный вариант",
            "text": "Message: string",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Cleanup",
            "text": "Только живой активный ресурс",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "HealthUnion<Enemy, Enemy>",
            "text": "First · Second",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "GeneratedHealthUnion<Enemy, Enemy>",
            "text": "Enemy",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Тип",
            "text": "Две номинальные декларации",
            "tone": "neutral",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Функция с bound return HealthUnion<IHealth, Enemy> для входного Player возвращает HealthUnion<Player, Enemy>. Это явное описание результата, а не вывод union из return. Селектор генерируемой альтернативы, implicit injection и политика зависимого union-операнда остаются открытыми. Существующую регрессию чтения payload необходимо устранить до поставки этих возможностей.

См. [union и enum](../01-new-era/04-results.md).

**Связанные INC:** [Explicit Contract Result Unions](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Explicit%20Contract%20Result%20Unions.md) · [Union Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Embed%20Composition.md) · [Union Initializer Payload Regression](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Initializer%20Payload%20Regression.md).
