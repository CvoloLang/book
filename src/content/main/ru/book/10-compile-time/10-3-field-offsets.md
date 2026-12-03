# 10.3 Смещения полей

Размер структуры позволяет определить, сколько памяти необходимо для хранения экземпляра. Но при анализе размещения данных иногда требуется знать и положение конкретного поля. Например, разработчику движка может понадобиться проверить внутреннюю компоновку записи, передаваемой между подсистемами, или сравнить расположение данных до и после изменения структуры.

**Смещение** (offset) - расстояние в байтах от начала представления значения до начала конкретного поля. В Cvolo его можно узнать с помощью оператора `offsetof`.

## Получение смещения

В [разделе 10.2 «Размер и выравнивание типов»](10-2-size-and-alignment.md) мы рассмотрели запись игрового события и два варианта её размещения. Возьмём сначала исходный вариант с байтовым полем перед целочисленным:

```cvolo
using System;

struct EventRecord
{
    byte Kind;
    int ObjectId;
    byte Flags;
}

int main()
{
    Console.WriteLine($"Kind: {offsetof<EventRecord>(Kind)}");
    Console.WriteLine($"ObjectId: {offsetof<EventRecord>(ObjectId)}");
    Console.WriteLine($"Flags: {offsetof<EventRecord>(Flags)}");
    return 0;
}
```

```output
Kind: 0
ObjectId: 4
Flags: 8
```

Запись `offsetof<EventRecord>(ObjectId)` состоит из двух частей:

- в угловых скобках указывается тип, размещение которого требуется исследовать;
- в круглых скобках указывается имя поля этого типа, а не его значение.

Результат имеет тип `nuint`. Оператор вычисляется при компиляции. Создавать экземпляр `EventRecord` для получения смещения не требуется.

В примере `Kind` находится в начале структуры. После него расположены три байта выравнивания, поэтому `ObjectId` начинается по смещению `4`. Поле `ObjectId` занимает четыре байта, и `Flags` начинается по смещению `8`.

```diagram
{
  "title": "Смещения и выравнивание полей",
  "width": 720,
  "controls": [
    {
      "kind": "tabs",
      "id": "field",
      "label": "Выделить",
      "options": [
        {
          "label": "Kind",
          "value": 0
        },
        {
          "label": "ObjectId",
          "value": 1
        },
        {
          "label": "Flags",
          "value": 2
        },
        {
          "label": "Промежуток",
          "value": 3
        }
      ],
      "default": 0
    }
  ],
  "caption": "Смещения отсчитываются от начала экземпляра. Выбор поля не меняет размер структуры.",
  "body": {
    "kind": "column",
    "gap": 24,
    "children": [
      {
        "kind": "memory-layout",
        "id": "layout",
        "title": "Исходное размещение · 12 байт",
        "scale": 46,
        "segments": [
          {
            "id": "kind",
            "name": "Kind",
            "bytes": 1,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "owner",
                "1": "neutral",
                "2": "neutral",
                "3": "neutral"
              }
            }
          },
          {
            "id": "pad1",
            "name": "Промежуток",
            "bytes": 3,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "neutral",
                "3": "owner"
              }
            },
            "padding": true
          },
          {
            "id": "object",
            "name": "ObjectId",
            "bytes": 4,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "neutral",
                "1": "owner",
                "2": "neutral",
                "3": "neutral"
              }
            }
          },
          {
            "id": "flags",
            "name": "Flags",
            "bytes": 1,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "owner",
                "3": "neutral"
              }
            }
          },
          {
            "id": "pad2",
            "name": "Промежуток",
            "bytes": 3,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "neutral",
                "3": "owner"
              }
            },
            "padding": true
          }
        ]
      },
      {
        "kind": "row",
        "gap": 24,
        "children": [
          {
            "kind": "node",
            "id": "offset",
            "title": "Смещение в байтах",
            "width": 310,
            "code": {
              "$switch": "field",
              "cases": {
                "0": "0",
                "1": "4",
                "2": "8",
                "3": "1..3, 9..11"
              }
            }
          },
          {
            "kind": "node",
            "id": "size",
            "title": "Размер поля / промежутков",
            "width": 240,
            "code": {
              "$switch": "field",
              "cases": {
                "0": "1",
                "1": "4",
                "2": "1",
                "3": "6"
              }
            }
          }
        ]
      }
    ]
  }
}
```

Смещения на схеме - позиции отдельных байтов относительно начала экземпляра. Например, `offsetof<EventRecord>(ObjectId)` возвращает `4`, а не `1`, хотя `ObjectId` объявлено вторым полем.

