# 5. Контракты представления для GPU и FFI

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

Структурный контракт позволяет алгоритму читать координаты и цвет, но устройству или нативной библиотеке важны байты. Совпадение имени поля не доказывает совпадение формата.


```cvolo
struct protocol IVertex
{
    float X;
    float Y;
    float Z;
    uint Color;
}

[SequentialLayout]
struct Vertex
{
    public float X;
    public float Y;
    public float Z;
    public uint Color;
}

// Candidate constraints:
void Upload<T>(ref T[] vertices)
    where T : IVertex
    where sizeof<T>() == 16 && offsetof<T>(Color) == 12
{
    // Library-specific upload is outside this example.
}
```

IVertex и Vertex — учебное определение для сигнатуры Upload из INC. Точный синтаксис предикатов where ещё не заморожен. При допущении четырёхбайтовых float/uint и последовательного размещения показанный Vertex имеет ожидаемые offsets 0, 4, 8, 12 и размер 16. Это иллюстрация выбранной модели, не проверенный layout Cvolo на всех целях.


```diagram
{
  "title": "Логическая форма и физическое представление",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Вариант",
      "default": "0",
      "options": [
        {
          "label": "Совпадает",
          "value": "0"
        },
        {
          "label": "Другой порядок",
          "value": "1"
        },
        {
          "label": "Другой тип",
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
            "title": "IVertex",
            "text": "X, Y, Z, Color совпадают",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Учебный layout",
            "text": "X@0 · Y@4 · Z@8 · Color@12 · size=16",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Предикаты",
            "text": "Размер и Color offset проходят",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "IVertex",
            "text": "Те же поля и типы",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Учебный layout",
            "text": "Color@0 · X@4 · Y@8 · Z@12 · size=16",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Предикаты",
            "text": "Color offset не проходит",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "IVertex",
            "text": "Color имеет другой тип",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Layout",
            "text": "Одинаковый размер не исправляет контракт",
            "tone": "neutral",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Даже положительный результат обеих проверок не доказывает готовность к GPU/FFI. Требуются все offsets, размеры, stride, alignment, endian, формат цвета, соглашение API и lifetime буфера. CopyType тоже не означает bitwise-copy или безопасную десериализацию. Произвольный пользовательский bool не предоставляет право выполнять небезопасную операцию.

См. [гарантии](../01-new-era/06-guarantees.md).

**Связанные INC:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md).
