# 2. The Contract Between Base and System

Base and System belong to the Cvolo SDK but have different responsibilities. Base supplies declarations on which the language itself relies, while System supplies library functionality. This separation enables Cvolo use where conventional system services are unavailable or unnecessary.

## Mandatory Base Declarations

Base must be included in the compilation universe regardless of whether the program uses System libraries. This applies to builds, semantic checking, and source analysis tools.

Base includes the following contracts, among others:

| Declaration | Associated semantics |
| --- | --- |
| `Option<T>` | Optional values and abbreviated `T?` syntax. |
| `[Result] Result<T, E>` | Typed results and error handling. |
| `Type` | Result of `typeof`. |
| `Formatter`, `IFormattable`, `IStringable` | Destination-independent formatting model. |
| `Layout`, `Allocator` | Memory requirements and allocator contract. |
| Built-in operations and attributes | Layout queries and semantic contract markers. |

Base declarations belong to the global namespace. The directory name `Base` denotes an SDK layer and does not qualify type names.

```cvolo
int? FindSlot(bool available)
{
    if (available)
    {
        return 10;
    }

    return Option.None;
}

int main()
{
    int? slot = FindSlot(true);

    if (slot is Some index)
    {
        return index == 10 ? 0 : 1;
    }

    return 1;
}
```

This example has no System dependency. `int?` requires canonical `Option<T>` from Base, not a search for a third-party library with a similar name.

## Canonical Declarations and Name Matches

The compiler must distinguish built-in contracts from user-defined types. Matching a name or set of fields does not give an arbitrary union the special properties of `Option<T>`. Similarly, the name `Result` does not replace `[Result]`.

This distinction matters for `default`, representation optimization, and transformation of language constructs. Semantic identity must be preserved when the SDK is updated or tools load metadata from another compilation unit.

## System as a Namespace Tree

Unlike Base, System is organized into `System` and `System.*` namespaces.

```cvolo
using System;
using System.Math.Int;

int main()
{
    Console.WriteLine(Clamp(120, 0, 100));
    return 0;
}
```

```output
100
```

Here `using System;` makes the console API available through defined re-exports. `using System.Math.Int;` imports the integer mathematics module. This is not an import of every possible descendant namespace.

Fully qualified access also expresses a dependency:

```cvolo
int main()
{
    int value = System.Math.Int.Clamp(120, 0, 100);
    return value == 100 ? 0 : 1;
}
```

It does not require a preceding `using System;` merely to access `System.Math.Int`.

## Dependency Resolution

System resolution must follow semantic dependencies of source units. A simplified model:

```text
1. Include Base declarations.
2. Identify required System namespaces.
3. Select corresponding SDK units.
4. Add dependencies and re-exports of selected units.
5. Repeat until the dependency set is closed.
```

Comment text or a string literal does not itself create a System dependency. For example, the string `"System.Math.Int"` must not import the mathematics module.

A root import is not recursive. Re-exports explicitly expand the available names, and the imported module's dependencies may require further source units. These relationships, not physical proximity of directories, determine program composition.

## The `--freestanding` Mode

```bash
cvolo build Main.cvl --freestanding
```

This build preserves Base and disables System inclusion. Attempts to use `System.Console` or another System namespace must be diagnosed as violations of the selected mode, including fully qualified accesses.

| Facility | Ordinary build | Freestanding |
| --- | --- | --- |
| Language constructs | Yes | Yes |
| Base | Yes | Yes |
| System | By dependencies | No |
| User-defined functions | Yes | Yes |

Freestanding does not automatically make every program suitable for execution without an operating system. Target code, startup, allocator, and external symbols may have separate requirements. The flag defines an SDK dependency boundary, not a universal hardware model.

## Formatting Without a Mandatory Console

`IFormattable` describes how to write a value's representation into a `Formatter`. It is a Base contract, whereas `Console.WriteLine` is one System-side formatting consumer.

```cvolo
struct Point
{
    int X;
    int Y;
}

extension Point : IFormattable
{
    void Format(refvar Formatter formatter)
    {
        formatter.Write("(");
        formatter.Write(X);
        formatter.Write(", ");
        formatter.Write(Y);
        formatter.Write(")");
    }
}
```

This type does not need to import System. Implementing the interface alone must not introduce a stdout dependency. The concrete consumer determines the output destination.

## Base, System, and Packages

The SDK should not be resolved as an ordinary third-party `.cvlib` package. A library can depend on SDK contracts, but its consumer must use compatible declarations from its own SDK rather than an arbitrary copy of Base with different semantic properties.

Library packaging must preserve information about required System modules and SDK compatibility. Copying SDK types independently into a package's public surface can create conflicting type identities.

## Checking the Contract

A useful check is to build one program without System, another with a console import, and a third with a fully qualified mathematics call. In freestanding mode the first must remain valid, while the other two must receive the corresponding dependency diagnostic.

See also the [Base overview](../base/01-base.md) and [System overview](../std/01-system.md).