## Смещения при изменении порядка полей

Смещение поля зависит от порядка объявления и требований выравнивания. Изменим порядок объявления, поместив `ObjectId` первым.

```cvolo
using System;

struct EventRecord
{
    int ObjectId;
    byte Kind;
    byte Flags;
}

int main()
{
    Console.WriteLine($"Size: {sizeof<EventRecord>()}");
    Console.WriteLine($"Kind: {offsetof<EventRecord>(Kind)}");
    Console.WriteLine($"ObjectId: {offsetof<EventRecord>(ObjectId)}");
    Console.WriteLine($"Flags: {offsetof<EventRecord>(Flags)}");
    return 0;
}
```

```output
Size: 8
Kind: 4
ObjectId: 0
Flags: 5
```

Эти результаты соответствуют текущему алгоритму размещения и целевой платформе тестов компилятора. Теперь первым физически располагается `ObjectId`, а за ним следуют `Kind` и `Flags`:

```diagram
{
  "title": "Смещения и выравнивание полей",
  "width": 720,
  "controls": [
    {
      "kind": "tabs",
      "id": "field",
      "label": "Выделить",
      "options": [
        {
          "label": "Kind",
          "value": 0
        },
        {
          "label": "ObjectId",
          "value": 1
        },
        {
          "label": "Flags",
          "value": 2
        },
        {
          "label": "Промежуток",
          "value": 3
        }
      ],
      "default": 0
    }
  ],
  "caption": "Смещения отсчитываются от начала экземпляра. Выбор поля не меняет размер структуры.",
  "body": {
    "kind": "column",
    "gap": 24,
    "children": [
      {
        "kind": "memory-layout",
        "id": "layout",
        "title": "Компактное размещение · 8 байт",
        "scale": 46,
        "segments": [
          {
            "id": "object",
            "name": "ObjectId",
            "bytes": 4,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "neutral",
                "1": "owner",
                "2": "neutral",
                "3": "neutral"
              }
            }
          },
          {
            "id": "kind",
            "name": "Kind",
            "bytes": 1,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "owner",
                "1": "neutral",
                "2": "neutral",
                "3": "neutral"
              }
            }
          },
          {
            "id": "flags",
            "name": "Flags",
            "bytes": 1,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "owner",
                "3": "neutral"
              }
            }
          },
          {
            "id": "pad",
            "name": "Промежуток",
            "bytes": 2,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "neutral",
                "3": "owner"
              }
            },
            "padding": true
          }
        ]
      },
      {
        "kind": "row",
        "gap": 24,
        "children": [
          {
            "kind": "node",
            "id": "offset",
            "title": "Смещение в байтах",
            "width": 310,
            "code": {
              "$switch": "field",
              "cases": {
                "0": "4",
                "1": "0",
                "2": "5",
                "3": "6..7"
              }
            }
          },
          {
            "kind": "node",
            "id": "size",
            "title": "Размер поля / промежутков",
            "width": 240,
            "code": {
              "$switch": "field",
              "cases": {
                "0": "1",
                "1": "4",
                "2": "1",
                "3": "2"
              }
            }
          }
        ]
      }
    ]
  }
}
```

| Поле | Компактное размещение | Исходное размещение |
| --- | ---: | ---: |
| `Kind` | 4 | 0 |
| `ObjectId` | 0 | 4 |
| `Flags` | 5 | 8 |
| Полный размер | 8 | 12 |

Оператор `offsetof` использует фактическое размещение типа, а не подсчитывает размеры полей в исходном порядке. Обычный доступ `record.ObjectId` также использует фактическое смещение. По этой причине обычный доступ по имени поля остаётся корректным после изменения порядка объявления.

> **Важно:** Порядок объявления полей сам по себе не гарантирует одинаковое представление на всех архитектурах. Выравнивание и размер нативных типов могут зависеть от целевой платформы.

> **Различие версий:** в `develop/0.0.21` (243d157) компилятор может сам переставить поля для уменьшения размера. Если оставить исходное объявление `EventRecord` без атрибута, ожидаются смещения компактного варианта из таблицы. Чтобы сохранить исходные смещения 0, 4 и 8, используйте `[SequentialLayout]` перед объявлением структуры. В релизе 0.0.21-alpha порядок определяется непосредственно объявлением. В обеих версиях `offsetof` показывает фактическое размещение.

Выберите вариант расположения полей и нажмите на поле в объявлении или соответствующий участок памяти, чтобы сопоставить их. Это модель смещений при естественном выравнивании.

