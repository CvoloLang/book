# 4.10 Ownership, Copying, and Moving

[Section 4.8, "Constructors and Destructors"](4-8-constructors-and-destructors.md) introduced automatic destruction of instances, while [Section 4.9, "Stack and Heap"](4-9-stack-and-heap.md) covered dynamic allocation. Now determine who is responsible for a value as it passes between parts of a program.

**Ownership** defines responsibility for a value and the resources belonging to it. For example, a value may be responsible for releasing a dynamic buffer or closing an external resource. When ownership is transferred, that responsibility moves with the value.

In Cvolo, passing by value can involve either **copying** or **moving**. The choice depends on the value's type, not on whether the variable was declared with `val` or `var`.

## Copying values

Game logic sometimes needs to preserve an object's original position while independently calculating its predicted position after movement. Use the `Point` structure from the earlier articles:

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

int main()
{
    Point current(X: 10, Y: 20);
    var predicted = current;

    predicted.X += 5;
    predicted.Y += 10;

    Console.WriteLine($"Current position: {current.X}, {current.Y}");
    Console.WriteLine($"Predicted position: {predicted.X}, {predicted.Y}");
    return 0;
}
```

```output
Current position: 10, 20
Predicted position: 15, 30
```

Initializing `predicted` copies the value of `current`. Both variables contain independent `Point` instances. Changing the coordinates in `predicted` does not affect `current`.

The same rule applies when passing a copyable structure to a function by value:

```cvolo
Point PredictPosition(Point position, int dx, int dy)
{
    var Point predicted(X: position.X + dx, Y: position.Y + dy);
    return predicted;
}
```

```cvolo
Point current(X: 10, Y: 20);
val predicted = PredictPosition(current, 5, 10);
```

The function calculates a new position, and the original value remains accessible to the caller. Simple numeric values such as `int` and `double`, as well as `bool`, are also copyable.


```diagram cvis
diagram "Independent copies"
{
    control offsetX "X offset": slider
    {
        min = 0;
        max = 20;
        default = 5;
    }

    control offsetY "Y offset": slider
    {
        min = 0;
        max = 20;
        default = 10;
    }

    column
    {
        width = 660;
        row
        {
            node original "current"
            {
                code = "Point(10, 20)";
            }

            node predicted "predicted"
            {
                code = concat("Point(", 10 + offsetX, ", ", 20 + offsetY, ")");
            }
        }

        text
        {
            text = "Only the predicted copy changes.";
        }
    }
}
```

## Why is moving necessary?

Copying is not suitable for every type. If an instance is responsible for releasing a resource, duplicating its fields does not necessarily create a new, independent resource. For example, copying the identifier of an open resource does not open a second resource. If both instances consider themselves owners, each might attempt to release the same resource.

For values that require ownership transfer, Cvolo uses moving. The new owner receives the value, and the previous owner can no longer use it.

Use `RenderPass` from the article on constructors and destructors. This educational type logs the beginning and end of a rendering pass without interacting with a real graphics API:

```cvolo
using System;

struct RenderPass
{
    int Id;
}

extension RenderPass
{
    RenderPass(int id)
    {
        Id = id;
        Console.WriteLine($"Begin pass {Id}");
    }

    ~RenderPass()
    {
        Console.WriteLine($"End pass {Id}");
    }
}

void FinishPass(RenderPass pass)
{
    Console.WriteLine($"Processing pass {pass.Id} complete");
}

int main()
{
    var pass = RenderPass(1);

    FinishPass(pass);
    Console.WriteLine("Next frame pass");
    return 0;
}
```

```output
Begin pass 1
Processing pass 1 complete
End pass 1
Next frame pass
```

Having a destructor makes `RenderPass` a type that uses move semantics. The `pass` parameter of `FinishPass` takes ownership of the instance. When the function exits, the instance is destroyed. Its destructor must not run again when `main` exits for a value whose ownership has already been transferred.

Unlike the `Point` example, the variable in `main` no longer contains an accessible instance after the call:

```cvolo lines highlight="3"
var pass = RenderPass(1);
FinishPass(pass);
Console.WriteLine(pass.Id); // Error: value has already been moved.
```

The compiler rejects access to `pass.Id` on line 3. The error occurs at compile time, rather than when the program attempts to access released data at runtime.


```diagram cvis
diagram "Ownership transfer"
{
    control stage "Step": steps
    {
        options = [{ label = "Create"; value = 0; }, { label = "FinishPass(pass)"; value = 1; }, { label = "Destroy"; value = 2; }];
        default = 0;
    }

    edges = (stage == 0 ? [{ from = "caller"; to = "instance"; fromSide = "bottom"; toSide = "top"; }] : stage == 1 ? [{ from = "callee"; to = "instance"; fromSide = "bottom"; toSide = "top"; }] : []);

    column
    {
        width = 660;
        gap = 20;
        row
        {
            node caller "main: pass" { code = stage == 0 ? "Owner" : "Moved"; tone = stage == 0 ? "owner" : "neutral"; moved = stage != 0; }
            node callee "FinishPass: pass" { code = stage == 0 ? "No parameter" : stage == 1 ? "Owner" : "Destroyed"; tone = stage == 1 ? "owner" : "neutral"; moved = stage == 2; }
        }

        node instance "RenderPass(1)" { tone = stage == 2 ? "neutral" : "owner"; moved = stage == 2; }

        metric "Destructor calls" { code = formatNumber(stage == 2 ? 1 : 0); }
        text { text = "The arrow denotes logical ownership, not the physical address of the instance."; }
    }
}
```

## Moving between variables

Ownership is transferred not only during function calls. Initializing a variable with an existing resource-owning value may also move that value:

```cvolo lines highlight="4"
var activePass = RenderPass(1);
var submittedPass = activePass;
Console.WriteLine(submittedPass.Id);
Console.WriteLine(activePass.Id); // Error: value has been moved.
```

On line 2, `submittedPass` becomes the new owner. Moving does not invoke a `RenderPass` constructor to create a second independent pass. It transfers the existing value.

The `=` notation alone does not tell us whether the value is copied or moved. For `Point` it copies data, whereas for `RenderPass` it transfers ownership. Similar rules apply to returning values from functions: a resource-owning return value is received by the caller, who takes responsibility for it.

## Reinitialization

After a move, a variable cannot be read, but its name has not disappeared from scope. A mutable variable can be assigned a new value:

```cvolo
var pass = RenderPass(1);
FinishPass(pass);

