# 13.5 Libraries and Dependencies

In `GameDemo` from [Section 13.2, "Creating a Project"](13-2-creating-projects.md), `CalculateScore` resides in a separate source file. However, that file still belongs to one application. If the game server, scenario editor, or another tool needs the same rules, copying the source into each project would create several independent implementations of one algorithm.

Reusable code can instead be moved into a separate library project. Applications depend on the library rather than containing their own source copies.

## Library project

Create `GameRules` beside `GameDemo`. The parent directory now contains two projects:

```files
Workspace/
├── GameDemo/
│   ├── GameDemo.cvlproj
│   └── Main.cvl
└── GameRules/
    ├── GameRules.cvlproj
    └── Score.cvl
```

Move `Score.cvl` from `GameDemo` into `GameRules`. If it was placed in a `Scoring` subdirectory earlier, move that file. Do not leave a second function declaration in the application.

Create `GameRules.cvlproj`:

```xml
<Project Sdk="Cvolo.Sdk">
  <PropertyGroup>
    <OutputType>Library</OutputType>
    <AssemblyName>GameRules</AssemblyName>
    <PackageId>GameRules</PackageId>
    <Version>1.0.0</Version>
  </PropertyGroup>
</Project>
```

`OutputType` set to `Library` denotes a library project. Unlike an application, it does not need its own `main`.

`PackageId` and `Version` define package identity. We add them now because the next article distributes this library as a package.

### Public API

Change `GameRules/Score.cvl` to:

```cvolo
namespace GameRules.Scoring;

public int CalculateScore(int kills, int assists)
{
    return kills * 100 + assists * 50;
}
```

The calculation algorithm is unchanged. The namespace and function visibility changed. `public` opens the function for use by other projects and through the package API.

A library's public API is the set of declarations accessible to consumers and their contracts. Consumers need to know which parameters `CalculateScore` accepts, which type it returns, and the scoring rules. They do not need to know how the library's source files are organized.

If the library gains helper functions intended only for internal implementation, do not make them public unnecessarily. [Section 9.4, "Visibility of Types and Members"](../09-code-organization/9-4-visibility.md) discusses visibility rules.

## Referencing a project with `ProjectReference`

Open `GameDemo/GameDemo.cvlproj` and add a reference to the library project:

```xml
<Project Sdk="Cvolo.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <AssemblyName>GameDemo</AssemblyName>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="../GameRules/GameRules.cvlproj" />
  </ItemGroup>
</Project>
```

`ProjectReference` links the application project to an existing library project file. The path is relative to `GameDemo.cvlproj`, not the directory from which the build command was launched.

Use the library's new namespace in the application source. `GameDemo/Main.cvl` now looks like this:

```cvolo
using System;
using GameRules.Scoring;

int main()
{
    val kills = 3;
    val assists = 2;
    val score = CalculateScore(kills, assists);

    Console.WriteLine($"Score: {score}");
    return 0;
}
```

There are two separate relationships:

- `ProjectReference` tells the build system where to obtain library declarations and implementation.
- `using GameRules.Scoring;` imports the namespace so the function can be called by its short name.

`using` alone is insufficient if the library is not part of the project's dependency graph. Conversely, a project reference does not automatically import all library namespaces into every source file.

## Building an application with a library

Execute from `Workspace`:

```bash
cvolo build GameDemo --verbose
cvolo run GameDemo
```

Expected program output:

```output
Score: 400
```

When loading the project, the compiler discovers `GameDemo -> GameRules`. The library does not have to be compiled separately before every application build: the build system orders projects by dependencies.

For a suitable set of projects and parameters, the current build mechanism can create and reuse separate library package artifacts. In other scenarios, the compiler may combine project dependency sources into one compilation. Therefore, `ProjectReference` defines a logical project relationship, not an unconditional requirement to link a particular `.dll` or `.cvlib` file.

### Building the library separately

Build the library independently of the application:

```bash
cvolo build GameRules
```

For a project with `PackageId` and `Version`, an ordinary build produces a package artifact for the platform on which the compiler runs. For example, on Windows x64 with `Debug` configuration the path is:

```text
GameRules/bin/Debug/x86_64-pc-windows-msvc/GameRules.cvlib
```

On Linux x64, the corresponding target triple `x86_64-pc-linux-gnu` replaces `x86_64-pc-windows-msvc`.

This is an ordinary library development artifact. It differs from a distributable package built with `pack` and its own target and signing configuration. The ordinary build artifact is unsigned.

`build --shared` serves another purpose: it explicitly requests a native dynamic library. Such an output is not equivalent to a `.cvlib` and cannot be substituted for a Cvolo package.

