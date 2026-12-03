# 12. Type Layout and ABI

A semantic type declaration specifies the available fields and operations. Physical layout determines field sizes, alignment, and offsets. For ordinary code, the compiler may choose a more compact representation; a native boundary must conform to an agreed binary contract.

## Size, Alignment, and Padding

A value's size includes all bytes of its storage, including gaps required for alignment (padding). Alignment constrains the permitted starting address. A field offset specifies its position relative to the beginning of the instance.

These properties depend on the target platform and concrete type, including generic type arguments. They can be obtained using:

```cvolo
nuint size = sizeof<int>();
nuint alignment = alignof<int>();
```

For composite-type fields, `offsetof<T>(Field)` and nested field paths are available. An offset cannot reliably be computed merely by adding the sizes of preceding declared fields.

## Automatic Structure Layout

Consider a structure with three fields:

```cvolo
struct Data
{
    byte Kind;
    int Value;
    byte Flags;
}
```

With natural `int` alignment of four bytes, sequential layout in declaration order would require 12 bytes. The compiler may choose a more compact representation with `Value` preceding the one-byte fields.

```text
Declaration order (12 bytes):
0       4       8       12
|K|...|   Value   |F|...|

Optimized order (8 bytes):
0       4       8
|   Value   |K|F|..|
```

Exact offsets for this checked example:

| Field | Sequential | Optimized |
| --- | ---: | ---: |
| `Kind` | 0 | 4 |
| `Value` | 4 | 0 |
| `Flags` | 8 | 5 |
| Size | 12 | 8 |
| Alignment | 4 | 4 |

Automatic layout may use stable sorting by alignment and apply it only when size decreases. This is a permitted strategy, not an instruction for application code to depend on the internal sorting algorithm.

## `[SequentialLayout]`

This attribute fixes field declaration order while preserving natural alignment:

```cvolo
[SequentialLayout]
struct Sequenced
{
    byte Kind;
    int Value;
    byte Flags;
}
```

```cvolo
using System;

int main()
{
    Console.WriteLine(sizeof<Data>());
    Console.WriteLine(sizeof<Sequenced>());
    Console.WriteLine(offsetof<Data>(Value));
    Console.WriteLine(offsetof<Sequenced>(Value));
    return 0;
}
```

For this example with natural `int` alignment:

```output
8
12
0
4
```

The attribute does not imply packed layout without gaps. It does not specify arbitrary explicit offsets, change processor byte order, or by itself make every structure compatible with the C ABI.

## A Unified Layout Plan

The compiler must use consistent layout for all operations:

- computing size, alignment, and offsets;
- constructing and reading instances;
- accessing nested fields;
- addressing array elements;
- copying and moving;
- passing and returning values under the selected ABI.

If `offsetof` accounts for field reordering while field access uses the declaration-order index, the program will read incorrect bytes. Physical layout must therefore be consistent for all consumers of type metadata.

## Specializations and Nested Structures

```cvolo
struct Triple<T>
{
    byte First;
    T Middle;
    byte Last;
}
```

`Triple<int>` and `Triple<long>` have different layout requirements. The generic declaration does not establish a single size for all specializations. When applied to a generic structure, `[SequentialLayout]` retains its effect for closed specializations.

In a nested structure, a field's layout is determined by the layout of the entire nested specialization. An array uses the element size including any necessary trailing padding so that each successive element is correctly aligned.

## Logical Order and Lifecycle

Layout optimization does not change the original meaning of field names or the order of logical operations. If a structure contains resources, its destruction must follow the specified lifecycle order rather than traverse bytes in physical order.

In particular, a moved field must not be destroyed again merely because its storage precedes a live field. Liveness indicators must correspond to logical ownership paths. See the [article on partial moves](09-ownership-and-move-paths.md).

## Unions and Optional References

An ordinary union must distinguish active variants. An implementation may store a tag beside payload storage or use a permitted representation optimization. `Option<ref T>` may use a zero address, invalid for an ordinary reference, to represent `None`.

`unsafe union` represents overlapping storage without an active-variant tag. Size and alignment must be sufficient for its fields, but the validity of reading the selected representation belongs to the unsafe contract.

Equal size does not establish compatibility between two types. For example, equal sizes of `int` and `float` do not mean that they can be passed in the same register under identical ABI rules.

## Value-passing ABI

An ABI (Application Binary Interface) specifies how compiled parts of a program interact: calling conventions, registers, argument and return-value representation, external symbols, and layout requirements.

Even with identical physical layout, a structure may be passed differently on Windows x64, System V x86-64, and AArch64. Depending on classification, an aggregate may be passed in one or more registers or through memory with an implicit result address.

Cvolo permits only forms of direct native aggregate passing for which a compatible ABI is implemented. `[SequentialLayout]` does not imply that arbitrary aggregate forms or sizes are valid as C-function parameters and return values. Unsupported signatures must be rejected rather than implicitly use the ordinary internal Cvolo convention.

## A Compatible Native Boundary

For example, agree on a simple type containing two 32-bit integers:

```cvolo
[SequentialLayout]
struct NativePoint
{
    int X;
    int Y;
}
```

```c
#include <stdint.h>

typedef struct NativePoint {
    int32_t X;
    int32_t Y;
} NativePoint;
```

Actual interoperability requires checking not only `sizeof` and `offsetof`, but also calling conventions, argument and return types, symbol availability, and lifetime contracts. For nested structures, requirements extend to every component of the representation.

Using a pointer instead of passing by value changes the external API signature. It is therefore valid only when both sides agree, not as a unilateral way to circumvent compiler restrictions.

## Format Stability

The memory of an ordinary structure is not automatically a stable file or network format. Changes in field order, target architecture, and ABI version may change the location and size of data. Long-lived formats require an explicitly defined value serialization order and encoding rules.

See [Base: Layout Operators](../base/09-layout-operators.md) and the [Book chapter on native code](../book/12-ffi/index.md).
