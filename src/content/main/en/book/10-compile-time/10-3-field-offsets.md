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

```diagram cvis
diagram "Field offset from structure start"
{
    control selected "Field": number { min = 0; max = 2; default = 0; visibleWhen = false; }
    action choose0 "Kind" hidden { selected = 0; }
    action choose1 "ObjectId" hidden { selected = 1; }
    action choose2 "Flags" hidden { selected = 2; }
    val names = ["Kind","ObjectId","Flags"];
    val offsets = [0,4,8];

    column
    {
        width = 600;
        gap = 10;
        text "EventRecord";
        cells
        {
            children = [
                { kind = "node"; id = "byte-0"; title = "0"; code = "Kind"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "1"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "2"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "3"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-4"; title = "4"; code = "ID"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-5"; title = "5"; code = "ID"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-6"; title = "6"; code = "ID"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-7"; title = "7"; code = "ID"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-8"; title = "8"; code = "Flags"; width = 48; height = 72; tone = selected == 2 ? "success" : "neutral"; action = "choose2"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "9"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "10"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "11"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; }
            ];
        }
        column
        {
            children = [at([{ kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(Kind) // 0"; width = 570; style = { fontSize = 16; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(ObjectId) // 4"; width = 570; style = { fontSize = 16; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(Flags) // 8"; width = 570; style = { fontSize = 16; }; }], selected)];
        }
    }
}
```

The numbers above the diagram are byte positions relative to the start of the instance. For example, `offsetof<EventRecord>(ObjectId)` returns `4`, not `1`, even though `ObjectId` is the second declared field.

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

```diagram cvis
diagram "Field offset from structure start"
{
    control selected "Field": number { min = 0; max = 2; default = 0; visibleWhen = false; }
    action choose0 "ObjectId" hidden { selected = 0; }
    action choose1 "Kind" hidden { selected = 1; }
    action choose2 "Flags" hidden { selected = 2; }
    val names = ["ObjectId","Kind","Flags"];
    val offsets = [0,4,5];

    column
    {
        width = 600;
        gap = 10;
        text "EventRecord";
        cells
        {
            children = [
                { kind = "node"; id = "byte-0"; title = "0"; code = "ID"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-1"; title = "1"; code = "ID"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-2"; title = "2"; code = "ID"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-3"; title = "3"; code = "ID"; width = 48; height = 72; tone = selected == 0 ? "success" : "neutral"; action = "choose0"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-4"; title = "4"; code = "Kind"; width = 48; height = 72; tone = selected == 1 ? "success" : "neutral"; action = "choose1"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; id = "byte-5"; title = "5"; code = "Flags"; width = 48; height = 72; tone = selected == 2 ? "success" : "neutral"; action = "choose2"; style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "6"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; },
                { kind = "node"; title = "7"; code = "—"; width = 48; height = 72; tone = "neutral";  style = { padding = 3; fontSize = 14; }; }
            ];
        }
        column
        {
            children = [at([{ kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(ObjectId) // 0"; width = 570; style = { fontSize = 16; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(Kind) // 4"; width = 570; style = { fontSize = 16; }; }, { kind = "code"; language = "cvolo"; lineNumbers = false; code = "offsetof<EventRecord>(Flags) // 5"; width = 570; style = { fontSize = 16; }; }], selected)];
        }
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

```diagram cvis
diagram "Nested field offsets in Packet"
{
    column
    {
        width = 600;
        gap = 10;
        code { language = "cvolo"; lineNumbers = false; code = "struct Header\n{\n    byte Version;\n    int Length;\n}\n\nstruct Packet\n{\n    byte Kind;\n    Header Header;\n}"; width = 576; style = { fontSize = 16; }; }
        text "Packet";
        row
        {
            gap = 0;
            space { width = 192; height = 24; }
            text { text = "Header · 8 bytes"; width = 384; }
        }
        cells
        {
            children = ["Kind", "—", "—", "—", "Version", "—", "—", "—", "Length", "Length", "Length", "Length"].map((item, i) => { kind = "node"; title = formatNumber(i); code = item == "Version" ? "Ver." : (item == "Length" ? "Len." : item); width = 48; height = 72; tone = item == "—" ? "neutral" : (i < 4 ? "success" : "read"); style = { padding = 3; fontSize = 14; }; });
        }
        code
        {
            language = "cvolo";
            lineNumbers = false;
            code = "offsetof<Packet>(Header) // 4\noffsetof<Header>(Length) // 4\noffsetof<Packet>(Header.Length) // 8";
            width = 576;
            style = { fontSize = 16; };
        }
        text { width = 560; text = "Len. = Length; Ver. = Version; — = padding."; }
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
