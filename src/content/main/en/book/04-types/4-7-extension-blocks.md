# 4.7 Extension Blocks

A structure describes the data of an instance. Operations on that data can be implemented as separate functions, but as a program grows, it is useful to group related operations with the type they are intended for.

Cvolo uses **extension blocks** (`extension`) for this purpose. They allow methods to be added to a type without changing its field declarations. Data and operations on it are described separately.

## Declaring an extension block

In [Section 4.6, "References"](4-6-references.md), we implemented the `IsAlive` and `ApplyDamage` functions, which accept references to a player's state. Both operations are directly related to the `PlayerState` type. Move them into an extension block so they can be called through an instance of the structure.

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

struct PlayerState
{
    Point Position;
    int Health;
}

extension PlayerState
{
    bool IsAlive()
    {
        return Health > 0;
    }

    void ApplyDamage(int damage)
    {
        Health -= damage;

        if (Health < 0)
        {
            Health = 0;
        }
    }
}

int main()
{
    var player = PlayerState
    {
        Position = (X: 10, Y: 20),
        Health = 100
    };

    player.ApplyDamage(30);
    Console.WriteLine(player.Health);

    if (player.IsAlive())
    {
        Console.WriteLine("The player is active");
    }

    return 0;
}
```

```output
70
The player is active
```

After the `extension` keyword, specify the name of an existing type. Declare its methods inside the braces.

An **instance method** is a function associated with a type that operates on a particular instance of that type. Calling `player.ApplyDamage(30)` modifies the health of the player stored in `player`. If a program contains several `PlayerState` instances, each can be processed independently using the same methods.

The `Position` and `Health` fields are still declared in `struct PlayerState`. The `extension PlayerState` block adds operations, not new structure fields. Multiple extension blocks can be declared for a single type, for example to group movement and combat operations separately. Method declarations with identical signatures must not conflict.

## Accessing the instance through `this`

In the previous section, we explicitly passed a reference to an instance when calling a function. For a method, the instance is determined by the expression before the dot. The compiler automatically determines whether read-only access is sufficient or whether the method also modifies the instance.

For example, `IsAlive()` only reads `Health`, so access through `ref` is sufficient. `ApplyDamage(int damage)` modifies that field and therefore requires access through `refvar`. It is not necessary to specify the kind of reference explicitly in these method declarations.

`this` denotes the current instance. Inside a method, its fields can be accessed by name or explicitly through `this`. For example, the following forms are equivalent:

```cvolo tab="Implicit access"
bool IsAlive()
{
    return Health > 0;
}
```

```cvolo tab="Explicit access"
bool IsAlive()
{
    return this.Health > 0;
}
```

Both tabs show alternative declarations of the same method inside `extension PlayerState`.

Compare the ordinary function call from the previous article with a method call:

```cvolo tab="Method"
player.ApplyDamage(30);
```

```cvolo tab="Ordinary function"
ApplyDamage(refvar player, 30);
```

The second tab refers to the separate `ApplyDamage` function declared in Section 4.6. In both cases, the function or method receives access to modify the original player state. Calling the method through dot notation avoids specifying the instance again in the argument list.

### Instance mutability

Automatic inference of the access kind does not remove mutability rules. A variable declared with `val` allows calls to methods that only require read access, but not to methods that modify the instance.

```cvolo lines highlight="8"
val player = PlayerState
{
    Position = (X: 10, Y: 20),
    Health = 100
};

val isAlive = player.IsAlive();
player.ApplyDamage(30); // Error: the instance is immutable.
```

In this example, `player.IsAlive()` is valid but `player.ApplyDamage(30)` is not. The compiler checks this regardless of whether the kind of reference is stated explicitly in the method declaration.

> **Note:** In the current compiler version, automatically inferred mutable access produces warning `CVL1011`. This is a warning rather than a compilation error: explicitly specifying `refvar this` is not mandatory unless additional restrictions apply.

### Explicitly specifying the access kind

When the access contract needs to be fixed in the method signature, `ref this` or `refvar this` can be specified as the first parameter:

- `ref this` — the method can read the instance's data, but cannot modify it;
- `refvar this` — the method can read and modify the instance's data.

For example, use the `[StrictMutability]` attribute for a type whose methods must declare their mutability explicitly:

```cvolo
[StrictMutability]
struct PlayerState
{
    Point Position;
    int Health;
}

extension PlayerState
{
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

These are alternative declarations of the structure and extension block from the beginning of the article. The attribute requires an explicit access kind for instance methods. Without it, both declaration forms are valid. Explicit `ref this` also prevents modifications to instance fields inside the method.

The call syntax does not change: `player.IsAlive()` and `player.ApplyDamage(30)`. The `this` parameter corresponds to the instance before the dot rather than an argument inside the parentheses.

[Section 4.15, "Attributes"](4-15-attributes.md) discusses attributes in more detail.

## Associated functions

Some operations belong to a type but do not require an existing instance. For example, when a player enters the game world, we need to create its initial state with a given position and full health.

For such operations, an **associated function** can be declared inside an extension block. Place a dot before its name in the declaration:

```cvolo
extension PlayerState
{
    PlayerState .Spawn(int x, int y)
    {
        return PlayerState
        {
            Position = (X: x, Y: y),
            Health = 100
        };
    }
}
```

This example supplements the previously declared type. `Spawn` does not accept `this` because no player instance is needed before the call. It creates a new value and returns it to its caller.

```cvolo
var player = PlayerState.Spawn(10, 20);
```

Notice that `Spawn` is called through the `PlayerState` type name, whereas `IsAlive` and `ApplyDamage` are called through the `player` instance.

| Operation kind | Declaration | Call |
| --- | --- | --- |
| Read-only method | `bool IsAlive()` | `player.IsAlive()` |
| Mutating method | `void ApplyDamage(int damage)` | `player.ApplyDamage(30)` |
| Associated function | `PlayerState .Spawn(int x, int y)` | `PlayerState.Spawn(10, 20)` |

An associated function cannot directly access fields of the current instance because there is no such instance. If needed, it can create a value or receive one through ordinary parameters.

## What's next

[Section 4.8, "Constructors and Destructors"](4-8-constructors-and-destructors.md) introduces custom initialization and cleanup.
