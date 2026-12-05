# 3. Частичные обновления и вложенный Option

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

В настройках есть необязательный Timeout. При обновлении нужно различать «не менять настройку» и «снять установленное значение». Один Option недостаточен для обоих смыслов.


```cvolo
struct Partial<..N>
{
    public ..N?;
}

alias ..SettingsFields =
{
    int Volume;
    int? Timeout;
};

alias SettingsPatch = Partial<..SettingsFields>;
```

Это учебная комбинация именованного pack и поэлементного образования Option из INC. Volume получает int?, Timeout — вложенный Option над int?. Обёртка не должна автоматически схлопываться. Здесь отсутствует предполагаемый универсальный Apply: способ применения обновления остаётся прикладным кодом.


```diagram
{
  "title": "Три состояния Timeout",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Обновление",
      "default": "0",
      "options": [
        {
          "label": "Не менять",
          "value": "0"
        },
        {
          "label": "Очистить",
          "value": "1"
        },
        {
          "label": "Установить 30",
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
            "title": "Внешний Option",
            "text": "None",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Старый Timeout остаётся как был",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Внешний Option",
            "text": "Some(внутренний None)",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Timeout становится None",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Внешний Option",
            "text": "Some(внутренний Some(30))",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Результат",
            "text": "Timeout становится Some(30)",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Some/None в схеме — семантическая запись, не новое утверждение о синтаксисе вложенного initializer. Применение конкретных обновлений, последовательность ошибок, проверка invariant и ownership определяются отдельно. Например, нельзя автоматически сконструировать тип с RequireConstructor через проекцию, а ресурс нельзя дублировать при обновлении. Это показывает, почему преобразование типов и преобразование значений — разные операции.

См. [пакеты](../01-new-era/02-packs.md).

**Связанные INC:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [RequireConstructor Attribute](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20RequireConstructor%20Attribute.md).
