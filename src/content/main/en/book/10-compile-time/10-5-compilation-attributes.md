# 10.5 Attributes and Compilation Control

When designing a program, the developer defines data and algorithms, while the compiler translates them into executable code. Sometimes an ordinary declaration is insufficient to communicate a requirement to the compiler. For example, a function's result usage may need to be checked, or inlining of a particular function may need to be controlled when investigating performance.

[Section 4.15, "Attributes"](../04-types/4-15-attributes.md) introduced attributes as a way to describe declaration contracts. Now examine their effects on compilation and machine representation. This continues the previous attribute section rather than introducing attribute syntax again.

## Attributes as compiler directives

An attribute precedes the declaration of a type, function, or other supported program element. The compiler checks whether its application is permitted and uses the corresponding semantics during analysis or code generation.

For example, `[MustUse]` concerns return value usage, `[StrictMutability]` concerns an instance access contract, and `[Inline]` concerns call generation and optimization.

Base attributes are represented by built-in declarations. `[Inline]` uses the following marker type:

```cvolo
public builtin struct InlineAttribute {}
```

This is an existing Base declaration, not user code. The compiler resolves `[Inline]` to the corresponding intrinsic attribute. The attribute does not add an `InlineAttribute` instance to every function or execute as a call when the function is used. Its effect is defined by the compiler.

An arbitrary structure whose name ends in `Attribute` does not automatically create a new optimization or safety rule. Built-in attribute semantics are implemented in the compiler.

## Function inlining

In an ordinary function call, control transfers to the function's machine code and returns to the caller upon completion. **Inlining** allows an optimizer to replace a call with computations from the function body.

This can be useful for small operations performed repeatedly. Consider a function that converts two-dimensional map cell coordinates into a linear array index:

```cvolo
using System;

[Inline]
int CellIndex(int x, int y, int width)
{
    return y * width + x;
}

int main()
{
    int[6] heights = { 10, 20, 30, 40, 50, 60 };
    val index = CellIndex(1, 1, 3);

    Console.WriteLine(heights[index]);
    return 0;
}
```

```output
50
```

The map has two rows of three elements. For coordinates `(1, 1)`, the function calculates index `4`, containing height `50`. The example assumes coordinates within the map bounds.

`[Inline]` communicates a request for inlining. In the current LLVM backend, it corresponds to the `alwaysinline` attribute in the intermediate representation. Final machine code depends on subsequent LLVM processing; the attribute alone does not guarantee a particular instruction sequence or speedup.

Conceptually, the transformation can be represented as follows:

```cvolo tab="Original call"
val index = CellIndex(1, 1, 3);
```

```cvolo tab="Inlining illustration"
val index = 1 * 3 + 1;
```

The second form illustrates substitution of a small function's body, not the compiler's actual output. The optimizer may perform additional transformations, including replacing the whole calculation with the constant `4`.

## Inlining instance methods

The attribute can also be applied to a method declared in an extension block. For example, distance calculations often use squared vector length, allowing distances to be compared without calculating a square root:

```cvolo
using System;

struct Vector2
{
    int X;
    int Y;
}

extension Vector2
{
    [Inline]
    int LengthSquared()
    {
        return X * X + Y * Y;
    }
}

int main()
{
    Vector2 offset(X: 3, Y: 4);
    val radiusSquared = 6 * 6;

    if (offset.LengthSquared() <= radiusSquared)
    {
        Console.WriteLine("Object is in range");
    }

    return 0;
}
```

```output
Object is in range
```

The vector has a squared length of `25`, and the permitted squared radius is `36`. The object is within the specified radius. With large coordinates, integer multiplication overflow must be considered separately; the example uses small values.

The method reads the structure's fields, so the compiler infers read-only access. `[Inline]` does not change instance mutability rules and does not require explicit `ref this`. An inlining directive is independent of the access contract.

## Preventing inlining

`[NeverInline]` instructs the compiler not to inline the annotated function. The LLVM backend communicates this requirement through `noinline`.

For example, when analyzing performance, preserving a separate call to a score calculation function can make it easier to examine in a profiler:

```cvolo
using System;

[NeverInline]
int CalculateScore(int kills, int assists)
{
    return kills * 100 + assists * 50;
}

int main()
{
    Console.WriteLine(CalculateScore(3, 2));
    return 0;
}
```

```output
400
```

The score calculation is unchanged by the attribute. The permitted call optimization changes. Even with `[NeverInline]`, the compiler may optimize the function body and perform other valid transformations, so the attribute does not guarantee preservation of every source instruction or a separate symbol under all build configurations.

Do not automatically choose `[Inline]` for small functions and `[NeverInline]` for large ones. The optimizer already makes decisions using its heuristics. Additional directives are useful when addressing a specific measured problem or studying code generation reproducibly.

### Conflicting directives

A single function cannot simultaneously require and prohibit inlining:

