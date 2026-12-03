# 9.6 Organizing a Program Across Multiple Files

So far, we have examined individual language features: namespaces, imports, fully qualified names, and visibility. Now combine them into a small project that can be built and run as a whole.

Splitting a program into files should reflect the responsibilities of its parts. If player state, movement calculations, damage handling, and output all reside in one function, adding features quickly makes the code more complex. At the same time, a separate file is not necessary for every simple operation.

In this article, organize a small game-state simulator without graphics or external libraries. It will create a player, move it, process damage, and display the state after each game event.

## Project structure

For this example, an ordinary source directory is sufficient. Create `GameDemo` with the following structure:

```diagram
{
  "title": "File structure",
  "width": 700,
  "controls": [
    {
      "kind": "toggle",
      "id": "expanded",
      "label": "Show contents",
      "default": true
    }
  ],
  "caption": "Directories and files from the example. Select a filename to inspect its path.",
  "body": {
    "$if": {
      "$var": "expanded"
    },
    "then": {
      "kind": "group",
      "id": "entry0",
      "title": "GameDemo/",
      "children": [
        {
          "kind": "node",
          "id": "entry1",
          "title": "Main.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/Main.cvl"
        },
        {
          "kind": "node",
          "id": "entry2",
          "title": "Position.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/Position.cvl"
        },
        {
          "kind": "node",
          "id": "entry3",
          "title": "PlayerState.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/PlayerState.cvl"
        },
        {
          "kind": "node",
          "id": "entry4",
          "title": "Combat.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/Combat.cvl"
        },
        {
          "kind": "node",
          "id": "entry5",
          "title": "Status.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/Status.cvl"
        }
      ],
      "gap": 10
    },
    "else": {
      "kind": "node",
      "id": "entry0",
      "title": "GameDemo/",
      "width": 340,
      "code": "Contents collapsed",
      "tone": "owner"
    }
  }
}
```

File responsibilities:

| File | Responsibility | Namespace |
| --- | --- | --- |
| `Position.cvl` | World-coordinate type | `Game.World` |
| `PlayerState.cvl` | Player state and its modification | `Game.World` |
| `Combat.cvl` | Processing game hits | `Game.Combat` |
| `Status.cvl` | State output | `Game.Debugging` |
| `Main.cvl` | Entry point and execution scenario | `Game` |

`Position` and `PlayerState` belong to one subsystem, so they are declared in the same namespace but in different files. Combat logic and output use that subsystem's data without redefining it.

## Object coordinates

Start with `Position.cvl`. The coordinate type is familiar from earlier chapters. Put it in a separate file because positions in the world may be needed by other game objects, not only players.

```cvolo
namespace Game.World;

struct Position
{
    internal int X;
    internal int Y;
}
```

The fields are accessible to other files in the current compilation but are not declared as public library API. Unlike health, individual coordinates in this example have no specific range restriction, so direct access within the module is appropriate.

## Player state

In `PlayerState.cvl`, define a structure that owns coordinates and a health value:

```cvolo
namespace Game.World;

struct PlayerState
{
    private Position Location;
    private int Health;
    private int MaxHealth;
}

extension PlayerState
{
    PlayerState(int x, int y, int maxHealth)
    {
        Location = Position { X = x, Y = y };

        var initialHealth = maxHealth;
        if (initialHealth < 0)
        {
            initialHealth = 0;
        }

        Health = initialHealth;
        MaxHealth = initialHealth;
    }

    int GetX()
    {
        return Location.X;
    }

    int GetY()
    {
        return Location.Y;
    }

    int GetHealth()
    {
        return Health;
    }

    int GetMaxHealth()
    {
        return MaxHealth;
    }

    bool IsAlive()
    {
        return Health > 0;
    }

    void Move(int dx, int dy)
    {
        Location.X += dx;
        Location.Y += dy;
    }

    void ApplyDamage(int damage)
    {
        if (damage <= 0)
        {
            return;
        }

        if (damage >= Health)
        {
            Health = 0;
            return;
        }

        Health -= damage;
    }
}
```

Notice several aspects of the code organization. `Position` is accessible without `using` because it is declared in the same `Game.World` namespace. The fields of `PlayerState` are private to the file, while its constructor and methods accessing those fields are located in the same file.

