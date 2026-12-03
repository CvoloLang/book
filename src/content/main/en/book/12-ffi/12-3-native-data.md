# 12.3 Passing Data Between Cvolo and C

External functions often work with coordinates, arrays, resource descriptions, and other composite data rather than individual numbers. Passing these values requires agreement on both binary representation and memory access rules.

This section continues with a small native game-logic library. The C examples can be compiled into object files using the instructions in [Section 12.6, "Linking Native Libraries"](12-6-native-libraries.md).

## Passing a structure by value

An operation that moves a point in two-dimensional space receives a point and displacement, then returns new coordinates. In C, define it as follows:

```c
#include <stdint.h>

struct point
{
    int32_t x;
    int32_t y;
};

struct point game_translate(struct point position, int32_t dx, int32_t dy)
{
    position.x += dx;
    position.y += dy;
    return position;
}
```

Use coordinates and displacements whose sums fit in `int32_t`. On the Cvolo side, declare a structure with the same fields in the same order. The example targets a supported 64-bit platform: two `int` fields form an eight-byte integer-class aggregate.

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

[LibraryImport("game", win: "./game.obj", linux: "./game.o", mac: "./game.o")]
extern "C"
{
    [ImportName("game_translate")]
    Point Translate(Point position, int dx, int dy);
}

int main()
{
    Point origin(X: 10, Y: 20);
    val position = Translate(origin, 5, -3);

    Console.WriteLine($"Origin: {origin.X}, {origin.Y}");
    Console.WriteLine($"Position: {position.X}, {position.Y}");

    return 0;
}
```

```output
Origin: 10, 20
Position: 15, 17
```

The function receives a `Point` value rather than a reference to the original variable. Changes to the local copy in C do not affect `origin`. The result is returned through the native ABI and becomes a new `Point` value.

Release 0.0.21-alpha preserves field declaration order with natural alignment. `[SequentialLayout]` is neither required nor supported. Verify that size, alignment, and offsets match the type on the C side.

**Development branch `develop/0.0.21` (243d157):** for C ABI compatibility, add `[SequentialLayout]` before `Point` and every other structure crossing the native boundary by value (including nested structures). To preserve the layout of `EventHeader` in the following example, annotate it too.

## Alignment and padding

Consider a game event record containing a one-byte code and an integer identifier:

```cvolo
struct EventHeader
{
    byte Kind;
    int Id;
}
```

The corresponding C declaration is:

```c
#include <stdint.h>

