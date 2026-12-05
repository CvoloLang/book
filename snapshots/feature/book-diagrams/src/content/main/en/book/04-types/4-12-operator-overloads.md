# 4.12 Operator Overloading

In the preceding chapters, we used arithmetic and comparison operators with built-in types. For example, `a + b` adds two numbers. For user-defined types, the developer must determine what such an operation means.

**Operator overloading** lets you define the behavior of an existing operator for particular operand types. In Cvolo, these operations are declared in extension blocks using the `operator` keyword.

Overloading is useful when an operator expresses a natural operation on a value: adding vectors, scaling coordinates, comparing monetary amounts, or combining sets of flags.

## Adding vectors

Vectors are often used to represent the direction and magnitude of an object's movement. For example, displacement along two axes can be represented by a `Vec2` structure:

```cvolo
struct Vec2
{
    int X;
    int Y;
}
```

Adding two vectors involves adding their corresponding components. This could be implemented as an ordinary `Add` function, but `+` is a natural notation for vectors.

```cvolo
extension Vec2
{
    Vec2 operator +(Vec2 left, Vec2 right)
    {
        Vec2 result(X: left.X + right.X, Y: left.Y + right.Y);
        return result;
    }
}
```

Break down the declaration `Vec2 operator +(Vec2 left, Vec2 right)`:

- `Vec2` before `operator` is the result type.
- `operator +` declares an overload of the addition operator.
- `Vec2 left` and `Vec2 right` are the parameters corresponding to the left and right operands.

Unlike an ordinary instance method, an operator has no implicit `this` receiver. Both operands are passed explicitly as parameters. The `extension Vec2` block associates the declaration with `Vec2`.

A complete example:

```cvolo
using System;

struct Vec2
{
    int X;
    int Y;
}

extension Vec2
{
    Vec2 operator +(Vec2 left, Vec2 right)
    {
        Vec2 result(X: left.X + right.X, Y: left.Y + right.Y);
        return result;
    }
}

int main()
{
    Vec2 movement(X: 4, Y: 2);
    Vec2 knockback(X: -1, Y: 3);

    val displacement = movement + knockback;
    Console.WriteLine($"Displacement: {displacement.X}, {displacement.Y}");
    return 0;
}
```

```output
Displacement: 3, 5
```

When compiling `movement + knockback`, the compiler resolves an appropriate overload based on the operand types. The result is a new vector. The original `movement` and `knockback` values are unchanged.

## Operands of different types

Both operands need not have the same type. Scaling a vector requires a vector and a numeric factor. Add another operator to `extension Vec2`:

```cvolo
Vec2 operator *(Vec2 value, int scale)
{
    Vec2 result(X: value.X * scale, Y: value.Y * scale);
    return result;
}
```

```cvolo
Vec2 direction(X: 2, Y: 1);
val displacement = direction * 5;
```

The result contains coordinates `(10, 5)`. The parameter `value` corresponds to the left operand, and `scale` corresponds to the right.

Operand order is part of the signature. Declaring `operator *(Vec2 value, int scale)` does not automatically create an overload for `5 * direction`. To support the reverse order, declare the corresponding operation:

```cvolo
Vec2 operator *(int scale, Vec2 value)
{
    return value * scale;
}
```

This overload uses the existing operation, so the scaling formula need not be repeated.

## Unary operators

Operators can work with one or two operands. For example, unary minus reverses the direction of a vector:

```cvolo
Vec2 operator -(Vec2 value)
{
    Vec2 result(X: -value.X, Y: -value.Y);
    return result;
}
```

```cvolo
Vec2 direction(X: 2, Y: -3);
val opposite = -direction;
```

The vector `opposite` has coordinates `(-2, 3)`. The unary `-` overload takes one parameter. Binary subtraction, in contrast, takes two:

```cvolo
Vec2 operator -(Vec2 left, Vec2 right)
{
    Vec2 result(X: left.X - right.X, Y: left.Y - right.Y);
    return result;
}
```

The compiler distinguishes these declarations by the expression form and operand count. They can coexist in the same extension block.

## Comparison operators

To determine whether two vectors are equal, it is useful to compare both coordinates. Define equality and inequality:

```cvolo
bool operator ==(Vec2 left, Vec2 right)
{
    return left.X == right.X && left.Y == right.Y;
}

bool operator !=(Vec2 left, Vec2 right)
{
    return !(left == right);
}
```

```cvolo
Vec2 current(X: 10, Y: 20);
Vec2 target(X: 10, Y: 20);

if (current == target)
{
    Console.WriteLine("Target point reached");
}
```

Comparison operators return a logical `bool` value. The `!=` implementation uses the equality operation already defined, keeping the two operations consistent.

For numeric values, the meaning of `a < b` is generally obvious. A two-dimensional vector has no single natural total order: one could compare magnitudes, compare coordinates independently, or order by the first coordinate and then the second. Do not declare ordering operators until their meaning is established by the problem. For an ambiguous operation, prefer a clearly named method.

## Compound assignment

Overloading a binary operation also enables its corresponding compound assignment. For example, when addition is defined for `Vec2`, a mutable vector can be updated with `+=`:

```cvolo
var Vec2 position(X: 10, Y: 20);
Vec2 displacement(X: 3, Y: 5);

position += displacement;
Console.WriteLine($"{position.X}, {position.Y}");
```

```output
13, 25
```

For a simple variable, `position += displacement` corresponds to evaluating `position + displacement` and assigning the result back to `position`. The `+` operator itself does not mutate the left operand. The modification occurs through assignment.

There is no need to declare `operator +=` separately. Ordinary assignment `=` cannot be overloaded in the current version of Cvolo: it follows the language's rules for mutability, copying, and moving values.

## Main overloadable operations

| Group | Operators |
| --- | --- |
| Arithmetic | `+`, `-`, `*`, `/`, `%` |
| Comparison | `==`, `!=`, `<`, `<=`, `>`, `>=` |
| Bitwise and shift | `&`, `\|`, `^`, `<<`, `>>` |
| Unary | `-`, `!`, `~` |

The number of parameters must match the operator's form. You cannot invent new operator symbols or change their precedence. For example, `a + b * c` still evaluates multiplication first.

The type associated with the extension block declaring an operator must also participate in the operation as one of the operand types. You cannot place an overload for adding two `Vec2` values in an unrelated type's extension block merely to organize the code.

## When should you overload an operator?

An operator makes code shorter when its meaning matches a familiar mathematical or logical operation. In this example, `position += displacement` reads as updating a position by the specified displacement. An operator should not conceal an unrelated action such as loading a file or starting a network operation.

Value-passing rules continue to apply to overload parameters. In these examples, `Vec2` is a small copyable structure, so passing by value is natural. Do not automatically apply that approach to types that own resources: overloading does not override ownership rules.

## What's next

[Section 4.13, "Interfaces"](4-13-interfaces.md) explains how to define common behavioral requirements for different types.