pass = RenderPass(2);
FinishPass(pass);
```

```output
Begin pass 1
Processing pass 1 complete
End pass 1
Begin pass 2
Processing pass 2 complete
End pass 2
```

The first pass has already been destroyed. The assignment creates a new accessible value in `pass`, so the second call is valid. `var` is required for reassignment, not for the move itself.

If the variable still holds a resource-owning value, replacing it requires destruction of the previous value. The compiler accounts for whether it has already been moved: the previous resource must not be destroyed twice.

## Ownership in composite types

A structure may contain resource-owning fields. For example, frame data can contain several rendering passes:

```cvolo
struct FramePasses
{
    RenderPass Geometry;
    RenderPass Lighting;
}
```

```cvolo
var frame = FramePasses
{
    Geometry = RenderPass(1),
    Lighting = RenderPass(2)
};

FinishPass(frame.Geometry);
Console.WriteLine($"Remaining pass: {frame.Lighting.Id}");
```

`FramePasses` does not declare a destructor of its own, but its fields have a resource-owning type. Passing the whole structure by value must not duplicate the passes it owns.

In this fragment, only `frame.Geometry` is moved. `frame.Lighting` remains accessible. This behavior is called a **partial move**. When `frame` is subsequently destroyed, the compiler must account for which fields still contain values owned by the structure.

A partial move does not permit arbitrary use of the instance as a whole. For example, reading a moved field or passing the entire partially moved structure as a fully available value is prohibited. Structures with their own destructors impose additional restrictions on moving fields, because the destructor may require the complete instance.

For unions, the need to move resource-owning values may depend on the variant types. If a variant contains a resource-owning value, do not assume the union is an ordinary copyable type simply because a different variant is currently active.


```diagram cvis
diagram "Partial move"
{
    control moved "Geometry moved": toggle
    {
        default = false;
    }

    action finish "Finish Geometry" when !moved
    {
        moved = true;
    }

    action resetFrame "Restart"
    {
        reset moved;
    }

    column
    {
        width = 660;
        group "frame"
        {
            row
            {
                node geometry "Geometry"
                {
                    code = moved ? "Moved" : "RenderPass(1)";
                }

                node lighting "Lighting"
                {
                    code = "RenderPass(2)";
                }
            }
        }

        text
        {
            text = moved ? "Lighting remains accessible, but the whole frame does not." : "Both fields are accessible.";
        }
    }
}
```

## Copying large structures

A structure's size affects copying cost, but size alone does not make it resource-owning. For example, a camera's view bounds can be stored in four `double` fields:

```cvolo
using System;

struct ViewBounds
{
    double Left;
    double Top;
    double Right;
    double Bottom;
}

double Width(ViewBounds bounds)
{
    return bounds.Right - bounds.Left;
}

int main()
{
    ViewBounds bounds(Left: 0.0, Top: 0.0, Right: 800.0, Bottom: 600.0);
    Console.WriteLine(Width(bounds));
    return 0;
}
```

The compiler may produce warning `CVL1003` when passing `bounds` by value. In the current classifier, copyable structures with an estimated size greater than 16 bytes are treated as large copies. This is an internal diagnostic threshold, not a universal boundary for actual object size in memory.

Calculating width does not require an independent `ViewBounds` instance. Replace the parameter with a read-only reference:

```cvolo
double Width(ref ViewBounds bounds)
{
    return bounds.Right - bounds.Left;
}
```

```cvolo
Console.WriteLine(Width(ref bounds));
```

Both versions calculate the width of the same region. The second need not copy the whole structure during the call. A large-copy warning is not an error: if an algorithm needs an independent value, copying can be intentional.

## Ownership and references

In [Section 4.6, "References"](4-6-references.md), we passed `PlayerState` by reference to `IsAlive` and `ApplyDamage`. Unlike passing a resource-owning value by value, `ref` and `refvar` provide access to existing data without transferring ownership. For example, a function that only needs the pass identifier can be declared as follows:

```cvolo
void PrintPass(ref RenderPass pass)
{
    Console.WriteLine($"Pass {pass.Id}");
}
```

```cvolo
var pass = RenderPass(1);
PrintPass(ref pass);
FinishPass(pass);
```

The first call reads the data without destroying the pass. The second takes ownership and finishes it. The distinction concerns what the operation does, not just its cost.

| Passing mechanism | Independent value | Original value |
| --- | --- | --- |
| Copy | Yes | Remains accessible |
| Move | Ownership is transferred | Inaccessible until valid reinitialization |
| `ref` | No | Ownership retained; access checked by the compiler |
| `refvar` | No | Ownership retained; mutable access provided |

## What's next

[Section 4.11, "Borrowing and Lifetimes"](4-11-borrowing.md) covers which operations on an owner are allowed while a reference exists and how the compiler prevents references to destroyed values from being used.