struct event_header
{
    uint8_t kind;
    int32_t id;
};
```

On a typical supported platform, `int` requires four-byte alignment. The compiler leaves three padding bytes after `Kind`, so `Id` begins at offset 4:

```diagram
{
  "title": "Matching Cvolo and C layout",
  "width": 650,
  "controls": [
    {
      "kind": "tabs",
      "id": "field",
      "label": "Highlight field",
      "options": [
        {
          "label": "Kind / kind",
          "value": 0
        },
        {
          "label": "Id / id",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "caption": {
    "$switch": "field",
    "cases": {
      "0": "Kind / kind: offset 0, size 1 byte. Followed by 3 padding bytes.",
      "1": "Id / id: offset 4, size 4 bytes. Both structures occupy 8 bytes."
    }
  },
  "body": {
    "kind": "column",
    "gap": 30,
    "children": [
      {
        "kind": "memory-layout",
        "id": "cvolo",
        "title": "Cvolo EventHeader",
        "scale": 44,
        "segments": [
          {
            "id": "kind",
            "name": "Kind",
            "bytes": 1,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "owner",
                "1": "neutral"
              }
            }
          },
          {
            "id": "pad",
            "name": "Padding",
            "bytes": 3,
            "tone": "neutral",
            "padding": true
          },
          {
            "id": "id",
            "name": "Id",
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
        "id": "c",
        "title": "C event_header",
        "scale": 44,
        "segments": [
          {
            "id": "ckind",
            "name": "kind",
            "bytes": 1,
            "tone": {
              "$switch": "field",
              "cases": {
                "0": "owner",
                "1": "neutral"
              }
            }
          },
          {
            "id": "cpad",
            "name": "Padding",
            "bytes": 3,
            "tone": "neutral",
            "padding": true
          },
          {
            "id": "cid",
            "name": "id",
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
      }
    ]
  }
}
```

The structure occupies eight bytes, not five. Field declaration order does not imply tightly packed storage without padding: natural alignment requirements still apply.

On the C side, check the size and field offset:

```c
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>

struct event_header
{
    uint8_t kind;
    int32_t id;
};

int main(void)
{
    printf("%zu\n", sizeof(struct event_header));
    printf("%zu\n", offsetof(struct event_header, id));
    return 0;
}
```

```output
8
4
```

On the Cvolo side, the size is checked with `sizeof<EventHeader>()`. If a structure contains another structure by value, the native ABI requirements for field order extend to that nested type too.

Do not use this representation as a universal file or network message format: byte order, padding, and ABI rules can depend on the target platform. Define a separate representation for interchange formats.

## Passing a buffer through a pointer

A fixed-size Cvolo array contains elements, but a C pointer itself does not contain their count. C APIs therefore often take a pointer to the start of the buffer and a separate length parameter.

For example, processing accumulated damage events can calculate the sum of their values:

```c
#include <stdint.h>

int32_t game_total_damage(const int32_t *values, int32_t count)
{
    int32_t total = 0;

    for (int32_t i = 0; i < count; ++i)
    {
        total += values[i];
    }

    return total;
}
```

The function's contract requires a nonnegative `count` and, when the count is positive, `values` must point to that many readable elements. The sum must fit in `int32_t`. The function does not retain the pointer after returning or release its memory.

On the Cvolo side:

```cvolo
using System;

[LibraryImport("damage", win: "./damage.obj", linux: "./damage.o", mac: "./damage.o")]
extern "C"
{
    [ImportName("game_total_damage")]
    int TotalDamage(int* values, int count);
}

int main()
{
    var int[3] damage = { 12, 8, 15 };
    var total = 0;

    unsafe
    {
        int* values = (int*)&damage;
        total = TotalDamage(values, 3);
    }

    Console.WriteLine(total);
    return 0;
}
```

```output
35
```

Inside `unsafe`, obtain the array address and convert it to a pointer to the first element. The native function receives the address of existing data; the array is not copied.

The C declaration's `const` means that the function must not modify elements through this pointer. Cvolo's `int*` does not encode that obligation. It remains part of the contract with the external library.

> **Important:** The compiler cannot establish that the supplied count matches the buffer's actual size or that external code honors its promise not to retain the address. An `unsafe` block does not remove these obligations.

## Modifying data through an external function

A native API can accept a pointer to a mutable value. For example, a function applies healing to current health without exceeding the specified maximum:

```c
#include <stdint.h>

void game_heal(int32_t *health, int32_t amount, int32_t maximum)
{
    if (*health < 0 || *health > maximum || amount < 0)
    {
        return;
    }

    int32_t available = maximum - *health;
    *health += amount < available ? amount : available;
}
```

The pointer must be valid and writable. In Cvolo, create a mutable local value and pass its address:

```cvolo
using System;

[LibraryImport("healing", win: "./healing.obj", linux: "./healing.o", mac: "./healing.o")]
extern "C"
{
    [ImportName("game_heal")]
    void Heal(int* health, int amount, int maximum);
}

int main()
{
    var health = 70;

    unsafe
    {
        int* address = &health;
        Heal(address, 50, 100);
    }

    Console.WriteLine(health);
    return 0;
}
```

```output
100
```

Unlike the preceding example of passing `Point` by value, the external function modifies the original value here. The call must complete before the lifetime of `health` ends, and external code must not retain its address for later access.

## Memory ownership at the FFI boundary

When interoperating with C, answer three questions separately:

- Who allocated the memory?
- Until when may it be accessed?
- Who must release it, and by what mechanism?

| External API contract | Caller's responsibility |
| --- | --- |
| Buffer supplied only during a call | Keep it valid until the function returns |
| Library retains a pointer | Keep memory valid until the API-defined end of use |
| Library returns a borrowed pointer | Do not free it yourself; observe its validity period |
| Library transfers ownership of a resource | Release it with the library's designated operation |

Do not transfer ownership of a value allocated with `heap` to an external function expecting memory from its own allocator unless compatibility has been explicitly established. Likewise, a pointer obtained from C does not automatically become an owning Cvolo value. A separate type with a destructor that invokes the external API's release operation can manage a foreign resource.

## Strings and other composite types

C has no built-in string type with Cvolo semantics. Many C APIs work with a null-terminated byte sequence or a pointer and length. Encoding, termination, and ownership rules must be known.

The current analyzer permits `string` in the special position of an imported external function parameter. This exception is not general permission to pass `string` in native delegates, aggregate fields, or as a native return type. For the particular API, verify the compiler's supported string representation and the library's requirements; do not infer conversion rules from the type name alone.

Ordinary `ref` and `refvar` references, slices, safe unions, and safe delegates should not be treated as directly C-compatible types. Direct native ABI use is subject to representability checks. A fixed-size array can be valid as a field of a compatible structure but not as a standalone by-value parameter. `unsafe union` has a separate representation that does not automatically track an active variant.

## What's next

[Section 12.4, "Native Function Pointers and Callbacks"](12-4-native-callbacks.md) examines passing a function implemented in Cvolo to an external library.
