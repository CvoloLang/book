# 9.5 Global Variables

So far, values have been declared inside functions and passed between them through parameters. For most data, this is preferable: a function signature indicates which values it accepts, and their lifetimes are limited to the corresponding program scopes.

However, some data must be accessible to several functions regardless of which is called. Examples include constant application parameters and subsystem state that exists throughout the program's execution.

A **global variable** is declared outside functions and belongs to the declaration scope of the program or a namespace. It uses the dedicated keyword `global`.

## Declaring global variables

In `GameClock.cvl`, define a global variable containing the game logic update frequency:

```cvolo
namespace Game.Timing;

global int TicksPerSecond = 60;
```

In this declaration, `global` denotes a global declaration, `int` is the data type, `TicksPerSecond` is the variable name, and `60` is its initial value.

The value can be read by functions in the same file and, with suitable visibility, from other files. For example, add a function that calculates the number of game ticks for a given number of seconds:

```cvolo
int SecondsToTicks(int seconds)
{
    return seconds * TicksPerSecond;
}
```

In `Main.cvl`:

```cvolo
using System;
using Game.Timing;

int main()
{
    Console.WriteLine(TicksPerSecond);
    Console.WriteLine(SecondsToTicks(3));
    return 0;
}
```

```output
60
180
```

Global variables need not be passed to every function as arguments if the function already has access to them. This does not mean every parameter should be moved into global state.

## Mutable global variables

As with ordinary declarations, a global variable without `var` cannot be reassigned. A mutable global value is declared with `global var Type name`.

Consider a game tick counter. In this small single-threaded program, it records the number of completed game logic updates:

```cvolo
using System;

global var int CompletedTicks = 0;

void CompleteTick()
{
    CompletedTicks += 1;
}

int main()
{
    CompleteTick();
    CompleteTick();
    CompleteTick();

    Console.WriteLine(CompletedTicks);
    return 0;
}
```

```output
3
```

Each call to `CompleteTick` accesses the same variable. Unlike a local variable declared inside a function, `CompletedTicks` is not recreated on every call to `CompleteTick`.

Reassignment is invalid in the following example:

```cvolo lines highlight="5"
global int TicksPerSecond = 60;

void ChangeRate()
{
    TicksPerSecond = 30; // Error: the global variable is immutable.
}
```

An immutable global declaration can also explicitly use `global val int TicksPerSecond = 60;`. The type must be specified in both cases: the current global declaration grammar requires an explicit type even with `var` or `val`.

## Initial values

Global variables have special initialization rules. An ordinary initial value must be known at compile time. It can be a numeric literal or a supported constant expression, for example.

```cvolo
global int TicksPerSecond = 60;
global int TicksPerMinute = 60 * 60;
global var int CompletedTicks = 0;
```

In the second declaration, the multiplication evaluates to `3600`. No program function must be executed to obtain the initial value.

An arbitrary function call in a global initializer is prohibited, even if the function returns the same number on each call:

```cvolo lines highlight="6"
int GetInitialTicks()
{
    return 42;
}

global int InitialTicks = GetInitialTicks(); // Error CVL2405.
```

If a value is determined at runtime, perform the computation inside a function, for example at the beginning of `main`, and store the result in a mutable variable:

```cvolo
using System;

global var int CompletedTicks = 0;

void InitializeClock(int savedTicks)
{
    CompletedTicks = savedTicks;
}

int main()
{
    InitializeClock(42);
    Console.WriteLine(CompletedTicks);
    return 0;
}
```

```output
42
```

In a real application, `savedTicks` might be obtained when loading a saved game. Here a known number is supplied to demonstrate the initialization point without introducing input/output operations.

### Declaring without an initializer

Simple global numeric variables may omit an explicit initializer. In that case, their initial value is zero:

```cvolo
using System;

global var int CompletedTicks;

int main()
{
    Console.WriteLine(CompletedTicks);
    return 0;
}
```

```output
0
```

This does not mean that every type permits such a declaration. For example, a safe delegate requires an initial value; it is not valid merely because the global variable's storage is zero-initialized. In educational examples involving global state, we will specify initial values explicitly so the purpose of each variable is visible in its declaration.

## Global values of composite types

