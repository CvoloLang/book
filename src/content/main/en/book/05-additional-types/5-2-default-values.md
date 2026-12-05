# 5.2 Default Values

When creating an instance, it is sometimes necessary to put its data in an initial state. For example, before processing a new frame, a graphics subsystem may reset its counters for rendered objects and completed operations. If a structure contains several counters, there is no need to assign zero to each field individually.

Cvolo uses the `default` expression to obtain a default value. The compiler determines the value for a given type and whether constructing it is permitted.

## Obtaining a default value

A type can be specified in parentheses after `default`:

```cvolo
val count = default(int);
val elapsed = default(double);
val isActive = default(bool);
```

For numeric types, the default value is zero; for `bool`, it is `false`.

| Type | Default value |
| --- | --- |
| `int` | `0` |
| `float`, `double` | `0` |
| `bool` | `false` |
| `char` | Character with code `0` |

Here we use `val` because the values do not change. Use `var` if they need to be modified later, as in [Section 2.1, "Variables and Mutability"](../02-basics/2-1-variables-and-mutability.md).

The expression `default(int)` has type `int`, not some universal type that can be converted to any value.

## Default values in structures

Describe the statistics collected by a game engine while rendering a frame:

```cvolo
struct FrameStats
{
    int DrawCalls;
    int Triangles;
    double Elapsed;
}
```

At the beginning of a new frame, all counters should be zero. Construct a `FrameStats` instance with `default`:

```cvolo tab="Using default"
var stats = default(FrameStats);
```

```cvolo tab="Explicit initialization"
var stats = FrameStats
{
    DrawCalls = 0,
    Triangles = 0,
    Elapsed = 0.0
};
```

Both forms produce the same state. In the first tab, the compiler obtains the default value for each structure field. In the second, the values are specified manually.

This avoids repeating the field list whenever the initial state is required. If a new counter with a valid default value is later added to `FrameStats`, existing `default(FrameStats)` expressions will initialize it as well.

Consider a complete program that processes a frame, prints the accumulated statistics, and then resets them before starting the next frame:

```cvolo
using System;

struct FrameStats
{
    int DrawCalls;
    int Triangles;
    double Elapsed;
}

int main()
{
    var stats = default(FrameStats);

    stats.DrawCalls = 4;
    stats.Triangles = 1200;

    Console.WriteLine($"Calls: {stats.DrawCalls}, triangles: {stats.Triangles}");

    stats = default(FrameStats);

    Console.WriteLine($"Calls: {stats.DrawCalls}, triangles: {stats.Triangles}");

    return 0;
}
```

```output
Calls: 4, triangles: 1200
Calls: 0, triangles: 0
```

The first `default(FrameStats)` expression creates an initial value; the second creates a new value to assign to `stats`. It does not call a reset method on the existing instance.

## Contextual `default`

When the expected type is already known to the compiler, it need not be repeated after `default` in certain expressions. For instance, a structure field's type is known from its declaration.

Suppose that the number of draw calls is already available, but the triangle count and elapsed time have not yet been measured. Initialize the latter two fields with their default values:

```cvolo tab="Short form"
var stats = FrameStats
{
    DrawCalls = 4,
    Triangles = default,
    Elapsed = default
};
```

```cvolo tab="Explicit type"
var stats = FrameStats
{
    DrawCalls = 4,
    Triangles = default(int),
    Elapsed = default(double)
};
```

The compiler uses the default value of `int` for `Triangles` and of `double` for `Elapsed`.

> **Important:** `default` does not mean omitted fields are automatically initialized. Ordinary structure initialization must initialize all required fields. Writing `Triangles = default` explicitly supplies a field value rather than omitting it.

## Nested structures

Default-value rules also apply to composite types from [Section 4.4, "Composition"](../04-types/4-4-composition.md). When a field is itself a structure, the compiler checks whether its fields can be initialized with default values.

For example, a rectangular image region can be described by a position and dimensions:

```cvolo
struct Point
{
    int X;
    int Y;
}

struct Size
{
    int Width;
    int Height;
}

struct Viewport
{
    Point Position;
    Size Dimensions;
}
```

```cvolo
val viewport = default(Viewport);
```

