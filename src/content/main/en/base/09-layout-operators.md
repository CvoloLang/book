# 9. Memory Layout Operators

Base provides built-in operations for querying type representation in memory. They determine size, alignment, and field offsets without manually reproducing the placement rules of a particular platform.

This information is needed for native interoperability, data structures, and custom allocation mechanisms.

## Declarations

`libraries/Base/Builtins/CompileTime.cvl` contains these declarations:

```cvolo
public builtin nuint sizeof<T>();
public builtin nuint alignof<T>();
public builtin nuint offsetof<T>();
```

| Operation | Call syntax | Result |
| --- | --- | --- |
| Size | `sizeof<T>()` | Storage size of a value of type `T`, in bytes. |
| Alignment | `alignof<T>()` | Required alignment of `T`, in bytes. |
| Offset | `offsetof<T>(Field)` | Offset of a stored field from the start of a value, in bytes. |

All three operations return `nuint`. The compiler evaluates them for the active target.

`offsetof<T>(Field)` is special language syntax. Although the built-in declaration has no ordinary parameters, the field path appears in parentheses. It is neither a string containing a field name nor a computed argument to an arbitrary function.

## Size

```cvolo
using System;

int main()
{
    Console.WriteLine(sizeof<byte>());
    Console.WriteLine(sizeof<int>());
    Console.WriteLine(sizeof<long>());
    Console.WriteLine(sizeof<int[4]>());
    return 0;
}
```

```output
1
4
8
16
```

Array size includes the storage of all its elements. For a composite type, size also includes padding required by the layout rules.

`sizeof` does not create an instance or execute its constructor. If a type contains a resource descriptor, address, or reference, the size describes that field's representation, not the total amount of data reachable through it.

## Alignment

Alignment determines the requirements for a value's starting address. With alignment 4, the address must be divisible by four bytes. This matters particularly for native interfaces and allocators.

Size and alignment serve different purposes. A 24-byte structure may have alignment 8. Its address need not be divisible by 24, but it must be divisible by 8.

To obtain both properties, use `Layout.FromType<T>()` from the [previous article](08-memory.md).

## Field Offsets

By default, Cvolo can optimize the physical placement of structure fields. When declaration order is required, for example for C compatibility, explicitly apply `[SequentialLayout]`.

```cvolo
using System;

[SequentialLayout]
struct PacketHeader
{
    byte Kind;
    int Length;
}

int main()
{
    Console.WriteLine(sizeof<PacketHeader>());
    Console.WriteLine(alignof<PacketHeader>());
    Console.WriteLine(offsetof<PacketHeader>(Kind));
    Console.WriteLine(offsetof<PacketHeader>(Length));
    return 0;
}
```

For a target where `int` has size and alignment of 4 bytes, the expected result is:

```output
8
4
0
4
```

```text
Offset:    0    1    2    3    4    5    6    7
           +----+----+----+----+----+----+----+----+
           |Kind|   padding    |      Length     |
           +----+----+----+----+----+----+----+----+
```

`Kind` occupies the first byte. Three padding bytes provide natural alignment for `Length`. The structure occupies eight bytes.

`[SequentialLayout]` does not remove padding. It preserves field declaration order without making the structure packed. Without it, do not infer physical offsets solely from source line order.

### Nested Fields

`offsetof` supports paths through nested stored values:

```cvolo
[SequentialLayout]
struct Header
{
    int Length;
}

[SequentialLayout]
struct Packet
{
    byte Kind;
    Header Header;
}

nuint lengthOffset = offsetof<Packet>(Header.Length);
```

`Header.Length` identifies the `Length` field stored within the `Header` field of `Packet`. The result is relative to the start of `Packet`.

Do not interpret such a path as permission to traverse arbitrary pointers or execute methods. The operation describes offsets of stored parts of a type, not the runtime address of an arbitrary object.

### Raw Unions

The fields of an `unsafe union` overlap in the same memory region. Their offsets from the start of the raw union are therefore zero:

```cvolo
unsafe union NativeValue
{
    int Integer;
    double Floating;
}

int main()
{
    if (offsetof<NativeValue>(Integer) != 0)
    {
        return 1;
    }

    return offsetof<NativeValue>(Floating) == 0 ? 0 : 2;
}
```

Querying layout information does not read field values. This differs from unsafely reading a particular union representation.

Do not apply this rule to ordinary unions with active variants: their internal representation may include a tag and other features, and variant access follows separate language rules.

## Generic Code

Type size can be computed in a generic function. For example, this function returns the size of one element, specialized at use:

```cvolo
nuint ElementSize<T>()
{
    return sizeof<T>();
}

int main()
{
    if (ElementSize<int>() != 4)
    {
        return 1;
    }

    return ElementSize<long>() == 8 ? 0 : 2;
}
```

`ElementSize<int>()` and `ElementSize<long>()` use different concrete types. The compiler determines the corresponding values when compiling the specializations.

If a function needs both size and alignment, returning `Layout` is more convenient. A `Type` obtained through `typeof` does not replace a generic type argument: a string type name is not a new argument to `sizeof`.

## Target Platform and ABI

Sizes and offsets depend on the target representation. This is especially important for `nint`, `nuint`, pointers, references, and composite types containing such fields.

For example, a structure containing an address and a 32-bit number may have different sizes on 32-bit and 64-bit targets. Cross-compilation must use the target platform's rules, not the platform running the compiler.

Equal sizes do not prove ABI compatibility. Field order, offsets, alignment, permitted argument-passing forms, and return conventions must also be checked.

The compiler checks type representability at native boundaries. In particular, `[SequentialLayout]` does not imply that every aggregate can be passed by value.

## Availability Without System

All three operations belong to Base and are available with `--freestanding`. Type property queries do not require console facilities or System allocation.

This article uses `Console.WriteLine` only to illustrate output. Code without System can use the results directly in computations and checks, as in the exit-code examples.

See [10.2, Size and Alignment](../book/10-compile-time/10-2-size-and-alignment.md), [10.3, Field Offsets](../book/10-compile-time/10-3-field-offsets.md), and [12.2, Calling Conventions and ABI](../book/12-ffi/12-2-calling-conventions-and-abi.md).