```diagram
{
  "title": "Расположение полей",
  "width": 720,
  "caption": "Учебная модель естественного выравнивания. Выбери объявление или область памяти.",
  "controls": [
    {
      "kind": "tabs",
      "id": "layout",
      "label": "Порядок полей",
      "options": [
        {
          "label": "Исходный",
          "value": "original"
        },
        {
          "label": "Оптимизированный",
          "value": "optimized"
        }
      ],
      "default": "original"
    }
  ],
  "body": {
    "kind": "column",
    "gap": 15,
    "children": [
      {
        "kind": "text",
        "code": "struct Entry"
      },
      {
        "kind": "node",
        "id": "code-kind",
        "link": "kind",
        "code": "byte Kind;",
        "description": "Однобайтовый идентификатор.",
        "width": 590,
        "style": {
          "textAlign": "start",
          "fillOpacity": 0.03
        }
      },
      {
        "kind": "node",
        "id": "code-value",
        "link": "value",
        "code": "int Value;",
        "description": "Целое число с выравниванием 4.",
        "width": 590,
        "style": {
          "textAlign": "start",
          "fillOpacity": 0.03
        }
      },
      {
        "kind": "node",
        "id": "code-flags",
        "link": "flags",
        "code": "byte Flags;",
        "description": "Однобайтовые флаги.",
        "width": 590,
        "style": {
          "textAlign": "start",
          "fillOpacity": 0.03
        }
      },
      {
        "kind": "divider",
        "width": 640
      },
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Size",
            "code": {
              "$switch": "layout",
              "cases": {
                "original": "12 B",
                "optimized": "8 B"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 24
            }
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Padding",
            "code": {
              "$switch": "layout",
              "cases": {
                "original": "6 B",
                "optimized": "2 B"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 24
            }
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "Alignment",
            "code": "4 B",
            "width": 180,
            "style": {
              "valueSize": 24
            }
          }
        ]
      },
      {
        "kind": "memory-layout",
        "id": "layout",
        "title": "Физическое расположение",
        "width": 640,
        "scale": 48,
        "segments": {
          "$switch": "layout",
          "cases": {
            "original": [
              {
                "id": "kind",
                "name": "Kind",
                "bytes": 1,
                "tone": "read",
                "description": "Однобайтовый идентификатор.",
                "link": "kind"
              },
              {
                "id": "internal",
                "name": "Padding",
                "bytes": 3,
                "tone": "neutral",
                "description": "Выравнивание поля Value.",
                "padding": true
              },
              {
                "id": "value",
                "name": "Value",
                "bytes": 4,
                "tone": "success",
                "description": "Целое число с выравниванием 4.",
                "link": "value"
              },
              {
                "id": "flags",
                "name": "Flags",
                "bytes": 1,
                "tone": "write",
                "description": "Однобайтовые флаги.",
                "link": "flags"
              },
              {
                "id": "tail",
                "name": "Padding",
                "bytes": 3,
                "tone": "neutral",
                "description": "Округление размера структуры.",
                "padding": true
              }
            ],
            "optimized": [
              {
                "id": "value",
                "name": "Value",
                "bytes": 4,
                "tone": "success",
                "description": "Целое число с выравниванием 4.",
                "link": "value"
              },
              {
                "id": "kind",
                "name": "Kind",
                "bytes": 1,
                "tone": "read",
                "description": "Однобайтовый идентификатор.",
                "link": "kind"
              },
              {
                "id": "flags",
                "name": "Flags",
                "bytes": 1,
                "tone": "write",
                "description": "Однобайтовые флаги.",
                "link": "flags"
              },
              {
                "id": "tail",
                "name": "Padding",
                "bytes": 2,
                "tone": "neutral",
                "description": "Округление размера структуры.",
                "padding": true
              }
            ]
          }
        }
      }
    ]
  }
}
```

## Вложенные структуры

Смещение можно получить не только для поля верхнего уровня, но и для вложенного поля, хранящегося непосредственно внутри структуры.

Например, запишем заголовок сообщения отдельно, а затем включим его в запись сетевого события. Чтобы наглядно показать сложение смещений, расположим поля обоих типов в следующем порядке:

```cvolo
using System;

struct Header
{
    byte Version;
    int Length;
}

struct Packet
{
    byte Kind;
    Header Header;
}

int main()
{
    Console.WriteLine($"Header: {offsetof<Packet>(Header)}");
    Console.WriteLine($"Length in header: {offsetof<Header>(Length)}");
    Console.WriteLine($"Length in packet: {offsetof<Packet>(Header.Length)}");
    Console.WriteLine($"Packet size: {sizeof<Packet>()}");
    return 0;
}
```

