# 2.3 Literals

A literal is a value written directly in source code. For example, in `val count = 3;`, the number `3` is a literal. The compiler can determine its type from the way the literal is written.

## Integer literals

When inferring a type, an ordinary decimal integer literal without a suffix has type `int` if its value fits in that type. A larger value can have type `long`:

```cvolo
val x = 0;
val count = 25;
val temperature = -4;
```

The language specification defines suffixes for other integer types:

| Literal | Inferred type |
| --- | --- |
| `42` | `int` |
| `42U` | `uint` |
| `42L` | `long` |
| `42UL` | `ulong` |

```cvolo
val size = 42U;
val distance = 1000L;
val capacity = 1000UL;
```

Suffix letters can also be lowercase. For an unsigned `long`, both `UL` and `LU` combinations are supported.

## Numeral systems and digit separators

Integers can also be written in hexadecimal (`0x`) and binary (`0b`) notation. An underscore (`_`) between digits improves readability without changing the value.

```cvolo
val uint color = 0xFF00U;
val int mask = 0b1111_1111;
val int count = 1_000_000;
val long distance = 9_999_999_999;
```

Separators cannot appear at the beginning or end of a number. Integer suffixes also apply to hexadecimal and binary literals.

## Floating-point literals

Floating-point literals in Cvolo can have type `float` or `double`. If no suffix is specified, the compiler selects `double`.

| Literal | Type |
| --- | --- |
| `2.5` | `double` |
| `2.5f` | `float` |
| `2.5F` | `float` |
| `2.5d` | `double` |

```cvolo
val price = 2.5;          // double
val opacity = 0.75f;     // float
var position = 1.25f;    // float
position = 2.50f;
```

The `f` suffix is especially important when working with functions that accept `float`, such as those in graphics APIs. The literal `0.75` has type `double`, while `0.75f` has type `float`.

Scientific notation is supported as well: `3.14e2` represents `314.0`, and `6.28e-3` represents `0.00628`.

Not every decimal fraction can be represented exactly in binary floating-point format. This applies to both `float` and `double`, although `double` provides greater precision.

## Boolean and string literals

The `bool` type has two literals: `true` and `false`. A string literal is enclosed in double quotes.

```cvolo
val ready = true;
val finished = false;
val text = "Hello, Cvolo!";
```

The number `1` is not a substitute for `true`. The compiler checks value types.

## Verbatim strings and interpolation

In a string prefixed with `@`, backslashes are preserved literally. Write a double quote inside such a string as two double quotes. The string can span multiple lines of source code.

```cvolo
string path = @"C:\deps\win";
string quoted = @"He said ""hi""";
string multiline = @"line1
line2";
```

The `# 2.3 Literals

A literal is a value written directly in source code. For example, in `val count = 3;`, the number `3` is a literal. The compiler can determine its type from the way the literal is written.

## Integer literals

When inferring a type, an ordinary decimal integer literal without a suffix has type `int` if its value fits in that type. A larger value can have type `long`:

```cvolo
val x = 0;
val count = 25;
val temperature = -4;
```

The language specification defines suffixes for other integer types:

| Literal | Inferred type |
| --- | --- |
| `42` | `int` |
| `42U` | `uint` |
| `42L` | `long` |
| `42UL` | `ulong` |

```cvolo
val size = 42U;
val distance = 1000L;
val capacity = 1000UL;
```

Suffix letters can also be lowercase. For an unsigned `long`, both `UL` and `LU` combinations are supported.

## Numeral systems and digit separators

Integers can also be written in hexadecimal (`0x`) and binary (`0b`) notation. An underscore (`_`) between digits improves readability without changing the value.

```cvolo
val uint color = 0xFF00U;
val int mask = 0b1111_1111;
val int count = 1_000_000;
val long distance = 9_999_999_999;
```

Separators cannot appear at the beginning or end of a number. Integer suffixes also apply to hexadecimal and binary literals.

## Floating-point literals

Floating-point literals in Cvolo can have type `float` or `double`. If no suffix is specified, the compiler selects `double`.

| Literal | Type |
| --- | --- |
| `2.5` | `double` |
| `2.5f` | `float` |
| `2.5F` | `float` |
| `2.5d` | `double` |

```cvolo
val price = 2.5;          // double
val opacity = 0.75f;     // float
var position = 1.25f;    // float
position = 2.50f;
```

The `f` suffix is especially important when working with functions that accept `float`, such as those in graphics APIs. The literal `0.75` has type `double`, while `0.75f` has type `float`.

Scientific notation is supported as well: `3.14e2` represents `314.0`, and `6.28e-3` represents `0.00628`.

Not every decimal fraction can be represented exactly in binary floating-point format. This applies to both `float` and `double`, although `double` provides greater precision.

## Boolean and string literals

The `bool` type has two literals: `true` and `false`. A string literal is enclosed in double quotes.

```cvolo
val ready = true;
val finished = false;
val text = "Hello, Cvolo!";
```

The number `1` is not a substitute for `true`. The compiler checks value types.

 prefix allows expressions inside braces to be interpolated. For verbatim strings, both `@# 2.3 Literals

