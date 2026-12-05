# 12.5 Exporting Functions

Until now, we have used Cvolo as a client of native libraries. The mechanism also works in reverse: an application's computational component can be implemented in Cvolo and provided as a library called by existing C, C++, or other C ABI-compatible code.

This requires more than compatible types and a calling convention. External code must know the symbol name available after building the library.

## Declaring an exported function

Consider a small library that converts normalized color intensity to an integer component from 0 to 255. Such an interface may be used to prepare a framebuffer clear color.

File `GraphicsCore.cvl`:

```cvolo
expose extern "C"
{
    [ExposeName("graphics_color_component")]
    public int ColorComponent(float intensity)
    {
        if (intensity <= 0.0f)
        {
            return 0;
        }

        if (intensity >= 1.0f)
        {
            return 255;
        }

        return (int)(intensity * 255.0f);
    }
}
```

The function expects finite intensity values. The supplied value must not be NaN. Conversion truncates the fractional part, so `0.5f` produces `127` rather than `128`.

An `expose extern "C"` block groups functions with an external interface using the C calling convention. Unlike an import `extern` block, its functions contain their own implementations.

`[ExposeName]` specifies the exported symbol name. Cvolo code uses `ColorComponent`, while an external client refers to `graphics_color_component`.

### Default names

If no separate exported name is given, the function name is used. For example, an API version function can be added to the same block:

```cvolo
public int GraphicsApiVersion()
{
    return 1;
}
```

Its external symbol is `GraphicsApiVersion`. An explicit name is useful for public APIs: it preserves C naming conventions externally while retaining Cvolo naming style inside the library.

## Building a shared library

Use the `--shared` option of `build` to create a native shared library from a source file:

```bash
cvolo build GraphicsCore.cvl --shared
```

There is no `main` in this file because it provides functions to an external client rather than being a standalone program. On success, the compiler reports the path to the library. Its extension depends on the target platform, for example `.dll` on Windows or `.so` on Linux.

Do not confuse a native shared library with a Cvolo package. Here the consumer uses exported machine-code symbols and the C ABI rather than Cvolo type metadata.

## Calling from C

Describe the exported API for an external client in a header named `graphics.h`:

```c
#ifndef GRAPHICS_H
#define GRAPHICS_H

#include <stdint.h>

int32_t graphics_color_component(float intensity);

#endif
```

The header contains no function implementation. Its purpose is to provide the signature to the C compiler when compiling the caller. That signature must match the Cvolo declaration.

Create a separate `client.c` program:

```c
#include <stdio.h>
#include "graphics.h"

int main(void)
{
    printf("%d\n", (int)graphics_color_component(0.5f));
    printf("%d\n", (int)graphics_color_component(1.0f));
    return 0;
}
```

```output
127
255
```

Including the header is insufficient to produce an executable. Supply the built library to the C linker. For example, on Linux copy the resulting `.so` file beside `client.c` under the name `libgraphics.so` and execute:

```bash
clang client.c ./libgraphics.so -Wl,-rpath,'$ORIGIN' -o client
./client
```

`-Wl,-rpath,'$ORIGIN'` specifies a shared library search path relative to the executable. This is a Linux ELF example; Windows and macOS commands differ. On Windows, a corresponding import library or operating-system DLL loading mechanism is generally required.

For a C++ consumer, the header declaration must use C linkage, written as `extern "C"` in C++. This prevents the function name from being transformed into a C++-specific mangled symbol.

## Exported API and internal functions

Not every library function needs to be available to external clients. The external API can remain small while its implementation uses ordinary Cvolo structures, generics, and functions.

For example, extract the calculation into an ordinary function while keeping the external interface unchanged:

```cvolo
int ClampColor(float intensity)
{
    if (intensity <= 0.0f)
    {
        return 0;
    }

    if (intensity >= 1.0f)
    {
        return 255;
    }

    return (int)(intensity * 255.0f);
}

expose extern "C"
{
    [ExposeName("graphics_color_component")]
    public int ColorComponent(float intensity)
    {
        return ClampColor(intensity);
    }
}
```

This version replaces the original `GraphicsCore.cvl` rather than being added to it. The C client need not change its header: the exported function's name and signature remain the same.

The exported boundary must retain a concrete native signature. For example, an exported function cannot accept an arbitrary implementation of a Cvolo interface and expect an external compiler to perform Cvolo dispatch. Current tests separately check rejection of such non-monomorphic exports (`CVL1801`).

## Passing pointers to exported functions

If an exported function accepts a pointer, the external client must supply a valid address according to the API contract. A matching pointer type does not establish that a suitable object actually resides at the address.

When designing exported functions, specify:

- Whether a null pointer is permitted.
- Required buffer length and alignment.
- Whether writing to supplied memory is permitted.
- Whether the address is retained after return.
- Who owns the result if a function returns a pointer.

Do not rely on Cvolo borrowing analysis outside the language. An external client does not provide the compiler with evidence of data lifetimes. If a library allocates a resource and transfers it to the client, provide an explicit exported release operation using the same resource management mechanism.

## Calling from C#

The C ABI can also be used to interoperate with .NET. For example, for a Windows library exporting `graphics_color_component`, declare P/Invoke as follows:

```csharp
using System.Runtime.InteropServices;

internal static class GraphicsNative
{
    [DllImport("GraphicsCore.dll", EntryPoint = "graphics_color_component", CallingConvention = CallingConvention.Cdecl)]
    internal static extern int ColorComponent(float intensity);
}
```

Example C# call:

```csharp
Console.WriteLine(GraphicsNative.ColorComponent(0.5f));
```

```output
127
```

The library must be available to the .NET loader and its architecture must match the process. C# `int` and `float` are used because their representations match the corresponding Cvolo scalars. With `bool`, strings, and composite types, verify marshaling rules separately: matching type names in two languages do not establish ABI compatibility.

## Exported interface stability

Treat a public native API as a binary contract. Changing a symbol name, argument count or types, return value representation, or the layout of a passed structure can break compatibility with an already compiled client.

The compiler rejects, among other things, duplicate exported names (`CVL1802`) and invalid `[ExposeName]` placement (`CVL1803`). However, it cannot check all existing external consumers.

For a stable API, keep the C header with the implementation and test calls from a real external application. If an incompatible change is needed, add a new symbol or explicitly change the interface version.

## What's next

[Section 12.6, "Linking Native Libraries"](12-6-native-libraries.md) builds a C module and configures native dependency selection for different platforms.
