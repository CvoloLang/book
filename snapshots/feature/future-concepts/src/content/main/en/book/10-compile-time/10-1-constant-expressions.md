# 10.1 Constant Expressions

Fixed-size array extents, initial values of certain global variables, and default parameter arguments must be known to the compiler before the program runs. However, writing the result of every calculation as a literal is not always convenient. For example, the size of a rectangular map buffer depends on its width and height, and a message header's size depends on the sizes of its components.

A **constant expression** is an expression whose value the compiler can evaluate at compile time according to the rules of its context. It expresses relationships between quantities directly in code without performing the calculation every time the program starts.

## An array extent as an expression

In [Section 2.8, "Arrays"](../02-basics/2-8-arrays.md), we specified fixed-size array extents directly as numbers. Consider a small map with three rows of four cells. Each cell needs to store an identifier for its terrain type.

```cvolo
using System;

int main()
{
    var byte[4 * 3] terrain = {};
    val x = 2;
    val y = 1;
    val index = y * 4 + x;

    terrain[index] = (byte)7;
    Console.WriteLine(terrain[index]);
    return 0;
}
```

```output
7
```

The compiler evaluates `4 * 3`, forming the type `byte[12]`. The empty initializer fills the elements with zeros. In the example, we store a terrain identifier in the cell at index `6` (the seventh cell).

The index calculation `y * 4 + x` is ordinary function code. It does not determine the array type and may depend on runtime data. Even if an optimizer can replace the index calculation with a constant, that is not a prerequisite for program correctness.

## Operator precedence

Constant expressions for array extents use ordinary arithmetic precedence. For example, a message buffer might contain two header bytes and three four-byte records:

```cvolo
using System;

int main()
{
    var byte[2 + 3 * 4] message = {};
    Console.WriteLine($"Bytes: {sizeof<byte[2 + 3 * 4]>()}");
    return 0;
}
```

```output
Bytes: 14
```

First `3 * 4` is evaluated, then `2` is added. The `sizeof<T>()` operator returns the size of the specified type in bytes; it is discussed in [Section 10.2, "Type Size and Alignment"](10-2-size-and-alignment.md).

Changing the grouping to `(2 + 3) * 4` makes the size `20`. Parentheses have the same meaning as in ordinary calculations.

| Extent expression | Result |
| --- | ---: |
| `2 + 3 * 4` | 14 |
| `(2 + 3) * 4` | 20 |
| `15 % 4` | 3 |
| `12 - 2 * 3` | 6 |

The current fixed-array extent evaluator supports integer literals, unary `+`, `-`, `~`, operations `+`, `-`, `*`, `/`, `%`, type-layout queries, and certain enum metadata. Do not assume every valid expression in ordinary code is valid in this context. In particular, the existence of bitwise operators in the language does not mean every bitwise operation is permitted when evaluating array extents.

## Extent values and type identity

An array type depends on the evaluated extent, not how it was written. The types `byte[2 + 3 * 4]` and `byte[14]` denote the same fixed-size array type.

For example, a function can accept an array with a calculated extent while its caller creates an array with the already evaluated extent:

```cvolo
using System;

int ReadVersion(byte[2 + 3 * 4] message)
{
    return (int)message[0];
}

int main()
{
    var byte[14] message = {};
    message[0] = (byte)2;

    Console.WriteLine(ReadVersion(message));
    return 0;
}
```

```output
2
```

In this small example, the first byte serves as the message version. The function receives the array by value. To accept arrays of different sizes or avoid copying large amounts of data, choose a suitable passing contract as discussed in Chapter 6.

## Enumeration metadata

The compiler has information about enum variants. The `Count` property of an ordinary enum allows its variant count to be used in a constant expression.

For example, allocate one counter for each kind of game input event and another for all events:

```cvolo
using System;

enum InputEvent : byte
{
    Move,
    Jump,
    Attack
}

int main()
{
    var int[InputEvent.Count + 1] counters = {};
    val totalIndex = InputEvent.Count;

    counters[1] += 1;
    counters[totalIndex] += 1;

    Console.WriteLine(counters[1]);
    Console.WriteLine(counters[totalIndex]);
    return 0;
}
```

```output
1
1
```

For this enum, `InputEvent.Count` is `3`. The array contains four elements, with index `3` reserved for the total counter. Adding a new enum variant changes the array size at the next compilation.

This example assumes an ordinary sequential enum. In enums with arbitrary numeric values, the variant count need not equal the maximum numeric value plus one. For `[Flags]`, counting also has special semantics. Therefore, do not use `Count` without verification as a universal way to build tables indexed by the numeric values of any enum.

## Immutability does not imply compile-time constancy

A local value declared with `val` or an explicit type without `var` does not allow ordinary reassignment. That does not automatically make it available to the array extent evaluator:

```cvolo lines highlight="4"
int main()
{
    int count = 5;
    var byte[count] buffer = {}; // Error: nonconstant size.
    return 0;
}
```

In the current version, even an immutable local with a literal initializer is not supported as an operand of such a constant expression. The compiler reports an array type resolution error (`CVL4023`).

When a size comes from settings, a file, or another runtime source, use dynamic allocation:

```cvolo
using System;

void ProcessBuffer(int count)
{
    if (count <= 0)
    {
        return;
    }

    var byte[] buffer = heap byte[count];
    buffer[0] = (byte)1;

    Console.WriteLine(buffer.Length);
}

int main()
{
    ProcessBuffer(5);
    ProcessBuffer(12);
    return 0;
}
```

```output
5
12
```

The size of `buffer` is determined when `ProcessBuffer` is called, while the slice type remains `byte[]`. The choice between fixed-size arrays and dynamically allocated buffers is covered in [Section 6.2, "Dynamic Memory Allocation for Arrays"](../06-collections/6-2-dynamic-arrays.md).

## Constants in other contexts

Constant evaluation is not limited to array types. For example, a global variable's initial value can be an arithmetic expression:

```cvolo
using System;

global int TicksPerMinute = 60 * 60;

int main()
{
    Console.WriteLine(TicksPerMinute);
    return 0;
}
```

```output
3600
```

The expression is evaluated for the global variable's initial initialization. The variable itself is a global declaration, not a new mechanism for substituting constants into types. Consider the permitted expression rules separately for each context: global initializers, array extents, and default parameter values.

## Evaluation errors

An invalid extent is detected at compile time because the array type cannot be formed without it. For example:

```cvolo
var byte[10 / 0] invalidDivision = {};
```

```cvolo
var byte[2 - 5] invalidExtent = {};
```

The first expression contains division by zero; the second yields a negative extent. These are separate examples of invalid declarations inside a function. In both cases, the compiler rejects the extent without needing to execute the program.

## What's next

[Section 10.2, "Type Size and Alignment"](10-2-size-and-alignment.md) examines how to obtain the size of an existing type, account for data alignment, and calculate the memory required by entire sequences of values.