A literal is a value written directly in source code. For example, in `val count = 3;`, the number `3` is a literal. The compiler can determine its type from the way the literal is written.

## Integer literals

When inferring a type, an ordinary decimal integer literal without a suffix has type `int` if its value fits in that type. A larger value can have type `long`:

```cvolo
val x = 0;
val count = 25;
val temperature = -4;
```

The language specification defines suffixes for other integer types:

| Literal | Inferred type |
| --- | --- |
| `42` | `int` |
| `42U` | `uint` |
| `42L` | `long` |
| `42UL` | `ulong` |

```cvolo
val size = 42U;
val distance = 1000L;
val capacity = 1000UL;
```

Suffix letters can also be lowercase. For an unsigned `long`, both `UL` and `LU` combinations are supported.

## Numeral systems and digit separators

Integers can also be written in hexadecimal (`0x`) and binary (`0b`) notation. An underscore (`_`) between digits improves readability without changing the value.

```cvolo
val uint color = 0xFF00U;
val int mask = 0b1111_1111;
val int count = 1_000_000;
val long distance = 9_999_999_999;
```

Separators cannot appear at the beginning or end of a number. Integer suffixes also apply to hexadecimal and binary literals.

## Floating-point literals

Floating-point literals in Cvolo can have type `float` or `double`. If no suffix is specified, the compiler selects `double`.

| Literal | Type |
| --- | --- |
| `2.5` | `double` |
| `2.5f` | `float` |
| `2.5F` | `float` |
| `2.5d` | `double` |

```cvolo
val price = 2.5;          // double
val opacity = 0.75f;     // float
var position = 1.25f;    // float
position = 2.50f;
```

The `f` suffix is especially important when working with functions that accept `float`, such as those in graphics APIs. The literal `0.75` has type `double`, while `0.75f` has type `float`.

Scientific notation is supported as well: `3.14e2` represents `314.0`, and `6.28e-3` represents `0.00628`.

Not every decimal fraction can be represented exactly in binary floating-point format. This applies to both `float` and `double`, although `double` provides greater precision.

## Boolean and string literals

The `bool` type has two literals: `true` and `false`. A string literal is enclosed in double quotes.

```cvolo
val ready = true;
val finished = false;
val text = "Hello, Cvolo!";
```

The number `1` is not a substitute for `true`. The compiler checks value types.

 and `$@` prefix combinations are supported.

```cvolo
using System;

int main()
{
    string word = "hi";
    Console.WriteLine($"Value: {40 + 2}");
    Console.WriteLine($@"He said ""{word}""!");
    return 0;
}
```

```output
Value: 42
He said "hi"!
```

Do not treat interpolation in `Console.WriteLine` calls as a general-purpose runtime string construction operation. The current implementation does not support dynamic string concatenation, although constant concatenation is supported.

## Character literals

A character literal is enclosed in single quotes and has type `char`:

```cvolo
char initial = 'C';
char newline = '\n';
```

In Cvolo, `char` occupies 8 bits. Escape sequences are used for special characters, such as `\n` for a newline. Unlike `string`, a character literal represents a single byte.

Supported escape examples:

| Literal | Meaning |
| --- | --- |
| `\n` | Newline |
| `\t` | Tab |
| `\0` | Zero byte |
| `\\` | Backslash |
| `\'` | Single quote |
| `\x41` | Byte `0x41` (`A`) |

## Literals and variable names

Compare the following declarations:

```cvolo
val a = 2;
val b = a;
```

`2` is a literal, while `a` is the name of a previously declared variable. The value on the right side of `=` can be an expression, not just a literal. We'll examine how expressions are evaluated next.
