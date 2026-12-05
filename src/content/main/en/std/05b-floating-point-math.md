# 3.2 Floating-point Functions

`System.Math.Float` and `System.Math.Double` provide the same set of fundamental mathematical operations for single and double precision. Their functions operate on IEEE 754 floating-point values, including special values, and preserve the result type of the corresponding module.

## Choosing Precision

| Module | Type | Width |
| --- | --- | ---: |
| `System.Math.Float` | `float` | 32 bits |
| `System.Math.Double` | `double` | 64 bits |

Functions share names but have different numeric signatures. Use an argument of the appropriate type for the selected module:

```cvolo
float single = System.Math.Float.Sqrt(2.0f);
double precise = System.Math.Double.Sqrt(2.0);
```

Double precision provides more significant bits and a larger exponent range. Neither type, however, represents every real number exactly.

In the following tables, `F` denotes the corresponding module's `float` or `double` rather than a generic function's type parameter.

## Roots, Powers, and Combined Operations

| Signature | Purpose |
| --- | --- |
| `F Sqrt(F x)` | Square root. |
| `F Cbrt(F x)` | Cube root. |
| `F Pow(F x, F y)` | Raises `x` to the power `y`. |
| `F Hypot(F x, F y)` | Hypotenuse length, accounting for intermediate overflow and loss of scale. |
| `F FMA(F x, F y, F z)` | Fused multiply-add with one rounding. |
| `F Abs(F x)` | Absolute value. |

```cvolo
using System;
using System.Math.Double;

int main()
{
    Console.WriteLine(Sqrt(25.0));
    Console.WriteLine(Cbrt(-8.0));
    Console.WriteLine(Pow(2.0, 3.0));
    Console.WriteLine(Hypot(3.0, 4.0));
    Console.WriteLine(FMA(2.0, 3.0, 4.0));
    return 0;
}
```

```output
5.000000
-2.000000
8.000000
5.000000
10.000000
```

`Hypot(x, y)` computes the mathematical expression `sqrt(x² + y²)` without unnecessary overflow or loss of very small intermediate values. A straightforward `x * x` may overflow even when the final length is representable.

`FMA` performs the mathematical operation `x * y + z` with a single final rounding. Separate multiplication and addition may round twice. At boundary cases, the two computation forms need not yield identical bits.

## Trigonometry

| Signature | Purpose |
| --- | --- |
| `F Sin(F x)` | Sine. |
| `F Cos(F x)` | Cosine. |
| `F Tan(F x)` | Tangent. |
| `F Asin(F x)` | Arcsine, with argument range -1 to 1. |
| `F Acos(F x)` | Arccosine, with argument range -1 to 1. |
| `F Atan(F x)` | Arctangent. |
| `F Atan2(F y, F x)` | Direction angle accounting for the signs of both coordinates. |
| `F ToRadians(F degrees)` | Converts degrees to radians. |
| `F ToDegrees(F radians)` | Converts radians to degrees. |

All trigonometric functions take or return angles in radians when the argument or result is angular. Explicit conversion is available for angles in degrees.

```cvolo
using System;
using System.Math.Double;

int main()
{
    double angle = ToRadians(90.0);
    Console.WriteLine(Sin(angle));
    Console.WriteLine(ToDegrees(Atan2(1.0, 1.0)));
    return 0;
}
```

```output
1.000000
45.000000
```

To determine a vector's direction, use `Atan2(y, x)` rather than `Atan(y / x)`. Division loses quadrant information and creates a separate case for a zero horizontal coordinate. `Atan2` accepts both coordinates directly, with `y` first and `x` second.

Do not test whether the cosine of 90 degrees is exactly zero: angle representation and function evaluation have finite precision.

## Exponentials and Logarithms

| Signature | Purpose |
| --- | --- |
| `F Exp(F x)` | e raised to `x`. |
| `F Exp2(F x)` | 2 raised to `x`. |
| `F Expm1(F x)` | e raised to `x` minus 1. |
| `F Log(F x)` | Natural logarithm. |
| `F Log2(F x)` | Base-2 logarithm. |
| `F Log10(F x)` | Base-10 logarithm. |
| `F Log1p(F x)` | Natural logarithm of `1 + x`. |

```cvolo
using System;
using System.Math.Double;

int main()
{
    Console.WriteLine(Exp2(3.0));
    Console.WriteLine(Log2(8.0));
    Console.WriteLine(Log10(100.0));
    Console.WriteLine(Log(1.0));
    return 0;
}
```

```output
8.000000
3.000000
2.000000
0.000000
```

For small arguments, prefer `Expm1(x)` and `Log1p(x)` to direct expressions `Exp(x) - 1` and `Log(1 + x)`. Subtracting nearby numbers or rounding the sum beforehand may lose a significant part of the result.

For example, when `x` is very small, the rounded value of `1 + x` may equal one even though its mathematical logarithm is nonzero. The specialized function is intended to reduce this error.

## Hyperbolic Functions

| Signature | Purpose |
| --- | --- |
| `F Sinh(F x)` | Hyperbolic sine. |
| `F Cosh(F x)` | Hyperbolic cosine. |
| `F Tanh(F x)` | Hyperbolic tangent. |
| `F Asinh(F x)` | Inverse hyperbolic sine. |
| `F Acosh(F x)` | Inverse hyperbolic cosine; real domain starts at 1. |
| `F Atanh(F x)` | Inverse hyperbolic tangent; finite real value for `-1 < x < 1`. |