`GetHealth` and `GetMaxHealth` provide values for reading. Other subsystems cannot modify `Health` and `MaxHealth` directly, but can call `ApplyDamage`, which prevents negative health.

Initial coordinates are supplied when calling the constructor. The constructor initializes all fields, so the instance's state is ready to use after construction.

## Combat logic

In `Combat.cvl`, declare a function for processing a hit:

```cvolo
using Game.World;

namespace Game.Combat;

void ResolveHit(refvar PlayerState player, int damage)
{
    if (!player.IsAlive() || damage <= 0)
    {
        return;
    }

    player.ApplyDamage(damage);
}
```

This function uses the accessible interface of `PlayerState`: it checks that the player is still participating in the simulation and passes the damage amount to its method.

Combat logic does not know how the current and maximum health values are stored inside the structure. It only needs the two accessible operations. In the future, the health representation in `PlayerState.cvl` can change without modifying `ResolveHit` as long as their contract is preserved.

The `refvar PlayerState` parameter is required because a hit modifies the original player state rather than a separate copy.

## Displaying state

In `Status.cvl`, place the debugging output code:

```cvolo
using System;
using Game.World;

namespace Game.Debugging;

void PrintStatus(ref PlayerState player)
{
    val x = player.GetX();
    val y = player.GetY();
    val health = player.GetHealth();
    val maximum = player.GetMaxHealth();

    Console.WriteLine($"Position: {x}, {y}; Health: {health}/{maximum}");
}
```

This function depends on `System` for console output and `Game.World` for access to the player type. It does not modify state, so it accepts `ref` rather than `refvar`.

Output uses values obtained through accessible methods. If a graphical UI is added later, the code that obtains state can be used in another subsystem without exposing the structure's private fields.

## Entry point

Connect the subsystems in `Main.cvl`:

```cvolo
using Game.World;
using Game.Combat;
using Game.Debugging;

namespace Game;

int main()
{
    var player = PlayerState(10, 20, 100);
    PrintStatus(ref player);

    player.Move(5, -2);
    ResolveHit(refvar player, 30);
    PrintStatus(ref player);

    ResolveHit(refvar player, 80);
    PrintStatus(ref player);
    return 0;
}
```

`main` specifies the sequence of game events but does not implement their details. Each event uses the operation of the corresponding subsystem.

One `PlayerState` instance is created. Subsequent calls to `Move` and `ResolveHit` modify its state, while `PrintStatus` reads the result. No global variables are needed to transfer state between subsystems: the instance belongs to the caller and is passed by reference.

## Building the program

If the compiler is accessible as `cvolo`, check the sources from the parent directory of `GameDemo`:

```bash
cvolo check GameDemo
```

To build, use:

```bash
cvolo build GameDemo
```

To build and run directly:

```bash
cvolo run GameDemo
```

The expected output of the program itself is:

```output
Position: 10, 20; Health: 100/100
Position: 15, 18; Health: 70/100
Position: 15, 18; Health: 0/100
```

The first event moves the player by `(5, -2)` and reduces health by `30`. The second hit reduces the remaining `70` health points to zero.

We passed the directory to the compiler, not only `Main.cvl`: all five source files must participate in one compilation. `using Game.World;` itself is not an instruction to read `Position.cvl` or `PlayerState.cvl` from disk.

> **Important:** These commands are intended for a small source directory without a project file. Chapter 13 covers `.cvlproj` configuration, dependencies, libraries, and more complex build scenarios.

## Dependencies between files

In the resulting program, dependencies point from the high-level scenario to the types and operations it uses:

