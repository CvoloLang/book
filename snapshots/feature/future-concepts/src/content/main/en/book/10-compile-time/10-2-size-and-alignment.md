# 10.2 Type Size and Alignment

When working with low-level data, it is important to know how much memory is required to store a value. For example, a game system may contain tens of thousands of compact object state records. Even a few extra bytes in each record can noticeably affect total memory use.

The size of a structure cannot always be determined by simply adding the sizes of its fields. The compiler accounts for alignment requirements and may insert padding between fields and at the end of the structure. Field order affects the amount of padding.

Two compile-time operators provide these properties: `sizeof<T>()` and `alignof<T>()`.

## Type size: `sizeof`

`sizeof<T>()` returns the size of the stored representation of type `T` in bytes. It is a language operator, although its syntax resembles a generic function call.

For example, to estimate the memory required by a movement system, define a coordinate structure:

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

The two `int` coordinates occupy four bytes each. `Point` occupies eight bytes, and an array of a thousand such values occupies eight thousand bytes.

There is no need to create the array to evaluate `sizeof<Point[1000]>()`. The compiler only needs the type and its layout properties. The operator allocates no memory, calls no constructor, and accesses no data from an existing instance.

The result type of `sizeof` is `nuint`, an unsigned native-sized integer whose width depends on the target platform. Therefore, type inference can be used for a variable storing the result:

```cvolo tab="Inferred type"
val size = sizeof<Point>();
```

```cvolo tab="Explicit type"
nuint size = sizeof<Point>();
```

## Alignment: `alignof`

**Alignment** specifies a requirement for the starting address of a value. For example, a four-byte alignment requires an address divisible by four. This does not mean the value occupies exactly four bytes: size and alignment are different properties.

`alignof<T>()` returns a type's required alignment in bytes. Its result type is `nuint`, just like `sizeof`.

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

These values correspond to the usual target platform of the current Cvolo tests. `Point` occupies eight bytes but requires only four-byte alignment at its starting address.

## Padding in a structure's representation

Consider an event record containing a small event code, an integer object identifier, and a flags byte.

```cvolo
struct EventRecord
{
    byte Kind;
    int ObjectId;
    byte Flags;
}
```

In release 0.0.21-alpha, fields are laid out in declaration order with natural alignment. The `[SequentialLayout]` attribute is not supported and is not required to preserve field order.

`Kind` occupies the first byte of the structure. `ObjectId` requires four-byte alignment, so it cannot be placed immediately after `Kind` at offset `1`. The compiler leaves three bytes of padding. Another three bytes follow `Flags` so the next instance in an array is also correctly aligned.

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

The fields occupy six bytes of payload, but the complete structure representation occupies twelve bytes.

## Changing field order

A developer can reduce a structure's size by changing the declaration order of its fields. For example, placing fields with stricter alignment requirements before those with weaker requirements often reduces padding. The 0.0.21-alpha release compiler does not perform this reordering automatically.

Compare two types with the same fields declared in different orders:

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

On the platform used in the tests, the record with reordered fields occupies eight bytes. `ObjectId` is placed first, followed by the two byte fields:

```diagram
{
  "title": "Compare field layouts",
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
        "id": "original",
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
        "kind": "memory-layout",
        "id": "compact",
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
            "title": "Offset: original / compact",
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
            "title": "Field / padding size",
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

For an array of ten thousand records, the difference is 40,000 bytes. This saves memory but does not itself guarantee faster execution: performance also depends on data access patterns, processor characteristics, and code optimization.

When accessing `record.ObjectId`, the compiler uses the actual field layout. When changing field declaration order, consider the binary representation contract if data is passed to external code or stored as raw bytes. A named initializer allows fields to be addressed by name.

## Automatic layout in the development branch

**Only in `develop/0.0.21` (243d157).** This revision's layout planner considers a stable sort by descending field alignment and adopts the reordered layout only when it strictly reduces size. The `[SequentialLayout]` attribute preserves declaration order without disabling natural alignment.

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

On the platform under discussion, both types have the same fields, but automatic layout saves four bytes in the first structure. Generic types are planned for each concrete specialization. The 0.0.21-alpha release has no such mode; reduce its structure size by explicitly reordering fields as shown above.

Try changing field types, their order and the number of instances. The editor models natural alignment in declaration order; it does not run the compiler or simulate automatic layout in the development branch.

```diagram
{
  "title": "Memory playground",
  "width": 730,
  "caption": "Natural alignment model. Actual ABI and compiler rules may differ.",
  "controls": [
    {
      "kind": "fields",
      "id": "fields",
      "label": "Structure fields",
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
      "label": "Element count",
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
        "title": "One element",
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
        "title": "Padding across the array",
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

## Value size and owned resources

`sizeof` describes the type's own representation, including padding. It does not count all the memory a value may indirectly retain.

For example, an `int[]` slice contains information about the location and count of its elements. Its own representation does not equal the size of all elements of a dynamically allocated array. To estimate the element storage itself, use the element count and `sizeof<int>()`.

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

This calculates element storage size rather than allocating memory. It excludes allocator metadata and other overhead. The example assumes the product fits in `nuint`; arbitrary input requires overflow checks.

## Use in generic code

Layout operators are also available for generic function parameters. The concrete size is determined after type substitution:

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

These queries are language features, not dependencies on `System`. The `System` namespace is used here only for console output. Compiler tests separately verify that the operators are available in `--freestanding` mode.

## What's next

Size and alignment describe the whole value. [Section 10.3, "Field Offsets"](10-3-field-offsets.md) examines `offsetof`, which obtains the actual location of an individual field within a type's representation.
