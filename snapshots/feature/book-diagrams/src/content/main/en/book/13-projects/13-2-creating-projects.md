# 13.2 Creating a Project

A single `.cvl` file is sufficient for a small example. When an application consists of several subsystems and depends on libraries, explicitly describing which sources and settings belong to one build is useful.

A Cvolo project is described by a `.cvlproj` file. It specifies output parameters, compilation modes, and dependencies on other projects or packages. In this article, create an application named `GameDemo` that calculates a game score. Later sections move the scoring rules into a separate library.

## The `new` command

In the directory intended for projects, execute:

```bash
cvolo new GameDemo
```

The command creates a new directory. If a directory with that name already exists, the current implementation reports an error rather than overwriting its contents.

In version 0.0.21, the template has the following structure:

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
          "title": "GameDemo.cvlproj",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/GameDemo.cvlproj"
        },
        {
          "kind": "node",
          "id": "entry2",
          "title": "Geometry.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/Geometry.cvl"
        },
        {
          "kind": "node",
          "id": "entry3",
          "title": "Main.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/Main.cvl"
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

`Geometry.cvl` contains an example `Point` structure in `GameDemo.Geometry`. `Main.cvl` demonstrates its use and output through the external function `printf`. We will not examine C interoperability in detail here: the familiar `System.Console` is sufficient for this application.

The project file created by `new` looks like this:

```xml
<Project Sdk="Cvolo.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <AssemblyName>GameDemo</AssemblyName>
  </PropertyGroup>
</Project>
```

`OutputType` identifies an executable application, while `AssemblyName` specifies its build output name.

To run the template for the first time, execute from its parent directory:

```bash
cvolo run GameDemo/GameDemo.cvlproj
```

Expected program messages:

```output
Hello Cvolo Project!
Point coords: X = 10, Y = 20
```

> **Note:** The current template may include instructions to run through `dotnet run` from the compiler repository. When using an installed distribution, invoke the Cvolo CLI directly.

## Preparing the application

Replace `Main.cvl` with our own code, and rename the template's `Geometry.cvl` to `Score.cvl`. Do not keep both the old file and a copy containing the same declarations.

Our application counts points for completed game actions: defeating enemies grants 100 points, and assisting another player grants 50 points. This educational project represents the actions by event counts; a complete game simulation is unnecessary.

The directory becomes:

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
          "title": "GameDemo.cvlproj",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/GameDemo.cvlproj"
        },
        {
          "kind": "node",
          "id": "entry2",
          "title": "Main.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/Main.cvl"
        },
        {
          "kind": "node",
          "id": "entry3",
          "title": "Score.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/Score.cvl"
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

### Scoring rules

File `Score.cvl`:

```cvolo
namespace GameDemo.Scoring;

int CalculateScore(int kills, int assists)
{
    return kills * 100 + assists * 50;
}
```

The function neither depends on the console nor retains mutable state. It can be used from another part of the application by passing event counts. Assume nonnegative arguments and a result representable by `int`.

### Entry point

File `Main.cvl`:

```cvolo
using System;
using GameDemo.Scoring;

int main()
{
    val kills = 3;
    val assists = 2;
    val score = CalculateScore(kills, assists);

    Console.WriteLine($"Score: {score}");
    return 0;
}
```

`Main.cvl` obtains and prints the calculation result. Importing `GameDemo.Scoring` makes the function name accessible, as discussed in [Chapter 9, "Code Organization"](../09-code-organization/index.md).

The functions do not need to reside in one file. Their declarations participate in the same compilation, with names resolved according to namespace and visibility rules.

## Checking and running

Execute from the parent directory:

```bash
cvolo check GameDemo/GameDemo.cvlproj
cvolo run GameDemo/GameDemo.cvlproj
```

```output
Score: 400
```

The result is `3 * 100 + 2 * 50 = 400`. We will preserve this result when moving the logic to a separate library: reorganizing the project should not change program behavior.

You can also pass the directory containing exactly one `.cvlproj` file:

```bash
cvolo run GameDemo
```

If the current directory is already the project root, use `cvolo run .`. The dot denotes the shell's current directory.

## Which files belong to the project?

When building through `.cvlproj`, the compiler recursively collects source files from the project directory. In release 0.0.21-alpha, the project source loader searches for `.cvl` files. This book uses that extension.

Files in the root project's generated directories `bin`, `obj`, and `.cvolo` are not part of the ordinary source set. With a `ProjectReference`, the loader also separates the referenced project's sources from those of the root project.

There is no need to enumerate every new source in the manifest. For example, `Score.cvl` can be moved into a `Scoring` subdirectory:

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
          "title": "GameDemo.cvlproj",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/GameDemo.cvlproj"
        },
        {
          "kind": "node",
          "id": "entry2",
          "title": "Main.cvl",
          "width": 180,
          "tone": "read",
          "description": "GameDemo/Main.cvl"
        },
        {
          "kind": "group",
          "id": "entry3",
          "title": "Scoring/",
          "children": [
            {
              "kind": "node",
              "id": "entry4",
              "title": "Score.cvl",
              "width": 180,
              "tone": "read",
              "description": "GameDemo/Scoring/Score.cvl"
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
      "title": "GameDemo/",
      "width": 340,
      "code": "Contents collapsed",
      "tone": "owner"
    }
  }
}
```

Neither its contents nor its declared namespace change as a result. A directory name does not create a namespace automatically.

However, do not keep temporary `.cvl` copies or independent programs with their own entry points inside the project directory: they may become part of the same source set.

### Multiple projects

A directory can contain several `.cvlproj` files, but passing that directory to the compiler is ambiguous. Specify a particular manifest to select the project:

```bash
cvolo build GameDemo/GameDemo.cvlproj
```

Separate directories are generally preferable for independent applications. [Section 13.5, "Libraries and Dependencies"](13-5-libraries-and-dependencies.md) uses this arrangement.

## Creating a project without a template

`new` prepares an initial set of files; it is not a mandatory compilation step. Create a directory, write a `.cvlproj` file, and add sources manually if desired. The result depends on the project's contents rather than the command that created it.

A single file can also run without a manifest:

```bash
cvolo run Main.cvl
```

This is suitable for isolated small examples. Direct source-file compilation should not be considered equivalent to building a project with all its settings and dependencies.

## Files under version control

A project repository should contain its `.cvl` sources, `.cvlproj` file, and, if it uses packages, `cvolo.lock.json`. Generated build results normally do not belong in the source repository. For Git, for example, add the following to `.gitignore`:

```gitignore
bin/
obj/
```

`.gitignore` does not participate in compilation; it specifies which files Git should not add to version control by default.

Do not store package signing keys in a source repository. Section 13.6 covers the package cache and signing.

## What's next

[Section 13.3, "Project Configuration"](13-3-project-configuration.md) examines `.cvlproj` properties and their effects on builds.