These functions are not trigonometry in degrees or radians. They describe mathematical relationships associated with exponentials. For example, `Sinh(0)` is 0, `Cosh(0)` is 1, and `Tanh(0)` is 0.

## Rounding

| Function | For `2.5` | For `-2.5` |
| --- | ---: | ---: |
| `Floor` - toward negative infinity | 2 | -3 |
| `Ceil` - toward positive infinity | 3 | -2 |
| `Trunc` - toward zero | 2 | -2 |
| `Round` - nearest, ties away from zero | 3 | -3 |

These functions return a floating-point value of the same type, not an integer. For example, `Double.Floor(3.7)` returns a `double` equal to 3.0. A subsequent conversion to an integer type must separately account for its range and the validity of special values.

```cvolo
using System;
using System.Math.Double;

int main()
{
    Console.WriteLine(Floor(-2.5));
    Console.WriteLine(Ceil(-2.5));
    Console.WriteLine(Trunc(-2.5));
    Console.WriteLine(Round(-2.5));
    return 0;
}
```

```output
-3.000000
-2.000000
-2.000000
-3.000000
```

`Round` does not use ties-to-even as its primary contract. If an algorithm needs a different policy, do not replace that policy with an arbitrary call to `Round`.

## Comparison, Range, and Interpolation

| Signature | Purpose |
| --- | --- |
| `F Min(F x, F y)` | Smaller numeric value. |
| `F Max(F x, F y)` | Larger numeric value. |
| `F Clamp(F value, F lo, F hi)` | Restriction to an ordered range. |
| `F Lerp(F a, F b, F t)` | Linear interpolation using `t`. |
| `F Sign(F value)` | -1 for negative, 1 for positive, and the original value otherwise. |
| `F CopySign(F x, F y)` | Magnitude of `x` with the sign of `y`. |

For ordinary finite values, `Clamp` assumes `lo <= hi`. It neither sorts bounds nor validates input.

`Lerp(a, b, t)` corresponds to `a + t * (b - a)`. For `t = 0` or `t = 1`, ordinary finite computation describes the corresponding endpoint; values outside the interval from 0 to 1 represent extrapolation. Intermediate subtraction overflow or rounding prevents guaranteeing exact agreement with the ideal mathematical endpoints for every bit representation.

```cvolo
using System;
using System.Math.Double;

int main()
{
    double progress = Clamp(1.5, 0.0, 1.0);
    Console.WriteLine(Lerp(10.0, 20.0, progress));
    Console.WriteLine(Lerp(10.0, 20.0, 0.25));
    Console.WriteLine(CopySign(3.0, -1.0));
    return 0;
}
```

```output
20.000000
12.500000
-3.000000
```

## IEEE 754 Special Values

Not every floating-point result is finite. Classification functions return `bool`:

| Signature | Returns `true` when |
| --- | --- |
| `bool IsNaN(F x)` | The value is NaN. |
| `bool IsInf(F x)` | The value is positive or negative infinity. |
| `bool IsFinite(F x)` | The value is finite, including zero or a subnormal number. |
| `bool IsNormal(F x)` | The value is finite, nonzero, and normal. |
| `bool IsSubnormal(F x)` | The value is subnormal, with magnitude below the smallest positive normal value. |
| `bool SignBit(F x)` | The sign bit is set, including negative zero. |

To check for NaN, use `IsNaN` rather than comparison with the `NaN` constant: equality comparison with NaN does not establish the presence of that special value.

```cvolo
using System;
using System.Math.Double;

int main()
{
    Console.WriteLine(IsNaN(Sqrt(-1.0)));
    Console.WriteLine(IsInf(Log(0.0)));
    Console.WriteLine(IsFinite(42.0));
    Console.WriteLine(IsNormal(0.0));
    Console.WriteLine(SignBit(-0.0));
    return 0;
}
```

```output
1
1
1
0
1
```

Zero is finite but neither normal nor subnormal. Positive and negative zero are numerically equal, but `SignBit` distinguishes their representations.

## Domains and Invalid Arguments

The mathematical functions in this API return floating-point results, not `Result<T, E>`. For operations outside the real domain, the result may be NaN; at boundary cases it may be infinity.

| Expression | Result |
| --- | --- |
| `Sqrt(-1.0)` | NaN |
| `Log(-1.0)` | NaN |
| `Log(0.0)` | Negative infinity |
| `Asin(2.0)` | NaN |
| `Atanh(1.0)` | Positive infinity |

`Min` and `Max` use numeric semantics under which one NaN argument and one numeric argument yield the numeric result. Do not use this as a substitute for validating input. If invalid values must be rejected, check them before applying `Min`, `Max`, or `Clamp`.

## Validating Results

For a function whose result feeds game physics, geometry, or another calculation with a restricted domain, checking finiteness before further operations is useful:

```cvolo
using System.Math.Double;

Option<double> ComputeLength(double x, double y)
{
    if (!IsFinite(x) || !IsFinite(y))
    {
        return Option.None;
    }

    val length = Hypot(x, y);

    if (!IsFinite(length))
    {
        return Option.None;
    }

    return Option<double> { Some = length };
}
```

Here `Option` belongs to Base. The mathematics API itself does not need to know which error policy the application has chosen.

The exact final bits of transcendental results can depend on the target implementation. Avoid strict equality for arbitrary calculations when the task admits numerical error. Define appropriate absolute and relative tolerances for such algorithms.

See the [Math overview](05-math.md) and [integer functions](05a-integer-math.md).
