# 10.2 Размер и выравнивание типов

При работе с данными на низком уровне важно знать, сколько памяти потребуется для хранения значения. Например, игровая система может содержать десятки тысяч компактных записей о состоянии объектов. Даже несколько дополнительных байтов в каждой записи заметно влияют на общий объём памяти.

Размер структуры нельзя всегда определить простым сложением размеров её полей. Компилятор учитывает требования выравнивания, может добавлять промежутки между полями и в конце структуры, а порядок полей влияет на объём этих промежутков.

Для получения этих характеристик существуют два оператора времени компиляции: `sizeof<T>()` и `alignof<T>()`.

## Размер типа: `sizeof`

`sizeof<T>()` возвращает размер хранимого представления типа `T` в байтах. Это языковой оператор, хотя его синтаксис напоминает вызов обобщённой функции.

Например, для оценки памяти, необходимой системе движения, определим структуру координат:

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

int main()
{
    Console.WriteLine($"int: {sizeof<int>()}");
    Console.WriteLine($"double: {sizeof<double>()}");
    Console.WriteLine($"Point: {sizeof<Point>()}");
    Console.WriteLine($"Points: {sizeof<Point[1000]>()}");
    return 0;
}
```

```output
int: 4
double: 8
Point: 8
Points: 8000
```

Две координаты типа `int` занимают по четыре байта. Размер `Point` составляет восемь байтов, а массива из тысячи таких значений - восемь тысяч байтов.

Для вычисления `sizeof<Point[1000]>()` не нужно создавать сам массив. Компилятору достаточно знать тип и характеристики его размещения. Оператор не выделяет память, не вызывает конструктор и не обращается к данным существующего экземпляра.

Тип результата `sizeof` - `nuint`, беззнаковый целочисленный тип нативного размера. Его разрядность зависит от целевой платформы. Поэтому для переменной, хранящей результат, можно использовать вывод типа:

```cvolo tab="С выводом типа"
val size = sizeof<Point>();
```

```cvolo tab="С указанием типа"
nuint size = sizeof<Point>();
```

## Выравнивание: `alignof`

**Выравнивание** (alignment) задаёт требование к адресу начала размещения значения. Например, при выравнивании в четыре байта адрес должен быть кратным четырём. Это не означает, что значение занимает ровно четыре байта: размер и выравнивание являются разными характеристиками.

Оператор `alignof<T>()` возвращает требуемое выравнивание типа в байтах. Тип результата, как и у `sizeof`, - `nuint`.

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

int main()
{
    Console.WriteLine($"byte: {alignof<byte>()}");
    Console.WriteLine($"int: {alignof<int>()}");
    Console.WriteLine($"Point: {alignof<Point>()}");
    return 0;
}
```

```output
byte: 1
int: 4
Point: 4
```

Приведённые значения соответствуют обычной целевой платформе текущих тестов Cvolo. `Point` занимает восемь байтов, но для его начала достаточно выравнивания на четыре байта.

## Промежутки в представлении структуры

Рассмотрим запись события: небольшой код события, целочисленный идентификатор объекта и байт флагов.

```cvolo
struct EventRecord
{
    byte Kind;
    int ObjectId;
    byte Flags;
}
```

В релизе 0.0.21-alpha поля размещаются в порядке объявления с учётом естественного выравнивания. Атрибут `[SequentialLayout]` не поддерживается и для сохранения порядка полей не требуется.

Поле `Kind` занимает один байт с начала структуры. Для `ObjectId` требуется выравнивание в четыре байта, поэтому его нельзя расположить сразу после `Kind` по смещению `1`. Компилятор оставляет три байта промежутка (padding). После `Flags` добавляется ещё три байта, чтобы следующий экземпляр в массиве также был правильно выровнен.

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

Занятый полями объём составляет шесть байтов, но полное представление структуры занимает двенадцать байтов.

## Изменение порядка полей

Разработчик может уменьшить размер структуры, изменив порядок объявления полей. Например, размещение полей с более строгим выравниванием перед полями с менее строгим выравниванием часто сокращает промежутки. Компилятор релиза 0.0.21-alpha не выполняет такую перестановку автоматически.