After initialization, `viewport.Position.X`, `viewport.Position.Y`, `viewport.Dimensions.Width`, and `viewport.Dimensions.Height` are all zero.

A fixed-size array follows a similar principle: if its element type supports a default value, every element receives that value. The array's size does not change.

## Default enumeration values

For enumerations (`enum`), `default` corresponds to the numeric value `0`. When designing an enumeration, consider which variant represents the initial state.

```cvolo
using System;

enum RenderMode
{
    Disabled,
    Wireframe,
    Shaded
}

int main()
{
    val mode = default(RenderMode);

    if (mode == RenderMode.Disabled)
    {
        Console.WriteLine("Rendering is disabled");
    }

    return 0;
}
```

```output
Rendering is disabled
```

In this enumeration, `Disabled` corresponds to zero, so `default(RenderMode)` produces that variant. When variants are assigned explicit numeric values, do not assume the default is always the first declared variant: the numeric value zero remains decisive. If the enumeration has no variant with that value, `default` should not be treated as a guaranteed declared variant.

See [Section 4.2, "Enumerations"](../04-types/4-2-enum.md) for more about variant values.

## Default values and constructors

The `default` expression does not invoke a user-defined constructor. This matters when a constructor establishes an initial state that differs from the default values of the fields.

Suppose a constructor sets a player's health to its maximum:

```cvolo
struct HealthState
{
    int Current;
    int Maximum;
}

extension HealthState
{
    HealthState(int maximum)
    {
        Current = maximum;
        Maximum = maximum;
    }
}
```

```cvolo
val alive = HealthState(100);
val empty = default(HealthState);
```

| Field | `alive` | `empty` |
| --- | ---: | ---: |
| `Current` | 100 | 0 |
| `Maximum` | 100 | 0 |

A constructor determines how an instance is created when it is called. `default(HealthState)` initializes the fields directly without executing the constructor body. Even a private constructor alone does not prohibit `default` for a structure whose fields support this kind of initialization.

This does not mean a default value is always suitable for application logic. For example, health with a zero maximum might be an invalid state for a player. In that case, construct it through the constructor rather than `default`.

[Section 4.8, "Constructors and Destructors"](../04-types/4-8-constructors-and-destructors.md) discusses constructors in more detail.

## Not every type has a default value

Cvolo's compiler checks whether `default` is permitted. You cannot arbitrarily fill memory with zeros and assume that the result is a valid instance of any type.

For example, the following expressions are invalid in the current version:

```cvolo lines
val text = default(string); // Error: string has no valid default value.
val reference = default(ref int); // Error: a reference must refer to an existing value.
```

Structural default values are also unavailable for types with destructors and structures containing fields that do not support this initialization. An ordinary user-defined `union` does not acquire a default value merely because one of its variants has no payload.

| Type | Availability of `default` in the current version |
| --- | --- |
| Numeric types, `bool`, `char` | Supported |
| `enum` | Supported, numeric value `0` |
| Structure without a destructor | If every field supports this initialization |
| Fixed-size array | If the element type supports this initialization |
| `string`, slices | Not supported |
| `ref`, `refvar` | Not supported |
| Structure with a destructor | Not supported |
| Ordinary user-defined `union` | Not supported |

Special types in the language's `Base` layer and low-level types have additional rules, covered in the corresponding chapters. In particular, optional values and ordinary references have different initialization rules.

## `default` in generic code

Inside a generic function, `default(T)` denotes the default value of the type supplied as the argument `T`:

```cvolo
T MakeDefault<T>()
{
    return default(T);
}
```

```cvolo
val origin = MakeDefault<Point>();
val count = MakeDefault<int>();
```

Here `origin` contains a `Point` with zero coordinates, and `count` equals `0`.

The operation's validity is checked for the concrete type argument. Calling `MakeDefault<string>()` causes the compiler to reject that specialization because `string` has no valid default value. This does not prevent the same function from being used with `int` or `Point`.

> **Important:** The `default` keyword creates a value of a known type. It does not specify a default type argument or determine which concrete type replaces `T`.

## What's next

The next article covers [5.3, "Generic Constraints"](5-3-generic-constraints.md). We will return to default type arguments in Section 5.4.
