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

```diagram cvis
diagram "Смещение поля от начала структуры"
{
    control selected "Поле": number { min = 0; max = 2; default = 0; visibleWhen = false; }
    action choose0 "Kind" hidden { selected = 0; }
    action choose1 "ObjectId" hidden { selected = 1; }
    action choose2 "Flags" hidden { selected = 2; }
    val names = ["Kind","ObjectId","Flags"];
    val offsets = [0,4,8];

    column
    {
        width = 600;
        gap = 10;
        text "EventRecord";
        cells
        {
            children = [
                { kind = "node"; id = "byte-0"; title = "0"; code = "Kind"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "1"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "2"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "3"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-4"; title = "4"; code = "ID"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-5"; title = "5"; code = "ID"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-6"; title = "6"; code = "ID"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-7"; title = "7"; code = "ID"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-8"; title = "8"; code = "Flags"; width = 48; height = 72; tone = selected == 2 ? "success" : "neutral"; action = "choose2"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "9"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "10"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "11"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; }
            ];
        }
        column
        {
            children = [at([{ kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(Kind) // 0"; width = 570; style = { fontSize = 16; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(ObjectId) // 4"; width = 570; style = { fontSize = 16; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(Flags) // 8"; width = 570; style = { fontSize = 16; }; }], selected)];
        }
    }
}
```

Числа над схемой - позиции отдельных байтов относительно начала экземпляра. Например, `offsetof<EventRecord>(ObjectId)` возвращает `4`, а не `1`, хотя `ObjectId` объявлено вторым полем.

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

```diagram cvis
diagram "Смещение поля от начала структуры"
{
    control selected "Поле": number { min = 0; max = 2; default = 0; visibleWhen = false; }
    action choose0 "ObjectId" hidden { selected = 0; }
    action choose1 "Kind" hidden { selected = 1; }
    action choose2 "Flags" hidden { selected = 2; }
    val names = ["ObjectId","Kind","Flags"];
    val offsets = [0,4,5];

    column
    {
        width = 600;
        gap = 10;
        text "EventRecord";
        cells
        {
            children = [
                { kind = "node"; id = "byte-0"; title = "0"; code = "ID"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-1"; title = "1"; code = "ID"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-2"; title = "2"; code = "ID"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-3"; title = "3"; code = "ID"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-4"; title = "4"; code = "Kind"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-5"; title = "5"; code = "Flags"; width = 48; height = 72; tone = selected == 2 ? "success" : "neutral"; action = "choose2"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "6"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "7"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; }
            ];
        }
        column
        {
            children = [at([{ kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(ObjectId) // 0"; width = 570; style = { fontSize = 16; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(Kind) // 4"; width = 570; style = { fontSize = 16; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(Flags) // 5"; width = 570; style = { fontSize = 16; }; }], selected)];
        }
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

```diagram cvis
diagram "Смещения вложенных полей Packet"
{
    column
    {
        width = 600;
        gap = 10;
        code { language = "cvolo"; lineNumbers = false; code = "struct Header\n{\n    byte Version;\n    int Length;\n}\n\nstruct Packet\n{\n    byte Kind;\n    Header Header;\n}"; width = 576; style = { fontSize = 16; }; }
        text "Packet";
        row
        {
            gap = 0;
            space { width = 192; height = 24; }
            text { text = "Header · 8 байтов"; width = 384; }
        }
        cells
        {
            children = ["Kind", "—", "—", "—", "Version", "—", "—", "—", "Length", "Length", "Length", "Length"].map((item, i) => { kind = "node"; title = formatNumber(i); code = item == "Version" ? "Ver." : (item == "Length" ? "Len." : item); width = 48; height = 72; tone = item == "—" ? "neutral" : (i < 4 ? "success" : "read"); style = { padding = 3; fontSize = 14; }; });
        }
        code
        {
            language = "cvolo";
            lineNumbers = false;
            code = "offsetof<Packet>(Header) // 4\noffsetof<Header>(Length) // 4\noffsetof<Packet>(Header.Length) // 8";
            width = 576;
            style = { fontSize = 16; };
        }
        text { width = 560; text = "Len. = Length; Ver. = Version; — = padding."; }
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
