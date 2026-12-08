# 4.8 Constructors and Destructors

Creating an instance of a type often requires more than writing values into its fields. Initial data may need calculations or validation, and working with certain resources may require additional actions when an instance is no longer needed.

Cvolo provides two special operations for these tasks:

- A **constructor** establishes an instance's initial state.
- A **destructor** performs the necessary actions when an instance is destroyed.

Both are declared in extension blocks, introduced in [Section 4.7, "Extension Blocks"](4-7-extension-blocks.md).

## Constructors

In the previous article, `PlayerState.Spawn` returned a player with a fixed amount of health. Now make initial health a construction parameter: different players can have different attributes, and the constructor will clamp negative initial health to zero.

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
    PlayerState(int x, int y, int health)
    {
        Position = Point
        {
            X = x,
            Y = y
        };

        Health = health;

        if (Health < 0)
        {
            Health = 0;
        }
    }
}

int main()
{
    var player = PlayerState(10, 20, 100);

    Console.WriteLine(player.Health);
    Console.WriteLine(player.Position.X);

    return 0;
}
```

```output
100
10
```

The constructor's name matches the type name, `PlayerState`. It has no return type, and its parameter list specifies the data required to construct the instance. A `this` parameter is unnecessary: the constructor already operates on the instance being created.

The constructor body assigns values to its fields. `Position` receives the coordinates and `Health` receives the supplied health. If health is negative, the constructor sets it to `0`.

`PlayerState(10, 20, 100)` invokes the three-argument constructor and creates a new structure instance. The compiler infers the type of `player` from the result of this expression.

### Field initialization versus constructor initialization

A constructor does not replace the familiar structure field initialization syntax. Both forms remain available:

```cvolo tab="Constructor"
var player = PlayerState(10, 20, 100);
```

```cvolo tab="Field initialization"
var player = PlayerState
{
    Position = (X: 10, Y: 20),
    Health = 100
};
```

The first executes the constructor body. The second specifies the initial field values directly; this constructor is not called. Consequently, the constructor's negative-health check runs only when the instance is created through that constructor.

> **Important:** Declaring a constructor does not itself prohibit direct initialization of accessible fields. If all instances must satisfy particular invariants, a constructor declaration alone is insufficient.

### Initializing every field

A constructor must initialize every field of the new instance on every execution path. In the current implementation, the compiler checks that fields are assigned, but this check alone does not guarantee initialization on every path. When using conditional statements, ensure that no field is left without a value.

For example, replacing the constructor above with the following leaves `Position` uninitialized:

```cvolo
extension PlayerState
{
    PlayerState(int health)
    {
        Health = health;
        // Error: Position has not been initialized.
    }
}
```

This is a compilation error: initialization of `Position` is missing from the constructor body. Do not expect a missing assignment to initialize a field automatically.

### Constructor overloading and delegation

A type may declare several constructors with different parameter lists. Keep the ability to specify health explicitly, but add an alternative that creates a player with default health `100`.

Replace the extension block from the first example:

```cvolo
extension PlayerState
{
    PlayerState(int x, int y)
        : this(x, y, 100)
    {
    }

    PlayerState(int x, int y, int health)
    {
        Position = Point { X = x, Y = y };
        Health = health < 0 ? 0 : health;
    }
}
```

The initializer `: this(x, y, 100)` delegates initialization to another constructor of the same type. That constructor initializes every field, so the delegating constructor does not need to repeat the assignments. Its body should be left empty; the compiler warns if it is not.

```cvolo
var first = PlayerState(10, 20);
var second = PlayerState(30, 40, 150);

Console.WriteLine(first.Health);
Console.WriteLine(second.Health);
```

```output
100
150
```

The compiler selects the appropriate constructor based on the call arguments. A delegation chain must reach a constructor that initializes the fields; cyclic constructor delegation is prohibited.

## Destructors

Some values represent not just data but also resources: open files, network connections, allocated memory, or graphics API objects. When such a value is no longer needed, its resource may need to be closed or a final operation performed.

A destructor associates that operation with destruction of the instance. Its name matches the type name, prefixed with `~`. A destructor declares neither a return type nor ordinary parameters.

To observe the order of calls without depending on an external graphics API, define a small rendering-pass logger. It prints a message when a `RenderPass` instance is constructed and destroyed:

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

int main()
{
    Console.WriteLine("Begin frame");

    {
        var pass = RenderPass(1);
        Console.WriteLine("Rendering scene");
    }

    Console.WriteLine("End frame");
    return 0;
}
```

```output
Begin frame
Begin pass 1
Rendering scene
End pass 1
End frame
```

The inner block limits the scope of the local variable `pass`. When execution leaves that block, the instance is destroyed, and the compiler ensures that its destructor is called.

Tying resource ownership to a value's lifetime is the foundation of **RAII** (Resource Acquisition Is Initialization). A resource is acquired during initialization or construction of its owning value and released when that value is destroyed.

The destructor in this example only writes a message. It neither creates nor releases real graphics resources. Application code can use the same mechanism to call a release function for a resource actually owned by the instance.

### Destruction order

If one resource depends on another, it is important to destroy the dependent resource first. Nested blocks can be used to achieve this:

```cvolo
{
    var first = RenderPass(1);

    {
        var second = RenderPass(2);
        Console.WriteLine("Processing passes");
    }
}
```

```output
Begin pass 1
Begin pass 2
Processing passes
End pass 2
End pass 1
```

When execution leaves the inner block, `second` is destroyed, while `first` remains alive until the outer block is exited.

> **Important:** In the current implementation of Cvolo, ordinary exit from a single block processes local variables in declaration order. Do not rely on reverse destruction order within one block. If the order matters, use nested blocks as shown here.

In general, destruction depends not only on lexical scope but also on ownership transfers. [Section 4.10, "Ownership, Copying, and Moving"](4-10-ownership.md) discusses these rules in detail.

```diagram cvis
diagram "Lifetime in nested blocks"
{
    control stage "Step": steps
    {
        options = [{ label = "RenderPass(1)"; value = 0; }, { label = "RenderPass(2)"; value = 1; }, { label = "Work"; value = 2; }, { label = "~RenderPass(2)"; value = 3; }, { label = "~RenderPass(1)"; value = 4; }];
        default = 0;
    }

    column
    {
        width = 660;
        group "Outer block"
        {
            column
            {
                node "first: RenderPass(1)" { tone = stage < 4 ? "owner" : "neutral"; moved = stage == 4; }
                group "Inner block"
                {
                    node "second: RenderPass(2)" { tone = stage >= 1 && stage < 3 ? "owner" : "neutral"; moved = stage >= 3; code = stage == 0 ? "Not created" : (stage >= 3 ? "Destroyed" : "Alive"); }
                }
            }
        }
        group "Operation order"
        {
            cells
            {
                children = [0, 1, 2, 3, 4].map(i => { kind = "node"; title = at(["+1", "+2", "Work", "-2", "-1"], i); tone = i == stage ? "success" : "neutral"; style = { fillOpacity = i <= stage ? 0.16 : 0.03; }; });
            }
        }
        text "+ means construction, − means destruction. On leaving the inner block, first remains alive.";
    }
}
```

## What's next

[Section 4.9, "Stack and Heap"](4-9-stack-and-heap.md) explains where instances are stored and how to allocate memory for data whose size is determined at runtime.
