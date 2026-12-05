# 4. Memory Management (`System.Memory`)

`System.Memory` connects fundamental data placement requirements to a concrete allocation mechanism. Base defines `Layout` and `Allocator`, while System provides the `SystemAllocator` and `Heap<T, A>` declarations.

This section describes the contract of existing declarations. Failure policies, zero-size behavior, and additional access methods not defined by the API are not presented as already agreed facilities.

## Separation of Responsibilities

| Declaration | Layer | Purpose |
| --- | --- | --- |
| `Layout` | Base | Memory size and required alignment. |
| `Allocator` | Base | Raw memory allocation and deallocation contract. |
| `SystemAllocator` | System.Memory | Platform allocator implementation. |
| `Heap<T, A>` | System.Memory | Typed owning storage with a selectable allocator. |

A `Layout` description is not allocated memory. Similarly, a raw memory allocator need not construct user-defined instances, invoke their constructors, or track references itself.

## Describing Requirements

Base can form requirements for a concrete type:

```cvolo
struct Vertex
{
    float X;
    float Y;
    float Z;
}

val layout = Layout.FromType<Vertex>();
```

`layout.Size` and `layout.Alignment` correspond to the requirements of `Vertex` for the active compilation target. Obtain these values for the stored type `T`, not the allocator type `A`.

Layout details and units are described in the [Base reference](../base/08-memory.md).

## `SystemAllocator`

The declaration belongs to `System.Memory`:

```cvolo
public struct SystemAllocator
{
}
```

The type provides allocator operations with the following signatures:

```cvolo
unsafe void* Alloc(Layout layout);
unsafe void Dealloc(void* ptr, Layout layout);
```

These are method signatures, not independent function declarations to copy into a program. `Alloc` receives the required size and alignment. On successful allocation, the returned memory must be usable for the requested number of bytes and satisfy the alignment. `Dealloc` releases the corresponding allocation using a matching mechanism.

These are unsafe operations: a raw address does not describe the lifetimes of every value constructed at that address.

## Conditions for Valid Allocation

When using an allocator, several independent conditions must hold:

1. `Layout` describes a valid size and supported alignment.
2. After successful allocation, the region exists and does not overlap another live allocation contrary to the allocator's contract.
3. Before reading a typed value, its memory must be initialized according to its type.
4. Deallocation takes place after the lifetimes of the objects in the region have ended and access through references and pointers has ceased.
5. Deallocation uses a compatible allocator and the matching allocation description.

Having an address does not imply having a valid `T`. For example, a raw region of size `sizeof<Vertex>()` may not yet contain any initialized coordinates.

```text
Layout.FromType<T>()
          |
          v
   Alloc(layout)
          |
          v
   raw memory region
          |
          v
   formation of live T
          |
          v
   use
          |
          v
   destruction of T
          |
          v
   Dealloc(address, layout)
```

This diagram illustrates lifecycle requirements. It is not a suggestion to implement constructors or destructors manually through arbitrary pointer dereferencing.

## Matching Deallocation

A region allocated by one allocator cannot be passed to an arbitrary different deallocation mechanism. In particular, an address obtained from a specialized allocator may designate part of its internal pool rather than an individual system heap block.

`Layout` is passed to `Dealloc` as well, allowing the implementation to use size and alignment during deallocation. These values must correspond to the original allocation.

After deallocation, even a numerically unchanged pointer no longer designates a live accessible region. Repeated deallocation and reading freed memory violate the contract.

Applications should not establish their own assumptions about whether a particular failure policy returns a null pointer or terminates the operation in another way until that part of the contract is defined.

## `Heap<T, A>`

The type associates a stored value with an allocator:

```cvolo
public struct Heap<T, A>
    where A : Allocator
    where default A : SystemAllocator
{
    T* Ptr;
}
```

`T` denotes the stored value type and `A` denotes an allocator type satisfying the `Allocator` protocol. When the second argument is omitted, `SystemAllocator` is used.

```cvolo tab="Default allocator"
Heap<int>
```

```cvolo tab="Explicit allocator type"
Heap<int, SystemAllocator>
```

These are two ways of naming the same type after default argument substitution, assuming `System.Memory` is imported. They are shown as type names, not standalone statements.

`Ptr` belongs to the internal representation. Its presence in the declaration does not imply that application code should manage it directly. Ownership should be expressed by the type's contract rather than by arbitrarily replacing its address externally.

## Owning Storage Contract

The constructor `Heap(T value)` receives a value of type `T`. The purpose of the type is to store that value in allocated memory while respecting its lifecycle.

The intended owning-storage contract requires the following properties:

- allocation accounts for `Layout.FromType<T>()`;
- the supplied value is placed in the allocated storage according to copy or move rules;
- the payload's lifetime is tied to the owner's lifetime;
- moving the owner does not cause double deallocation;
- ending the owner's lifetime destroys the live payload and releases memory consistently.

If `T` has a destructor, merely releasing the bytes is insufficient. Conversely, after ownership has moved, the payload must not be destroyed twice.

These requirements describe the intended meaning of `Heap<T, A>`, not additional public methods. Payload access, allocator state transfer, and failure handling require separate API contracts. Do not assume the existence of `Get()`, `Value`, `Release()`, or other undeclared operations.

## Relationship to the `heap` Keyword

The language construct `heap` and the library type `Heap<T, A>` serve related purposes but are not interchangeable syntactic forms:

```cvolo
struct Position
{
    int X;
    int Y;
}

var position = heap Position { X = 10, Y = 20 };
```

This uses the language's dynamic allocation model described in the [Book's Stack and Heap article](../book/04-types/4-9-stack-and-heap.md). It does not imply that the compiler must replace the expression with construction of a library `Heap<Position>`.

The library type provides a separate allocator selection point through `A`. Do not assume a particular relationship between the language mechanism and library API without a corresponding contract.

## When to Use Allocators

For ordinary values and slices, prefer preserving the safe ownership model and using the language's allocation facilities. Direct allocation of raw memory is needed for implementing low-level containers, interoperating with native libraries, or specialized storage mechanisms.

Designing such an API requires coordinating not only address acquisition, but also completion of payload lifetimes, allocator compatibility, alignment, and permitted failure handling.

See [Base: Memory Contracts](../base/08-memory.md), [ownership analysis](../advanced/09-ownership-and-move-paths.md), and [type representation](../advanced/12-type-layout-and-abi.md).
