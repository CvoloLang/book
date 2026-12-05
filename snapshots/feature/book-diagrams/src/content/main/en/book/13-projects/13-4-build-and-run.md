# 13.4 Building and Running

After changing a program, obtaining and running an executable is not always necessary. Sometimes only type and ownership checking is required; sometimes the LLVM IR needs inspection; before distributing an application, a full native build is required.

The Cvolo CLI separates these operations. Continue with `GameDemo` from [Section 13.2, "Creating a Project"](13-2-creating-projects.md). Unless stated otherwise, run all commands from the project's parent directory.

## Checking sources

```bash
cvolo check GameDemo
```

This command loads sources and performs syntactic and semantic checks, including the compiler's safety analysis. It neither creates an executable nor runs application code.

For example, replace the score calculation in `Main.cvl` with a call having an incompatible argument type:

```cvolo
val score = CalculateScore("three", assists);
```

The compiler should report call resolution failure: the function accepts two `int` arguments but the first supplied argument is a `string`. After checking, restore `val score = CalculateScore(kills, assists);`.

For integration with external tools, request JSON diagnostics:

```bash
cvolo check GameDemo --format json
```

JSON is intended for programmatic message processing. Text output is usually more convenient in a terminal.

A successful check does not prove algorithm correctness or verify all components needed for native linking. For example, an incorrect score formula can still be type-correct.

## Native builds

```bash
cvolo build GameDemo
```

During an ordinary build, the compiler loads the project, checks the program, creates an intermediate representation, and uses the native toolchain to produce an executable.

```diagram
{
  "title": "Build stages",
  "width": 680,
  "controls": [
    {
      "kind": "steps",
      "id": "stage",
      "label": "Stage",
      "options": [
        {
          "label": "Main.cvl + Score.cvl",
          "value": 0
        },
        {
          "label": "Parsing and semantic analysis",
          "value": 1
        },
        {
          "label": "LLVM IR and code generation",
          "value": 2
        },
        {
          "label": "Native linking",
          "value": 3
        },
        {
          "label": "GameDemo(.exe)",
          "value": 4
        }
      ],
      "default": 0
    }
  ],
  "caption": {
    "$switch": "stage",
    "cases": {
      "0": "Sources and dependencies are loaded.",
      "1": "Syntax, types and safety rules are checked.",
      "2": "The program is lowered to LLVM IR and machine code.",
      "3": "The linker combines required machine modules.",
      "4": "The executable is ready."
    }
  },
  "body": {
    "kind": "column",
    "gap": 52,
    "children": [
      {
        "kind": "node",
        "id": "stage0",
        "title": "Main.cvl + Score.cvl",
        "width": 380,
        "tone": {
          "$switch": "stage",
          "cases": {
            "0": "owner",
            "1": "success",
            "2": "success",
            "3": "success",
            "4": "success"
          }
        },
        "text": "and dependencies"
      },
      {
        "kind": "node",
        "id": "stage1",
        "title": "Parsing and semantic analysis",
        "width": 380,
        "tone": {
          "$switch": "stage",
          "cases": {
            "0": "neutral",
            "1": "owner",
            "2": "success",
            "3": "success",
            "4": "success"
          }
        }
      },
      {
        "kind": "node",
        "id": "stage2",
        "title": "LLVM IR and code generation",
        "width": 380,
        "tone": {
          "$switch": "stage",
          "cases": {
            "0": "neutral",
            "1": "neutral",
            "2": "owner",
            "3": "success",
            "4": "success"
          }
        }
      },
      {
        "kind": "node",
        "id": "stage3",
        "title": "Native linking",
        "width": 380,
        "tone": {
          "$switch": "stage",
          "cases": {
            "0": "neutral",
            "1": "neutral",
            "2": "neutral",
            "3": "owner",
            "4": "success"
          }
        }
      },
      {
        "kind": "node",
        "id": "stage4",
        "title": "GameDemo(.exe)",
        "width": 380,
        "tone": {
          "$switch": "stage",
          "cases": {
            "0": "neutral",
            "1": "neutral",
            "2": "neutral",
            "3": "neutral",
            "4": "owner"
          }
        }
      }
    ]
  },
  "edges": [
    {
      "from": "stage0",
      "to": "stage1",
      "fromSide": "bottom",
      "toSide": "top"
    },
    {
      "from": "stage1",
      "to": "stage2",
      "fromSide": "bottom",
      "toSide": "top"
    },
    {
      "from": "stage2",
      "to": "stage3",
      "fromSide": "bottom",
      "toSide": "top"
    },
    {
      "from": "stage3",
      "to": "stage4",
      "fromSide": "bottom",
      "toSide": "top"
    }
  ]
}
```

The diagram shows the program transformation stages. These are not processes the application must perform each time it runs: a successful build already produces a ready executable.

