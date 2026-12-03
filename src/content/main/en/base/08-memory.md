# 8. Memory Contracts

Allocating memory requires knowing both the required number of bytes and the conditions that the allocated block's address must satisfy. Allocation and deallocation must also be performed consistently.

Base defines two related declarations: the `Layout` structure, describing data placement requirements, and the `Allocator` protocol, defining the allocation and deallocation contract.

The declarations themselves do not provide a universal allocator. A concrete implementation may depend on the platform, library, or memory management mechanism.

## `Layout`

`Layout` is declared in `libraries/Base/Memory/Layout.cvl`:

```cvolo
public struct Layout
{
    public nuint Size;
    public nuint Alignment;
}
```

| Field | Purpose |
| --- | --- |
| `Size` | Required storage size in bytes. |
| `Alignment` | Required starting-address alignment in bytes. |

`nuint` is an unsigned pointer-sized integer for the target platform. Both fields describe placement requirements, not the contents of allocated memory.

For example, `Size = 24` and `Alignment = 8` require a 24-byte region whose starting address is divisible by 8. They do not indicate where that region is located or whether it has already been allocated.

```text
Addresses:       0       8       16      24      32
              |-------|-------|-------|-------|
                      [       24 bytes        )
                      ^
                      start divisible by 8
```

The addresses are illustrative. An allocator can use additional padding before a block to satisfy its alignment.

## Creating a `Layout`

Base supplies a constructor taking size and alignment:

```cvolo
Layout layout = Layout((nuint)24, (nuint)8);
```

Equivalent direct field initialization:

```cvolo
Layout layout(Size: (nuint)24, Alignment: (nuint)8);
```

Both forms create a description without allocating memory. The Base constructor simply assigns the values to its fields:

```cvolo
Layout(nuint size, nuint alignment)
{
    Size = size;
    Alignment = alignment;
}
```

The constructor does not check that `Alignment` is a nonzero power of two, that the size is valid for the platform, or that memory can be allocated for it. Checking these conditions belongs to the contract of the consuming code.

For type placement requirements, prefer not to calculate size and alignment manually.

## `Layout.FromType<T>()`

The associated function `FromType<T>()` constructs a `Layout` directly from the specified type's properties:

```cvolo
public Layout .FromType<T>()
{
    return Layout(sizeof<T>(), alignof<T>());
}
```

The call uses the name `Layout` rather than an existing instance. `T` is the generic function's type argument.

For example, describe the storage for a packet header:

```cvolo
struct PacketHeader
{
    int Kind;
    int Length;
}

int main()
{
    val layout = Layout.FromType<PacketHeader>();

    if (layout.Size != sizeof<PacketHeader>())
    {
        return 1;
    }

    if (layout.Alignment != alignof<PacketHeader>())
    {
        return 2;
    }

    return 0;
}
```

This example does not require System. It checks both properties with their respective built-in operations. A successful execution returns exit code `0`.

`Layout.FromType<T>()` accounts for the representation of the concrete type on the selected target, including padding between fields and after the last field. `Size` describes the stored value itself, not the total size of resources it may own.

For a structure containing a buffer descriptor, for example, `Layout` describes the size of that structure, not the number of bytes in the external buffer.

## Sequence Size and Alignment

For a fixed-size array, query its layout as a distinct type:

```cvolo
val sample = Layout.FromType<int>();
val buffer = Layout.FromType<int[4]>();
```

The second line describes storage for four `int` elements, not one. On a typical target with four-byte `int` values, this is 16 bytes.

When the number of elements is determined at runtime, calculate size using the length and element representation, accounting for possible overflow. Check size validity before allocating rather than assuming that multiplication overflow will automatically cause an allocation error.

If an ordinary array, slice, or `heap` allocation is sufficient for application code, there is no need to convert a `Layout` to a raw pointer yourself.

## `Allocator`

`libraries/Base/Memory/Allocator.cvl` declares the following protocol:

```cvolo
protocol Allocator
{
    void* Alloc(Layout layout);
    void Dealloc(void* ptr, Layout layout);
}
```

| Operation | Parameters and result |
| --- | --- |
| `Alloc` | Receives the required block description and returns a raw `void*` address. |
| `Dealloc` | Receives the block address and its description to release the memory. |

This is a structural contract, not a concrete operating system function. As with other protocols, conformance is determined by the operations supplied by a type under the compiler's rules.

Unlike `Layout`, the protocol describes operations that can have side effects: reserving memory, changing allocator state, and releasing a previously allocated block.

The declaration does not specify every necessary convention. In particular, it does not establish a universal allocation failure strategy, behavior for zero size, or the range of supported alignments. A concrete implementation must define and fulfill these conditions.

### Consistent Allocation and Deallocation

Observe the following invariants when using an allocator:

- allocated storage must satisfy the size and alignment requirements;
- data must be correctly initialized before its first read;
- deallocation must use the appropriate allocator and matching parameters;
- a retained address must not be used to access the region after deallocation;
- when storing resource values, their lifecycles must be completed correctly and separately.

The protocol accepts and returns raw addresses. It does not provide a safe reference to a constructed instance or automatically transfer ownership of that instance according to the ordinary `heap` rules. Pointer operations require an unsafe context as specified by the language.

## Base and Concrete Allocators

Base defines the common `Allocator` protocol. A concrete allocator is responsible for obtaining and releasing memory in its environment. For example, `System.Memory.SystemAllocator` represents system allocation, while an arena allocator may manage a previously reserved region.

Both must fulfill the same fundamental contract: a successful `Alloc(layout)` call provides a usable region of at least `layout.Size` bytes with the alignment specified by `layout.Alignment`. Size and alignment are independent requirements. An allocator must not reduce the requested size or silently supply an insufficiently aligned address.

The `nuint` type used for `Layout` properties matches the target platform's address-space width. When calling platform functions, an allocator must pass these values correctly according to their ABI without truncating the size. If a request cannot be satisfied, handle it according to the allocator's contract rather than returning unusable storage as a successful result.

`Dealloc(ptr, layout)` must receive the address of a previously allocated region and a description consistent with the original allocation. The underlying deallocation mechanism can vary, but callers must not access a freed block or submit it for deallocation again.

Base does not tie these operations to a particular operating system or native library. The chosen allocator's contract determines failure handling, zero-size behavior, and supported alignments. The protocol itself does not define a single policy for them.

## Relationship to Ownership

`Layout` is an ordinary value describing memory. Destroying it does not free any block, because it contains no address and owns no resource.

`Allocator` describes a separate low-level operation. Allocation through it is not equivalent to constructing an ordinary owning Cvolo value. A safe wrapper around an allocator must explicitly account for the lifetimes of the block and all values stored within it.

For everyday tasks, use ordinary language memory management facilities. When implementing collections, arenas, or other specialized mechanisms, first define the necessary layout and ownership contract.

See [4.9, Stack and Heap](../book/04-types/4-9-stack-and-heap.md), [4.10, Ownership, Copying and Moving](../book/04-types/4-10-ownership.md), and [11.2, Pointers](../book/11-low-level/11-2-pointers.md).

The next article covers the [memory layout operators](09-layout-operators.md) underlying `Layout.FromType<T>()`.
