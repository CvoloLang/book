# 3.6 Биты и управление памятью

## Представление байта


```diagram cvis
diagram "Представление байта"
{
    control byte "Биты": bits
    {
        count = 8;
        default = 45;
    }

    column
    {
        gap = 15;
        children = [
            mask(byte, "layout"),
            { kind = "row"; gap = 12; children = [
                { kind = "metric"; title = "Unsigned"; code = formatNumber(mask(byte, "unsigned")); width = 180; style = { valueSize = 24; }; },
                { kind = "metric"; title = "Signed"; code = formatNumber(mask(byte, "signed")); width = 180; style = { valueSize = 24; }; },
                { kind = "metric"; title = "Hex"; code = mask(byte, "hex"); width = 180; style = { valueSize = 24; }; }
            ]; },
            { kind = "node"; code = mask(byte, "binary"); width = 600; },
            { kind = "text"; text = "Знаковая интерпретация использует дополнительный код. Нажимай на биты."; }
        ];
    }
}
```

Контрол `bits` поддерживает 1–16 бит. `mask(control, projection)` предоставляет `unsigned`, `signed`, `hex`, `binary` и `layout`. Числовое состояние сохраняется при экспорте.

## Аллокатор

```diagram cvis
diagram "Аллокатор фиксированных блоков"
{
    control heap "Блоки по 16 байт": blocks
    {
        count = 8;
        blockBytes = 16;
        default = 37;
    }

    column
    {
        gap = 15;
        children = [
            mask(heap, "layout"),
            { kind = "row"; gap = 12; children = [
                { kind = "metric"; title = "Capacity"; code = concat(formatNumber(mask(heap, "capacity")), " B"); width = 180; style = { valueSize = 24; }; },
                { kind = "metric"; title = "Used"; code = concat(formatNumber(mask(heap, "used")), " B"); width = 180; style = { valueSize = 24; }; },
                { kind = "metric"; title = "Free"; code = concat(formatNumber(mask(heap, "free")), " B"); width = 180; style = { valueSize = 24; }; }
            ]; },
            { kind = "text"; text = "Учебная модель. Выделяется первый свободный блок; можно освободить конкретный занятый блок."; }
        ];
    }
}
```

Контрол `blocks` поддерживает 1–24 блока по `blockBytes` байт. Нажатие на занятый блок освобождает его. Проекции `used`, `free`, `capacity` возвращают число байт. Это модель пула блоков фиксированной длины, не реализация системного аллокатора Cvolo.

## Вертикальная память

`orientation: "vertical"` располагает сегменты сверху вниз, сохраняя пропорции. Горизонтальное направление используется по умолчанию. Для `bar` вертикальное заполнение идёт снизу вверх.

```diagram cvis
diagram "Размещение полей в памяти"
{
    control orientation "Направление": tabs
    {
        options = [{ label = "Горизонтально"; value = "horizontal"; }, { label = "Вертикально"; value = "vertical"; }];
        default = "vertical";
    }

    column
    {
        memoryLayout layout
        {
            orientation = orientation;
            scale = 24;
            segments = [{ id = "tag"; name = "Tag"; bytes = 1; tone = "owner"; }, { id = "padding"; name = "Выравнивание"; bytes = 3; padding = true; }, { id = "value"; name = "Value"; bytes = 4; tone = "read"; }, { id = "next"; name = "Next"; bytes = 8; tone = "success"; }];
        }

        text "Смещения указаны в байтах. Направление не меняет порядок полей и размеры.";
    }
}
```
