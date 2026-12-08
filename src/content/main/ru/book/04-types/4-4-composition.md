# 4.4 Композиция типов

Мы уже знаем, как объявлять структуры (`struct`), перечисления (`enum`) и объединения (`union`). Эти типы можно использовать не только по отдельности, но и **как части других типов**. Такой способ организации данных называют **композицией**.

Например, структура может содержать другую структуру в качестве поля, а один из вариантов объединения - хранить экземпляр структуры. Это позволяет описывать более сложные данные, используя уже знакомые типы.

## Структура внутри другой структуры

Представим, что нужно описать отрезок на плоскости. У него есть две точки: начало и конец. Координаты точки мы уже умеем хранить в структуре `Point` из [раздела 4.1 «Структуры»](4-1-structures.md).

```cvolo
struct Point
{
    int X;
    int Y;
}

struct Segment
{
    Point Start;
    Point End;
}
```

В `Segment` объявлены два поля:

- `Start` - начальная точка типа `Point`;
- `End` - конечная точка того же типа.

Объявлять координаты `X` и `Y` повторно не требуется: они уже описаны внутри `Point`. У каждого экземпляра `Segment` будут собственные начальная и конечная точки.

### Создание экземпляра с вложенными значениями

При создании `Segment` зададим значения обоих полей. Поскольку поля `Start` и `End` имеют тип `Point`, их можно инициализировать без повторного указания имени типа. Сначала покажем рекомендуемую короткую запись, затем полную:

```cvolo tab="Сокращённая запись"
var segment = Segment
{
    Start = (X: 10, Y: 20),
    End = (X: 30, Y: 40)
};
```

```cvolo tab="Полная запись"
var segment = Segment
{
    Start = Point
    {
        X = 10,
        Y = 20
    },
    End = Point
    {
        X = 30,
        Y = 40
    }
};
```

Оба варианта создают одинаковый экземпляр `Segment`. В основной, сокращённой записи компилятор определяет `Point` по типам полей `Start` и `End`. Во второй вкладке тип указан явно для сравнения. **Внутри круглых скобок используют `:`, а не `=`.**

Чтобы обратиться к координате вложенной структуры, используют последовательность имён полей через точку:

```cvolo
int x = segment.Start.X; // 10
int y = segment.End.Y;   // 40
```

Здесь `segment.Start` - поле типа `Point`, а `.X` обращается к его координате `X`.

Поскольку `segment` объявлен с `var`, его вложенные поля тоже можно изменять:

```cvolo
segment.Start.X = 15;
```

Теперь координата `X` начальной точки равна `15`. Подробные правила изменяемости мы уже рассматривали в статье о структурах; передачу и копирование составных значений изучим отдельно.

Нажмите на поле, чтобы увидеть выражение доступа к нему.

```diagram cvis
diagram "Поля вложенных структур"
{
    control selected "Field": number { min = 0; max = 3; default = 0; visibleWhen = false; }
    val values = [10, 20, 30, 40];

    action choose0 "segment.Start.X" hidden { selected = 0; }
    action choose1 "segment.Start.Y" hidden { selected = 1; }
    action choose2 "segment.End.X" hidden { selected = 2; }
    action choose3 "segment.End.Y" hidden { selected = 3; }

    column
    {
        width = 660;
        gap = 12;
        text "segment: Segment";
        row
        {
            gap = 0;
            text { text = "Start: Point"; width = 208; style = { padding = 4; }; }
            text { text = "End: Point"; width = 208; style = { padding = 4; }; }
        }
        cells
        {
            children = values.map((item, i) => { kind = "node"; id = concat("field-", i); title = at(["X","Y","X","Y"], i); code = formatNumber(item); width = 104; height = 54; tone = i == selected ? "success" : "neutral"; action = concat("choose", i); style = { padding = 6; }; });
        }
        column
        {
            children = [at([{ kind = "code"; language = "cvolo"; lineNumbers = false; code = "val value = segment.Start.X; // 10"; width = 440; style = { fontSize = 14; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "val value = segment.Start.Y; // 20"; width = 440; style = { fontSize = 14; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "val value = segment.End.X; // 30"; width = 440; style = { fontSize = 14; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "val value = segment.End.Y; // 40"; width = 440; style = { fontSize = 14; }; }], selected)];
        }
    }
}
```

