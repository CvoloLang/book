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


```diagram
{
  "title": "Logical shape and physical representation",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Variant",
      "default": "0",
      "options": [
        {
          "label": "Matches",
          "value": "0"
        },
        {
          "label": "Reordered",
          "value": "1"
        },
        {
          "label": "Wrong type",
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
            "text": "X, Y, Z, Color match",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Teaching layout",
            "text": "X@0 · Y@4 · Z@8 · Color@12 · size=16",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Predicates",
            "text": "Size and Color offset pass",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "IVertex",
            "text": "Same fields and types",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Teaching layout",
            "text": "Color@0 · X@4 · Y@8 · Z@12 · size=16",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Predicates",
            "text": "Color offset fails",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "IVertex",
            "text": "Color has another type",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Layout",
            "text": "Equal size cannot repair the contract",
            "tone": "neutral",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Even passing both checks does not prove GPU/FFI compatibility. All offsets, sizes, stride, alignment, endian, color format, API convention and buffer lifetime matter. CopyType also does not imply bitwise copying or safe deserialization. An arbitrary user boolean cannot authorize unsafe operations.

See [guarantees](../01-new-era/06-guarantees.md).

**Related INCs:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md).