```output
Header: 4
Length in header: 4
Length in packet: 8
Packet size: 12
```

Поле `Header` занимает восемь байтов и выровнено на четыре. В структуре `Packet` оно начинается по смещению `4`. Внутри самого `Header` поле `Length` также начинается по смещению `4`. Таким образом, относительно начала `Packet` поле `Length` находится по смещению `8`.

```diagram
{
  "title": "Смещение вложенного поля",
  "width": 720,
  "controls": [
    {
      "kind": "tabs",
      "id": "field",
      "label": "Относительно",
      "options": [
        {
          "label": "Packet",
          "value": 0
        },
        {
          "label": "Header",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "caption": {
    "$switch": "field",
    "cases": {
      "0": "Header начинается с 4, Length внутри Header с 4: итоговое смещение 8.",
      "1": "Внутри Header смещение Length равно 4."
    }
  },
  "body": {
    "kind": "column",
    "gap": 24,
    "children": [
      {
        "kind": "memory-layout",
        "id": "packet",
        "title": "Packet · 12 B",
        "scale": 46,
        "segments": [
          {
            "id": "kind",
            "name": "Kind + Промежуток",
            "bytes": 4,
            "tone": "neutral"
          },
          {
            "id": "version",
            "name": "Version + Промежуток",
            "bytes": 4,
            "tone": "neutral"
          },
          {
            "id": "length",
            "name": "Length",
            "bytes": 4,
            "tone": "owner"
          }
        ]
      },
      {
        "kind": "memory-layout",
        "id": "header",
        "title": "Header · 8 B",
        "scale": 46,
        "segments": [
          {
            "id": "version",
            "name": "Version + Промежуток",
            "bytes": 4,
            "tone": "neutral"
          },
          {
            "id": "length",
            "name": "Length",
            "bytes": 4,
            "tone": "owner"
          }
        ]
      },
      {
        "kind": "node",
        "id": "offset",
        "title": "Смещение Length",
        "width": 300,
        "code": {
          "$switch": "field",
          "cases": {
            "0": "4 + 4 = 8",
            "1": "4"
          }
        }
      }
    ]
  }
}
```

Путь `Header.Length` в аргументе `offsetof` описывает последовательность вложенных хранимых полей. Оператор не читает данные из существующего заголовка и не получает адрес экземпляра. Компилятор рассчитывает положение поля из размещения обоих типов.

Это свойство полезно при анализе сложных составных данных, поскольку после изменения вложенного типа новый результат будет вычислен автоматически.

## Ограничения оператора

`offsetof` работает с хранимыми полями структуры. Он не вычисляет смещение метода, связанной функции или произвольного выражения. Например, обращение к отсутствующему полю ошибочно:

```cvolo
val offset = offsetof<Packet>(Missing); // Ошибка: поле не существует.
```

Также путь вложенных полей нельзя трактовать как произвольную последовательность переходов по ссылкам. Смещение описывает положение внутри представления указанного типа, а не произвольное расположение объектов в памяти.

В [разделе 4.3 «Объединения»](../04-types/4-3-union.md) мы рассматривали безопасные объединения с активным вариантом. Для варианта такого объединения `offsetof` не поддерживается: язык не предоставляет через этот оператор стабильное физическое смещение варианта.

```cvolo
union InputValue
{
    int Number;
    float Axis;
}

int main()
{
    val offset = offsetof<InputValue>(Number); // Ошибка компиляции.
    return 0;
}
```

Этим ограничением не запрещается обычное безопасное получение содержимого активного варианта. Оно лишь отделяет логическую работу с объединением от его внутреннего представления. Особенности небезопасных объединений рассмотрим в главе 11.

## Смещения и формат хранения

Операторы размещения полезны для проверки внутреннего устройства данных, но `offsetof` и порядок объявления полей сами по себе не определяют переносимый файловый или сетевой формат. Например, `Packet` из предыдущего примера может содержать промежутки выравнивания, а порядок байтов целочисленного значения зависит от архитектуры.

Если протокол требует записывать один байт версии, а затем четырёхбайтовую длину без промежутков, необходимо отдельно определить формат записи. Нельзя считать, что последовательное размещение полей автоматически обеспечит такой формат.

Для обычного обращения к структурам используйте имена полей. Применяйте `offsetof`, когда алгоритм действительно зависит от физического размещения или когда необходимо проверить это размещение.

## Что дальше

В [разделе 10.4 «Имена и информация о типах»](10-4-nameof-and-typeof.md) познакомимся с операторами `nameof` и `typeof`, которые предоставляют другую информацию, известную компилятору: имена объявлений и сведения о типах.