## Перечисления и объединения как поля структуры

Поле структуры может иметь тип `enum` или `union`. Например, мы можем описать ячейку таблицы, у которой есть положение, содержимое и оформление.

```cvolo
enum CellStyle
{
    Normal,
    Highlighted
}

union CellValue
{
    int Number;
    string Text;
    void Empty;
}

struct Cell
{
    Point Position;
    CellValue Content;
    CellStyle Style;
}
```

В структуре `Cell` три поля разных пользовательских типов:

- `Position` хранит положение ячейки с помощью `Point`;
- `Content` хранит один из вариантов объединения `CellValue`;
- `Style` хранит значение перечисления `CellStyle`.

Создадим экземпляр `Cell`. Для полей `Position` и `Content` используем сокращённую запись, поскольку их типы уже известны из объявления структуры. Во второй вкладке покажем полную запись:

```cvolo tab="Сокращённая запись"
var cell = Cell
{
    Position = (X: 2, Y: 3),
    Content = (Text: "Привет"),
    Style = CellStyle.Highlighted
};
```

```cvolo tab="Полная запись"
var cell = Cell
{
    Position = Point
    {
        X = 2,
        Y = 3
    },
    Content = CellValue
    {
        Text = "Привет"
    },
    Style = CellStyle.Highlighted
};
```

В сокращённой записи компилятор определяет `Point` по полю `Position`, а `CellValue` - по полю `Content`. Запись `(Text: "Привет")` выбирает ровно один вариант объединения и устанавливает его содержимое. Для пустой ячейки можно аналогично указать `Content = (Empty: void)`.

В обоих примерах у структуры `Cell` **есть все три поля одновременно**, но в поле `Content` активен только один вариант объединения - `Text`.

Правила работы вложенных типов не меняются: к координатам обращаются через точку, значение перечисления сравнивают с его вариантами, а содержимое объединения проверяют через `is` или `switch`.

Подробнее о вариантах рассказано в [разделе 4.2 «Перечисления»](4-2-enum.md) и [разделе 4.3 «Объединения»](4-3-union.md).

## Структура внутри варианта объединения

Композиция работает и в обратную сторону: вариант `union` может содержать структуру.

Например, положение объекта можно указать либо координатами, либо номером точки в заранее известном списке:

```cvolo
union Location
{
    Point Coordinates;
    int Index;
}
```

Создадим значение с вариантом `Coordinates`. Тип содержимого варианта известен из объявления `Location`, поэтому здесь тоже можно использовать короткую запись:

```cvolo tab="Сокращённая запись"
var location = Location
{
    Coordinates = (X: 5, Y: 10)
};
```

```cvolo tab="Полная запись"
var location = Location
{
    Coordinates = Point
    {
        X = 5,
        Y = 10
    }
};
```

Чтобы получить координаты, сначала проверим активный вариант:

```cvolo
if (location is Coordinates point)
{
    int x = point.X;
    int y = point.Y;
}
```

Внутри блока `point` имеет тип `Point`, поэтому его поля доступны обычным способом. Если активен `Index`, условие не выполнится. Сам список точек находится вне `Location`: объединение хранит только номер выбранной точки, а не массив.

> **Важно:** Для композиции не нужно объявлять один тип внутри другого. Обычно каждый тип описывают отдельно и используют как часть другого, когда он представляет самостоятельную часть данных. Например, `Point` один раз описывает координаты, а `Segment` и `Cell` хранят точки в своих полях вместо повторного объявления `X` и `Y`.

## Что дальше

В следующей статье рассмотрим [4.5 «Обобщённые типы»](4-5-generics.md).
