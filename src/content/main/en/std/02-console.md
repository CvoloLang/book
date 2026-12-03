# 2. Console (`System.Console`)

`System.Console` provides operations on standard output (stdout) and standard input (stdin). They suit console applications, diagnostic messages, and simple interactive programs. A standard stream need not be connected to a terminal: the environment can redirect it to a file or another process.

## Importing

```cvolo
using System;

int main()
{
    Console.WriteLine("Ready");
    return 0;
}
```

```output
Ready
```

The `System` root re-exports the console namespace. The fully qualified name `System.Console.WriteLine` can also be used.

`Console` is a namespace, not a class requiring an instance.

## Operation Overview

| Operation | Purpose |
| --- | --- |
| `Write(value)` | Writes a value's representation without terminating the line. |
| `WriteLine(value)` | Writes a value's representation and terminates the line. |
| `Read()` | Reads the next character code or returns `-1` at EOF. |
| `ReadLine(char[] buffer)` | Reads line data into a supplied character buffer. |

All operations use standard streams. `Write` and `WriteLine` return `void`. This API does not return an I/O result object or accept a separate destination parameter.

## Output Without a Line Terminator

```cvolo
using System;

int main()
{
    val processed = 3;
    val total = 5;

    Console.Write("Processed: ");
    Console.Write(processed);
    Console.Write("/");
    Console.WriteLine(total);
    return 0;
}
```

```output
Processed: 3/5
```

The `Write` calls form a single sequence of characters, and the final `WriteLine` terminates the line. Using `WriteLine` for every fragment would put them on separate lines.

## Supported Values

Direct `Write` and `WriteLine` overloads are provided for these types:

| Group | Types |
| --- | --- |
| Integers | `byte`, `sbyte`, `short`, `ushort`, `int`, `uint`, `long`, `ulong` |
| Pointer-sized integers | `nint`, `nuint` |
| Floating-point | `float`, `double` |
| Boolean | `bool` |
| Characters and strings | `char`, `string` |

Integers use decimal representation. Boolean values are displayed as `1` for `true` and `0` for `false`. The standard floating-point form uses six digits after the decimal point, corresponding to the basic `%f` format.

```cvolo
using System;

int main()
{
    Console.WriteLine(42);
    Console.WriteLine(true);
    Console.WriteLine(3.5);
    Console.WriteLine('A');
    return 0;
}
```

```output
42
1
3.500000
A
```

Numeric output is intended for display. It does not guarantee round-trip serialization of every bit of a floating-point value. Special-value representations and environmental differences should not be relied upon as a stable interchange protocol either.

## Formatting User-defined Types

Base defines `IFormattable` and `IStringable`. The canonical formatting mechanism can display a supported user-defined type without manually obtaining its fields at each call site.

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
    Point position(X: 3, Y: 4);
    Console.WriteLine(position);
    Console.WriteLine($"Position: {position}");
    return 0;
}
```

```output
(3, 4)
Position: (3, 4)
```

When both conformances exist, `IFormattable` takes precedence. This contract directs the representation into a supplied sink without requiring the type to know about the console. A type without a suitable formatting contract cannot be assumed to display all its fields or its type name automatically.

`Option<T>` and `Result<T, E>` also have supported representations when their payloads are formattable:

```cvolo
using System;

int main()
{
    Option<int> present = Option<int> { Some = 42 };
    Option<int> absent = Option.None;
    Result<int, string> outcome = Result<int, string> { Err = "invalid" };

    Console.WriteLine(present);
    Console.WriteLine(absent);
    Console.WriteLine(outcome);
    return 0;
}
```

```output
Some(42)
None
Err(invalid)
```

These are human-readable representations, not state persistence formats. See [formatting in Base](../base/07-formatting.md).

## Reading One Character

```cvolo
int Read();
```

The function returns `int` to distinguish a valid character code from the end-of-stream indicator `-1`. Convert to `char` only after checking the result.

```cvolo
using System;

int main()
{
    int code = Console.Read();

    if (code == -1)
    {
        Console.WriteLine("End of input");
        return 0;
    }

    Console.WriteLine((char)code);
    return 0;
}
```

With input `A`, the first character read is `A`. The operation must not interpret negative EOF as an ordinary character. This is a low-level character input operation, not a full decoder for arbitrary Unicode text.

## Reading a Line into a Buffer

```cvolo
void ReadLine(char[] buffer);
```

The caller provides a mutable character sequence. Its size includes room for the terminating null character. A 50-character buffer therefore holds at most 49 payload characters.

```cvolo
using System;

int main()
{
    var char[50] buffer('\0');

    Console.Write("Name: ");
    Console.ReadLine(buffer);
    Console.Write("Hello, ");
    Console.WriteLine(buffer);
    return 0;
}
```

Example with input `Ada`:

```text
Name: Ada
Hello, Ada
```

The operation fills the supplied buffer until the end of the line, end of the stream, or available capacity is reached. The line terminator is not part of the payload. A valid nonempty buffer receives a terminating null character.

Use a positive-length buffer with writable elements. Do not supply storage smaller than the declared slice length.

The signature returns neither the number of characters read nor a separate truncation indicator. Consequently, the caller must not assume that one call can distinguish an empty line, EOF, and a truncated line. Handling the remainder of an oversized line requires a separate policy; do not rely on implicit preservation or automatic skipping of that remainder.

## Scope of the API

The described `System.Console` operations do not provide cursor control, nonblocking key input, arbitrary numeric formats, or a dynamic-string-returning `ReadLine()` overload. Tasks requiring precise I/O control should use an appropriate separate API rather than assume familiar overloads from other languages exist.

The next article covers the [System mathematics modules](05-math.md).
