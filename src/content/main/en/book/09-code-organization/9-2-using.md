# 9.2 Importing Namespaces (using)

We have used `using System;` since the first program. It allows `Console.WriteLine` to be called instead of `System.Console.WriteLine`. The same mechanism applies to namespaces declared in your own code.

The `using` directive adds a namespace to the source file's name lookup scope. Accessible declarations in that namespace can then be referenced without their full prefix.

## Importing a user-defined namespace

In `Geometry.cvl`, define a rectangular region and a function that calculates its area:

```cvolo
namespace Game.Geometry;

struct Rectangle
{
    internal int Width;
    internal int Height;
}

int Area(ref Rectangle rectangle)
{
    return rectangle.Width * rectangle.Height;
}
```

The fields are declared `internal` because they need to be initialized directly in the following file. Visibility levels are covered in [9.4](9-4-visibility.md).

In `Main.cvl`, import `Game.Geometry`:

```cvolo
using System;
using Game.Geometry;

int main()
{
    Rectangle bounds(Width: 32, Height: 24);
    Console.WriteLine(Area(ref bounds));
    return 0;
}
```

```output
768
```

The compiler finds the type `Rectangle` and function `Area` in the imported `Game.Geometry` namespace. When calling `Area`, the structure is passed by read-only reference as described in [4.6, "References"](../04-types/4-6-references.md).

The same `Main.cvl` can be written without importing `Game.Geometry`:

```cvolo
using System;

int main()
{
    Game.Geometry.Rectangle bounds(Width: 32, Height: 24);
    Console.WriteLine(Game.Geometry.Area(ref bounds));
    return 0;
}
```

The variable's type and the program's result are unchanged. The `using` directive affects name resolution, not data representation or argument passing.

## Directive placement

Ordinary `using` directives can be placed at the beginning of the file before the namespace declaration. They can also appear after `namespace`, before the type and function declarations.

```cvolo tab="Before namespace"
using Game.Geometry;

namespace Game.Collision;

bool IsLarge(ref Rectangle bounds)
{
    return Area(bounds) > 500;
}
```

```cvolo tab="After namespace"
namespace Game.Collision;

using Game.Geometry;

bool IsLarge(ref Rectangle bounds)
{
    return Area(bounds) > 500;
}
```

In both forms, `Rectangle` and `Area` are available to the declarations in this file. With a block namespace declaration, directives can be placed at the beginning of its body.

Do not place `using` inside a function or between ordinary declarations. Imports are specified before the group of declarations to which they apply.

## Scope

A `using` directive does not apply to every file in the compilation. Even when two files belong to the same namespace, imports from one file do not automatically carry over to the other.

Suppose `Collision.cvl` contains `using Game.Geometry;` and a function `IsLarge`. This does not mean that another file, `Navigation.cvl` in `Game.Collision`, automatically gains access to the short name `Rectangle`.

In `Navigation.cvl`, either its own `using Game.Geometry;` or the fully qualified name `Game.Geometry.Rectangle` is required.

This rule makes source-file dependencies explicit. Adding an import to one subsystem should not change name resolution in an unrelated file.

## Importing extension-block methods

An extension block may be in a namespace other than the one where the type itself is declared. This allows additional operations to be imported separately from the core data definition.

File `Shape.cvl`:

```cvolo
namespace Game.Geometry;

public struct Shape
{
    public int Width;
    public int Height;
}
```

File `ShapeExtensions.cvl`:

```cvolo
using Game.Geometry;

namespace Game.GeometryTools;

public extension Shape
{
    public int Area()
    {
        return Width * Height;
    }
}
```

File `Main.cvl`:

```cvolo
using System;
using Game.Geometry;
using Game.GeometryTools;

int main()
{
    Shape shape(Width: 12, Height: 8);
    Console.WriteLine(shape.Area());
    return 0;
}
```

```output
96
```

Importing `Game.Geometry` makes the type `Shape` accessible, while `Game.GeometryTools` makes the additional method `Area` available. Removing the second import while keeping the type accessible means the compiler will not find this method in the shown configuration.

The method only reads fields, so explicitly specifying `ref this` is unnecessary. An extension block in a separate file does not automatically gain access to private fields of the original file. Here the fields are declared `public` so the implementation in another file can read them.

## Re-exporting namespaces

Sometimes several small namespaces form one API. To avoid requiring consumers to import each individually, Cvolo supports `expose using`.

Split simple game geometry operations into two files. In `Distances.cvl`:

```cvolo
namespace Game.Geometry.Distances;

int DistanceSquared(int dx, int dy)
{
    return dx * dx + dy * dy;
}
```

In `Areas.cvl`:

```cvolo
namespace Game.Geometry.Areas;

int RectangleArea(int width, int height)
{
    return width * height;
}
```

Create `Geometry.cvl` to serve as a common entry point for imports:

```cvolo
namespace Game.Geometry;

expose using Game.Geometry.Distances;
expose using Game.Geometry.Areas;
```

Now a single import in `Main.cvl` is sufficient for both functions:

```cvolo
using System;
using Game.Geometry;

int main()
{
    Console.WriteLine(DistanceSquared(3, 4));
    Console.WriteLine(RectangleArea(8, 6));
    return 0;
}
```

```output
25
48
```

`expose using` declares a relationship between namespaces that is considered when other files import the namespace. Ordinary `using` does not perform this re-export.

Re-exports may be transitive: if an imported namespace itself re-exports another namespace, the latter's accessible declarations may also participate in name resolution. This is useful for small library facades, but excessively broad re-exports increase the likelihood of naming conflicts.

> **Important:** `expose using` is placed inside a namespace declaration and does not override visibility rules. It does not make `private` declarations public.

## Short-name conflicts

Importing several namespaces can cause one short name to correspond to several declarations. For example, if `Game.Movement` and `Game.Combat` both declare global variables named `Value`, importing both namespaces does not uniquely identify either one.

In that case, specify the required namespace explicitly: `Game.Movement.Value` or `Game.Combat.Value`. [Section 9.5](9-5-globals.md) provides a complete example of such a conflict.

## What's next

`using` is convenient when a file frequently uses declarations from one namespace. When short names conflict, explicitly specify the required namespace.

[Section 9.3, "Fully Qualified Names and Name Conflicts"](9-3-namespace-aliases.md) examines these situations and distinguishes type aliases from namespace aliases available in the development branch.
