# 7. Rules and Semantics of `foreach`

This article describes the permitted loop forms, source requirements, and iteration variable semantics. Unlike the [lowering model](05-foreach-lowering.md), it focuses on rules that source-code authors must observe.

## Syntax

```text
foreach (val item in source) { ... }
foreach (var item in source) { ... }
foreach (refvar item in source) { ... }
foreach (int item in source) { ... }
```

The ellipsis in this diagram denotes the loop body. The explicitly typed form specifies the expected element type. For `refvar`, the type is inferred from the source; the explicit form `refvar int item` is not supported by this syntax.

## Permitted Sources

| Source | Element determination |
| --- | --- |
| Fixed-size array `T[N]` | Type `T`, bound `N`. |
| Slice | Slice element type and length. |
| User-defined type | Return type of the resolved `Current()` method. |

Implementing a particular SDK interface is not a prerequisite for structural iteration. A user-defined source requires accessible methods with suitable signatures.

## Variable Binding

`var` on an iteration variable denotes a mutable local copy, not a mutable reference to the original storage location.

```cvolo
using System;

int main()
{
    var int[3] values = { 1, 2, 3 };

    foreach (var item in values)
    {
        item *= 10;
        Console.WriteLine(item);
    }

    Console.WriteLine(values[0]);
    return 0;
}
```

```output
10
20
30
1
```

The array contents have not changed. To modify the elements themselves, use `refvar`:

```cvolo
foreach (refvar item in values)
{
    item *= 10;
}
```

After this loop, the array contains 10, 20, and 30. Whether this form is permitted depends on the mutability of the access path to the source.

## Enumerator Contract

A user-defined type provides `GetEnumerator()`, and its returned type provides `MoveNext()` returning `bool` and `Current()` without additional arguments.

```cvolo
struct Range
{
    int Start;
    int Count;
}

struct RangeEnumerator
{
    int Value;
    int Remaining;
}

extension Range
{
    RangeEnumerator GetEnumerator()
    {
        return RangeEnumerator { Value = Start - 1, Remaining = Count };
    }
}

extension RangeEnumerator
{
    bool MoveNext()
    {
        if (Remaining <= 0)
        {
            return false;
        }

        Value += 1;
        Remaining -= 1;
        return true;
    }

    int Current()
    {
        return Value;
    }
}
```

The example assumes that intermediate numbers are representable by `int`. This is a computed sequence: no array of elements is created.

```cvolo
Range rows(Start: 5, Count: 3);

foreach (val row in rows)
{
    Console.WriteLine(row);
}
```

```output
5
6
7
```

The names `Range` and `RangeEnumerator` are not special. Accessibility follows ordinary name resolution and method visibility rules.

## Return Type of `Current()`

| `Current()` type | `val item` | `var item` | `refvar item` |
| --- | --- | --- | --- |
| `T` | Read-only value | Mutable copy | Not permitted |
| `ref T` | Read access | Mutable copy | Not permitted |
| `refvar T` | Read access | Mutable copy | Mutable reference |

The copying form requires that obtaining the corresponding value be valid. The loop itself does not introduce permission to copy a resource type contrary to its ownership semantics.

When `Current()` returns a reference, its provenance must be preserved. A reference to a method-local temporary cannot be returned merely to satisfy an iteration form.

## Lifetime of an Iteration Reference

The iteration variable belongs to the loop body. Reference access must end within the corresponding iteration. Storing the reference in global state or returning it beyond the permitted scope is invalid.

The prohibition on conflicting source modification does not restrict every operation on elements. Modifying the current element through the provided `refvar item` is precisely the purpose of this form. Replacing the entire source or making a call that can invalidate its storage has a different meaning and must be checked separately.

## Control Flow

`break` terminates the loop; `continue` terminates the current iteration and transfers control to the next check. Both transitions preserve registered final actions of the exited scope. A nested `foreach` has its own traversal state; whether it can access the same source depends on active borrows.

An enumerator with a destructor is destroyed when its lifetime ends. No separate `Dispose` contract is required.

## Diagnostics

| Diagnostic | Cause |
| --- | --- |
| `CVL1080` | No suitable `GetEnumerator()`. |
| `CVL1081` | No suitable `MoveNext()`. |
| `CVL1082` | No valid `Current()`. |
| `CVL1083` | `MoveNext()` does not return `bool`. |
| `CVL1085` | Explicit element type does not match the source. |
| `CVL1086` | `refvar` requested for a by-value result. |
| `CVL1087` | `refvar` requested with read-only access. |
| `CVL1090` | A required method is inaccessible. |

Diagnostics should identify the violated contract rather than require users to introduce a dummy enumerator or an unsafe type conversion.

See the [Book chapter on custom enumerators](../book/06-collections/6-5-custom-enumerators.md) and [lifetime analysis](11-reference-lifetimes.md).
