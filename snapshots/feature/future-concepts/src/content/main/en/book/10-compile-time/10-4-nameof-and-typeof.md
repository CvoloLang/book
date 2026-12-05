# 10.4 Names and Type Information

Diagnostics and logging often need to refer to source-code names. For example, when validating player state, it is useful to identify the particular field containing an invalid value. A manually written string containing a field name may become outdated if that field is renamed.

Cvolo provides two compile-time operators for such information:

- `nameof` returns the name of an existing declaration.
- `typeof` produces a value of type `Type` containing information about the specified type.

These operators use information available to the compiler. They do not need to inspect every object in the program at runtime.

## Declaration names: `nameof`

Use a simplified player state structure. A debugging tool needs to print coordinates and health alongside the corresponding field names:

```cvolo
using System;

struct PlayerState
{
    int Health;
    int X;
    int Y;
}

void PrintStatus(ref PlayerState player)
{
    Console.WriteLine($"{nameof(PlayerState.Health)}: {player.Health}");
    Console.WriteLine($"{nameof(PlayerState.X)}: {player.X}");
    Console.WriteLine($"{nameof(PlayerState.Y)}: {player.Y}");
}

int main()
{
    PlayerState player(Health: 100, X: 10, Y: 20);
    PrintStatus(ref player);
    return 0;
}
```

```output
Health: 100
X: 10
Y: 20
```

In `nameof(PlayerState.Health)`, the compiler locates the `Health` field of `PlayerState` and produces the string `"Health"`. Health itself is read separately through `player.Health`.

The argument of `nameof` does not have to be evaluated as an ordinary value. For example, a field name can be obtained through a type name without creating a structure instance.

## Field names through a type or instance

If an instance already exists, its variable can also be used to specify the field name:

```cvolo tab="Through the type"
val fieldName = nameof(PlayerState.Health);
```

```cvolo tab="Through the instance"
val fieldName = nameof(player.Health);
```

Both forms return `"Health"`, not `"PlayerState.Health"` or `"player.Health"`. The second tab assumes the existing `player` instance from the preceding example.

The type-based form is suitable when a message concerns a particular field independently of an instance. The instance-based form is useful when the name appears alongside a read of the field's value.

## Local variable names

`nameof` can also be used with local variables. For example, a validation function checks the permitted volume range, and the diagnostic code needs to identify the parameter being checked:

```cvolo
using System;

bool IsValidVolume(int volume)
{
    if (volume < 0 || volume > 100)
    {
        Console.WriteLine($"Invalid {nameof(volume)}: {volume}");
        return false;
    }

    return true;
}

int main()
{
    _ = IsValidVolume(120);
    return 0;
}
```

```output
Invalid volume: 120
```

`nameof(volume)` contains the variable's name rather than its numeric value. If the parameter is renamed and its references are updated accordingly, the name in the message also changes at the next compilation.

An ordinary string `"volume"` is not associated with the variable declaration, so the compiler cannot detect that it has become outdated after a rename.

## Checking that a name exists

`nameof` is not a way to convert arbitrary source text into a string. The compiler checks the supplied name:

```cvolo
val fieldName = nameof(PlayerState.Missing); // CVL2100
```

The `Missing` field does not exist. The compiler rejects the reference, whereas the string `"Missing"` would remain valid regardless of the declared fields.

The following example is also invalid:

```cvolo
val expressionName = nameof(1 + 2); // CVL2102
```

An arithmetic expression does not denote a named declaration. If you need to print the text of a formula, use an ordinary string.

`nameof` is useful for diagnostics and development tools. For external identifiers saved to files or transmitted over a network, automatic changes after renaming may be undesirable. Such identifiers are better defined as a separate format contract.

## Type information: `typeof`

`typeof` accepts a type name in parentheses and returns a value of the built-in `Type` type from the language's Base layer. It differs from layout operators, which use angle brackets for the type.

In the current version, the Base declaration of `Type` contains two fields:

```cvolo
public builtin struct Type
{
    public uint id;
    public string name;
}
```

This declaration is shown to explain the type's structure. Do not add it to your program: `Type` is already provided by Base. The `builtin` keyword here denotes an intrinsic type with a special compiler contract, not a mechanism for declaring an ordinary user-defined structure.

The fields `id` and `name` are written in lowercase, exactly as declared in Base.

For example, a diagnostic tool can display information about a coordinate structure and the built-in integer type:

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

int main()
{
    val pointType = typeof(Point);
    val integerType = typeof(int);

    Console.WriteLine(pointType.name);
    Console.WriteLine(integerType.name);
    return 0;
}
```

```output
Point
int
```

`typeof(Point)` does not create a `Point` instance. The compiler constructs a description of the type itself. The `name` field contains the type's name in the compiler's representation, without the technical name mangling used for machine-code symbols.

## Type identifier

The `id` field contains a deterministic 32-bit hash of the type name. It can be printed alongside the name:

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

int main()
{
    Type description = typeof(Point);
    Console.WriteLine($"{description.name}: {description.id}");
    return 0;
}
```

```output
Point: 3936939825
```

The identifier shown corresponds to the current test for a `Point` structure without a namespace. It is calculated from the name, not from the coordinate values or structure field sizes.

A hash does not prove uniqueness: different names can theoretically have identical 32-bit identifiers. Renaming a type can also change its identifier. Do not use `Type.id` as a guaranteed unique and permanent identifier in a saved-file format or network protocol.

## Passing type information to a function

A `Type` value can be passed to a function like other values. For example, a diagnostic function prints the name of the type whose layout the application is checking:

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

void PrintLayout(Type type, nuint size, nuint alignment)
{
    Console.WriteLine($"{type.name}: {size} bytes, alignment {alignment}");
}

int main()
{
    PrintLayout(typeof(Point), sizeof<Point>(), alignof<Point>());
    PrintLayout(typeof(int), sizeof<int>(), alignof<int>());
    return 0;
}
```

```output
Point: 8 bytes, alignment 4
int: 4 bytes, alignment 4
```

Size and alignment are passed separately. The current `Type` has no `Size` or `Alignment` fields, so `typeof` does not replace `sizeof` and `alignof`. For each query, the compiler already knows the concrete type at the call site.

## Limits of `Type`

Passing the name of a nonexistent type to `typeof` produces diagnostic `CVL2101`:

```cvolo
val description = typeof(UnknownType);
```

`typeof` accepts a type, not an expression containing an object of an arbitrary dynamic type. The returned descriptor also does not provide a full reflection system: the current Base layer has no API for enumerating all fields, invoking methods by string names, or constructing instances from a `Type` value.

| Operator | Result | Example |
| --- | --- | --- |
| `nameof` | `string` | `nameof(Point.X)` |
| `typeof` | `Type` | `typeof(Point)` |
| `sizeof` | `nuint` | `sizeof<Point>()` |
| `alignof` | `nuint` | `alignof<Point>()` |
| `offsetof` | `nuint` | `offsetof<Point>(X)` |

Each operator exposes a particular part of the program information known at compile time. Their results can be used in ordinary runtime code.

## What's next

[Section 10.5, "Attributes and Compilation Control"](10-5-compilation-attributes.md) examines how to add compiler directives to declarations and how these directives differ from ordinary program code.
