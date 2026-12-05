# 12.1 External Functions

A systems application need not implement every operation in one language. For example, a game engine may use an existing image-processing library, while a device application may use the manufacturer's native API.

Cvolo provides FFI (Foreign Function Interface) for calling functions and accessing data defined outside a Cvolo program. Begin with functions implemented in C.

## Declaring an external function

The C standard library contains `abs`, which calculates the absolute value of an integer. Its C declaration is:

```c
int abs(int value);
```

Declare this function in Cvolo with `extern`:

```cvolo
using System;

extern int abs(int value);

int main()
{
    val offset = -24;
    val distance = abs(offset);

    Console.WriteLine(distance);
    return 0;
}
```

```output
24
```

Here `offset` can represent displacement from an origin. The function returns the magnitude of that displacement regardless of direction.

`extern int abs(int value);` tells the compiler that the implementation is outside the current source code. It specifies a return type, name, and parameters, without a function body. In an ordinary build with the C library available, the linker resolves the external symbol `abs`.

The call resembles an ordinary Cvolo function call. However, the compiler does not validate the external implementation's body. We must ensure that the declaration matches the actual API. For example, the absolute value of the minimum signed `int` cannot be represented in the same type; C's `abs` is not a safe way to handle that value.

## External declaration blocks

An `extern "C"` block is convenient for a group of related functions. Consider a small library calculating points for game events.

File `game.c`:

```c
#include <stdint.h>

int32_t game_hit_score(int32_t hits)
{
    return hits * 10;
}

int32_t game_bonus_score(int32_t bonuses)
{
    return bonuses * 25;
}
```

For simplicity, both functions assume small nonnegative values whose results fit in `int32_t`.

Describe the corresponding declarations in Cvolo:

```cvolo
[LibraryImport("game", win: "./game.obj", linux: "./game.o", mac: "./game.o")]
extern "C"
{
    int game_hit_score(int hits);
    int game_bonus_score(int bonuses);
}
```

`"C"` specifies the target platform's native C calling convention, discussed in [Section 12.2, "Calling Conventions and ABI"](12-2-calling-conventions-and-abi.md).

`[LibraryImport]` associates the block with a native library. Here we use an object file compiled from C instead of a prebuilt library. The preparation commands and build configuration are covered in [Section 12.6, "Linking Native Libraries"](12-6-native-libraries.md).

### Function names in Cvolo

An external API may use naming conventions different from those in Cvolo source. `[ImportName]` separates the external symbol name from the name used at call sites.

```cvolo
using System;

[LibraryImport("game", win: "./game.obj", linux: "./game.o", mac: "./game.o")]
extern "C"
{
    [ImportName("game_hit_score")]
    int HitScore(int hits);

    [ImportName("game_bonus_score")]
    int BonusScore(int bonuses);
}

int main()
{
    val hits = 3;
    val bonuses = 2;
    val score = HitScore(hits) + BonusScore(bonuses);

    Console.WriteLine(score);
    return 0;
}
```

```output
80
```

Source analysis uses `HitScore`, while linking uses `game_hit_score`. The attribute neither renames the symbol in the library itself nor provides an implementation.

## External function visibility

In the current version, functions inside an `extern` block have `internal` visibility by default. Their visibility can explicitly be restricted to `private`. A `public` declaration within the block is rejected (`CVL1033`).

A module's public API can be implemented with an ordinary Cvolo function. For example, the following restricts input to a specified range before calling `HitScore` from the preceding example:

```cvolo
public int CalculateHitScore(int hits)
{
    if (hits < 0 || hits > 10000)
    {
        return 0;
    }

    return HitScore(hits);
}
```

The wrapper has its own contract: it returns zero outside the specified range. That is an application-level decision, not an FFI rule. If callers need to distinguish an invalid argument from a zero result, choose a different contract.

This boundary keeps external declarations in one place while expressing input validation and library usage rules in Cvolo.

## External global variables

FFI also allows access to data. For example, a native library may expose a global counter of processed events:

```c
#include <stdint.h>

int32_t game_event_count = 0;

void game_register_event(void)
{
    ++game_event_count;
}
```

Declare these symbols in a separate example:

```cvolo
using System;

[LibraryImport("events", win: "./events.obj", linux: "./events.o", mac: "./events.o")]
extern "C"
{
    [ImportName("game_event_count")]
    global int EventCount;

    [ImportName("game_register_event")]
    void RegisterEvent();
}

int main()
{
    Console.WriteLine(EventCount);
    RegisterEvent();
    RegisterEvent();
    Console.WriteLine(EventCount);

    return 0;
}
```

```output
0
2
```

`EventCount` denotes an existing C memory location rather than a copy of its contents. Omitting `var` prevents assignment through this name in Cvolo but does not prevent a native function from changing the original variable.

If the external API permits writing, declare `global var int EventCount;` instead of `global int EventCount;`. A mutable symbol does not itself establish that direct modification is valid for the library. For example, access to an external variable may require synchronization in multithreaded code.

External globals require an associated library. An ordinary Cvolo global and an external symbol have different creation and initialization rules.

## Declaration and call errors

The compiler checks external declaration syntax and supported types:

| Situation | Diagnostic or result |
| --- | --- |
| Unknown calling convention | `CVL1700` |
| `[LibraryImport]` on a standalone function instead of a block | `CVL1701` / `CVL1703` |
| `[ImportName]` on an ordinary function outside an `extern` block | `CVL1702` |
| `public` on a function inside an `extern` block | `CVL1033` |
| External global without an associated library | `CVLF2001` |
| Required symbol absent from the library | Linking or loading error |

Successful declaration validation does not prove that the library contains a function with the specified signature. Even a matching symbol name does not guarantee matching argument and return types.

## What's next

[Section 12.2, "Calling Conventions and ABI"](12-2-calling-conventions-and-abi.md) examines the conditions required for independently compiled parts of a program to exchange data correctly.
