# 4.6 References

A reference provides access to an existing value without copying it or transferring ownership. References are useful when a function needs to read or modify data owned by its caller.

For example, different subsystems of a game engine work with the same player's state. Game logic checks the player's health, the combat system reduces it when the player takes damage, and the movement system updates the player's coordinates. Passing by reference lets these subsystems work with the original data without constructing a separate player state for every function call.

Cvolo provides two kinds of references:

- `ref` — a read-only reference;
- `refvar` — a reference that permits both reading and modification.

## `ref` — read-only references

Let's describe the player's state. We will use the `Point` structure from [Section 4.1, "Structures"](4-1-structures.md) to store coordinates. The `Health` field stores the player's current health.

The `IsAlive` function determines whether the player can continue participating in the game. It only needs to read the player's state, so we declare its parameter using `ref`:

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

bool IsAlive(ref PlayerState player)
{
    return player.Health > 0;
}

int main()
{
    var player = PlayerState
    {
        Position = (X: 10, Y: 20),
        Health = 100
    };

    if (IsAlive(ref player))
    {
        Console.WriteLine("The player is active");
    }

    return 0;
}
```

```output
The player is active
```

The `ref` keyword appears in two places:

- `ref PlayerState player` declares a parameter that accepts a read-only reference to a `PlayerState` value;
- `ref player` in the call is an expression that creates a read-only reference to the existing `player` variable.

Inside the function, `player.Health` accesses a field of the original instance. Fields are accessed through a reference using the same dot notation as for an ordinary structure.

The function accesses the player's state without copying the entire structure. The performance benefit may be small for a simple structure, but the same approach applies to more complex types.

A `ref` reference allows reading but not modifying data. For example, the statement `player.Health = 0;` inside `IsAlive` causes a compilation error, even if the caller declared `player` with `var`.

## `refvar` — references for reading and modification

When a hit is processed, the combat system needs to reduce the player's health without letting it become negative. The `ApplyDamage` function modifies the original state. Assume that the supplied damage is positive:

```cvolo
void ApplyDamage(refvar PlayerState player, int damage)
{
    player.Health -= damage;

    if (player.Health < 0)
    {
        player.Health = 0;
    }
}
```

The `refvar PlayerState player` parameter permits the function to read and modify the referenced data.

Replace the `main` function in the previous example with one that processes two hits:

```cvolo
int main()
{
    var player = PlayerState
    {
        Position = (X: 10, Y: 20),
        Health = 100
    };

    ApplyDamage(refvar player, 30);
    Console.WriteLine(player.Health);

    ApplyDamage(refvar player, 80);
    Console.WriteLine(player.Health);

    if (!IsAlive(ref player))
    {
        Console.WriteLine("The player is out of combat");
    }

    return 0;
}
```

```output
70
0
The player is out of combat
```

The first hit reduces health from `100` to `70`. The second hit exhausts the player's remaining health. `ApplyDamage` does not return a new `PlayerState` instance: both calls modify the fields of the same variable in `main`.

Writing `refvar player` at the call site explicitly indicates that the function receives access to modify the original data. Such a reference requires a path through which modification is allowed. For example, if the state is declared with `val`, it can be passed to `IsAlive`, but not to `ApplyDamage` through `refvar`:

```cvolo lines highlight="8"
val player = PlayerState
{
    Position = (X: 10, Y: 20),
    Health = 100
};

IsAlive(ref player);
ApplyDamage(refvar player, 30); // Error: player is declared with val.
```

```diagram cvis
diagram "Modifying the original instance"
{
    control stage "Operation": steps
    {
        options = [{ label = "IsAlive(ref player)"; value = 0; }, { label = "ApplyDamage(refvar player, 30)"; value = 1; }, { label = "ApplyDamage(refvar player, 80)"; value = 2; }];
        default = 0;
    }

    edges = [{ from = "parameter"; to = "playerInstance"; fromSide = "bottom"; toSide = "top"; arrow = true; gap = 2; style = { strokeWidth = 2.8; }; }];

    column
    {
        width = 660;
        gap = 48;
        node parameter "player" { code = stage == 0 ? "ref PlayerState" : "refvar PlayerState"; tone = stage == 0 ? "read" : "owner"; style = { padding = 8; }; }

        group playerInstance "main: player"
        {
            row
            {
                node "Position.X" { code = "10"; width = 110; style = { padding = 6; }; }
                node "Position.Y" { code = "20"; width = 110; style = { padding = 6; }; }
                node health "Health" { code = formatNumber(stage == 0 ? 100 : stage == 1 ? 70 : 0); tone = stage == 0 ? "read" : "success"; }
            }
        }

        text { text = stage == 0 ? "Read: health is unchanged." : "The original field changes; no copy is created."; }
    }
}
```

## Local references

A reference does not have to be passed immediately to a function. It can be stored in a local variable, for instance to work with a particular field of a complex structure.

The movement system needs to update the player's coordinates. It does not need the entire `PlayerState` structure, only its `Position` field. Obtain a reference to that field and modify both coordinates:

```cvolo tab="Inferred type"
refvar position = refvar player.Position;
position.X += 5;
position.Y += 10;
```

```cvolo tab="Explicit type"
refvar Point position = refvar player.Position;
position.X += 5;
position.Y += 10;
```

These examples assume that `player` has been initialized as in the previous examples. Both tabs show alternative forms of the same code.

`position` does not contain an independent copy of the coordinates. It refers to the `player.Position` field, so modifications through the reference are immediately reflected in the player's state. After these statements, `player.Position.X` is `15` and `player.Position.Y` is `30`.

In the declaration `refvar Point position = refvar player.Position;`:

- `refvar Point` is the reference type;
- `position` is the name of the local variable;
- `refvar player.Position` is an expression that creates a reference to the field for reading and modification.

In the first tab, the compiler infers `Point` from the type of the `Position` field.

Likewise, a local read-only reference can be obtained, for example to print coordinates to a debug log:

```cvolo
ref currentPosition = ref player.Position;
Console.WriteLine($"X: {currentPosition.X}, Y: {currentPosition.Y}");
```

Neither `X` nor `Y` can be modified through `currentPosition`.

An existing reference can be passed to a function that accepts a reference of the corresponding type. For example, store a reference to the player's state and pass it to `IsAlive`:

```cvolo
ref state = ref player;