For an ordinary project on Windows, the result structure looks like this (main artifacts shown):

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
        },
        {
          "kind": "group",
          "id": "entry4",
          "title": "bin/",
          "children": [
            {
              "kind": "group",
              "id": "entry5",
              "title": "Debug/",
              "children": [
                {
                  "kind": "node",
                  "id": "entry6",
                  "title": "GameDemo.exe",
                  "width": 180,
                  "tone": "read",
                  "description": "GameDemo/bin/Debug/GameDemo.exe"
                }
              ],
              "gap": 10
            }
          ],
          "gap": 10
        },
        {
          "kind": "group",
          "id": "entry7",
          "title": "obj/",
          "children": [
            {
              "kind": "group",
              "id": "entry8",
              "title": "Debug/",
              "children": [
                {
                  "kind": "node",
                  "id": "entry9",
                  "title": "GameDemo.ll",
                  "width": 180,
                  "tone": "read",
                  "description": "GameDemo/obj/Debug/GameDemo.ll"
                }
              ],
              "gap": 10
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

`bin` contains final outputs, while `obj` contains intermediate files and build state. The precise intermediate artifacts depend on compilation mode and stages; the tree is not exhaustive.

On Linux and macOS, an ordinary executable does not have the `.exe` suffix.

### Running the built program

In PowerShell:

```powershell
.\GameDemo\bin\Debug\GameDemo.exe
```

On Linux and macOS:

```bash
./GameDemo/bin/Debug/GameDemo
```

```output
Score: 400
```

These commands run an already built file. If `Score.cvl` changes after building, the existing executable's behavior does not change until it is rebuilt.

## Building and running in one command

During development it is usually more convenient to use:

```bash
cvolo run GameDemo
```

`run` compiles and executes the resulting program. This is suitable for quickly checking behavior after changing sources.

In the current version, ordinary `run` hides compiler warnings by default. To display them, use:

```bash
cvolo run GameDemo --warn
```

`--verbose` also enables warnings and adds technical progress messages. Hiding a warning in output does not disable language rules. Compilation errors still prevent a successful build.

## Configurations and optimization

Cvolo supports two build configurations, `Debug` and `Release`, with `Debug` as the default. The configuration participates in selecting output directories and build state.

```bash
cvolo build GameDemo --configuration Release
```

The final file is now in `GameDemo/bin/Release`. Optimization is selected separately through `--optimize` (`-O`). For example:

```bash
cvolo build GameDemo --configuration Release --optimize O3
```

| Level | Purpose |
| --- | --- |
| `O0` | Without the ordinary LLVM optimizations of this level |
| `O1` | Moderate optimization |
| `O2` | More extensive optimization |
| `O3` | More aggressive optimization |
| `Os` | Optimization accounting for code size |
| `Oz` | Stronger emphasis on reducing code size |

The current CLI uses `Os` for ordinary builds without an explicit optimization level. Thus `Debug` does not itself imply `O0`, and `Release` does not imply `O3`.

Higher optimization does not guarantee faster execution for every program. It may increase code size and compilation time; actual effects depend on the algorithm and platform. Compare measurements under representative workloads.

## Debug information

**Development branch only (`develop/0.0.21`, revision `243d157`):** `--debug` and `-g` emit debug metadata. These options are absent from release `v0.0.21-alpha`. In a development-branch build, use:

```bash
cvolo build GameDemo --debug
```

This mode implies the `Debug` configuration and `O0`. Combining `--debug` with `Release` or an explicit optimization level other than `O0` is rejected.

The development implementation covers function and source-line information. Full inspection of local variables and all types is not yet implemented. The presence of PDB or DWARF does not mean a debugger can display every Cvolo value.

Debug information helps investigate the program rather than changing its logic. If calculation results differ between ordinary and debug builds, examine the code and report a possible compiler issue.

## Intermediate representation

LLVM IR is useful for studying code generation, for example checking inlining attributes from Chapter 10. To obtain textual IR without native linking, use:

```bash
cvolo build GameDemo --llvm
```

To print IR directly to the terminal:

```bash
cvolo build GameDemo --llvm --emit-ir
```

LLVM IR is neither Cvolo source nor a ready executable. It represents the transformed program: operations, types, control flow, and calls in LLVM's intermediate language.

`--emit-lowered` prints the lowered Cvolo source representation. These modes are useful for inspecting compiler transformations, but they do not replace an ordinary application build.

## Rebuilding

During an ordinary project build, the compiler accounts for sources, dependencies, and build parameters. If required artifacts exist and inputs have not changed, it may report `Up-to-date` instead of rebuilding everything.

Changing a library source used through `ProjectReference` may also require a rebuild. [Section 13.5, "Libraries and Dependencies"](13-5-libraries-and-dependencies.md) examines the reference graph.

Use `cvolo build GameDemo --verbose` to display build information. IR and lowered-source output modes should not be treated as ordinary incremental builds.

## Cleaning outputs

To remove generated files and rebuild:

```bash
cvolo clean GameDemo --configuration Debug
cvolo build GameDemo
```

`clean` with a configuration removes its outputs from `bin` and `obj`. Without `--configuration`, it cleans every project configuration:

```bash
cvolo clean GameDemo
```

Ordinary cleaning does not delete sources or clear the global package cache. However, do not keep manually created important files in `bin` and `obj`, which are intended for generated content.

## Commands in automated builds

For a project without packages, a minimal CI sequence looks like this:

```bash
cvolo check GameDemo
cvolo build GameDemo --configuration Release
```

If application behavior must be checked, separately run the built file and verify its result. Successful compilation and linking do not replace application logic tests. Projects with packages additionally require dependency restoration, covered in Section 13.6.

## What's next

[Section 13.5, "Libraries and Dependencies"](13-5-libraries-and-dependencies.md) moves scoring into a separate project so several applications can use it.
