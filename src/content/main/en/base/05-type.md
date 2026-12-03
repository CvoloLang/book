# 5. `Type`

`Type` is a built-in Base structure representing information about a Cvolo type. The compiler forms its value when the `typeof` operator is used.

`Type` is useful when a general algorithm needs to pass the name or identifier of a concrete type, for example in diagnostic descriptions of data formats. It is not a full reflection system or a container for arbitrary instances.

## Declaration

Base declares the structure as follows:

```cvolo
public builtin struct Type
{
    public uint id;
    public string name;
}
```

The field names `id` and `name` are written exactly as declared in the SDK.

| Field | Type | Purpose |
| --- | --- | --- |
| `id` | `uint` | Deterministic 32-bit hash of the type name. |
| `name` | `string` | Type name without internal symbol mangling for linking. |

The `builtin` modifier identifies a built-in declaration. The compiler knows its special purpose and forms the corresponding value.

## Obtaining Metadata

`typeof(T)` accepts a type, not an instance of that type:

```cvolo
Type integerType = typeof(int);
Type textType = typeof(string);
```

Neither an integer object nor a `string` object is created for inspection. The compiler forms descriptions of the specified types.

An example with a user-defined structure:

```cvolo
using System;

struct PacketHeader
{
    int Kind;
    int Length;
}

int main()
{
    val description = typeof(PacketHeader);
    Console.WriteLine(description.name);

    return 0;
}
```

```output
PacketHeader
```

Here `using System;` is needed only for console output. `Type` and `typeof` remain available in a `--freestanding` build.

For an unknown type, such as `typeof(MissingType)`, the compiler reports `CVL2101`. The operator does not return a special empty description to discover whether a type exists at runtime.

## The `id` Field

The 32-bit identifier is useful as an additional property of a type. For example, debugging output can include both the name and identifier:

```cvolo
using System;

int main()
{
    Type description = typeof(int);
    Console.WriteLine(description.name);
    Console.WriteLine((long)description.id);
    return 0;
}
```

```output
int
2515107422
```

The numeric value is an example of the computed hash. The `Type` contract does not assign a permanent numeric identifier to `int` for exchanging data between SDK versions.

Determinism does not imply uniqueness. Different names can theoretically collide, and renaming a type may change its identifier.

Therefore, do not use `id` as the sole key of a save file format, network protocol, or stable ABI. If a format requires permanent identifiers, declare them as part of the format itself and manage compatibility explicitly.

## Size and Alignment Information

`Type` contains a name and identifier but does not describe the physical representation of a value. To prepare diagnostic output about data layout, obtain the information using separate operators:

```cvolo
using System;

void PrintStorage(Type description, nuint size, nuint alignment)
{
    Console.WriteLine($"{description.name}: {size} bytes, alignment {alignment}");
}

int main()
{
    PrintStorage(typeof(int), sizeof<int>(), alignof<int>());
    return 0;
}
```

```output
int: 4 bytes, alignment 4
```

Here `Type` supplies the name, while size and alignment are passed separately. They are computed for the concrete type at the call site.

## Passing a Description

`Type` can be passed to a function as an ordinary value:

```cvolo
using System;

void PrintType(Type description)
{
    Console.WriteLine(description.name);
}

int main()
{
    PrintType(typeof(int));
    PrintType(typeof(bool));
    return 0;
}
```

```output
int
bool
```

The function receives information about the type, not the type itself as a generic parameter. In particular, the variable `description` cannot supply a new type argument to `sizeof<...>()` or declare a variable whose type name is stored in `description.name`.

## `typeof` and `nameof`

| Operator | Result |
| --- | --- |
| `typeof(int)` | A value of the `Type` structure. |
| `nameof(PacketHeader)` | A string containing the name of the `PacketHeader` declaration. |

`nameof` obtains declaration names, including fields and local variables. Both operations are evaluated by the compiler, but they return values of different types.

## API Boundaries

The `Type` structure contract provides the type name and identifier. It does not enumerate the methods, fields, and attributes of arbitrary types, dynamically invoke methods, or construct instances by string name.

For algorithms that must work with arbitrary types, use generic functions, interfaces, and protocols. For physical type representation, use the [memory layout operators](09-layout-operators.md).

See [10.4, Names and Type Information](../book/10-compile-time/10-4-nameof-and-typeof.md).
