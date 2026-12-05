# 4.13 Interfaces

Extension blocks define the behavior of a particular type. Functions, however, often need to work with several different types that perform the same operation.

For example, a collision system needs the dimensions of rectangular regions. Different game objects may represent those dimensions differently: one uses two fields, while another stores only the side length of a square region. To calculate area, both types must provide the appropriate operation.

An **interface** describes a set of requirements for a type's behavior. It allows function parameters to be expressed through a common contract without tying the function's implementation to the fields of each concrete type.

## Declaring an interface

Declare an interface `IHitbox` that provides the area of a collision region:

```cvolo
interface IHitbox
{
    int Area();
}
```

After the `interface` keyword comes the interface name. The braces contain the signatures of the required methods. `int Area();` means that the type must provide a method named `Area` that takes no additional parameters and returns `int`.

The declaration contains no formula for calculating area. The interface describes requirements for the operation; concrete types define its implementation.

## Implementing an interface

Create rectangular and square hitbox types. For each, declare an extension block and explicitly specify interface conformance after a colon:

```cvolo
struct RectangleHitbox
{
    int Width;
    int Height;
}

extension RectangleHitbox : IHitbox
{
    int Area()
    {
        return Width * Height;
    }
}

struct SquareHitbox
{
    int Side;
}

extension SquareHitbox : IHitbox
{
    int Area()
    {
        return Side * Side;
    }
}
```

The declaration `extension RectangleHitbox : IHitbox` states that `RectangleHitbox` conforms to `IHitbox`. The `Area` method implements the required operation.

`SquareHitbox` uses a different representation and formula, but its method signature is the same. From the perspective of a function that requires an area, both types satisfy one contract.

## Using interfaces in function parameters

A function can now accept any suitable `IHitbox` rather than one specific type:

```cvolo
void PrintArea(ref IHitbox hitbox)
{
    Console.WriteLine($"Hitbox area: {hitbox.Area()}");
}
```

The parameter `ref IHitbox hitbox` accepts a read-only reference to a value whose type declares conformance to the interface. The function uses `Area` as provided by the contract, without accessing fields of a particular structure.

A complete example:

```cvolo
using System;

interface IHitbox
{
    int Area();
}

struct RectangleHitbox
{
    int Width;
    int Height;
}

extension RectangleHitbox : IHitbox
{
    int Area()
    {
        return Width * Height;
    }
}

struct SquareHitbox
{
    int Side;
}

extension SquareHitbox : IHitbox
{
    int Area()
    {
        return Side * Side;
    }
}

void PrintArea(ref IHitbox hitbox)
{
    Console.WriteLine($"Hitbox area: {hitbox.Area()}");
}

int main()
{
    RectangleHitbox player(Width: 4, Height: 6);
    SquareHitbox obstacle(Side: 5);

    PrintArea(ref player);
    PrintArea(ref obstacle);
    return 0;
}
```

```output
Hitbox area: 24
Hitbox area: 25
```

Both calls use the same `PrintArea` function. In the first call, `Area` operates on `RectangleHitbox`; in the second, it operates on `SquareHitbox`.

In the current Cvolo model, these calls are resolved for concrete types at compile time. Do not think of an interface parameter as an automatically heap-allocated object or a universal variable that can arbitrarily hold instances of different types at runtime. Here we use a supported scenario: an interface in a function signature with concrete arguments at the call site.

## Checking conformance

The compiler checks that a type declaring conformance provides the required methods. For example, the following extension block does not implement `Area`:

```cvolo
struct UnknownHitbox
{
    int Size;
}

extension UnknownHitbox : IHitbox
{
    int GetSize()
    {
        return Size;
    }
}
```

This code is invalid: `GetSize` does not replace the required `Area`, even though both return `int`. The method name and signature compatibility matter.

Matching methods alone are also insufficient. If `: IHitbox` is removed from the `SquareHitbox` extension block, `Area` remains available through an ordinary call to `obstacle.Area()`, but interface conformance is no longer declared.

`PrintArea(ref obstacle)` then fails to satisfy `IHitbox`. This explicit declaration of conformance distinguishes Cvolo interfaces from the protocols introduced in the next article.

## Mutable access

An interface may describe operations that modify the original value. For example, changing an object's scale requires updating the dimensions of its collision region:

```cvolo
interface IScalableHitbox
{
    void Scale(int factor);
}

extension RectangleHitbox : IScalableHitbox
{
    void Scale(int factor)
    {
        Width *= factor;
        Height *= factor;
    }
}

void ScaleHitbox(refvar IScalableHitbox hitbox, int factor)
{
    hitbox.Scale(factor);
}
```

Assume a positive integer scale factor. `Scale` modifies structure fields, so the compiler infers mutable access to the instance. The parameter `refvar IScalableHitbox hitbox` provides such access to the function:

```cvolo
var RectangleHitbox player(Width: 4, Height: 6);
ScaleHitbox(refvar player, 2);
Console.WriteLine(player.Area());
```

```output
96
```

The dimensions increase from `4 × 6` to `8 × 12`. The function modifies the original structure rather than a copy. Passing `refvar` requires the original access path to permit modification.

The rules from the sections on references and ownership continue to apply: passing by reference does not transfer ownership, and mutable access does not remove borrowing restrictions.

## Interface inheritance

Interfaces can be combined into more specific contracts using a colon. For example, a region that can be activated or deactivated must also be able to report its area:

```cvolo
interface IActiveHitbox : IHitbox
{
    bool IsActive();
}
```

A type implementing `IActiveHitbox` must also meet the requirements of `IHitbox`, even though `Area` is not repeated in the derived interface declaration:

```cvolo
struct TriggerHitbox
{
    int Width;
    int Height;
    bool Active;
}

extension TriggerHitbox : IActiveHitbox
{
    int Area()
    {
        return Width * Height;
    }

    bool IsActive()
    {
        return Active;
    }
}

int ActiveArea(ref IActiveHitbox hitbox)
{
    if (!hitbox.IsActive())
    {
        return 0;
    }

    return hitbox.Area();
}
```

Here `ActiveArea` can use operations from both interfaces. Behavioral requirements are inherited, not fields or memory layout. `TriggerHitbox` retains its own structure.

## Generic interfaces

Interfaces, like structures, can have type parameters. For example, a common contract for a single-value storage type might describe reading and writing:

```cvolo
interface IStorage<T>
{
    T Get();
    void Set(T value);
}

struct Storage<T>
{
    T Value;
}

extension Storage<T> : IStorage<T>
{
    T Get()
    {
        return Value;
    }

    void Set(T value)
    {
        Value = value;
    }
}
```

In `IStorage<int>`, operations work with `int` values; in `IStorage<double>`, they work with `double`. Conformance to a particular interface specialization is checked using its type arguments.

For example, a function that updates an integer identifier can be declared as follows:

```cvolo
void UpdateId(refvar IStorage<int> storage, int id)
{
    storage.Set(id);
}
```

```cvolo
var storage = Storage<int>
{
    Value = 42
};

UpdateId(refvar storage, 100);
Console.WriteLine(storage.Get());
```

```output
100
```

`Storage<double>` does not satisfy `IStorage<int>` merely because the names `Get` and `Set` match. Parameter and return types must also conform to the contract. Chapter 5 explains how generic interfaces are used in `where` constraints.

## What's next

An interface explicitly establishes that a concrete type satisfies a common contract. [Section 4.14, "Protocols"](4-14-protocols.md) introduces structural conformance and default implementations.
