# 11.4 Unsafe Unions

In [Section 4.3, "Unions"](../04-types/4-3-union.md), we used `union` to represent a value that can occupy one of several states. An ordinary union stores information about its selected variant, allowing the compiler to check whether access to its contents is valid.

Low-level interfaces present a different problem: several fields must describe the same memory region, while the interpretation of that region is determined by an external protocol. For example, a hardware message field might contain an integer code or a floating-point value, with its format determined separately from the message itself.

Cvolo provides unsafe unions (`unsafe union`) for this representation. They correspond to the raw union model used when interoperating with C.

## Declaring an unsafe union

Consider a union that interprets 32 bits as either an integer or a floating-point number:

```cvolo
unsafe union SampleBits
{
    int Integer;
    float Floating;
}
```

The `unsafe` keyword applies to the type declaration. `Integer` and `Floating` are not independent values: they describe overlapping memory regions.

An ordinary structure with the same fields must allocate space for both values. An unsafe union instead stores one region whose size and alignment are sufficient for any of its fields.

For this type on a conventional platform where `int` and `float` each occupy four bytes, the layout is illustrated below:

```diagram
{
  "title": "Structure and unsafe union",
  "width": 700,
  "controls": [
    {
      "kind": "tabs",
      "id": "field",
      "label": "Field",
      "options": [
        {
          "label": "Integer",
          "value": 0
        },
        {
          "label": "Floating",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "caption": {
    "$switch": "field",
    "cases": {
      "0": "Integer: offset 0 in both types. Union fields overlap.",
      "1": "Floating: offset 4 in the struct, 0 in the union. The same four bytes are highlighted."
    }
  },
  "body": {
    "kind": "column",
    "gap": 25,
    "children": [
      {
        "kind": "memory-layout",
        "id": "struct",
        "title": "struct · 8 bytes",
        "scale": 44,
        "segments": [
          {
            "id": "integer",
            "name": "Integer",
            "bytes": 4,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "owner",
                "1": "neutral"
              }
            }
          },
          {
            "id": "floating",
            "name": "Floating",
            "bytes": 4,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "neutral",
                "1": "owner"
              }
            }
          }
        ]
      },
      {
        "kind": "memory-layout",
        "id": "union",
        "title": "unsafe union · 4 bytes",
        "scale": 44,
        "segments": [
          {
            "id": "shared",
            "name": {
              "$switch": "field",
              "cases": {
                "0": "Integer",
                "1": "Floating"
              }
            },
            "bytes": 4,
            "tone": "owner"
          }
        ]
      },
      {
        "kind": "row",
        "gap": 36,
        "children": [
          {
            "kind": "node",
            "id": "offset",
            "title": "Field offset in struct",
            "width": 240,
            "code": {
              "$switch": "field",
              "cases": {
                "0": "0",
                "1": "4"
              }
            }
          },
          {
            "kind": "node",
            "id": "unionoffset",
            "title": "Field offset in union",
            "width": 240,
            "code": "0"
          }
        ]
      }
    ]
  }
}
```

An `unsafe union` has no hidden discriminant identifying the field selected during a write. All fields begin at offset zero.

## Initialization and reading the representation

Suppose a binary message provides the integer `0x3F800000`. If the message contains an IEEE 754 binary32 value, that bit pattern represents `1.0`.

```cvolo
using System;

unsafe union SampleBits
{
    int Integer;
    float Floating;
}

int main()
{
    unsafe
    {
        val bits = SampleBits { Integer = 0x3F800000 };
        val value = bits.Floating;

        if (value == 1.0f)
        {
            Console.WriteLine("Value is 1.0");
        }
    }

    return 0;
}
```

```output
Value is 1.0
```

The initializer `SampleBits { Integer = ... }` writes the integer representation into the union's memory. Accessing `bits.Floating` reads that same region as a `float`.

This is not a numeric conversion. The expression `(float)0x3F800000` would convert the integer's numeric value to a floating-point number. Reading another union field instead interprets the stored bits differently.

The example assumes compatible `int` and `float` representations on the target platform. When decoding external data, also account for byte order, field size, and numeric format. The union itself does not convert network byte order.

## Modifying overlapping fields

Writing one field affects the representation of the others. For example, consider a 32-bit word that a protocol gives two different names depending on the message type:

