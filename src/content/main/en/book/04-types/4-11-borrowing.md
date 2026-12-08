# 4.11 Borrowing and Lifetimes

[Section 4.6, "References"](4-6-references.md) showed how to access existing values through `ref` and `refvar`. The previous article covered ownership transfer. Now connect these concepts: what happens if one part of a program continues using a reference while another attempts to move or replace the original value?

**Borrowing** provides access to a value without transferring its ownership. While that access is in use, the conditions that keep the reference valid must remain satisfied.

A **lifetime** describes the period during which a value exists and can be used. A reference must not allow access to data after its lifetime ends.

Cvolo checks these restrictions at compile time. Safe code must distinguish read-only access from mutable access and account for the last use of a reference.

## Shared access and exclusive mutation

Take the player state from the previous articles:

```cvolo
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
```

Several operations may need to read a player's data. Read-only references do not permit modifications through themselves. In the current implementation, several active local `ref` references to one variable are allowed unless additional compiler restrictions are violated:

```cvolo
var player = PlayerState
{
    Position = (X: 10, Y: 20),
    Health = 100
};

ref combatState = ref player;
ref displayState = ref player;

val alive = combatState.Health > 0;
val x = displayState.Position.X;
```

The rule is stricter for a mutable reference. An active `refvar` requires exclusive access: another independently created active reference to the same value is prohibited while the first is still used.

```cvolo lines highlight="2"
refvar combatState = refvar player;
ref displayState = ref player; // Error: combatState is still active.
combatState.Health -= 30;
Console.WriteLine(displayState.Health);
```

Line 2 creates a read-only reference even though the mutable reference will be used later. The compiler detects the conflict. Two independently created mutable references are also invalid in this situation.

| Independent active references to one value | Basic rule |
| --- | --- |
| `ref` and `ref` | Allowed, subject to additional restrictions |
| `refvar` and `ref` | Not allowed |
| `refvar` and `refvar` | Not allowed |

This rule concerns simultaneous borrowing. Obtaining read-only and mutable access sequentially is allowed.

Click a reference to switch between `ref` and `refvar`. Red connections indicate conflicting simultaneous borrows of the same value.

```diagram cvis
diagram "Shared and exclusive access"
{
    control firstMutable "combatState": toggle { default = false; visibleWhen = false; }
    control secondMutable "displayState": toggle { default = false; visibleWhen = false; }

    action changeFirst "Change combatState access" hidden { toggle firstMutable; }
    action changeSecond "Change displayState access" hidden { toggle secondMutable; }

    val conflict = (firstMutable || secondMutable);

    edges = [
        { from = "firstRef"; to = "playerValue"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = conflict ? "error" : "read"; style = { strokeWidth = 2.5; }; },
        { from = "secondRef"; to = "playerValue"; fromSide = "left"; toSide = "right"; arrow = true; gap = 3; tone = conflict ? "error" : "read"; style = { strokeWidth = 2.5; }; }
    ];

    column
    {
        width = 660;
        gap = 12;
        row
        {
            gap = 48;
            node firstRef "combatState" { code = firstMutable ? "refvar" : "ref"; action = "changeFirst"; width = 130; height = 68; tone = firstMutable ? "write" : "read"; style = { padding = 6; }; }
            node playerValue "player" { code = "PlayerState"; width = 132; height = 68; tone = conflict ? "error" : "neutral"; style = { padding = 6; }; }
            node secondRef "displayState" { code = secondMutable ? "refvar" : "ref"; action = "changeSecond"; width = 130; height = 68; tone = secondMutable ? "write" : "read"; style = { padding = 6; }; }
        }
        node
        {
            title = conflict ? "Error: conflicting access" : "Allowed: shared reads";
            tone = conflict ? "error" : "success";
            width = 420;
            style = { padding = 6; fontSize = 14; };
        }
    }
}
```

## When does a borrow end?

The scope of a reference's name and the period during which its borrow remains active are not necessarily identical. The compiler analyzes subsequent uses of the reference. If it is no longer needed, the restriction may be lifted before the end of the block.

```cvolo
refvar combatState = refvar player;
combatState.Health -= 30;

ref displayState = ref player;
Console.WriteLine(displayState.Health);
```

```output
70
```

Here the last use of `combatState` is the reduction of health. When `displayState` is created, the first reference is no longer used, so there is no conflict. Adding another use of `combatState` after printing health changes the situation.

This analysis enables different operations to be performed sequentially on one instance without requiring a separate block for every reference.

With branches and loops, the compiler considers possible subsequent uses. In particular, access to a reference on the next iteration can keep a borrow active. Do not assume a borrow has ended just because there are no further textual uses before the end of the current iteration.

```diagram cvis
diagram "Overlapping active borrows"
{
    control laterUse "Later use of combatState": toggle
    {
        default = false;
    }

    column
    {
        width = 660;
        gap = 12;
        cells
        {
            children = [1, 2, 3, 4, 5].map(i => { kind = "node"; title = formatNumber(i); width = 75; });
        }
        text "combatState: refvar";
        cells
        {
            children = [1, 2, 3, 4, 5].map(i => { kind = "node"; title = i <= 2 || laterUse ? "refvar" : "—"; tone = i <= 2 || laterUse ? "owner" : "neutral"; width = 75; });
        }
        text "displayState: ref";
        cells
        {
            children = [1, 2, 3, 4, 5].map(i => { kind = "node"; title = i == 3 || i == 4 ? "ref" : "—"; tone = i == 3 || i == 4 ? "read" : "neutral"; width = 75; });
        }
        text { text = laterUse ? "Conflict at line 3: the first borrow remains active through line 5." : "Allowed: the first borrow ends after line 2."; }
        text "1 — create combatState; 2 — modify Health; 3 — create displayState; 4 — read displayState; 5 — optional read of combatState.";
    }
}
```

