# 3.6 Bits and memory management

## Byte representation


```diagram cvis
diagram "Byte representation"
{
    control byte "Bits": bits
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
            { kind = "text"; text = "Signed interpretation uses two's complement. Toggle the bits."; }
        ];
    }
}
```

The `bits` control supports 1–16 bits. `mask(control, projection)` provides `unsigned`, `signed`, `hex`, `binary` and `layout` projections. Numeric state is retained in exports.

## Allocator

```diagram cvis
diagram "Fixed-block allocator"
{
    control heap "16-byte blocks": blocks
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
            { kind = "text"; text = "Illustrative model. Allocate the first free block or release a particular occupied block."; }
        ];
    }
}
```

The `blocks` control supports 1–24 blocks of `blockBytes` bytes. Click an occupied block to release it. The `used`, `free`, `capacity` projections return byte counts. This is a fixed-size block-pool model, not the Cvolo system allocator.

## Vertical memory

`orientation: "vertical"` lays out segments from top to bottom, preserving byte proportions. Horizontal is the default. A vertical `bar` fills from bottom to top.

```diagram cvis
diagram "Field memory layout"
{
    control orientation "Orientation": tabs
    {
        options = [{ label = "Horizontal"; value = "horizontal"; }, { label = "Vertical"; value = "vertical"; }];
        default = "vertical";
    }

    column
    {
        memoryLayout layout
        {
            orientation = orientation;
            scale = 24;
            segments = [{ id = "tag"; name = "Tag"; bytes = 1; tone = "owner"; }, { id = "padding"; name = "Padding"; bytes = 3; padding = true; }, { id = "value"; name = "Value"; bytes = 4; tone = "read"; }, { id = "next"; name = "Next"; bytes = 8; tone = "success"; }];
        }

        text "Offsets are in bytes. Orientation does not change field order or sizes.";
    }
}
```