```cvolo
using System;

unsafe union MessageValue
{
    int Code;
    int Sequence;
}

int main()
{
    unsafe
    {
        var value = MessageValue { Code = 42 };
        Console.WriteLine(value.Sequence);

        value.Sequence = 7;
        Console.WriteLine(value.Code);
    }

    return 0;
}
```

```output
42
7
```

Both fields have type `int` and occupy the same region. Assigning `value.Sequence = 7` modifies the same bytes used to read `value.Code`.

This example isolates the overlap property. If two fields must simultaneously store independent code and message number values, use `struct` rather than `unsafe union`.

## Size and alignment

Different union fields may have different sizes. The size of a raw union is determined from the sizes and alignment requirements of its fields. It does not include an ordinary union's discriminant.

```cvolo
using System;

unsafe union Payload
{
    byte ByteValue;
    int Integer;
    double Floating;
}

int main()
{
    Console.WriteLine(sizeof<Payload>());
    Console.WriteLine(alignof<Payload>());

    return 0;
}
```

For a typical 64-bit target with eight-byte `double` size and alignment, the expected result is:

```output
8
8
```

Obtain actual values with `sizeof` and `alignof` rather than assuming them from source text. This is particularly important when exchanging data with an external library using its own ABI and structure packing rules.

Writing `ByteValue` does not imply that all eight bytes acquire a meaningful `double` representation. Reading a wider field requires considering the state of the entire region being read. Do not use overlapping fields to read uninitialized bytes.

## Differences from ordinary `union`

An unsafe union does not support active-variant checking because its representation lacks that information. For example, the following construct is invalid:

```cvolo
unsafe union Value
{
    int Integer;
    float Floating;
}

int main()
{
    unsafe
    {
        Value value = Value { Integer = 1 };

        if (value is Integer) // Error: an unsafe union has no variant tag.
        {
            return 1;
        }
    }

    return 0;
}
```

Wrapping `is` in `unsafe` does not change the type's representation. Ordinary union variant matching does not apply here.

Reading raw union fields requires an unsafe context. For example, declaring `float value = bits.Floating;` in a safe function outside an `unsafe` block is not permitted, even if the underlying bytes were written previously.

| Property | `union` | `unsafe union` |
| --- | --- | --- |
| Active variant information | Yes | No |
| Variant matching | `is`, `switch` | Unsupported |
| Reading through dot notation | Only with a proven active variant | In `unsafe`, without tag checking |
| Data representation | Tag and payload, with possible optimizations | Overlapping fields |
| Payload-free variants (`void`) | Supported | Unsupported |
| Generic types | Supported | Unsupported in the current version |
| Purpose | Safe state modeling | Low-level memory representation |

## Field type restrictions

The compiler checks field suitability for native representation. In particular, the type cannot be empty or contain a `void` variant. Generic unsafe unions are not supported.

Raw unions are not intended to store resources requiring automatic destruction. The following type is invalid:

```cvolo
struct Resource
{
    int Handle;
}

extension Resource
{
    ~Resource()
    {
    }
}

unsafe union Value
{
    Resource ResourceValue; // Error: field with a managed lifecycle.
    int Integer;
}
```

With overlapping fields, the union's state alone cannot identify which resource exists in memory or which destructor should run. Cvolo therefore does not permit arbitrary resource-owning types in native raw representations.

The restrictions apply to nested types too. A structure stored by value in a raw union must not have a destructor, and its fields must recursively satisfy C ABI representability requirements. In release 0.0.21-alpha, `[SequentialLayout]` is neither required nor supported: field order is determined by declaration order. In the `develop/0.0.21` branch (243d157), the attribute is required on all structures stored by value inside a raw union, including nested by-value fields. A safe delegate or another unsuitable field inside an array does not become acceptable merely because that array is nested in an `unsafe union`. Chapter 12 examines these requirements in greater detail.

## When to use an unsafe union

If the application defines the data format itself, ordinary `union` generally provides a more suitable model. For example, network packet state or a message parsing result can be stored as a safe union with explicitly distinguishable variants.

`unsafe union` is appropriate when field overlap is part of a specific memory format: a binary interface, a compatible native type, or a low-level representation. Do not use it merely to eliminate the tag from an ordinary data model.

If an external message stores a separate format code, check that code before reading the corresponding raw union field. The result can be converted to an ordinary Cvolo union so the rest of the program need not work with an unspecified interpretation.

## What's next

[Section 11.5, "The unbound Mode"](11-5-unbound.md) examines an intermediate safety mode for managing connections between existing values without switching to raw pointers.