## Borrowing fields and array elements

In a movement system, obtaining a reference directly to a player's coordinates can be useful. However, the current compiler checks some conflicts at the level of the variable containing a field or element, not just at the level of its particular address.

```cvolo lines highlight="2"
refvar x = refvar player.Position.X;
refvar y = refvar player.Position.Y; // Error: the first borrow is still active.
x += 5;
y += 10;
```

Even when fields differ, two borrows can conflict because they share an owner. In that case, obtain one reference to `Position` instead:

```cvolo
refvar position = refvar player.Position;
position.X += 5;
position.Y += 10;
```

Modifications are performed through one access path. For arrays, the current compiler also restricts simultaneous creation of local references to different elements of the same array. Different indices do not by themselves guarantee that a second access will be permitted.

For example, multiple targets can be updated sequentially:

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
        Health = 80
    }
};

refvar first = refvar players[0];
first.Health -= 10;

refvar second = refvar players[1];
second.Health -= 10;
```

The first borrow ends before `second` is created. As a result, the first player's health is `90` and the second player's health is `70`.

> **Important:** These restrictions reflect the borrowing model of the current Cvolo implementation. Do not assume the rules of other languages that permit arbitrary disjoint fields to be borrowed independently.

## Borrowing and moving the owner

When a value is moved, its previous owner can no longer use it. If a reference to its data remains active, moving it could invalidate the access through that reference.

Use `RenderPass` and `FinishPass` from [Section 4.10, "Ownership, Copying, and Moving"](4-10-ownership.md):

```cvolo lines highlight="3"
var pass = RenderPass(1);
ref id = ref pass.Id;
FinishPass(pass); // Error: Id is still borrowed.
Console.WriteLine(id);
```

`FinishPass` takes ownership of the pass, while `id` must be used after the call. The compiler does not allow the value to be moved while a borrow of its field remains active.

If reading finishes first, transferring ownership becomes valid:

```cvolo
var pass = RenderPass(1);
ref id = ref pass.Id;
Console.WriteLine(id);
FinishPass(pass);
```

A similar problem occurs when replacing an owning value. An instance cannot be replaced if doing so conflicts with a reference to its data that is still in use:

```cvolo lines highlight="3"
var pass = RenderPass(1);
ref id = ref pass.Id;
pass = RenderPass(2); // Error: active borrow.
Console.WriteLine(id);
```

The restriction is not caused by `pass` being immutable: it was declared with `var`. The reason is that replacing the old instance is not permitted while its field remains borrowed.

```diagram cvis
diagram "Borrowing blocks ownership transfer"
{
    control activeBorrow "Reference used after FinishPass": toggle
    {
        default = true;
    }

    column
    {
        width = 660;
        row
        {
            node resource "pass"
            {
                code = "RenderPass(1)";
            }
            node borrowed "id"
            {
                code = "ref pass.Id";
            }
        }

        borrowed.left -> resource.right;

        node operation "FinishPass(pass)"
        {
            text = activeBorrow ? "Rejected: active borrow" : "Allowed: last use has passed";
        }

        text
        {
            text = activeBorrow ? "The invalid program is rejected at compile time." : "Ownership may be transferred after the borrow ends.";
        }
    }
}
```

## Returning references from functions

A local instance created inside a function generally ceases to exist when the function exits. If the function returns a reference to that instance, the caller receives a reference to a value whose lifetime has already ended. Such a reference is called a **dangling reference**.

```cvolo lines highlight="4"
ref Point GetSpawnPoint()
{
    Point position(X: 10, Y: 20);
    return ref position; // Error: reference to a local value.
}
```

The return type `ref Point` does not extend the lifetime of the local variable `position`. The compiler rejects this function.

If a new point is needed, return it by value:

```cvolo
Point GetSpawnPoint()
{
    Point position(X: 10, Y: 20);
    return position;
}
```

```cvolo
val spawn = GetSpawnPoint();
Console.WriteLine($"{spawn.X}, {spawn.Y}");
```

The caller receives the `Point` value itself, rather than a reference to a local variable of a completed function.

### Referencing the caller's data

Returning a reference is possible when its source has a suitable lifetime. For example, a function can accept a reference to a route point and return it without creating a local `Point` instance:

```cvolo
ref Point SelectStart(ref Point start, ref Point finish)
{
    return start;
}
```

Here the reference received from the caller is returned. Its source is outside `SelectStart`. The compiler analyzes the reference's provenance to determine whether returning it is permitted. The lifetime of the returned access remains limited by the lifetime of the original value.

> **Important:** The use of `heap` does not make a reference permanent. The lifetime of dynamically allocated memory also depends on its owner. Return a reference only when its validity can be maintained and checked.

## Choosing a passing mechanism

For each operation, determine what the function actually needs:

- If it needs an independent instance of a small copyable value, pass by value.
- If it needs to read existing state, use `ref`.
- If it needs to modify original state, use `refvar`.
- If it must take responsibility for a resource, pass the resource-owning value by move.

A borrowing conflict means that the order or duration of access must be reconsidered. Often it is enough to finish reading before modifying, shorten a reference's use, or return a new value instead of a reference to temporary data.

## What's next

[Section 4.12, "Operator Overloading"](4-12-operator-overloads.md) explains how to define operations for user-defined types.
