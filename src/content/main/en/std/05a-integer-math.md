# 3.1 Integer Functions

The integer modules of `System.Math` provide operations on fixed-width numbers. The distinction between signed and unsigned types matters not only for their ranges, but also for comparisons and the interpretation of certain results.

## Value Ranges

Each integer module provides `MinValue` and `MaxValue` for its corresponding type.

| Module | Bits | Minimum | Maximum |
| --- | ---: | ---: | ---: |
| `SByte` | 8 | -128 | 127 |
| `Byte` | 8 | 0 | 255 |
| `Short` | 16 | -32768 | 32767 |
| `UShort` | 16 | 0 | 65535 |
| `Int` | 32 | -2147483648 | 2147483647 |
| `UInt` | 32 | 0 | 4294967295 |
| `Long` | 64 | -9223372036854775808 | 9223372036854775807 |
| `ULong` | 64 | 0 | 18446744073709551615 |

Operations return values of the same numeric type unless a particular signature specifies otherwise. For example, `System.Math.Byte.PopCount` returns `byte`, not `int`.

## Operation Summary

In this table, `T` denotes the module's concrete type rather than a type parameter of a single generic function.

| Signature | Availability | Purpose |
| --- | --- | --- |
| `T Abs(T value)` | Signed | Absolute value within the fixed width. |
| `T Sign(T value)` | Signed | -1, 0, or 1 according to sign. |
| `T Min(T x, T y)` | All | Smaller number. |
| `T Max(T x, T y)` | All | Larger number. |
| `T Clamp(T value, T lo, T hi)` | All | Restriction to an ordered range. |
| `T LeadingZeros(T x)` | All | Number of leading zero bits. |
| `T TrailingZeros(T x)` | All | Number of trailing zero bits. |
| `T PopCount(T x)` | All | Number of set bits. |
| `T ByteSwap(T x)` | 16, 32, 64 bits | Reversed byte order. |
| `T RotateLeft(T x, uint amount)` | All | Left rotation. |
| `T RotateRight(T x, uint amount)` | All | Right rotation. |

## `Min`, `Max`, and `Clamp`

Comparisons use the numeric ordering of the corresponding type, rather than comparing bit representations as unsigned numbers.

```cvolo
using System;
using System.Math.Int;

int main()
{
    Console.WriteLine(Min(-4, 3));
    Console.WriteLine(Max(-4, 3));
    Console.WriteLine(Clamp(120, 0, 100));
    Console.WriteLine(Clamp(-5, 0, 100));
    Console.WriteLine(Clamp(45, 0, 100));
    return 0;
}
```

```output
-4
3
100
0
45
```

`Clamp` assumes `lo <= hi`. When this condition holds, a number below the range is replaced by the lower bound, a number above it by the upper bound, and a number within it is returned unchanged. The implementation using `Max(lo, Min(hi, value))` does not independently sort the bounds. Reversed bounds are not a valid range and must be corrected by the caller.

## Absolute Value and the Minimum Number

A signed type has one more negative value than positive values. The mathematical absolute value of `-2147483648` is 2147483648, but this number cannot be represented by `int`.

The `Abs` contract preserves the result type. For the minimum signed value, it returns the minimum value itself:

```cvolo
using System;
using System.Math.Int;

int main()
{
    Console.WriteLine(Abs(-42));
    Console.WriteLine(Abs(MinValue));
    Console.WriteLine(Sign(-7));
    Console.WriteLine(Sign(0));
    Console.WriteLine(Sign(7));
    return 0;
}
```

```output
42
-2147483648
-1
0
1
```

Therefore, `Abs(x)` does not guarantee a nonnegative result for every signed argument. If the exact mathematical magnitude of the minimum value is required, choose a sufficiently wide type beforehand or handle that case separately.

## Counting Bits

`LeadingZeros` counts zero bits from the most significant end of a word, `TrailingZeros` counts from the least significant end, and `PopCount` counts all set bits regardless of position.

```text
byte: 00010100
      ^^^   ^^  LeadingZeros = 3, TrailingZeros = 2
         ^ ^    PopCount = 2
```

```cvolo
using System;
using System.Math.Byte;

int main()
{
    byte mask = 20;
    Console.WriteLine(LeadingZeros(mask));
    Console.WriteLine(TrailingZeros(mask));
    Console.WriteLine(PopCount(mask));
    return 0;
}
```

```output
3
2
2
```

For a zero word, both zero-counting functions return the type's width. `PopCount(0)` returns 0. For negative signed numbers, counting operates on all bits of the fixed-width representation; the sign bit is not excluded.

A practical example is counting active flags in a bit mask:

```cvolo
uint flags = 0x15U;
uint active = System.Math.UInt.PopCount(flags);
```

The mask 0x15 contains three set bits, so `active` equals 3.

## Rotations

An ordinary shift may discard bits that leave the word. A rotation moves those bits to the opposite end:

```text
RotateLeft(10000001, 1)  = 00000011
RotateRight(10000001, 1) = 11000000
```

```cvolo
using System;
using System.Math.Byte;

int main()
{
    byte value = 129;
    Console.WriteLine(RotateLeft(value, 1U));
    Console.WriteLine(RotateRight(value, 1U));
    Console.WriteLine(RotateLeft(value, 9U));
    return 0;
}
```

```output
3
192
3
```

The rotation amount has type `uint`. For types of width 8, 16, 32, and 64 bits, the lowest 3, 4, 5, and 6 bits of the amount are used, respectively. A rotation by the word width is therefore equivalent to rotating by zero.

Rotations are useful for processing fixed-width bit representations. They do not perform arithmetic multiplication while preserving every discarded bit.

## Byte Swapping

`ByteSwap` reverses the byte order within a word without changing its width. Eight-bit modules do not need a separate function, and none is declared in their API.

```cvolo
using System;

int main()
{
    uint value = 0x12345678U;
    uint reversed = System.Math.UInt.ByteSwap(value);

    if (reversed == 0x78563412U)
    {
        Console.WriteLine("OK");
    }

    return 0;
}
```

```output
OK
```

```text
12 34 56 78  -->  78 56 34 12
```

This operation changes the numeric bit representation. Data interchange between platforms must also account for the byte order of the source and target formats. An unconditional `ByteSwap` is not a universal replacement for conversion from a specified byte order to native byte order.

## Recommendations

Use the precise module when word width matters. Do not use signed `Abs` as a range check or assume that `Clamp` corrects reversed bounds. For bit operations, choose an unsigned type when it better expresses the purpose of the data.

See the [Math overview](05-math.md) and [floating-point functions](05b-floating-point-math.md).