Сравним два типа с одинаковым набором полей, объявленных в разном порядке:

```cvolo
using System;

struct CompactEventRecord
{
    int ObjectId;
    byte Kind;
    byte Flags;
}

struct EventRecord
{
    byte Kind;
    int ObjectId;
    byte Flags;
}

int main()
{
    Console.WriteLine($"Compact: {sizeof<CompactEventRecord>()}/{alignof<CompactEventRecord>()}");
    Console.WriteLine($"Original: {sizeof<EventRecord>()}/{alignof<EventRecord>()}");
    Console.WriteLine($"Compact array: {sizeof<CompactEventRecord[10000]>()}");
    Console.WriteLine($"Original array: {sizeof<EventRecord[10000]>()}");
    return 0;
}
```

```output
Compact: 8/4
Original: 12/4
Compact array: 80000
Original array: 120000
```

На используемой в тестах платформе запись с изменённым порядком полей занимает восемь байтов. Поле `ObjectId` располагается первым, а два байтовых поля следуют за ним:

```diagram
{
  "title": "Сравнение размещения полей",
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
        "id": "original",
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
        "kind": "memory-layout",
        "id": "compact",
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
            "title": "Смещение: исходное / компактное",
            "width": 310,
            "code": {
              "$switch": "field",
              "cases": {
                "0": "0 / 4",
                "1": "4 / 0",
                "2": "8 / 5",
                "3": "1..3, 9..11 / 6..7"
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
                "3": "6 / 2"
              }
            }
          }
        ]
      }
    ]
  }
}
```

Для массива из десяти тысяч записей разница составляет 40 000 байтов. Это экономия памяти, но сама по себе она не гарантирует ускорения алгоритма: на производительность также влияют порядок доступа к данным, особенности процессора и оптимизация кода.

При обращении к `record.ObjectId` компилятор учитывает фактическое размещение поля. При изменении порядка объявления полей следует учитывать контракт двоичного представления, если данные передаются внешнему коду или сохраняются в виде необработанных байтов. Именованный инициализатор позволяет обращаться к полям по имени.

## Автоматическая компоновка в ветке разработки

**Только `develop/0.0.21` (243d157).** Компоновщик этой ревизии рассматривает стабильную сортировку полей по убыванию выравнивания и выбирает изменённый порядок только при строгом уменьшении размера. Атрибут `[SequentialLayout]` сохраняет порядок объявления, но не отменяет естественное выравнивание.

```cvolo
using System;

struct AutomaticEvent
{
    byte Kind;
    int ObjectId;
    byte Flags;
}

[SequentialLayout]
struct SequentialEvent
{
    byte Kind;
    int ObjectId;
    byte Flags;
}

int main()
{
    Console.WriteLine(sizeof<AutomaticEvent>());
    Console.WriteLine(sizeof<SequentialEvent>());
    return 0;
}
```

```output
8
12
```

На рассматриваемой платформе оба типа имеют одинаковый набор полей, но автоматическая компоновка первой структуры экономит четыре байта. Для обобщённых типов решение принимается для конкретной специализации. В релизе 0.0.21-alpha такого режима нет; там уменьшить размер можно явной перестановкой полей, как показано выше.

Попробуйте менять типы и порядок полей, а также количество экземпляров. Редактор моделирует естественное выравнивание в порядке объявления; это не запуск компилятора и не автоматическая компоновка ветки разработки.

