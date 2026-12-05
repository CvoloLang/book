# 12.6 Linking Native Libraries

`extern` declarations describe an external interface but contain no machine code for the functions being called. To use the interface, provide the corresponding library or object file during the build.

This section follows the process from implementing a function in C to calling it from Cvolo, then examines native dependency configuration for applications with several target platforms.

## Native dependency types

| Kind | Example files | Purpose |
| --- | --- | --- |
| Object file | `.o`, `.obj` | Compiled code of one module, included in build output by the linker |
| Static library | `.a`, `.lib` | Archive of object modules from which the linker selects required code |
| Shared library | `.so`, `.dylib`, `.dll` | Code loaded as a separate library at runtime |
| Windows import library | `.lib` | Describes DLL symbols for the linker; the corresponding DLL is required at runtime |

The `.lib` extension does not uniquely identify a static or import library. Consider how the particular file was created.

An object file is convenient for learning FFI because a simple example does not require separately configuring dynamic loading of a custom library. In a real application, the choice depends on how dependencies are distributed and updated.

## Creating a native module

Create two files in one directory:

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
      "title": "native-demo/",
      "children": [
        {
          "kind": "node",
          "id": "entry1",
          "title": "game.c",
          "width": 180,
          "tone": "read",
          "description": "native-demo/game.c"
        },
        {
          "kind": "node",
          "id": "entry2",
          "title": "Main.cvl",
          "width": 180,
          "tone": "read",
          "description": "native-demo/Main.cvl"
        }
      ],
      "gap": 10
    },
    "else": {
      "kind": "node",
      "id": "entry0",
      "title": "native-demo/",
      "width": 340,
      "code": "Contents collapsed",
      "tone": "owner"
    }
  }
}
```

In `game.c`, implement the game event scoring calculation from [Section 12.1, "External Functions"](12-1-extern-functions.md):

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

With Clang and a configured target platform available, compile the C file without producing an executable.

For Linux and macOS:

```bash
clang -std=c11 -O0 -c game.c -o game.o
```

For Windows with the appropriate native toolchain:

```powershell
clang -std=c11 -O0 -c game.c -o game.obj
```

`-c` means compile without final linking. `game_hit_score` and `game_bonus_score` are now in the object file. Its architecture and ABI must match the Cvolo target platform.

### Linking with `LibraryImport`

In `Main.cvl`, add declarations and calls:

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
    val score = HitScore(3) + BonusScore(2);
    Console.WriteLine(score);

    return 0;
}
```

The first `[LibraryImport]` argument is the dependency's logical name. Named arguments `win`, `linux`, and `mac` specify paths for the corresponding targets. The `./` prefix matters: the current mechanism distinguishes a file path from a library name for system lookup.

Build from the example directory:

```bash
cvolo build Main.cvl
```

The linker should use the object file matching the active target. The compiler reports the executable path. Running it produces:

```output
80
```

The C fragments from preceding articles can be compiled similarly. Use a C filename matching the `[LibraryImport]` path, for example `damage.c` for `damage.o`, and keep it separate from other demonstration programs. A C fragment already containing `main` is a standalone ABI verification program, not an object module intended to link into Cvolo.

## System libraries

A library available in the linker's system search path need not specify a concrete file. For example, the logical name `m` on Linux links the C mathematics library:

```cvolo
using System;

[LibraryImport("m")]
extern "C"
{
    [ImportName("cos")]
    double Cos(double value);
}

int main()
{
    Console.WriteLine(Cos(0.0));
    return 0;
}
```

```output
1
```

The example targets Linux with `libm` available. Availability of a library with the same name on other platforms is not guaranteed. If an external dependency is distributed with an application, explicitly specify suitable files for each supported platform.

## Configuration in `.cvlproj`

> **Development branch only (`develop/0.0.21`, 243d157):** project-level `NativeLibraries` groups, selectors, and `RuntimeFile` are absent from release 0.0.21-alpha. With the release, use the `[LibraryImport]` paths shown above and arrange runtime availability of shared libraries yourself. The following project mapping and runtime-file subsections describe the development branch.

Specifying paths in source is convenient for small demonstrations. Real applications benefit from separating native API declarations from the way libraries are distributed.

The source only needs to retain the logical dependency:

```cvolo
[LibraryImport("game")]
extern "C"
{
    [ImportName("game_hit_score")]
    int HitScore(int hits);

    [ImportName("game_bonus_score")]
    int BonusScore(int bonuses);
}
```

In `NativeDemo.cvlproj`, map the name `game` to target-specific object files:

```xml
<Project Sdk="Cvolo.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <AssemblyName>NativeDemo</AssemblyName>
  </PropertyGroup>

  <NativeLibraries Target="windows">
    <NativeLibrary For="game" Path="native/windows/game.obj" />
  </NativeLibraries>

  <NativeLibraries Target="linux">
    <NativeLibrary For="game" Path="native/linux/game.o" />
  </NativeLibraries>

  <NativeLibraries Target="macos">
    <NativeLibrary For="game" Path="native/macos/game.o" />
  </NativeLibraries>
</Project>
```

