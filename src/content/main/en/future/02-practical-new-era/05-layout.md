# 5. Representation Contracts for GPU and FFI

> **Future concept (0.0.22).** This is a design scenario, not a working program. Syntax from design INCs and new educational combinations are prospective; figures model semantics rather than execute the compiler.

A structural contract allows an algorithm to access coordinates and color, but a device or native library cares about bytes. A matching field name does not prove a matching format.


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

IVertex and Vertex are educational definitions for the Upload signature in the INC. Exact where predicate syntax remains open. Assuming four-byte float/uint and sequential placement, the shown Vertex has illustrative offsets 0, 4, 8, 12 and size 16. This is a chosen teaching model, not verified Cvolo layout on every target.


```diagram cvis
diagram "Logical shape and physical representation"
{
    control scenario "Variant": tabs
    {
        default = "match";
        options = [{ label = "Matches"; value = "match"; }, { label = "Reordered"; value = "reorder"; }, { label = "Wrong type"; value = "wrong"; }];
    }

    column
    {
        gap = 16;

        memoryLayout expected
        {
            title = "Required example layout";
            scale = 28;
            segments = [{ id = "x"; name = "X"; bytes = 4; tone = "read"; link = "x"; }, { id = "y"; name = "Y"; bytes = 4; tone = "read"; link = "y"; }, { id = "z"; name = "Z"; bytes = 4; tone = "read"; link = "z"; }, { id = "color"; name = "Color"; bytes = 4; tone = "owner"; link = "color"; }];
        }

        memoryLayout actual
        {
            title = "Candidate example layout";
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

        text "Passing these checks is necessary for this example, not sufficient proof of the external ABI.";
    }
}
```

Even passing both checks does not prove GPU/FFI compatibility. All offsets, sizes, stride, alignment, endian, color format, API convention and buffer lifetime matter. CopyType also does not imply bitwise copying or safe deserialization. An arbitrary user boolean cannot authorize unsafe operations.

See [guarantees](../01-new-era/06-guarantees.md).

**Related INCs:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md).
