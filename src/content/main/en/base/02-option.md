# 2. `Option<T>`

`Option<T>` represents a value of type `T` that may be absent. This contract is useful for searches, selecting an element, or storing an optional reference: the absence of a result does not necessarily indicate an error.

The type belongs to Base and is available without `using System;`. Basic usage is covered in [Section 7.1, Optional Values](../book/07-errors/7-1-option.md), and optional value operators in [Section 7.2](../book/07-errors/7-2-optional-values.md).

## Declaration

The canonical union in Base is:

```cvolo
union Option<T>
{
    void None;
    T Some;
}
```

| Variant | Payload type | Purpose |
| --- | --- | --- |
| `None` | `void` | The value is absent. |
| `Some` | `T` | The value is present. |

Variant order matters: `None` is declared first. The compiler produces `None` when forming the default value of canonical `Option<T>`.

Do not redeclare `Option<T>` in an application. Special language rules are associated with the canonical SDK type, not merely with the presence of `None` and `Some` variants in an arbitrary union.

## Creating a Value

Create an optional integer. All tabs show alternative forms that create `Some` containing `42`.

```cvolo tab="Short form"
int? selected = 42;
```

```cvolo tab="Constructor"
val selected = Option<int>(42);
```

```cvolo tab="Variant initialization"
Option<int> selected = (Some: 42);
```

```cvolo tab="Full form"
val selected = Option<int> { Some = 42 };
```

In the first form, `int?` expands to `Option<int>` and the ordinary value `42` automatically becomes the payload of `Some`.

Base declares the constructors `Option(T value)` and `Option()`. The first forms `Some`, and the second forms `None`. The empty variant can also be formed contextually:

```cvolo tab="Contextual form"
int? selected = Option.None;
```

```cvolo tab="Variant initialization"
Option<int> selected = (None: void);
```

```cvolo tab="Default value"
Option<int> selected = default;
```

In `Option.None`, the payload type is obtained from context. Consequently, `var selected = Option.None;` cannot determine the variable's type. An expected type is necessary to form an empty value.

`void` does not represent a stored value. Here it is used only to select the payload-free variant. The optional type `void?` is not permitted.

## Checking for a Value

Suppose a connected device may have an associated channel number. Channel `0` is valid and must not represent absence:

```cvolo
int? FindChannel(bool connected)
{
    if (!connected)
    {
        return Option.None;
    }

    return 0;
}

int main()
{
    val connected = FindChannel(true);
    val disconnected = FindChannel(false);

    if (connected is Some channel)
    {
        if (channel != 0)
        {
            return 1;
        }
    }
    else
    {
        return 2;
    }

    if (disconnected is None)
    {
        return 0;
    }

    return 3;
}
```

Presence is determined by the active variant, not by the contents of `T`. `Some(0)` and `None` are distinct, just as `Some(false)` and `None` are distinct for `Option<bool>`.

The check can be performed without extracting the payload:

```cvolo
if (connected is Some)
{
    // The value is present.
}
```

Alternatively, handle both variants with `switch`:

```cvolo
switch (connected)
{
    case Some channel:
        return channel == 0 ? 0 : 1;

    case None:
        return 2;
}
```

This fragment can conclude a function returning `int`. As with other unions, control does not automatically fall through from one `case` to another.

### The `IsSome()` Method

`bool IsSome()` determines whether an optional value contains data. It returns `true` when `Some` is active and `false` when `None` is active.

| State | `IsSome()` |
| --- | --- |
| `Some(0)` | `true` |
| `Some(42)` | `true` |
| `None` | `false` |

The method only checks for presence: it does not extract the payload, change the active variant, or transfer ownership of a contained resource.

```cvolo
int main()
{
    int? selected = 0;
    int? missing = Option.None;

    if (!selected.IsSome())
    {
        return 1;
    }

    return missing.IsSome() ? 2 : 0;
}
```

Both checks concern the presence of a value, not whether it equals zero. The method suits Boolean conditions that do not need the container's payload. When the value itself is needed, prefer `is Some value` or `switch`: these forms check the variant and provide access to its data. A method call alone should not be treated as proof of the active variant for a subsequent direct read of `Some`.

## Extracting the Payload and Providing a Fallback

Directly reading `selected.Some` is permitted only with proof of the active variant, as described in [Section 4.3, Unions](../book/04-types/4-3-union.md). The mere existence of the `Some` variant does not permit reading its payload.

If absence can be replaced with a known valid result, use `??`:

```cvolo
int? configuredPort = Option.None;
val port = configuredPort ?? 8080;
```

`port` has type `int` and contains `8080`. If `configuredPort` contained `Some(1234)`, the result would be `1234`. The right operand is needed only when the value is absent. If the fallback itself has type `Option<T>`, the operator preserves the optional result type: for example, `configuredPort ?? otherPort` also has type `int?` when `otherPort` is an `int?`.

The conditional access operator `?.` provides access to a field of a present value:

```cvolo
struct Device
{
    int Channel;
}

int main()
{
    Device? device = Device { Channel = 7 };
    val channel = device?.Channel;

    return (channel ?? -1) == 7 ? 0 : 1;
}
```

`device?.Channel` has type `Option<int>`. If the device is absent, the result is also `None`. If the field or called method itself returns `Option<U>`, conditional access introduces another `Option` layer without automatically merging the two absence states. This distinguishes an absent receiver from the absence of a value returned by its operation.

## Optional References

For a reference that may be absent, use `Option<ref T>` or `Option<refvar T>`. This differs from a reference to an existing optional value.

| Type | Meaning |
| --- | --- |
| `Option<ref Point>` | An optional read-only reference to a point. |
| `Option<refvar Point>` | An optional mutable reference to a point. |
| `ref Option<Point>` | A read-only reference to an optional point container. |

For the first two cases, absence is expressed through `None`. In the last case, the reference to the container exists, but the container may not contain a `Point`.

```cvolo
struct Point
{
    int X;
    int Y;
}

int main()
{
    Point point(X: 10, Y: 20);
    Option<ref Point> selected = (Some: ref point);

    if (selected is Some position)
    {
        return position.X == 10 ? 0 : 1;
    }

    return 2;
}
```

An optional reference does not own the point or extend its lifetime. Borrowing rules continue to apply even when a reference is stored inside a union.

## Ownership and Memory Representation

`Option<T>` preserves the properties of its payload. If `T` is a move-only resource type, passing the container by value may also transfer ownership. The existence of the `None` variant does not make the entire type freely copyable.

If a resource only needs to be read, access the container by reference. With `switch (ref value)`, the compiler can provide access to the payload by reference without moving it into the branch variable.

For an ordinary optional number, the compiler needs to store variant information separately from the number. Eligible optional references use null-pointer optimization (NPO): absence can be represented by a zero address because an existing safe reference cannot be null.

This is an internal representation optimization, not permission to use `null` instead of `Option.None` in safe code. Determine sizes for the concrete type and target platform with `sizeof<T>()`.

## Related Base Declarations

- [`default`](04-default.md) forms `None` regardless of whether a default value can be formed for `T`.
- [`Result<T, E>`](03-result.md) also conveys a specific reason for failure.
- The [formatting mechanism](07-formatting.md) supports displaying canonical `Option<T>` with its active variant.