Paths are resolved relative to the project directory. Before building, prepare the file for the selected platform and place it at the specified location. Do not copy the same object file under different names: operating systems use different object formats and ABIs.

To use project configuration, specify the `.cvlproj` file or its directory rather than an individual source file:

```bash
cvolo build NativeDemo.cvlproj
```

The current compiler selects dependencies in this order:

1. A matching mapping in the application's `.cvlproj`.
2. The `win`, `linux`, or `mac` path in the application's own source declarations.
3. Lookup by logical name using the system linker.

If an explicit project mapping is selected but its file is unavailable, the compiler should not silently substitute another system library. Correct the path or prepare the missing file.

### Architecture and build configuration

One operating system may use several architectures. Additionally, Debug and Release may require different builds of an external library.

The `NativeLibraries` group accepts optional `Arch` and `Configuration` selectors:

```xml
<NativeLibraries Target="linux" Arch="x64">
  <NativeLibrary For="game" Path="native/linux-x64/game.o" />
</NativeLibraries>

<NativeLibraries Target="linux" Arch="arm64">
  <NativeLibrary For="game" Path="native/linux-arm64/game.o" />
</NativeLibraries>

<NativeLibraries Target="linux" Arch="x64" Configuration="Debug">
  <NativeLibrary For="game" Path="native/linux-x64/debug/game.o" />
</NativeLibraries>
```

This is an alternative set of Linux groups; it can replace the general `Target="linux"` group or coexist as more specific mappings. For `linux/x64/Debug`, the last mapping takes precedence because it specifies both architecture and configuration.

If two applicable mappings refine different parameters and neither is more specific than the other, selection is ambiguous. For example, separate `x64` and `Debug` groups may conflict. Add an unambiguous mapping for their combination.

Project files use `windows`, `linux`, and `macos`, not the abbreviated `win` and `mac` used in `[LibraryImport]`.

## Files required at runtime

For a shared library, successful linking does not guarantee successful execution. For example, on Windows the linker may require a `.lib` import library, while execution requires the corresponding `.dll`.

Distribution configuration can look like this:

```xml
<NativeLibraries Target="windows" Arch="x64">
  <NativeLibrary For="game" Path="native/windows-x64/game.lib">
    <RuntimeFile Path="native/windows-x64/game.dll" />
  </NativeLibrary>
</NativeLibraries>
```

This is a separate shared library configuration, not a continuation of the `game.obj` example. `game.lib` and `game.dll` must come from a compatible native library build.

`Path` specifies the linker input; `RuntimeFile` specifies a file to copy to the build output directory. Several runtime files can be listed when they are actually needed.

With this configuration, the compiler does not automatically regard every DLL beside the import library as an application dependency. Explicit listing prevents unrelated files from being included accidentally. Also account for the target operating system loader's requirements: copying a file to the output directory does not itself configure dynamic library search paths on every platform.

### Resolving package dependencies

When a native interface is part of a Cvolo package, the package can declare a required library by its logical name. The application chooses a compatible file for its platform. Paths from package source should not impose the package author's local library locations on consumers.

This allows one set of native API declarations to be used in several applications with different dependency distribution mechanisms. Chapter 13 covers project and package configuration in detail.

## Diagnosing linking and runtime problems

Use `--verbose` to obtain detailed information about selected dependencies:

```bash
cvolo build NativeDemo.cvlproj --verbose
```

LLVM IR can also be generated without final linking:

```bash
cvolo build Main.cvl --llvm --emit-ir
```

The second approach is useful for checking declarations and call representation, but does not prove that the native library contains the required symbols.

| Problem | What to check |
| --- | --- |
| `CVL1704` (development branch): native library not resolved | Dependency name, path, file existence, system lookup availability |
| `CVL1705` (development branch): fallback to system lookup | Whether a mapping exists for the selected target |
| `CVL1706` (development branch): runtime output file collision | Whether different files are copied under the same name |
| `CVL1707` (development branch): runtime file cannot be staged | Existence and accessibility of the specified `RuntimeFile` |
| Undefined symbol during linking | Import name and exported symbol match |
| Object file format error | Architecture, OS, format, and toolchain compatibility |
| Loading error at runtime | DLL/so/dylib availability, transitive dependencies, search paths |
| Incorrect result or crash during a call | Signature, ABI, field layout, and memory contract |

The final category is particularly important: ABI errors may not manifest during linking. Verify actual data exchange with real C code, not merely creation of an executable.

## Chapter summary

A native interface consists of several independent parts: function declarations, ABI rules, memory access contracts, and build configuration. When these parts agree, Cvolo can call existing native code and expose its own functions through the C ABI.

Keep FFI boundaries small and explicitly document external API requirements. Internal application logic can use ordinary Cvolo mechanisms, preserving ownership and borrowing checks wherever applicable.

The next chapter examines project organization, builds, libraries, and packages.
