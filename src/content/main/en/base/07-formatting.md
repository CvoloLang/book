# 7. Value Formatting

Formatting determines how a value is represented as text. For example, a point's coordinates can be displayed as `(10, 20)`, and an optional value as its active variant, `Some` or `None`.

Base provides a common formatting contract independent of the text destination. A type can describe its representation without coupling it directly to a console, file, or other output system.

## Base Declarations

`Formatting.cvl` defines three principal entities:

```cvolo
public builtin struct Formatter
{
}

public interface IFormattable
{
    void Format(refvar Formatter formatter);
}

public interface IStringable
{
    string ToString();
}
```

| Declaration | Purpose |
| --- | --- |
| `Formatter` | Object through which formatted data is delivered to the current output destination. |
| `IFormattable` | Contract for writing a value's representation directly. |
| `IStringable` | Contract for obtaining a string representation. |

Despite its empty declaration, `Formatter` is not merely an empty structure. The compiler manages its internal representation and binds `Write` calls to the formatting mechanism. Ordinary user code does not directly manage the output destination's state.

## `IFormattable`

Suppose an application frequently needs to display an object's position. Rather than manually formatting coordinates for each output operation, define the type's representation once:

```cvolo
using System;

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

int main()
{
    Point position(X: 10, Y: 20);

    Console.WriteLine(position);
    Console.WriteLine($"Position: {position}");
    return 0;
}
```

```output
(10, 20)
Position: (10, 20)
```

Conformance to `IFormattable` is declared explicitly, as with other Cvolo interfaces. A method named `Format` alone, without a conformance declaration, is insufficient to implement this contract.

`Format` receives a mutable reference to `Formatter` and writes parts of the textual representation through it. It does not add a line terminator. In this example, the calling `Console.WriteLine` terminates the line.

The method does not change the point's coordinates, so explicit `ref this` is unnecessary. `refvar Formatter formatter` describes a separate method parameter, not the `Point` instance itself.

### Interpolation Inside `Format`

The same method can be written more compactly:

```cvolo
extension Point : IFormattable
{
    void Format(refvar Formatter formatter)
    {
        formatter.Write($"({X}, {Y})");
    }
}
```

This is an alternative implementation of the previous extension. With this call, the formatting mechanism can deliver the parts of an interpolated expression directly to the output destination without necessarily creating an intermediate string.

Do not format the receiver itself with `formatter.Write(this)` inside its `Format` method: selecting the same contract can cause recursion. Format the constituent values, as in the coordinate example.

## `Formatter.Write`

Base defines `Write` overloads for the following types:

| Group | Types |
| --- | --- |
| Text | `string`, `char` |
| Boolean values | `bool` |
| Integers | `sbyte`, `byte`, `short`, `ushort`, `int`, `uint`, `long`, `ulong` |
| Pointer-sized integers | `nint`, `nuint` |
| Floating-point numbers | `float`, `double` |

All overloads return `void`. They deliver the representation of the supplied value without adding a line terminator. `Write(bool)` represents `true` as `1` and `false` as `0`.

Although user-defined types are not listed among these overloads, the compiler supports them through the canonical formatting mechanism. If a concrete type declares conformance to `IFormattable`, the mechanism can invoke its `Format` method.

There is no need to add a new `Write` overload for every structure. Implement the appropriate type contract instead.

## `IStringable`

Sometimes a string is already the natural representation of a value. For example, a device descriptor can store a name to use for output:

```cvolo
using System;

struct Device
{
    string Name;
}

extension Device : IStringable
{
    string ToString()
    {
        return Name;
    }
}

int main()
{
    Device device(Name: "Controller");

    Console.WriteLine(device);
    return 0;
}
```

```output
Controller
```

Unlike `Format`, `ToString` returns a string. It can be called as an ordinary instance operation when the caller needs the string itself.

### Contract Priority

If a type conforms to both interfaces, the formatting mechanism selects `IFormattable`. `IStringable` is used when the type does not conform to `IFormattable`.

This allows a type to supply a string representation for ordinary `ToString()` calls while separately defining direct output to a destination. Do not expect both implementations to run in sequence for a single formatting operation.

## Built-in Formatting of `Option` and `Result`

The compiler can also format canonical optional values and results without an explicit declaration of conformance to these interfaces:

```cvolo
using System;

int main()
{
    Option<int> present = Option<int>(42);
    Option<int> absent = Option.None;
    Result<int, string> success = (Ok: 7);
    Result<int, string> failure = (Err: "invalid");

    Console.WriteLine(present);
    Console.WriteLine(absent);
    Console.WriteLine(success);
    Console.WriteLine(failure);
    return 0;
}
```

```output
Some(42)
None
Ok(7)
Err(invalid)
```

When present payloads are displayed, their textual representations are used. The formatting contract does not remove payload type restrictions: wrapping an arbitrary unformattable type in `Option` or `Result` does not automatically create its representation.

A structure that implements neither `IFormattable` nor `IStringable` and does not belong to a separately supported type family does not receive universal formatting of all its fields. Passing such an object to the corresponding output mechanism may be rejected with `CVL4193`.

## Base Without System

`Formatter` and its interfaces are available with `--freestanding`. However, Base does not contain a concrete standard-output backend or provide a console itself.

`IFormattable` lets a type define its representation independently of delivery. `Format` receives an already supplied `Formatter` and passes representation fragments to it; it neither selects an output device nor opens a file nor necessarily creates an intermediate string.

The existence of a `Formatter` instance does not mean that an output stream has been opened or a string buffer allocated. The mechanism that supplied the formatter determines the destination. Base does not require standard output or a dependency on C input/output functions. In a freestanding program, the environment and libraries determine how text is delivered.

## Choosing a Contract

Use `IFormattable` when a type should efficiently write its representation to a supplied `Formatter`. Use `IStringable` when the primary contract is returning a string. Do not mix text formation with changes to an object's domain state.

Both interfaces belong to Base. Console output, file operations, and other concrete means of text delivery are outside this layer.