```diagram
{
  "title": "Расход памяти для массива структур",
  "width": 730,
  "caption": "Модель естественного выравнивания. Реальные правила ABI и компилятора могут отличаться.",
  "controls": [
    {
      "kind": "fields",
      "id": "fields",
      "label": "Поля структуры",
      "maxFields": 24,
      "types": [
        {
          "name": "byte",
          "size": 1,
          "alignment": 1,
          "color": "#3478cf"
        },
        {
          "name": "short",
          "size": 2,
          "alignment": 2,
          "color": "#0891b2"
        },
        {
          "name": "int",
          "size": 4,
          "alignment": 4,
          "color": "#188b40"
        },
        {
          "name": "long",
          "size": 8,
          "alignment": 8,
          "color": "#9333ea"
        },
        {
          "name": "Point",
          "size": 8,
          "alignment": 4,
          "color": "#0d9488"
        }
      ],
      "default": [
        {
          "name": "Kind",
          "type": "byte"
        },
        {
          "name": "Value",
          "type": "int"
        },
        {
          "name": "Flags",
          "type": "byte"
        }
      ]
    },
    {
      "kind": "slider",
      "id": "count",
      "label": "Количество элементов",
      "min": 100,
      "max": 1000000,
      "step": 100,
      "default": 100000
    }
  ],
  "data": {
    "layoutFields": {
      "$fields": "fields"
    }
  },
  "body": {
    "kind": "column",
    "gap": 15,
    "children": [
      {
        "kind": "row",
        "gap": 10,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Size",
            "code": {
              "$format": "bytes",
              "value": {
                "$layout": {
                  "$ref": "layoutFields"
                },
                "pick": "size"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 23
            }
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Padding",
            "code": {
              "$format": "bytes",
              "value": {
                "$layout": {
                  "$ref": "layoutFields"
                },
                "pick": "padding"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 23
            }
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "Total",
            "code": {
              "$format": "mib",
              "value": {
                "$op": "mul",
                "args": [
                  {
                    "$layout": {
                      "$ref": "layoutFields"
                    },
                    "pick": "size"
                  },
                  {
                    "$var": "count"
                  }
                ]
              }
            },
            "width": 180,
            "style": {
              "valueSize": 23
            }
          }
        ]
      },
      {
        "kind": "memory-layout",
        "id": "memory",
        "title": "Один элемент",
        "width": 640,
        "segments": {
          "$layout": {
            "$ref": "layoutFields"
          },
          "pick": "segments"
        }
      },
      {
        "kind": "node",
        "title": "Padding во всём массиве",
        "code": {
          "$format": "mib",
          "value": {
            "$op": "mul",
            "args": [
              {
                "$layout": {
                  "$ref": "layoutFields"
                },
                "pick": "padding"
              },
              {
                "$var": "count"
              }
            ]
          }
        },
        "width": 640
      }
    ]
  }
}
```

## Размер значения и его ресурсы

`sizeof` описывает собственное представление типа, включая промежутки. Он не подсчитывает всю память, которую значение может косвенно удерживать.

Например, срез `int[]` содержит информацию о расположении элементов и их количестве. Размер его собственного представления не равен размеру всех элементов динамически выделенного массива. Для оценки объёма именно элементов нужно учитывать их количество и `sizeof<int>()`.

```cvolo
using System;

nuint ElementStorage(int count)
{
    if (count <= 0)
    {
        return (nuint)0;
    }

    return (nuint)count * sizeof<int>();
}

int main()
{
    Console.WriteLine(ElementStorage(1000));
    return 0;
}
```

```output
4000
```

Это расчёт объёма элементов, а не выполнение выделения памяти. Он не включает метаданные распределителя памяти и другие накладные расходы. В примере предполагается, что произведение помещается в `nuint`; для произвольных входных данных необходимо проверять переполнение.

## Использование в обобщённом коде

Операторы размещения доступны и для параметров обобщённых функций. Конкретный размер определяется после подстановки типа:

```cvolo
using System;

nuint StorageSize<T>()
{
    return sizeof<T>();
}

int main()
{
    Console.WriteLine(StorageSize<int>());
    Console.WriteLine(StorageSize<long>());
    return 0;
}
```

```output
4
8
```

Эти запросы являются возможностями языка, а не зависимостью от `System`. Пространство имён `System` здесь используется только для консольного вывода. Тесты компилятора отдельно проверяют доступность операторов в режиме `--freestanding`.

## Что дальше

Размер и выравнивание описывают значение целиком. В [разделе 10.3 «Смещения полей»](10-3-field-offsets.md) рассмотрим `offsetof`, который позволяет узнать фактическое положение отдельного поля в представлении типа.