```diagram
{
  "title": "Source file dependencies",
  "width": 740,
  "controls": [
    {
      "kind": "tabs",
      "id": "path",
      "label": "Dependency path",
      "options": [
        {
          "label": "Main → PlayerState",
          "value": 0
        },
        {
          "label": "Main → Combat",
          "value": 1
        },
        {
          "label": "Main → Status",
          "value": 2
        }
      ],
      "default": 0
    }
  ],
  "caption": "Arrows show declaration usage, not file compilation order.",
  "body": {
    "kind": "column",
    "gap": 55,
    "children": [
      {
        "kind": "node",
        "id": "main",
        "title": "Main.cvl",
        "width": 180,
        "tone": "owner"
      },
      {
        "kind": "row",
        "gap": 90,
        "children": [
          {
            "kind": "node",
            "id": "combat",
            "title": "Combat.cvl",
            "width": 180,
            "tone": {
              "$switch": "path",
              "cases": {
                "0": "neutral",
                "1": "read",
                "2": "neutral"
              }
            }
          },
          {
            "kind": "node",
            "id": "status",
            "title": "Status.cvl",
            "width": 180,
            "tone": {
              "$switch": "path",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "read"
              }
            }
          }
        ]
      },
      {
        "kind": "node",
        "id": "state",
        "title": "PlayerState.cvl",
        "width": 180,
        "tone": "read"
      },
      {
        "kind": "node",
        "id": "position",
        "title": "Position.cvl",
        "width": 180,
        "tone": "success"
      }
    ]
  },
  "edges": {
    "$switch": "path",
    "cases": {
      "0": [
        {
          "from": "main",
          "to": "state",
          "fromSide": "right",
          "toSide": "right"
        },
        {
          "from": "state",
          "to": "position",
          "fromSide": "bottom",
          "toSide": "top"
        }
      ],
      "1": [
        {
          "from": "main",
          "to": "combat",
          "fromSide": "bottom",
          "toSide": "top"
        },
        {
          "from": "combat",
          "to": "state",
          "fromSide": "bottom",
          "toSide": "top"
        },
        {
          "from": "state",
          "to": "position",
          "fromSide": "bottom",
          "toSide": "top"
        }
      ],
      "2": [
        {
          "from": "main",
          "to": "status",
          "fromSide": "bottom",
          "toSide": "top"
        },
        {
          "from": "status",
          "to": "state",
          "fromSide": "bottom",
          "toSide": "top"
        },
        {
          "from": "state",
          "to": "position",
          "fromSide": "bottom",
          "toSide": "top"
        }
      ]
    }
  }
}
```

This is a diagram of conceptual dependencies, not a list of file inclusion directives. For example, `Status.cvl` also uses `System`, but the diagram only shows files within the project.

`PlayerState.cvl` does not depend on `Status.cvl`: player data need not know how it is displayed. Similarly, the coordinate structure does not depend on combat logic. This allows the types to be used independently of the particular scenario in `main`.

The compiler resolves declarations across files in a compilation regardless of which file was processed first. For example, the definition of `Position` need not be moved to the beginning of `Main.cvl`. What matters is that the corresponding source participates in compilation and its declaration is accessible by name and visibility.

## Checking subsystem boundaries

A multi-file program should not only work when used correctly, but also reject violations of the established boundaries.

For example, if direct modification of a private field is added to `Combat.cvl`, the compiler should reject the code:

```cvolo
void ForceDamage(refvar PlayerState player)
{
    player.Health = -10; // Error: the field is private to PlayerState.cvl.
}
```

The correction is not to make `Health` public, but to use the existing `player.ApplyDamage(10)` method.

Removing `using Game.World;` from `Status.cvl` makes the short name `PlayerState` unresolvable if there are no other suitable imports. Adding `using` to `Main.cvl` does not fix this error: an import's scope is limited to the corresponding file.

If the output function accepts `refvar PlayerState` instead of `ref PlayerState`, it requests broader access than its task requires. A function's contract should therefore reflect actual data usage rather than just the technical possibility of modification.

## Evolving the project structure

As the program grows, files can be grouped into directories and separate namespaces created for subsystems. For example, `Game.Combat` may acquire damage-resistance calculations and rules for handling different hit types. As long as they form one related task, each does not need its own namespace.

When moving code, preserve explicit visibility boundaries and dependencies. In particular, moving an extension block into another file may remove its access to private fields. In that case, either keep the closely related implementation alongside the type definition or use existing accessible operations.

There is no need to declare every type public merely to use it inside an application. In the current project, `internal` is sufficient, while `private` is used for details that should remain in a particular file.

## What's next

We can now organize code across multiple files, separate namespaces, manage dependencies, and restrict access to implementation details. These mechanisms are useful regardless of program size: the same approach applies to small utilities, libraries, and large applications.

The next chapter examines compile-time features: constant expressions and obtaining information about types and their memory layout.