```cvolo
[Inline]
[NeverInline]
int CellIndex(int x, int y, int width)
{
    return y * width + x;
}
```

The compiler rejects conflicting attributes with diagnostic `CVL1400`.

Recursive functions are a separate case. If a recursive function is marked `[Inline]`, the current compiler produces warning `CVL1401`: LLVM may ignore the request. This is a warning, not an unconditional compilation prohibition. The behavior is covered by the test `Inline_On_Recursive_Function_Warns_But_Still_Runs`.

## Structure layout and attributes

In [10.2, "Type Size and Alignment"](10-2-size-and-alignment.md) and [10.3, "Field Offsets"](10-3-field-offsets.md), we examined how field declaration order affects layout.

Release 0.0.21-alpha does not support `[SequentialLayout]`. Fields are laid out in declaration order with natural alignment; concrete specializations of a generic structure also have layouts determined by their fields:

```cvolo
using System;

struct Record<T>
{
    byte Kind;
    T Value;
}

int main()
{
    Console.WriteLine($"Size: {sizeof<Record<int>>()}");
    Console.WriteLine($"Value: {offsetof<Record<int>>(Value)}");
    return 0;
}
```

```output
Size: 8
Value: 4
```

`Record<int>` retains `Kind` before `Value`. `Value` still uses natural alignment, and the structure may contain padding. Declaration order does not define packing, arbitrary offsets, or a universal binary format.

If layout is part of a particular contract, verify it using `sizeof`, `alignof`, and `offsetof`. Change field order to reduce padding deliberately. Native interoperability is covered in Chapter 12.

**Development branch `develop/0.0.21` (243d157):** `[SequentialLayout]` is supported on structures, including generic structures. It prevents automatic field reordering while preserving natural alignment. This revision requires the attribute on structures crossing the C ABI by value, including nested by-value structures. See [10.2](10-2-size-and-alignment.md) and [12.3](../12-ffi/12-3-native-data.md).

## Warnings and errors

Some attributes affect source-code checking rather than machine instruction placement. For example, `[MustUse]` helps detect accidental omission of a calculation's result.

```cvolo
[MustUse]
int CalculateScore(int kills, int assists)
{
    return kills * 100 + assists * 50;
}
```

Ignoring this function's result produces a compiler warning (`CVL1013` in the current implementation). The score calculation itself does not require a runtime check merely because the attribute is present.

Distinguish three situations:

- The result is needed: use it, for example by assigning it to a state field.
- The result genuinely is not needed: express intentional discard with `_ =` if meaningful for this operation.
- The warning does not apply to a verified contract: consider targeted suppression.

For example, [Section 4.7, "Extension Blocks"](../04-types/4-7-extension-blocks.md) discussed automatic method mutability inference. To retain that style and suppress only warning `CVL1011` for a particular method, use:

```cvolo
struct Point
{
    int X;
    int Y;
}

extension Point
{
    [SuppressWarning("CVL1011")]
    void Move(int dx, int dy)
    {
        X += dx;
        Y += dy;
    }
}
```

The attribute suppresses the specified warning, but the compiler still determines that `Move` mutates the instance. Reference and mutability rules continue to apply. Suppression must not be used to circumvent safety requirements.

`SuppressWarning` requires one string argument with a known warning identifier. The argument `42` or an invented identifier is invalid. Compilation errors cannot be suppressed this way.

## Distinguishing attribute purposes

| Attribute | Target | Purpose |
| --- | --- | --- |
| `[Inline]` | Function, method, or constructor | Inlining directive |
| `[NeverInline]` | Function, method, or constructor | Prevent inlining |
| `[MustUse]` | Supported callable declarations and types | Warn about ignored results |
| `[StrictMutability]` | Structure | Explicit instance access in methods |
| `[SuppressWarning("CVL1011")]` | Supported declaration | Suppress one known warning |

These directives apply to different compilation stages and do not replace one another. For example, `[Inline]` does not make a variable constant, and `[SuppressWarning]` does not change a program's algorithm.

Attributes associated with unsafe memory access and native calls require separate discussion. Do not add them merely for optimization without understanding the obligations they impose.

## Verifying compilation results

Do not judge machine code from the presence of an attribute alone. Cvolo's inlining attribute tests verify both execution correctness and the presence of `alwaysinline` or `noinline` in LLVM IR. Layout tests check sizes, alignments, and offsets, including composite types and different targets.

When using these features in application code, follow a useful sequence:

1. Implement correct behavior without additional optimizer directives.
2. Establish a layout requirement or measure a specific performance problem.
3. Add only the necessary attribute.
4. Verify that behavior is unchanged and that actual layout or code generation satisfies the requirement.

## What's next

This chapter examined information available before a program runs: constant expressions, size, alignment, offsets, type information, and compiler directives. Chapter 11 turns to low-level programming, where these properties are especially important when working directly with memory.
