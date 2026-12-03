# 10.3 Field Offsets

A structure's size tells us how much memory is needed to store an instance. But layout analysis sometimes also requires knowing the position of a particular field. For example, an engine developer may need to verify the internal layout of a record passed between subsystems or compare layouts before and after modifying a structure.

An **offset** is the distance in bytes from the beginning of a value's representation to the beginning of a particular field. Cvolo provides the `offsetof` operator to obtain it.

## Obtaining an offset

In [Section 10.2, "Type Size and Alignment"](10-2-size-and-alignment.md), we examined a game event record and two versions of its layout. First use the original version with a byte field before the integer field:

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

The expression `offsetof<EventRecord>(ObjectId)` has two parts:

- The angle brackets specify the type whose layout is being examined.
- The parentheses specify a field name of that type, not its value.

The result has type `nuint`. The operator is evaluated at compile time. No `EventRecord` instance needs to be created to obtain an offset.

Here `Kind` is at the start of the structure. It is followed by three padding bytes, so `ObjectId` starts at offset `4`. `ObjectId` occupies four bytes, and `Flags` begins at offset `8`.

```diagram
{
  "title": "Field offsets and alignment",
  "width": 720,
  "controls": [
    {
      "kind": "tabs",
      "id": "field",
      "label": "Highlight",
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
          "label": "Padding",
          "value": 3
        }
      ],
      "default": 0
    }
  ],
  "caption": "Offsets are relative to the start of the instance. Selecting a field does not change its size.",
  "body": {
    "kind": "column",
    "gap": 24,
    "children": [
      {
        "kind": "memory-layout",
        "id": "layout",
        "title": "Original layout · 12 bytes",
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
            "name": "Padding",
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
            "name": "Padding",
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
            "title": "Byte offset",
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
            "title": "Field / padding size",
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

The offsets in the diagram are byte positions relative to the start of the instance. For example, `offsetof<EventRecord>(ObjectId)` returns `4`, not `1`, even though `ObjectId` is the second declared field.

## Offsets after changing field order

A field's offset depends on declaration order and alignment requirements. Change the declaration order by placing `ObjectId` first.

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

These results correspond to the current layout algorithm and the compiler tests' target platform. `ObjectId` is now physically first, followed by `Kind` and `Flags`:

```diagram
{
  "title": "Field offsets and alignment",
  "width": 720,
  "controls": [
    {
      "kind": "tabs",
      "id": "field",
      "label": "Highlight",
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
          "label": "Padding",
          "value": 3
        }
      ],
      "default": 0
    }
  ],
  "caption": "Offsets are relative to the start of the instance. Selecting a field does not change its size.",
  "body": {
    "kind": "column",
    "gap": 24,
    "children": [
      {
        "kind": "memory-layout",
        "id": "layout",
        "title": "Compact layout · 8 bytes",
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
            "name": "Padding",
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
            "title": "Byte offset",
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
            "title": "Field / padding size",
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

| Field | Compact layout | Original layout |
| --- | ---: | ---: |
| `Kind` | 4 | 0 |
| `ObjectId` | 0 | 4 |
| `Flags` | 5 | 8 |
| Total size | 8 | 12 |

`offsetof` uses the type's actual layout rather than simply adding field sizes in source order. Ordinary access through `record.ObjectId` also uses the actual offset. Consequently, ordinary field access by name remains correct after changing declaration order.

> **Important:** Field declaration order alone does not guarantee the same representation on every architecture. Alignment and the sizes of native types may depend on the target platform.

> **Version difference:** in `develop/0.0.21` (243d157), the compiler can reorder fields automatically to reduce size. Leaving the original `EventRecord` declaration unannotated yields the compact offsets in the table. To retain the original offsets 0, 4, and 8, put `[SequentialLayout]` before the structure declaration. In release 0.0.21-alpha, declaration order directly determines field order. In both versions, `offsetof` reports the actual layout.

Choose a field order and select a declaration or its memory segment to inspect the correspondence. This models offsets under natural alignment.

```diagram
{
  "title": "Field layout",
  "width": 720,
  "caption": "Natural alignment model. Select a declaration or a memory segment.",
  "controls": [
    {
      "kind": "tabs",
      "id": "layout",
      "label": "Field order",
      "options": [
        {
          "label": "Original",
          "value": "original"
        },
        {
          "label": "Optimized",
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
        "description": "One-byte identifier.",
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
        "description": "Integer with alignment 4.",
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
        "description": "One-byte flags.",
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
        "title": "Physical layout",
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
                "description": "One-byte identifier.",
                "link": "kind"
              },
              {
                "id": "internal",
                "name": "Padding",
                "bytes": 3,
                "tone": "neutral",
                "description": "Aligns Value.",
                "padding": true
              },
              {
                "id": "value",
                "name": "Value",
                "bytes": 4,
                "tone": "success",
                "description": "Integer with alignment 4.",
                "link": "value"
              },
              {
                "id": "flags",
                "name": "Flags",
                "bytes": 1,
                "tone": "write",
                "description": "One-byte flags.",
                "link": "flags"
              },
              {
                "id": "tail",
                "name": "Padding",
                "bytes": 3,
                "tone": "neutral",
                "description": "Rounds the structure size.",
                "padding": true
              }
            ],
            "optimized": [
              {
                "id": "value",
                "name": "Value",
                "bytes": 4,
                "tone": "success",
                "description": "Integer with alignment 4.",
                "link": "value"
              },
              {
                "id": "kind",
                "name": "Kind",
                "bytes": 1,
                "tone": "read",
                "description": "One-byte identifier.",
                "link": "kind"
              },
              {
                "id": "flags",
                "name": "Flags",
                "bytes": 1,
                "tone": "write",
                "description": "One-byte flags.",
                "link": "flags"
              },
              {
                "id": "tail",
                "name": "Padding",
                "bytes": 2,
                "tone": "neutral",
                "description": "Rounds the structure size.",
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

## Nested structures

Offsets can be obtained not only for top-level fields but also for nested fields stored directly inside a structure.

For example, define a message header separately and then include it in a network event record. To illustrate how offsets are added, declare the fields of both types in the following order:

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

`Header` occupies eight bytes and has four-byte alignment. In `Packet` it begins at offset `4`. Within `Header` itself, `Length` also begins at offset `4`. Thus `Length` is at offset `8` relative to the beginning of `Packet`.

```diagram
{
  "title": "Nested field offset",
  "width": 720,
  "controls": [
    {
      "kind": "tabs",
      "id": "field",
      "label": "Relative to",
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
      "0": "Header starts at 4, Length within Header at 4: total offset 8.",
      "1": "Within Header, Length has offset 4."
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
            "name": "Kind + Padding",
            "bytes": 4,
            "tone": "neutral"
          },
          {
            "id": "version",
            "name": "Version + Padding",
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
            "name": "Version + Padding",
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
        "title": "Length offset",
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

The path `Header.Length` in the `offsetof` argument describes a sequence of nested stored fields. The operator does not read data from an existing header or obtain an instance's address. The compiler calculates the field position from the layouts of both types.

This is useful for analyzing complex composite data because a change to the nested type automatically changes the calculated result.

## Operator restrictions

`offsetof` works with stored structure fields. It does not calculate offsets for methods, associated functions, or arbitrary expressions. For example, accessing a nonexistent field is invalid:

```cvolo
val offset = offsetof<Packet>(Missing); // Error: the field does not exist.
```

A nested field path also cannot be treated as an arbitrary sequence of reference traversals. An offset describes a position within the specified type's representation, not an arbitrary arrangement of objects in memory.

In [Section 4.3, "Unions"](../04-types/4-3-union.md), we examined safe unions with an active variant. `offsetof` does not support a variant of such a union: the language does not expose a stable physical variant offset through this operator.

```cvolo
union InputValue
{
    int Number;
    float Axis;
}

int main()
{
    val offset = offsetof<InputValue>(Number); // Compilation error.
    return 0;
}
```

This restriction does not prohibit ordinary safe access to the active variant's payload. It merely separates logical union operations from their internal representation. Unsafe unions are discussed in Chapter 11.

## Offsets and storage formats

Layout operators are useful for inspecting internal data representation, but `offsetof` and field declaration order alone do not define a portable file or network format. For example, `Packet` may contain alignment padding, and integer byte order depends on architecture.

If a protocol requires writing one version byte followed by a four-byte length without padding, define the serialization format separately. Do not assume that sequential field placement automatically provides that format.

Use field names for ordinary structure access. Use `offsetof` when an algorithm actually depends on physical layout or that layout needs to be verified.

## What's next

[Section 10.4, "Names and Type Information"](10-4-nameof-and-typeof.md) introduces `nameof` and `typeof`, which provide other information known to the compiler: declaration names and type metadata.
