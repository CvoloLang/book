# 13.5 Libraries and Dependencies

In `GameDemo` from [Section 13.2, "Creating a Project"](13-2-creating-projects.md), `CalculateScore` resides in a separate source file. However, that file still belongs to one application. If the game server, scenario editor, or another tool needs the same rules, copying the source into each project would create several independent implementations of one algorithm.

Reusable code can instead be moved into a separate library project. Applications depend on the library rather than containing their own source copies.

## Library project

Create `GameRules` beside `GameDemo`. The parent directory now contains two projects:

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
      "title": "Workspace/",
      "children": [
        {
          "kind": "group",
          "id": "entry1",
          "title": "GameDemo/",
          "children": [
            {
              "kind": "node",
              "id": "entry2",
              "title": "GameDemo.cvlproj",
              "width": 180,
              "tone": "read",
              "description": "Workspace/GameDemo/GameDemo.cvlproj"
            },
            {
              "kind": "node",
              "id": "entry3",
              "title": "Main.cvl",
              "width": 180,
              "tone": "read",
              "description": "Workspace/GameDemo/Main.cvl"
            }
          ],
          "gap": 10
        },
        {
          "kind": "group",
          "id": "entry4",
          "title": "GameRules/",
          "children": [
            {
              "kind": "node",
              "id": "entry5",
              "title": "GameRules.cvlproj",
              "width": 183,
              "tone": "read",
              "description": "Workspace/GameRules/GameRules.cvlproj"
            },
            {
              "kind": "node",
              "id": "entry6",
              "title": "Score.cvl",
              "width": 180,
              "tone": "read",
              "description": "Workspace/GameRules/Score.cvl"
            }
          ],
          "gap": 10
        }
      ],
      "gap": 10
    },
    "else": {
      "kind": "node",
      "id": "entry0",
      "title": "Workspace/",
      "width": 340,
      "code": "Contents collapsed",
      "tone": "owner"
    }
  }
}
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

```diagram
{
  "title": "Shared project dependency",
  "width": 650,
  "controls": [
    {
      "kind": "tabs",
      "id": "consumer",
      "label": "Consumer",
      "options": [
        {
          "label": "GameDemo",
          "value": 0
        },
        {
          "label": "GameTools",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "caption": "Both projects reference one GameRules rather than independent copies.",
  "body": {
    "kind": "column",
    "gap": 65,
    "children": [
      {
        "kind": "row",
        "gap": 72,
        "children": [
          {
            "kind": "node",
            "id": "demo",
            "title": "GameDemo",
            "width": 180,
            "tone": {
              "$switch": "consumer",
              "cases": {
                "0": "owner",
                "1": "neutral"
              }
            }
          },
          {
            "kind": "node",
            "id": "tools",
            "title": "GameTools",
            "width": 180,
            "tone": {
              "$switch": "consumer",
              "cases": {
                "0": "neutral",
                "1": "owner"
              }
            }
          }
        ]
      },
      {
        "kind": "node",
        "id": "rules",
        "title": "GameRules",
        "width": 280,
        "tone": "read"
      }
    ]
  },
  "edges": [
    {
      "from": "demo",
      "to": "rules",
      "fromSide": "bottom",
      "toSide": "top"
    },
    {
      "from": "tools",
      "to": "rules",
      "fromSide": "bottom",
      "toSide": "top"
    }
  ]
}
```

Arrows point from consumers to their dependency. The library does not depend on which application invokes its functions.

Libraries can also depend on other libraries. If `GameRules` uses `GameMath`, the application has a dependency chain:

```diagram
{
  "title": "Dependency graph",
  "width": 650,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "GameMath",
          "value": 0
        },
        {
          "label": "GameRules",
          "value": 1
        },
        {
          "label": "GameDemo",
          "value": 2
        }
      ],
      "default": 0
    }
  ],
  "caption": "Dependencies are processed before their consumers.",
  "body": {
    "kind": "column",
    "gap": 70,
    "children": [
      {
        "kind": "node",
        "id": "n0",
        "title": "GameDemo",
        "width": 280,
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "neutral",
            "1": "neutral",
            "2": "owner"
          }
        }
      },
      {
        "kind": "node",
        "id": "n1",
        "title": "GameRules",
        "width": 280,
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "neutral",
            "1": "owner",
            "2": "neutral"
          }
        }
      },
      {
        "kind": "node",
        "id": "n2",
        "title": "GameMath",
        "width": 280,
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "owner",
            "1": "neutral",
            "2": "neutral"
          }
        }
      }
    ]
  },
  "edges": [
    {
      "from": "n0",
      "to": "n1",
      "fromSide": "bottom",
      "toSide": "top"
    },
    {
      "from": "n1",
      "to": "n2",
      "fromSide": "bottom",
      "toSide": "top"
    }
  ]
}
```

When building the graph, `GameMath` is processed before `GameRules`, and `GameRules` before `GameDemo`. If several graph paths reach the same project file, the loader treats it as one node.

Direct or indirect cyclic dependencies are prohibited:

```diagram
{
  "title": "Cyclic dependency",
  "width": 650,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "Direct reference",
          "value": 0
        },
        {
          "label": "Reverse reference",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "caption": {
    "$switch": "step",
    "cases": {
      "0": "GameDemo references GameRules.",
      "1": "GameRules references GameDemo again: the cycle is invalid."
    }
  },
  "body": {
    "kind": "column",
    "gap": 70,
    "children": [
      {
        "kind": "node",
        "id": "n0",
        "title": "GameDemo",
        "width": 280,
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "owner",
            "1": "error"
          }
        }
      },
      {
        "kind": "node",
        "id": "n1",
        "title": "GameRules",
        "width": 280,
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "read",
            "1": "error"
          }
        }
      }
    ]
  },
  "edges": {
    "$switch": "step",
    "cases": {
      "0": [
        {
          "from": "n0",
          "to": "n1",
          "fromSide": "bottom",
          "toSide": "top"
        }
      ],
      "1": [
        {
          "from": "n0",
          "to": "n1",
          "fromSide": "right",
          "toSide": "right"
        },
        {
          "from": "n1",
          "to": "n0",
          "fromSide": "left",
          "toSide": "left",
          "label": "Cycle",
          "tone": "error"
        }
      ]
    }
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
