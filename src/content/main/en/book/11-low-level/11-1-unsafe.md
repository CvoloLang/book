# 11.1 Safe and Unsafe Code

Most of a systems application can be written using safe Cvolo: structures describe data, references allow modification without copying, and ownership rules determine when resources are released. When accessing native memory, implementing low-level libraries, or using processor instructions, these mechanisms are sometimes insufficient.

For example, an image processing library may receive the address of a pixel buffer from a graphics API. Working with that address requires a raw pointer, while the compiler does not have complete information about who owns the memory or how many elements it contains.

Cvolo allows parts of a program to be explicitly marked as places where the developer accepts responsibility for additional safety requirements. The `unsafe` keyword serves this purpose.

## Safe context

Functions operate in a safe context by default. In previous chapters we have already used the available memory access mechanisms:

- `ref` provides read-only access to a value.
- `refvar` permits reading and modifying a value.
- `heap` allocates memory managed according to ownership rules.
- Arrays and slices provide information about valid indices.

For example, implement an operation that increases the brightness of one color channel. Assume the channel value is between 0 and 255 and the adjustment is nonnegative and no greater than 255.

```cvolo
using System;

void IncreaseBrightness(refvar int channel, int amount)
{
    channel += amount;

    if (channel > 255)
    {
        channel = 255;
    }
}

int main()
{
    var channel = 230;
    IncreaseBrightness(refvar channel, 40);
    Console.WriteLine(channel);

    return 0;
}
```

```output
255
```

The function does not need to calculate the channel address itself. The reference already provides access to an existing value, and the compiler can check whether that access is permitted. Operations of this kind do not require `unsafe`.

## The `unsafe` block

When a low-level operation is necessary, the entire function need not become unsafe. The relevant region can be isolated in a separate block.

The following example obtains a variable's address and reads its value through that address. The `&` and `*` operators are discussed in the next article.

```cvolo
using System;

int ReadChannel(int channel)
{
    var result = 0;

    unsafe
    {
        int* address = &channel;
        result = *address;
    }

    return result;
}

int main()
{
    Console.WriteLine(ReadChannel(120));
    return 0;
}
```

```output
120
```

Within `unsafe`, declaring a local raw pointer, obtaining a variable's address, and dereferencing the pointer are permitted. After the block ends, the function returns to a safe context.

The external contract of `ReadChannel` contains no pointers. Callers do not need their own `unsafe` block: responsibility for the correctness of the low-level operation is concentrated inside the function. The example is intentionally simple; in real code, returning `channel` directly would be preferable.

## Unsafe functions

The `unsafe` modifier before a function's return type extends the unsafe context to its body. It also establishes a requirement for invoking the function.

Consider a function that reads a color channel through a supplied address:

```cvolo
using System;

unsafe int ReadChannel(int* address)
{
    return *address;
}

int main()
{
    var channel = 120;
    var result = 0;

    unsafe
    {
        result = ReadChannel(&channel);
    }

    Console.WriteLine(result);
    return 0;
}
```

```output
120
```

The correctness of the read now depends on the argument. The caller must ensure that the address points to an existing, initialized, correctly aligned `int` that remains accessible throughout the call.

The compiler cannot infer this contract from `int*` alone. Therefore, invoking an unsafe function itself requires an unsafe context.

This restriction applies even when the function body does not actually perform a dangerous operation:

```cvolo lines highlight="8"
unsafe int Compute(int a, int b)
{
    return a + b;
}

int main()
{
    return Compute(10, 20); // Error: call outside unsafe.
}
```

The modifier describes both implementation and calling contract. Here it would be better to remove `unsafe` entirely, because addition does not require it.

## The `[UnsafeBody]` attribute

Sometimes a function exposes a safe interface but consists entirely of low-level operations. The `[UnsafeBody]` attribute permits such operations in its body without turning the function itself into an `unsafe` function.

For example, the first address-reading function can be written as follows:

```cvolo
using System;

[UnsafeBody]
int ReadChannel(int channel)
{
    int* address = &channel;
    return *address;
}

int main()
{
    Console.WriteLine(ReadChannel(120));
    return 0;
}
```

```output
120
```

Unlike the `unsafe` modifier, this attribute applies to the function's implementation. It does not require every caller to be in an unsafe context.

This does not mean the compiler has proved the function safe. The developer must ensure that all necessary conditions hold for every valid argument of the safe interface.

If the body does not need the capabilities provided, the compiler may report warning `CVL1001` for an ineffective `[UnsafeBody]`. Do not apply the attribute preemptively to functions without unsafe operations.

## What changes in `unsafe`?

An unsafe context permits operations that lack ordinary safe-code guarantees, but does not disable language syntax or the type system. For example, dereferencing still requires a suitable operand, and a read result must be compatible with its destination type.

`unsafe` is not an exception-handling mechanism, does not validate arbitrary addresses, and does not guarantee that memory access will succeed. An error may cause data corruption, a crash, or unpredictable program behavior.

Some ownership restrictions also remain in effect. For example, the current compiler does not permit replacing a resource-owning value through a raw pointer in the same way as replacing an ordinary local variable:

```cvolo
using System;

struct Resource
{
    int Id;
}

extension Resource
{
    ~Resource()
    {
        Console.WriteLine(Id);
    }
}

int main()
{
    var Resource resource(Id: 1);

    unsafe
    {
        Resource* address = &resource;
        *address = Resource { Id = 2 }; // Error: replacing a resource-owning value through a raw pointer.
    }

    return 0;
}
```

The compiler cannot interpret a write through an arbitrary address as an ordinary value replacement with controlled destruction of the previous instance. Attempts to extract a resource-owning value through a raw pointer are likewise checked. An unsafe context is not a universal means of disabling ownership rules.

| Construct | Where unsafe operations are permitted | Callable from safe code |
| --- | --- | --- |
| Ordinary function | Inside its `unsafe` blocks | Yes |
| `unsafe` function | Throughout its body | Only from an unsafe context |
| `[UnsafeBody]` | Inside the annotated function body | Yes, subject to the interface contract |

## Choosing the unsafe boundary

In an image library, it is useful to separate obtaining the original address from subsequent data processing. If an operation can be expressed through ordinary references or slices, prefer those. Unsafe operations are needed only where address-based representation is actually required.

When writing a low-level function, check:

- Who allocated the memory and when it ceases to exist.
- Whether the address satisfies the expected type and alignment.
- Whether enough memory is available for all reads and writes.
- Whether writing and simultaneous accesses from other parts of the program are permitted.
- Whether an address is retained beyond the lifetime of its data.

If these conditions depend on callers and cannot be checked inside the function, keep the unsafe contract explicit. If the function fully controls address provenance and the necessary restrictions, the low-level implementation can be hidden behind an ordinary interface.

## What's next

[Section 11.2, "Pointers"](11-2-pointers.md) examines raw pointer types, obtaining addresses, dereferencing, and the differences between pointers and references.
