# 12.2 Calling Conventions and ABI

An external function call may look entirely ordinary in source code. At the machine-code level, the caller and callee must agree on argument passing, result representation, and memory layout.

These rules form the **ABI** (Application Binary Interface). An ABI allows code compiled independently by different compilers to work together, provided both follow the same contract.

## API and ABI

An API describes how to use a function at source level: its arguments, return value, and intended operation.

An ABI describes how the call is performed in compiled code. It defines, among other things:

- Type sizes and alignments.
- Field placement in composite values.
- Argument passing through registers or memory.
- The mechanism for returning results.
- External symbol naming and linkage conventions.

For example, a frame-processing function might accept the frame duration and return whether game logic needs updating. Its C interface is:

```c
#include <stdbool.h>
#include <stdint.h>

bool game_should_update(int32_t delta_ms)
{
    return delta_ms >= 16;
}
```

The corresponding Cvolo declaration is:

```cvolo
[LibraryImport("game", win: "./game.obj", linux: "./game.o", mac: "./game.o")]
extern "C"
{
    [ImportName("game_should_update")]
    bool ShouldUpdate(int deltaMs);
}
```

The names `delta_ms` and `deltaMs` differ, but this does not affect binary argument passing. The types and calling convention, in contrast, must match.

## Calling conventions

A calling convention determines how control and data are transferred between functions.

The current Cvolo version provides `"C"` and `"system"` for native functions.

| Convention | Purpose |
| --- | --- |
| `"C"` | Native C convention of the target platform |
| `"system"` | System convention of the target platform |

On 32-bit Windows, `"system"` corresponds to `stdcall`. On 64-bit Windows and other platforms, the current implementation uses the corresponding default platform convention. Therefore, `"C"` does not imply identical register allocation across architectures.

### Convention in a function declaration

```cvolo
extern "C"
{
    int abs(int value);
}
```

Such a block specifies the convention for its external functions. The short declaration `extern int abs(int value);` uses the ordinary native C convention.

Cvolo also allows native-ABI functions implemented directly in Cvolo:

```cvolo
unsafe "C" int CalculateFrameBudget(int rate)
{
    if (rate <= 0)
    {
        return 0;
    }

    return 1000 / rate;
}
```

The function returns an approximate frame budget in whole milliseconds. `"C"` defines its native signature, while `unsafe` marks the corresponding unsafe boundary. The declaration alone does not establish a stable exported name; use `expose extern` for that purpose (see [12.5, "Exporting Functions"](12-5-export-functions.md)).

```cvolo
using System;

unsafe "C" int CalculateFrameBudget(int rate)
{
    if (rate <= 0)
    {
        return 0;
    }

    return 1000 / rate;
}

int main()
{
    unsafe
    {
        Console.WriteLine(CalculateFrameBudget(60));
    }

    return 0;
}
```

```output
16
```

Unknown conventions such as `"fastcall"` are rejected with `CVL1700`. Do not choose a convention merely because its name is familiar from another ecosystem: it must match the particular external API.

## Matching scalar types

When declaring C interfaces, prefer explicit-width types from `<stdint.h>`. This is especially important for `long`: the C type of the same name can have different sizes across platforms.

| Cvolo | C type with corresponding representation | Size |
| --- | --- | --- |
| `bool` | `bool` (`_Bool` in C11) | 1 byte in memory on verified targets |
| `sbyte` / `byte` | `int8_t` / `uint8_t` | 1 byte |
| `short` / `ushort` | `int16_t` / `uint16_t` | 2 bytes |
| `int` / `uint` | `int32_t` / `uint32_t` | 4 bytes |
| `long` / `ulong` | `int64_t` / `uint64_t` | 8 bytes |
| `nint` / `nuint` | `intptr_t` / `uintptr_t` | Pointer size |
| `char` | `uint8_t` | 1 byte |
| `float` | `float` | 4 bytes |
| `double` | `double` | 8 bytes |
| `T*` | Pointer to a compatible C type | Pointer size |
| `void` | `void` | No return value |

This table describes ABI correspondence, not permitted implicit Cvolo conversions. For example, C `char` may be signed, and Cvolo `bool` should not be replaced by `int` merely because both can represent 0 and 1.

### Verifying size

Previous chapters introduced `sizeof`. Use it to verify assumptions about type sizes:

```cvolo
using System;

int main()
{
    Console.WriteLine(sizeof<int>());
    Console.WriteLine(sizeof<long>());
    Console.WriteLine(sizeof<nuint>());

    return 0;
}
```

On a conventional 64-bit target, the expected output is:

```output
4
8
8
```

A separate C program can perform an equivalent check:

```c
#include <stdint.h>
#include <stdio.h>

int main(void)
{
    printf("%zu\n", sizeof(int32_t));
    printf("%zu\n", sizeof(int64_t));
    printf("%zu\n", sizeof(uintptr_t));
    return 0;
}
```

Both programs must target the same platform. Matching sizes are necessary but insufficient: structures also require matching alignment and field offsets, while calls require compatible conventions and argument classification.

## Enumerations at the ABI boundary

If a native interface passes state as a numeric code, explicitly specify the storage type of a Cvolo enum.

```cvolo
enum RenderMode : int
{
    Off,
    On
}

unsafe "C" delegate RenderMode ChangeMode(RenderMode mode);
```

The native API must pass values with the agreed representation, here `int32_t`, with 0 denoting `Off` and 1 denoting `On`. This does not mean any C enum is guaranteed to have the same size. Agree on the permitted values as well.

An enum without an explicit storage type is rejected at the native boundary (`CVLF2054`). Delegates are discussed in [Section 12.4](12-4-native-callbacks.md).

## Composite type restrictions

Cvolo validates whether a type can be represented at the C ABI boundary. In release 0.0.21-alpha, structure fields are stored in declaration order with natural alignment. Passing a structure by value requires matching its layout to C, including nested structures, and checking that all fields are representable at the C ABI boundary. `[SequentialLayout]` is not supported in that release.

**Development branch `develop/0.0.21` (243d157):** automatic struct layout is supported. Passing a structure by value across the C ABI requires `[SequentialLayout]` on it and every nested by-value structure. See [10.2](../10-compile-time/10-2-size-and-alignment.md).

Even correct layout does not guarantee support for passing by value. The implementation admits a conservative subset of the aggregate ABI on supported x86-64 and AArch64 targets for Windows, Linux, and macOS. In particular, the current classifier permits small integer-class aggregates of up to eight bytes and supported large aggregates above sixteen bytes. Aggregates of nine to sixteen bytes and small floating-point-only aggregates are rejected with `CVLF2051`. Support for this category also depends on the target platform.

Simple scalars and pointers with separately documented contracts are especially convenient for a public FFI interface. Do not change the signature only on the Cvolo side to bypass a restriction: both sides must be changed consistently.

## What's next

[Section 12.3, "Passing Data Between Cvolo and C"](12-3-native-data.md) examines structures, buffers, and data lifetime rules in practice.
