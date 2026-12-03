# 9.3 Fully Qualified Names and Name Conflicts

The `using` directive allows declarations to be referenced without specifying their namespace. However, a short name does not always make code clearer. For example, an object's world coordinates and a UI element's screen coordinates belong to different coordinate systems. If both subsystems provide a type named `Position`, the short name does not identify which system is involved.

In release 0.0.21-alpha, `using` imports an entire namespace. Namespace alias syntax is not supported in that release. Use fully qualified names to resolve conflicts; the separate `alias` construct can shorten the name of an individual type.

## Distinguishing types with identical names

In `WorldPosition.cvl`, describe an object's position in the game world. Coordinates are expressed in map units:

```cvolo
namespace Game.Scene;

struct Position
{
    internal int X;
    internal int Y;
}
```

In `ScreenPosition.cvl`, define a UI element's position on the screen. Coordinates are expressed in pixels:

```cvolo
namespace Game.UI;

struct Position
{
    internal int X;
    internal int Y;
}
```

Despite having identical fields, these are different types: `Game.Scene.Position` and `Game.UI.Position`. A fully qualified name uniquely identifies the required type regardless of imports.

In `Main.cvl`, implement a simple transformation from world coordinates to screen coordinates. For this example, use an orthogonal mapping without rotation in which one world unit corresponds to four pixels and the camera is at `camera`.

```cvolo
using System;

Game.UI.Position ToScreen(ref Game.Scene.Position position, ref Game.Scene.Position camera, int scale)
{
    val x = (position.X - camera.X) * scale;
    val y = (position.Y - camera.Y) * scale;
    Game.UI.Position result(X: x, Y: y);

    return result;
}

int main()
{
    Game.Scene.Position position(X: 40, Y: 25);
    Game.Scene.Position camera(X: 10, Y: 5);

    val screenPosition = ToScreen(ref position, ref camera, 4);
    Console.WriteLine($"X: {screenPosition.X}, Y: {screenPosition.Y}");
    return 0;
}
```

```output
X: 120, Y: 80
```

First subtract the camera's coordinates from the object's position: `(40 - 10, 25 - 5)`, or `(30, 20)`. Then multiply the difference by the scale of `4`.

The signature of `ToScreen` makes clear which coordinates the function accepts and which coordinate system its result uses. For brevity, viewport size and origin are omitted: the example illustrates coordinate conversion, not a complete game camera implementation.

All three files must participate in the same compilation. Using a fully qualified name does not automatically include a source file.

## Accessing functions

Fully qualified names also apply to functions. In `Tiles.cvl`, define a conversion from tile count to pixels:

```cvolo
namespace Game.Rendering.Tiles;

int ToPixels(int tiles, int tileSize)
{
    return tiles * tileSize;
}
```

In `Main.cvl`, call the function by its fully qualified name:

```cvolo
using System;

int main()
{
    Console.WriteLine(Game.Rendering.Tiles.ToPixels(5, 16));
    return 0;
}
```

```output
80
```

If `ToPixels` does not conflict with other declarations, import the namespace instead:

```cvolo
using System;
using Game.Rendering.Tiles;

int main()
{
    Console.WriteLine(ToPixels(5, 16));
    return 0;
}
```

Both forms refer to the same function. The import affects only name lookup.

Fully qualified names can also be used for global variables. [Section 9.5, "Global Variables"](9-5-globals.md) shows a conflict between their short names.

## When to use fully qualified names

| Notation | Purpose |
| --- | --- |
| `using Game.Scene;` | Import a namespace |
| `Game.Scene.Position` | Unambiguously identify a type |
| `Game.Rendering.Tiles.ToPixels(5, 16)` | Unambiguously identify a function |
| `alias WorldPosition = Game.Scene.Position;` | Give an individual type an additional name |

When a file frequently uses declarations from one namespace, importing it with `using` is usually convenient. When declarations with identical names from different namespaces are used together, fully qualified names make the intended declaration explicit.

For example, `Navigation.cvl` can import only the world-coordinate namespace:

```cvolo
namespace Game.Navigation;

using Game.Scene;

int DistanceX(ref Position start, ref Position end)
{
    return end.X - start.X;
}
```

Another file in `Game.Navigation` will not receive that import automatically.

## Type aliases

[Section 5.1, "Type Aliases"](../05-additional-types/5-1-type-aliases.md) introduced `alias`. It assigns an additional name to a particular type:

```cvolo
alias WorldPosition = Game.Scene.Position;
alias ScreenPosition = Game.UI.Position;
```

These declarations do not create new types or import namespace functions. For example, `WorldPosition` cannot be used to access arbitrary functions from `Game.Scene`.

Do not confuse `alias` with a namespace alias. In the 0.0.21-alpha release grammar, the following directives are invalid:

```cvolo
using World = Game.Scene; // Syntax error.
using Screen = Game.UI; // Syntax error.
```

Use an ordinary `using`, a fully qualified name, or an alias for an individual type, depending on the task.

## Namespace aliases in the development branch

**Only in `develop/0.0.21` (243d157).** This revision supports directives of the following form:

```cvolo
using World = Game.Scene;
using Screen = Game.UI;
```

An alias replaces the namespace prefix when resolving a qualified name. For the two `Position` structures above, the conversion function can be written as follows:

```cvolo
using World = Game.Scene;
using Screen = Game.UI;

Screen.Position ToScreen(ref World.Position position, ref World.Position camera, int scale)
{
    val x = (position.X - camera.X) * scale;
    val y = (position.Y - camera.Y) * scale;
    Screen.Position result(X: x, Y: y);

    return result;
}
```

An alias is file-scoped, does not import short member names, and does not create a new type. Duplicate aliases, aliases targeting nonexistent namespaces or types instead of namespaces, and `expose using Alias = Namespace;` are invalid. These restrictions are covered by `NamespaceAliasesTests.cs`. For the release, use the fully qualified names in the earlier examples.

## What's next

Namespaces and imports help locate declarations, but a resolvable name does not mean the corresponding data is accessible from every file. [Section 9.4, "Visibility of Types and Members"](9-4-visibility.md) examines access restrictions.
