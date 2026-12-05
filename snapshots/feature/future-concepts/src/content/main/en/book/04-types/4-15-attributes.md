# 4.15 Attributes

A type or function declaration defines what data a program stores and what operations it performs. Sometimes a developer needs to provide additional requirements about how the declaration is used, such as warning when a function result is ignored or requiring explicit method mutability.

An **attribute** is an additional instruction associated with a declaration. In Cvolo, attributes are written in square brackets before the corresponding declaration.

This article examines built-in attributes useful when designing types and functions. Attributes associated with low-level access, optimization, and native interoperability are discussed in their respective chapters.

## Attribute syntax

The simplest attribute consists of a name in square brackets:

```cvolo
[MustUse]
int CalculateRemainingHealth(int health, int damage)
{
    if (damage >= health)
    {
        return 0;
    }

    return health - damage;
}
```

`[MustUse]` applies to the `CalculateRemainingHealth` function declaration immediately following it. The function body still defines the ordinary algorithm for calculating remaining health.

Some attributes accept arguments. Write them in parentheses after the name:

```cvolo
[MustUse("Check the calculation result")]
int CalculateRemainingHealth(int health, int damage)
{
    if (damage >= health)
    {
        return 0;
    }

    return health - damage;
}
```

Here the string argument clarifies why the result should not be ignored. These declarations are alternatives for the same function, not two functions to add to the program simultaneously.

## Checking result use: `MustUse`

In earlier examples, `ApplyDamage` modified the original player state through a reference. However, not every operation on state must modify the original data directly. For example, calculating remaining health can be implemented as a function that returns a new result.

Consider a complete example using a simplified player state structure:

```cvolo
using System;

struct PlayerState
{
    int Health;
}

[MustUse]
int CalculateRemainingHealth(int health, int damage)
{
    if (damage >= health)
    {
        return 0;
    }

    return health - damage;
}

int main()
{
    var PlayerState player(Health: 100);
    player.Health = CalculateRemainingHealth(player.Health, 30);

    Console.WriteLine(player.Health);
    return 0;
}
```

```output
70
```

For simplicity, assume that initial health and damage are nonnegative. The function does not modify `Health` itself: it accepts numbers and returns a calculated result. The modification occurs when that result is assigned to the field.

If the assignment in the preceding `main` function is replaced with a standalone call that does not retain the result, the code becomes:

```cvolo
CalculateRemainingHealth(player.Health, 30);
Console.WriteLine(player.Health);
```

Health remains `100`. In the current version of Cvolo, `[MustUse]` produces warning `CVL1013` when a marked function is called as a standalone statement and its result is ignored.

Distinguish a warning from an error: the attribute itself does not prohibit compilation. It draws the developer's attention to a likely misuse of the function.

### Intentionally ignoring a result

If a result really is unnecessary, express that explicitly using `_ =`:

```cvolo
_ = CalculateRemainingHealth(player.Health, 30);
```

The call still executes the function, but the developer explicitly discards its result. In the current implementation, this suppresses the `MustUse` warning for that call.

In this example, performing a calculation without using its result is usually pointless. Explicit discard is more useful for operations with side effects whose result is genuinely unnecessary in a particular location. Do not use `_ =` merely to silence a warning without checking its cause.

### Attributes on types

Sometimes the requirement concerns all values of a particular type. For example, a resource-loading system might return an operation status code and the identifier of the loaded resource:

```cvolo
[MustUse("Check the operation status")]
struct LoadStatus
{
    int Code;
    int ResourceId;
}
```

For this educational example, construct a value of that type from already known data:

```cvolo
LoadStatus MakeLoadStatus(int code, int resourceId)
{
    LoadStatus status(Code: code, ResourceId: resourceId);
    return status;
}
```

```cvolo
val status = MakeLoadStatus(0, 42);

if (status.Code == 0)
{
    Console.WriteLine($"Resource: {status.ResourceId}");
}
```

`MakeLoadStatus` does not load a real resource; it only constructs a status value. Actual resource loading would require an external API. The attribute demonstrates how to mark a type whose values should not be accidentally discarded.

Calling `MakeLoadStatus(0, 42);` as a standalone statement produces warning `CVL1013` in the current compiler because of the return type's attribute. It is not necessary to mark every function returning `LoadStatus` separately.

## Explicit mutability control: `StrictMutability`

[Section 4.7, "Extension Blocks"](4-7-extension-blocks.md) described automatic inference of the instance access kind. In an ordinary extension block, explicitly declaring `ref this` or `refvar this` is not mandatory: the compiler analyzes the method and infers the necessary mutability.

