# 3. Mathematics (`System.Math`)

`System.Math` brings together mathematical constants and operations for built-in numeric types. Modules are divided by type to keep signatures and computational rules unambiguous. Unlike an object API, `Math` does not need to be instantiated or stored in a variable.

## Module Structure

| Namespace | Type or purpose |
| --- | --- |
| `System.Math.Constants` | Common mathematical constants of type `double`. |
| `System.Math.Byte`, `SByte` | `byte`, `sbyte` |
| `System.Math.Short`, `UShort` | `short`, `ushort` |
| `System.Math.Int`, `UInt` | `int`, `uint` |
| `System.Math.Long`, `ULong` | `long`, `ulong` |
| `System.Math.Float` | `float` |
| `System.Math.Double` | `double` |

Each abbreviated name in the table has the prefix `System.Math.`. This set does not define separate `nint` and `nuint` modules.

The `System.Math` facade re-exports these modules. Function selection must account for name and overload resolution, especially when identical names from several namespaces are available simultaneously.

## Using a Specific Module

```cvolo
using System;
using System.Math.Int;

int main()
{
    int health = Clamp(120, 0, 100);
    Console.WriteLine(health);
    return 0;
}
```

```output
100
```

Here `Clamp` has an integer contract and returns `int`. To use functions from different modules within one unit, refer to them by fully qualified names:

```cvolo
using System;

int main()
{
    Console.WriteLine(System.Math.Int.Abs(-42));
    Console.WriteLine(System.Math.Double.Sqrt(25.0));
    Console.WriteLine(System.Math.Float.Sqrt(9.0f));
    return 0;
}
```

```output
42
5.000000
3.000000
```

Explicit qualification does not require a mathematical object and avoids ambiguity when a user-defined type is also named `Math`.

## Mathematical Constants

`System.Math.Constants` defines global values of type `double`:

| Name | Value |
| --- | --- |
| `PI` | Ratio of circumference to diameter, approximately 3.141592653589793. |
| `E` | Base of the natural logarithm, approximately 2.718281828459045. |
| `Tau` | Twice π, approximately 6.283185307179586. |
| `NaN` | Special value representing a nonnumeric result. |
| `PositiveInfinity` | Positive infinity. |
| `NegativeInfinity` | Negative infinity. |

`System.Math.Float` also provides `PI` of type `float`. Single-precision code can use it directly without an unnecessary conversion from `double`.

```cvolo
using System;
using System.Math.Constants;

int main()
{
    double radius = 2.0;
    double circumference = Tau * radius;
    double area = PI * radius * radius;

    Console.WriteLine(circumference);
    Console.WriteLine(area);
    return 0;
}
```

```output
12.566371
12.566371
```

The constants π and e are represented with finitely many bits, so they are not exact mathematical numbers. Comparing geometric computation results requires accounting for precision and rounding.

## Choosing a Numeric Contract

Integer functions operate on finite-width representations. For example, signed `int` has an asymmetric range, and a rotation preserves the width of its bit word.

Floating-point functions operate with IEEE 754 and special values such as NaN, infinity, and signed zero. Do not apply their contracts to integer operations: floating-point `Abs`, for example, does not have the signed integer minimum problem.

## Intrinsics and Platform Functions

Some mathematical functions are declared with `[Intrinsic]` and implemented by the compiler. For example, population count can be represented by an appropriate LLVM operation and then by a machine instruction on the target processor.

Other functions use a native mathematical library. This allows platform implementations of `Tan`, `Atan2`, `Hypot`, and other transcendental computations.

This distinction does not require calling code to know external symbol names. Nor does it guarantee that every function executes as exactly one machine instruction on every architecture. Accuracy and performance depend on the operation, implementation, and compilation target.

## Further Reading

- [Integer Functions](05a-integer-math.md) - ranges, `Abs`, `Clamp`, bit counts, rotations, and byte swapping.
- [Floating-point Functions](05b-floating-point-math.md) - arithmetic, trigonometry, logarithms, rounding, and numeric classification.

General numeric type properties are covered in the [Book](../book/02-basics/2-2-primitive-types.md).
