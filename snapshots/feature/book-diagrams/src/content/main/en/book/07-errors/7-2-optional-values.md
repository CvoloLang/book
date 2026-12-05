# 7.2 Working with Optional Values

In [Section 7.1, "Optional Values"](7-1-option.md), we learned to return `Option<T>` from functions. Now we need to retrieve its payload and determine how the program should behave when a value is absent.

## Checking with `is`

Let's continue the checkpoint example. This time, the function returns the entire `Point` structure instead of a single coordinate:

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

Point? FindCheckpoint(int id)
{
    if (id == 1)
    {
        return Point
        {
            X = 10,
            Y = 20
        };
    }

    return Option.None;
}

int main()
{
    val checkpoint = FindCheckpoint(1);

    if (checkpoint is Some point)
    {
        Console.WriteLine($"X: {point.X}, Y: {point.Y}");
    }
    else
    {
        Console.WriteLine("Checkpoint not found");
    }

    return 0;
}
```

```output
X: 10, Y: 20
```

The expression `checkpoint is Some point` performs two operations: it checks whether a value is present and binds that value to the name `point` on success. The type of `point` is `Point`, not `Point?`, so its fields can be accessed normally.

If the value is absent, the condition is false. You can also test absence directly with `checkpoint is None`. This check does not require a binding because `None` carries no data.

## Handling Both Variants with `switch`

When each variant requires its own branch, the familiar `switch` construct is useful:

```cvolo
switch (checkpoint)
{
    case Some point:
        Console.WriteLine($"X: {point.X}, Y: {point.Y}");

    case None:
        Console.WriteLine("Checkpoint not found");
}
```

The `Some` branch receives the checkpoint's coordinates, and `None` handles absence. Both union variants are listed in this example. Do not read the `Some` field without establishing that it is active.

## The `??` Operator

Sometimes a fallback is sufficient when data is missing. For example, the camera should remain at coordinate `0` if a checkpoint is absent.

The `??` operator retrieves the payload of `Some` or evaluates its right operand if `None` is active:

```cvolo tab="The ?? operator"
int? savedX = Option.None;
val cameraX = savedX ?? 0;
```

```cvolo tab="Using a condition"
int? savedX = Option.None;
var cameraX = 0;

if (savedX is Some x)
{
    cameraX = x;
}
```

In both cases, `cameraX` has type `int` and value `0`. If `savedX` contains `42`, the result is `42`. The right operand of `??` is used only when the left operand is absent. It may be an expression or a function call rather than just a literal.

The result type depends on the right operand. If the fallback is itself optional, the optional type is preserved:

```cvolo
int? preferred = Option.None;
int? backup = 20;

val selected = preferred ?? backup;
Console.WriteLine(selected ?? 0);
```

```output
20
```

`selected` has type `Option<int>`. If both operands hold `None`, the result is also `None`. The operator does not turn an absent value into an arbitrary `int` when the fallback may also be absent.

## Conditional Access with `?.`

The `?.` operator accesses fields of an optional instance only when a value is present:

```cvolo
val checkpoint = FindCheckpoint(1);
val x = checkpoint?.X;
Console.WriteLine(x ?? 0);
```

```output
10
```

The type of `x` is `int?`. If `checkpoint` contains a `Point`, the result contains its `X` coordinate. If the point is missing, the result holds `None`. Methods can be called in the same way:

```cvolo
extension Point
{
    int SumCoordinates()
    {
        return X + Y;
    }
}
```

```cvolo
val checkpoint = FindCheckpoint(1);
val missing = FindCheckpoint(9);

Console.WriteLine(checkpoint?.SumCoordinates() ?? 0);
Console.WriteLine(missing?.SumCoordinates() ?? 0);
```

```output
30
0
```

On the `None` path, the call does not take place, and its arguments are not evaluated. If a method returns `void`, a conditional call performs the action only when the instance exists and does not construct `Option<void>`.

> **Important:** In the current version, `?.` cannot be used to assign to a field. Also, if the member already returns `Option<T>`, the operator adds another layer of `Option` rather than flattening the two layers into one. This distinguishes an absent receiver from an absent value returned by its method.

## Choosing a Handling Construct

| Construct | Purpose |
| --- | --- |
| `is Some value` | Retrieve the payload and perform actions when it is present. |
| `switch` | Handle both variants separately. |
| `??` | Select a fallback value. |
| `?.` | Access a field or method only when the instance exists. |

An optional type does not override ownership rules. If the payload requires a move, extracting or passing it must follow those rules. `Option<T>` does not make resource-owning values freely copyable.

## What's Next

[Section 7.3, "Operation Results"](7-3-result.md) introduces `Result<T, E>`, which can communicate not only the absence of a successful result but also the reason an operation failed.
