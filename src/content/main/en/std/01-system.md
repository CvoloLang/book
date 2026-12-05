# 1. The System Standard Library

System provides standard Cvolo library operations that do not belong to the mandatory semantics of the language. Unlike Base, it is a tree of namespaces included according to a program's dependencies. It separates fundamental types and contracts from facilities for interacting with the environment.

This section describes the public facilities of modules supplied by the SDK and their expected API behavior.

## Library Contents

| Module | Purpose |
| --- | --- |
| `System` | Root namespace and its defined re-exports. |
| `System.Console` | Input and output through standard streams. |
| `System.Math` | Mathematical constants and operations on numeric types. |
| `System.Memory` | Platform allocation implementation and owning storage abstractions. |

`Option<T>`, `Result<T, E>`, `Type`, `Formatter`, and `Layout` belong to Base. Using them does not require importing System. Do not look for them in the `System` namespace merely because they are available in an ordinary program.

## Importing a Module

```cvolo
using System;

int main()
{
    Console.WriteLine("Hello, Cvolo!");
    return 0;
}
```

```output
Hello, Cvolo!
```

The root namespace provides access to the console module through a re-export:

```cvolo
namespace System;

expose using System.Console;
```

The SDK supplies this declaration. There is no need to repeat it in a program.

An individual module can also be imported directly:

```cvolo
using System.Math.Int;

int main()
{
    int brightness = Clamp(120, 0, 100);
    return brightness == 100 ? 0 : 1;
}
```

No console output is needed here. The program uses only the numeric function and necessary dependencies.

## Qualified Names

A module can be used without a separate import by specifying its fully qualified name:

```cvolo
int main()
{
    int count = System.Math.Int.PopCount(15);
    return count == 4 ? 0 : 1;
}
```

This call creates a dependency on the corresponding namespace. The function needs no `Math` object: `System.Math.Int` is a namespace, and `PopCount` is a function in that module.

Explicit module qualification is especially useful when several overloads share the same names. For example, `System.Math.Float.Sqrt` and `System.Math.Double.Sqrt` express different numeric contracts.

## Re-exports and Dependencies

Importing a namespace does not recursively import all its descendants. Available names and required units are determined by ordinary dependencies and `expose using`.

```text
System
  +-- Console (root re-export)
  +-- Math
  |    +-- Constants
  |    +-- Int, UInt, Long, ULong, ...
  |    +-- Float, Double
  +-- Memory
```

The mathematical facade re-exports the corresponding numeric modules. Importing only the `System` root should not be treated as a guarantee that every mathematical or memory API is available.

## System and Platform Services

Some functions are implemented in Cvolo, some use compiler-known operations, and some APIs require native platform libraries. For example, transcendental functions can use the platform mathematics library, while `System.Console` uses the environment's standard streams.

The public contract must preserve the meaning of an operation regardless of its implementation. Application code does not need to import internal SDK symbols or call `printf` directly to display a number.

## Freestanding Builds

```bash
cvolo build Main.cvl --freestanding
```

This mode excludes System from dependency resolution. Base declarations remain available. For example, `Option<int>`, `sizeof<int>()`, and user-defined functions can be used, but the console module cannot be imported.

This allows dependencies on standard system services to be controlled separately. The flag itself does not replace an unavailable console, allocator, or external library.

## Scope of the Reference

System is not a name for every facility that might eventually appear in the SDK. This reference covers contracts of existing declarations and does not introduce hypothetical filesystem, collection, or threading APIs.

## Articles in This Section

- [Console](02-console.md) - `Write`, `WriteLine`, `Read`, `ReadLine`, and formatting.
- [Mathematics](05-math.md) - namespaces, types, and constants.
- [Integer Mathematics](05a-integer-math.md) - ranges, bit operations, and restrictions.
- [Floating-point Mathematics](05b-floating-point-math.md) - computations, rounding, and special values.
- [Memory Management](11-memory.md) - `SystemAllocator`, `Heap<T, A>`, and their relationship to Base.

See also [Base](../base/01-base.md) and the [contract between Base and System](../advanced/02-base-system-contract.md).