A global variable may have a structure type. For example, game field dimensions can be grouped into one structure:

```cvolo
using System;

struct MapSettings
{
    int Width;
    int Height;
    int TileSize;
}

global MapSettings Map = MapSettings
{
    Width = 40,
    Height = 25,
    TileSize = 16
};

int main()
{
    val widthPixels = Map.Width * Map.TileSize;
    val heightPixels = Map.Height * Map.TileSize;

    Console.WriteLine($"{widthPixels} x {heightPixels}");
    return 0;
}
```

```output
640 x 400
```

The initializer supplies field values known at compile time. A constructor that executes arbitrary instructions at runtime is not a substitute for a constant global initializer.

Global references and resource-owning values have additional lifetime and ownership restrictions. Do not assume that global scope allows a reference to an arbitrary local value to be stored there. Such a reference could outlive its referent. Reference provenance and lifetime rules were discussed in [4.11, "Borrowing and Lifetimes"](../04-types/4-11-borrowing.md).

## Namespaces and identical names

Global variables can belong to different namespaces. Identical short names therefore do not necessarily refer to the same variable.

In `Combat.cvl`:

```cvolo
namespace Game.Combat;

global int UpdateRate = 30;
```

In `Movement.cvl`:

```cvolo
namespace Game.Movement;

global int UpdateRate = 60;
```

Both variables contain the update rate of their respective subsystem. Fully qualified names can be used to access them:

```cvolo
using System;

int main()
{
    Console.WriteLine(Game.Combat.UpdateRate);
    Console.WriteLine(Game.Movement.UpdateRate);
    return 0;
}
```

```output
30
60
```

If both namespaces are imported using ordinary `using` directives, access by the short name becomes ambiguous:

```cvolo lines highlight="6"
using Game.Combat;
using Game.Movement;

int main()
{
    val rate = UpdateRate; // Error CVL1077: ambiguous name.
    return 0;
}
```

To resolve the ambiguity, use the fully qualified names shown in the preceding example. See [9.3, "Fully Qualified Names and Name Conflicts"](9-3-namespace-aliases.md).

## Restricting access to global state

If global state belongs to one subsystem, the rest of the code does not need direct access to the variable. Use `private` and functions to work with it.

File `GameClock.cvl`:

```cvolo
namespace Game.Timing;

private global var int CompletedTicks = 0;

void CompleteTick()
{
    CompletedTicks += 1;
}

int GetCompletedTicks()
{
    return CompletedTicks;
}
```

File `Main.cvl`:

```cvolo
using System;
using Game.Timing;

int main()
{
    CompleteTick();
    CompleteTick();

    Console.WriteLine(GetCompletedTicks());
    return 0;
}
```

```output
2
```

The `private` modifier expresses the intention to restrict access to the variable's source file. The rest of the code is provided with operations to update and read state. For example, a counter overflow check could later be added inside `CompleteTick` without changing call sites.

> **Current-version limitation:** The inspected global-name resolution paths (`ResolveGlobalReference` and `ResolveQualifiedGlobal`) do not filter by file-level visibility. Therefore, do not yet rely on every direct access to a `private global` from another file being rejected by the compiler. For strict state encapsulation, use private structure fields and accessible methods, as in [9.4](9-4-visibility.md).

Public visibility of global data is also restricted. In the current compiler, certain types occupying several machine words, especially slices, cannot simply be declared as public global variables: diagnostic `CVL1036` covers this case. Accessing shared mutable state from several threads requires a separate synchronization solution. The `global` modifier itself provides no synchronization.

## When to use global variables

Global state is convenient for shared immutable parameters and data that genuinely belongs to the entire program or a particular subsystem. If a value belongs to a particular player, scene, or game session instance, it is usually better to store it in the corresponding structure and pass it to functions explicitly.

For example, two independent game worlds cannot have independent counters if both invoke `CompleteTick`, which modifies one global variable. For multiple world instances, define a `GameClock` structure with a counter field and methods that operate on each instance.

Global state is not prohibited, but its scope of use should match the owner of the data. This avoids hidden dependencies and simplifies testing individual parts of a program.

## What's next

[Section 9.6, "Organizing a Program Across Multiple Files"](9-6-multiple-files.md) combines namespaces, imports, and visibility in one small project.
