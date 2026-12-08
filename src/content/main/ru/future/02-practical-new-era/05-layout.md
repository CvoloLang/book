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


```diagram cvis
diagram "Логическая форма и физическое представление"
{
    control scenario "Вариант": tabs
    {
        default = "match";
        options = [{ label = "Совпадает"; value = "match"; }, { label = "Переставлено"; value = "reorder"; }, { label = "Другой тип"; value = "wrong"; }];
    }

    column
    {
        gap = 16;

        memoryLayout expected
        {
            title = "Требуемый учебный layout";
            scale = 28;
            segments = [{ id = "x"; name = "X"; bytes = 4; tone = "read"; link = "x"; }, { id = "y"; name = "Y"; bytes = 4; tone = "read"; link = "y"; }, { id = "z"; name = "Z"; bytes = 4; tone = "read"; link = "z"; }, { id = "color"; name = "Color"; bytes = 4; tone = "owner"; link = "color"; }];
        }

        memoryLayout actual
        {
            title = "Layout учебного кандидата";
            scale = 28;
            segments = scenario == "reorder" ? [{ id = "color"; name = "Color"; bytes = 4; tone = "error"; link = "color"; }, { id = "x"; name = "X"; bytes = 4; tone = "read"; link = "x"; }, { id = "y"; name = "Y"; bytes = 4; tone = "read"; link = "y"; }, { id = "z"; name = "Z"; bytes = 4; tone = "read"; link = "z"; }] : [{ id = "x"; name = "X"; bytes = 4; tone = "read"; link = "x"; }, { id = "y"; name = "Y"; bytes = 4; tone = "read"; link = "y"; }, { id = "z"; name = "Z"; bytes = 4; tone = "read"; link = "z"; }, { id = "color"; name = scenario == "wrong" ? "Color: float" : "Color"; bytes = 4; tone = scenario == "wrong" ? "error" : "owner"; link = "color"; }];
        }

        row
        {
            gap = 8;
            children = [
                { kind = "node"; title = "IVertex"; text = scenario == "wrong" ? "Color != uint" : "OK"; tone = scenario == "wrong" ? "error" : "success"; width = 150; },
                { kind = "node"; title = "sizeof"; text = "16 == 16"; tone = "success"; width = 150; },
                { kind = "node"; title = "offsetof(Color)"; text = scenario == "reorder" ? "0 != 12" : "12 == 12"; tone = scenario == "reorder" ? "error" : "success"; width = 150; }
            ];
        }

        text "Прохождение этих проверок необходимо для примера, но недостаточно для доказательства внешнего ABI.";
    }
}
```

Даже положительный результат обеих проверок не доказывает готовность к GPU/FFI. Требуются все offsets, размеры, stride, alignment, endian, формат цвета, соглашение API и lifetime буфера. CopyType тоже не означает bitwise-copy или безопасную десериализацию. Произвольный пользовательский bool не предоставляет право выполнять небезопасную операцию.

См. [гарантии](../01-new-era/06-guarantees.md).

**Связанные INC:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md).
