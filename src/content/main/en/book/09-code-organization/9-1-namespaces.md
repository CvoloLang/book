# 9.1 Namespaces

As a program grows, it acquires types and functions belonging to different subsystems. For example, in a game project, a function named `Update` may update object positions, combat state, or audio parameters. These operations have the same name but entirely different purposes.

A **namespace** groups declarations under a common name. It helps organize code by purpose and distinguish declarations that share a short name. A namespace is not a structure instance: no object needs to be created to access its functions.

## Declaring a namespace

In Cvolo, a namespace is declared using `namespace`. The keyword is followed by its name and a semicolon. Consider a function that calculates an object's new coordinate after movement:

```cvolo
namespace Game.Movement;

int Advance(int position, int velocity, int ticks)
{
    return position + velocity * ticks;
}
```

The file `Movement.cvl` contains the function `Advance`, which belongs to `Game.Movement`. Coordinates and velocity are represented by integers, and time by the number of game ticks.

The function's fully qualified name is `Game.Movement.Advance`. It consists of the namespace name and the function name.

Parts of the namespace name are separated by dots. Here, `Game.Movement` identifies the movement subsystem within the game's code. Similarly, `Game.Combat` can designate combat logic, and `Game.Rendering` can designate rendering.

The name `Game` does not require a separate declaration file. `Game.Movement` can be declared directly.

## Two declaration forms

A namespace can be declared for the remainder of a file or with braces. Both forms assign the declarations to the same namespace:

```cvolo tab="File-scoped form"
namespace Game.Movement;

int Advance(int position, int velocity, int ticks)
{
    return position + velocity * ticks;
}
```

```cvolo tab="Block form"
namespace Game.Movement
{
    int Advance(int position, int velocity, int ticks)
    {
        return position + velocity * ticks;
    }
}
```

These are alternative versions of one file, not two function declarations to include simultaneously. The documentation generally uses the semicolon form because it does not add another indentation level to every declaration in the file.

In the current Cvolo grammar, a source file may contain a single namespace declaration or declarations without `namespace`. The brace form does not mean that several independent namespaces can be declared successively in one file. If different namespaces are needed, distribute their declarations across files.

## Accessing declarations by their fully qualified names

Add an entry point in another file, `Main.cvl`. Call the function using its fully qualified name:

```cvolo
using System;

int main()
{
    val position = Game.Movement.Advance(10, 3, 4);
    Console.WriteLine(position);
    return 0;
}
```

```output
22
```

The initial coordinate is `10`. Over four ticks, the object moves `3 * 4 = 12` units, so the new coordinate is `22`.

To run this example, both files must participate in one compilation. If they are in the `MovementDemo` directory, pass that directory to the compiler:

```bash
cvolo run MovementDemo
```

Importing `Game.Movement` with `using` is unnecessary here because the function is called by its fully qualified name. The `System` namespace is imported to allow the shorter `Console.WriteLine` notation.

## Identical names in different namespaces

Different subsystems may provide operations with identical names but different semantics. For example, updating an object's coordinate adds a displacement, while updating health after damage reduces it.

In `Movement.cvl`, define a coordinate update function:

```cvolo
namespace Game.Movement;

int Update(int position, int displacement)
{
    return position + displacement;
}
```

In `Combat.cvl`, define a health update. Assume that initial health and damage are nonnegative:

```cvolo
namespace Game.Combat;

int Update(int health, int damage)
{
    if (damage >= health)
    {
        return 0;
    }

    return health - damage;
}
```

```cvolo
using System;

int main()
{
    Console.WriteLine(Game.Movement.Update(10, 5));
    Console.WriteLine(Game.Combat.Update(100, 30));
    return 0;
}
```

```output
15
70
```

The compiler distinguishes `Game.Movement.Update` and `Game.Combat.Update` despite their identical `Update` names and parameter types. This is not function overloading: the declarations belong to different namespaces. In a real project, more specific names such as `Move` and `ApplyDamage` often communicate the purpose better; identical names are used here to demonstrate name resolution.

## One namespace across several files

Not all declarations belonging to a namespace need to be stored in one file. In `Position.cvl`, define the coordinate type:

```cvolo
namespace Game.Movement;

struct Position
{
    internal int X;
    internal int Y;
}
```

In another file of the same namespace, declare a function that modifies coordinates:

```cvolo
namespace Game.Movement;

void Move(refvar Position position, int dx, int dy)
{
    position.X += dx;
    position.Y += dy;
}
```

In `Move`, the name `Position` is available without its full prefix because both files belong to `Game.Movement`. The fields are marked `internal` so a function in another file can access them. Belonging to the same namespace does not override visibility rules. See [9.4, "Visibility of Types and Members"](9-4-visibility.md).

## Namespaces and directories

A namespace is determined by the `namespace` declaration, not the file or directory name. For example, `Position.cvl` may be located in the `Movement` directory, but its membership in `Game.Movement` is specified by the source code.

Directory structure usually reflects the purpose of namespaces. This convention helps locate subsystem implementations, but moving a file alone does not rename its declared types and functions.

A namespace also does not create a separate library or determine the lifetime of values. It organizes names. Access boundaries are defined by visibility modifiers, and compilation inputs by the source files and project configuration.

## What's next

Fully qualified names allow unambiguous access to declarations, but repeatedly writing long prefixes in files with many calls is inconvenient. [Section 9.2, "Importing Namespaces"](9-2-using.md) introduces the `using` directive.