## Project dependency graph

Suppose the workspace later gains a second consumer, `GameTools`. Both the application and tools use `GameRules`:

```diagram cvis
diagram "Shared library"
{
    edges = [{ from = "demo"; to = "rules"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = "read"; style = { strokeWidth = 2.5; }; }, { from = "tools"; to = "rules"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = "read"; style = { strokeWidth = 2.5; }; }];

    column
    {
        width = 660;
        gap = 48;
        row
        {
            gap = 64;
            column
            {
                gap = 26;
                node demo "GameDemo" { width = 145; height = 52; tone = "read"; style = { padding = 7; fontSize = 14; }; }
                node tools "GameTools" { width = 145; height = 52; tone = "read"; style = { padding = 7; fontSize = 14; }; }
            }
            node rules "GameRules" { width = 145; height = 52; tone = "owner"; style = { padding = 7; fontSize = 14; }; }
        }
    }
}
```

Arrows point from consumers to their dependency. The library does not depend on which application invokes its functions.

Libraries can also depend on other libraries. If `GameRules` uses `GameMath`, the application has a dependency chain:

```diagram cvis
diagram "Dependency chain"
{
    edges = [{ from = "demo"; to = "rules"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = "read"; style = { strokeWidth = 2.5; }; }, { from = "rules"; to = "mathLibrary"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = "read"; style = { strokeWidth = 2.5; }; }];

    column
    {
        width = 660;
        gap = 48;
        row
        {
            gap = 48;
            node demo "GameDemo" { width = 145; height = 52; tone = "read"; style = { padding = 7; fontSize = 14; }; }
            node rules "GameRules" { width = 145; height = 52; tone = "owner"; style = { padding = 7; fontSize = 14; }; }
            node mathLibrary "GameMath" { width = 145; height = 52; tone = "owner"; style = { padding = 7; fontSize = 14; }; }
        }
    }
}
```

When building the graph, `GameMath` is processed before `GameRules`, and `GameRules` before `GameDemo`. If several graph paths reach the same project file, the loader treats it as one node.

Direct or indirect cyclic dependencies are prohibited:

```diagram cvis
diagram "Cyclic dependency"
{
    edges = [{ from = "demo"; to = "rules"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = "error"; style = { strokeWidth = 2.5; }; }, { from = "rules"; to = "demo"; fromSide = "bottom"; toSide = "bottom"; arrow = true; gap = 3; tone = "error"; style = { strokeWidth = 2.5; }; }];

    column
    {
        width = 660;
        gap = 48;
        row
        {
            gap = 100;
            node demo "GameDemo" { width = 145; height = 52; tone = "error"; style = { padding = 7; fontSize = 14; }; }
            node rules "GameRules" { width = 145; height = 52; tone = "error"; style = { padding = 7; fontSize = 14; }; }
        }
        text "Error: dependency cycle";
    }
}
```

The loader rejects such a graph. This usually indicates that the library contains logic that should be separated from the particular application. If rules depend on application data, consider passing the required data as parameters instead of adding a reverse project reference.

## Changing the library

Suppose the game rules change and assists now grant 75 points. Modify the function in `GameRules/Score.cvl`:

```cvolo
public int CalculateScore(int kills, int assists)
{
    return kills * 100 + assists * 75;
}
```

After running `GameDemo` again, the result becomes:

```output
Score: 450
```

With a project reference, changes to library sources become available to the consumer in the next build. No manual copying of an updated file into the application is necessary.

Incremental builds account for dependent project changes in the input graph. Use `build --verbose` to inspect which projects need rebuilding.

To continue the next article, restore the 50-point assist reward. This preserves the original implementation of version `1.0.0` that we will package.

## Project reference or package?

| Mechanism | What is specified | Typical use |
| --- | --- | --- |
| Sources in one project | Files in the project directory | Code for one program |
| `ProjectReference` | Path to `.cvlproj` | Joint development of multiple projects |
| `PackageReference` | Package identifier and version | Using a pinned library version |
| Native library | Native symbols and linker settings | Interoperability with external machine code |

A project reference is convenient when library sources are available beside the application and evolve together. A package is convenient when a library evolves independently and consumers choose a particular version.

Do not include the same API through both `ProjectReference` and `PackageReference`: declarations may conflict. Switching reference mechanisms changes project configuration, but consumer sources may remain unchanged if the public API is preserved.

## What's next

[Section 13.6, "Creating and Using Packages"](13-6-packages.md) builds a distributable `GameRules` package and replaces the project reference with a package dependency.
