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

```diagram cvis
diagram "Побайтовая раскладка EventRecord"
{
    column
    {
        width = 600;
        gap = 16;
        code { language = "cvolo"; lineNumbers = false; code = "struct EventRecord\n{\n    byte Kind;\n    int ObjectId;\n    byte Flags;\n}"; width = 576; style = { fontSize = 16; }; }
        text "EventRecord · 12 байтов";
        cells
        {
            children = ["Kind","padding","padding","padding","ObjectId","ObjectId","ObjectId","ObjectId","Flags","padding","padding","padding"].map((item, i) => { kind = "node"; title = formatNumber(i); code = item == "ObjectId" ? "ID" : (item == "padding" ? "—" : item); width = 48; height = 72; tone = item == "padding" ? "neutral" : (item == "ObjectId" ? "read" : "success"); style = { padding = 3; fontSize = 14; }; });
        }

        text { width = 550; text = "ID = ObjectId; — = padding. Каждая ячейка соответствует одному байту."; }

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

```diagram cvis
diagram "Побайтовая раскладка EventRecord"
{
    column
    {
        width = 600;
        gap = 16;
        code { language = "cvolo"; lineNumbers = false; code = "struct EventRecord\n{\n    byte Kind;\n    int ObjectId;\n    byte Flags;\n}"; width = 576; style = { fontSize = 16; }; }
        text "EventRecord · 12 байтов";
        cells
        {
            children = ["Kind","padding","padding","padding","ObjectId","ObjectId","ObjectId","ObjectId","Flags","padding","padding","padding"].map((item, i) => { kind = "node"; title = formatNumber(i); code = item == "ObjectId" ? "ID" : (item == "padding" ? "—" : item); width = 48; height = 72; tone = item == "padding" ? "neutral" : (item == "ObjectId" ? "read" : "success"); style = { padding = 3; fontSize = 14; }; });
        }
        code { language = "cvolo"; lineNumbers = false; code = "struct CompactEventRecord\n{\n    int ObjectId;\n    byte Kind;\n    byte Flags;\n}"; width = 576; style = { fontSize = 16; }; }
        text "CompactEventRecord · 8 байтов";
        cells
        {
            children = ["ObjectId","ObjectId","ObjectId","ObjectId","Kind","Flags","padding","padding"].map((item, i) => { kind = "node"; title = formatNumber(i); code = item == "ObjectId" ? "ID" : (item == "padding" ? "—" : item); width = 48; height = 72; tone = item == "padding" ? "neutral" : (item == "ObjectId" ? "read" : "success"); style = { padding = 3; fontSize = 14; }; });
        }
        text { width = 550; text = "ID = ObjectId; — = padding. Каждая ячейка соответствует одному байту."; }
        text "6 байтов полей; padding: 6 → 2 байта.";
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