Use `[StrictMutability]` for types whose access contracts must be specified explicitly:

```cvolo
[StrictMutability]
struct PlayerState
{
    int Health;
}

extension PlayerState
{
    PlayerState(int health)
    {
        Health = health;
    }

    bool IsAlive(ref this)
    {
        return Health > 0;
    }

    void ApplyDamage(refvar this, int damage)
    {
        Health -= damage;

        if (Health < 0)
        {
            Health = 0;
        }
    }
}
```

Here the attribute applies to `PlayerState`. `IsAlive` explicitly declares read-only access, while `ApplyDamage` declares mutable access to the instance. The constructor does not need such a parameter.

Method calls remain ordinary:

```cvolo
var player = PlayerState(100);
player.ApplyDamage(30);
Console.WriteLine(player.Health);
```

```output
70
```

The attribute does not change call syntax. It establishes requirements for method declarations. Constructors and destructors do not require explicit `this` markers, because their access kind follows from their purpose. Removing `refvar this` from `ApplyDamage` causes the compiler to reject that method for a type with `[StrictMutability]`. Replacing it with `ref this` is also unsuitable because the body modifies a field.

Constructors and destructors are exempt from the explicit access marker rule. Associated functions are not instance methods and have no such receiver either.

Use `[StrictMutability]` when the explicit contract of each method matters for a particular type. For ordinary types, automatic access inference remains available and does not require adding the attribute.

## Controlling warnings: `SuppressWarning`

The compiler may produce warnings about valid but potentially undesirable code. In some cases, the developer has investigated the cause and intentionally leaves the behavior unchanged.

`[SuppressWarning]` specifies the identifier of a warning to suppress. For example, in the current version, automatic inference of a mutable method receiver produces warning `CVL1011`:

```cvolo
struct Point
{
    int X;
    int Y;
}

extension Point
{
    [SuppressWarning("CVL1011")]
    void Move(int dx, int dy)
    {
        X += dx;
        Y += dy;
    }
}
```

This example keeps an ordinary method declaration without explicit `refvar this` and suppresses a particular warning for the declaration. Method mutability is still inferred by the compiler. The method does not become available for modifying an instance declared with `val`.

`SuppressWarning` accepts the string identifier of a known warning. For example, `[SuppressWarning(42)]` is invalid. This mechanism does not disable type, ownership, or lifetime checking, nor does it turn safety errors into valid code.

Do not automatically suppress every warning that appears during compilation. Understand its cause first, then decide whether the code should change or whether the specific warning is genuinely inapplicable to the chosen implementation.

## Function inlining directives

Attributes can also provide optimization directives. For example, a function computing an index in a two-dimensional grid may be called frequently in data-processing loops:

```cvolo
[Inline]
int CellIndex(int x, int y, int width)
{
    return y * width + x;
}
```

`[Inline]` provides an inlining directive. When a function is inlined, its body may be used directly at the call site instead of making a separate call. The attribute should not be interpreted as a guarantee of particular machine code or improved performance: the final behavior depends on the compiler, optimizations, and the function itself.

The opposite directive is `[NeverInline]`:

```cvolo
[NeverInline]
int CalculateScore(int kills, int assists)
{
    return kills * 100 + assists * 50;
}
```

These attributes cannot both be applied to one function. The compiler detects the conflicting directives. Application code generally does not need to control inlining manually: use such attributes after analyzing the particular problem, rather than applying them to every small function.

## Multiple attributes

If several compatible attributes apply to a declaration, they may be written consecutively:

```cvolo
[MustUse]
[Inline]
int CellIndex(int x, int y, int width)
{
    return y * width + x;
}
```

Several attributes may also be written inside one pair of square brackets, separated by commas:

```cvolo
[MustUse, Inline]
int CellIndex(int x, int y, int width)
{
    return y * width + x;
}
```

Both examples express the same directives. Attributes do not replace the function declaration or change the rules for passing its arguments.

Not every attribute applies to every declaration. For example, `[StrictMutability]` applies to structures, while `[Inline]` applies to suitable callable declarations. The compiler checks supported targets, arguments, and attribute compatibility. The current version may ignore an unknown attribute with a warning, so correct misspelled attribute names.

## What's next

This concludes the introduction to defining Cvolo types, their behavior, ownership, and contracts. [Chapter 5, "Additional Type Features"](../05-additional-types/index.md) covers aliases, default values, and constraints on generic declarations.