if (IsAlive(state))
{
    Console.WriteLine("The player is active");
}
```

Here, `state` already contains a read-only reference, so it is unnecessary to create another reference with `ref` in the call.

### Modifying a value versus reassigning a reference

For a mutable local reference, distinguish writing a new value through the existing reference from reassigning the reference itself. For instance, assigning to `position.X` modifies the original field, whereas assigning a reference expression to the reference variable changes the path through which it accesses data. The compiler checks whether the new borrow is valid.

References do not extend the lifetime of the underlying data. [Section 4.11, "Borrowing and Lifetimes"](4-11-borrowing.md) discusses borrowing and returning references in more detail.

## References to array elements

A reference may refer to a whole variable, a structure field, or an individual array element.

For example, a small game can store the state of several players in an array. When one of them takes damage, it is sufficient to pass a reference to the relevant element to `ApplyDamage`:

```cvolo
var PlayerState[2] players =
{
    PlayerState
    {
        Position = (X: 10, Y: 20),
        Health = 100
    },
    PlayerState
    {
        Position = (X: 30, Y: 40),
        Health = 100
    }
};

val targetIndex = 1;
ApplyDamage(refvar players[targetIndex], 25);

Console.WriteLine(players[0].Health);
Console.WriteLine(players[1].Health);
```

```output
100
75
```

The function modifies only the state of the selected player. There is no need to pass the entire array or copy an element and write it back later.

## Restrictions on references

The ability to modify data through references requires access to be controlled. In safe Cvolo code, the following basic borrowing rules apply to the same value:

- Several active read-only references (`ref`) may coexist unless additional borrowing restrictions prevent it.
- An active mutable reference (`refvar`) cannot coexist with other independently created active references to the same value.

In the current version, the compiler also considers the variable that owns a borrowed field or array element when checking conflicts. Therefore, borrows of different fields of the same structure may conflict. A second local borrow of an element of the same array is rejected while the first element borrow remains active, even if the indices are different.

For example, a second mutable reference to the player's state cannot be obtained while the first is still used:

```cvolo lines highlight="2"
refvar first = refvar player;
refvar second = refvar player; // Error: the first reference is still active.
first.Health = 50;
```

The compiler detects the conflict. Here, `first` remains active because it is used after `second` is created.

A reference need not remain active until the end of the block in which it was declared. The compiler analyses its subsequent uses and can end a borrow after its last use. The following example is therefore valid:

```cvolo
refvar first = refvar player;
first.Health = 50;

refvar second = refvar player;
second.Health = 25;
```

By the time `second` is created, `first` is no longer used and the first borrow has ended, although both variables were declared in the same block.

For the same reason, these restrictions do not prevent passing a value by reference in successive calls. Each call to `ApplyDamage` in the previous example uses its own reference to the player's state.

> **Important:** [Section 4.10, "Ownership, Copying, and Moving"](4-10-ownership.md) and [Section 4.11, "Borrowing and Lifetimes"](4-11-borrowing.md) cover ownership, borrowing, and reference restrictions in greater detail.

## Which reference should you use?

| Reference kind | Reading data | Modifying data |
| --- | --- | --- |
| `ref` | Yes | No |
| `refvar` | Yes | Yes |

Use `ref` if the function only needs to read data. Use `refvar` if modifying the original value is part of the function's responsibility.

## What's next

In [Section 4.7, "Extension Blocks"](4-7-extension-blocks.md), we will learn how to add methods to existing types.
