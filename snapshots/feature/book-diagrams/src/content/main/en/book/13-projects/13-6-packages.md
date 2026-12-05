# 13.6 Creating and Using Packages

In [Section 13.5, "Libraries and Dependencies"](13-5-libraries-and-dependencies.md), `GameDemo` obtained scoring rules directly from the adjacent `GameRules` project. That arrangement requires the library's source project to be present in the application's workspace.

To distribute a library independently of its source project, Cvolo uses packages with the `.cvlib` extension. A package has an identifier, version, API metadata, and contents for supported target platforms. The consumer project declares which package version it needs.

The current package manager works with local feeds. This section assumes neither a public Cvolo online registry nor a command for publishing to one.

## Preparing a package

Continue with `GameRules`. Its public function resides in `GameRules/Score.cvl`:

```cvolo
namespace GameRules.Scoring;

public int CalculateScore(int kills, int assists)
{
    return kills * 100 + assists * 50;
}
```

`GameRules.cvlproj` must contain package identity:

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

When packing, the compiler uses `PackageId` and `Version` as the distributed library's identifier and version. If these properties are missing or the version has an unsupported format, packing fails.

Create a local package directory beside both projects. From `Workspace`, execute:

```bash
mkdir Feed
cvolo pack GameRules --output Feed/GameRules.1.0.0.cvlib
```

The workspace now contains:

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
        },
        {
          "kind": "group",
          "id": "entry7",
          "title": "Feed/",
          "children": [
            {
              "kind": "node",
              "id": "entry8",
              "title": "GameRules.1.0.0.cvlib",
              "width": 219,
              "tone": "read",
              "description": "Workspace/Feed/GameRules.1.0.0.cvlib"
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

`pack` compiles the project and creates a package container. The default target is the platform of the computer running the packaging process.

Without `--output` (`-o`), the package is saved at `<project directory>/bin/<PackageId>.cvlib`. Here the output path is specified explicitly so the package immediately appears in the local feed. `GameRules.1.0.0.cvlib` is a useful filename convention for storing several versions; package identity comes from its metadata rather than its filename.

## What does a `.cvlib` contain?

A package is not simply a renamed source archive or native dynamic library. Its format carries information needed by the compiler when consuming a library.

Depending on packaging mode, it may contain project and dependency metadata, public API descriptions, target-specific data, type layout information, compiled code, and a source buffer.

This lets the compiler check usage of library types and functions, account for target characteristics, and link implementation into the program. Generic declarations may require additional information for specialization in the consuming project.

Do not treat `.cvlib` as a universal native library format loadable by the operating system in place of `.dll` or `.so`. It is processed by Cvolo tools.

## Local package feed

A local feed is a directory where the package manager searches for available `.cvlib` files. Our example uses `Feed`.

Move to the application. Replace `GameDemo/GameDemo.cvlproj` with the following initial manifest without the project reference:

```xml
<Project Sdk="Cvolo.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <AssemblyName>GameDemo</AssemblyName>
    <PackageId>GameDemo</PackageId>
    <Version>1.0.0</Version>
    <LocalFeed>../Feed</LocalFeed>
  </PropertyGroup>
</Project>
```

`LocalFeed` specifies the feed path relative to the project directory. The package manager also requires the application project's own identifier and version, even if it is not intended for package distribution.

If the feed directory has no `index.json`, the current implementation reads metadata directly from its `.cvlib` files. For this example, placing the package in `Feed` is enough; no manual index is necessary.

If the feed already uses an `index.json` of format `cvolo.feed.v1`, the manager reads its listed entries and checks that identifiers, versions, and hashes match archive contents. Simply copying another file into such a directory may be insufficient: update the index.

## Adding a dependency

Package-manager commands that modify dependencies operate relative to the current directory. Enter the application directory and add the package:

```bash
cd GameDemo
cvolo pkg add GameRules --version 1.0.0
```

The manager writes a package reference into the manifest, resolves dependencies, creates a lock file, and installs required packages into the local cache.

After a successful command, `GameDemo.cvlproj` contains the group:

```xml
<ItemGroup>
  <PackageReference Include="GameRules" Version="1.0.0" />
</ItemGroup>
```

The same reference can be added manually followed by `cvolo restore`. If `pkg add` fails during resolution or installation, inspect the manifest: the current CLI writes the reference before resolving dependencies. Unlike `ProjectReference`, no library project path is specified here.

`Main.cvl` does not need to change:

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

Execute from `GameDemo`:

```bash
cvolo run .
```

```output
Score: 400
```

The application uses the same public API. Since the project reference has been removed, the build should no longer depend on the `GameRules` source project. The library is obtained through the package system.

## Dependency versions

A package reference can request an exact version or a range of acceptable versions.

| Expression | Permitted versions (ordinary release versions) |
| --- | --- |
| `1.0.0` | Only `1.0.0` |
| `1.*` | Versions with major = 1 |
| `1.2.*` | Versions with major = 1 and minor = 2 |
| `^1.2.3` | From `1.2.3` inclusive to `2.0.0` exclusive |
| `~1.2.3` | From `1.2.3` inclusive to `1.3.0` exclusive |
| `*` | No major or minor restriction |

In the current resolver, `^` sets the upper bound to the next major version even for `0.x`. Do not automatically transfer other package managers' rules to Cvolo.

During dependency resolution, the manager selects the highest compatible version from available local feeds. If dependencies require incompatible versions of the same package, resolution fails. The current implementation does not guarantee searching every possible combination with backtracking to earlier candidates.

An exact version is convenient when first using a library. A range is useful if updates within particular bounds are deliberately allowed.

## Direct and transitive dependencies

If `GameDemo` declares `GameRules` directly, that is a direct dependency. If `GameRules` later depends on `GameMath`, `GameMath` becomes a transitive dependency of the application:

```diagram
{
  "title": "Direct and transitive dependencies",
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
          "label": "GameRules 1.0.0",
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
  "caption": "GameMath is a transitive dependency of GameDemo; arrows point to dependencies.",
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
        "title": "GameRules 1.0.0",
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

The library's dependency information is included in its package metadata. The manager considers it when constructing the graph even if `GameDemo` has no separate direct `GameMath` reference.

Inspect resolved direct and transitive dependencies from the application directory:

```bash
cvolo pkg list
```

The command reads a consistent `cvolo.lock.json`. It is not an Internet package search command.

## Lock file and restoration

`PackageReference` describes acceptable versions. A reproducible build also needs to know which concrete version was selected and which data was obtained.

The manager stores this information in `cvolo.lock.json` beside the project file. The current format contains:

- Lock format version.
- Package sources used.
- Resolved versions of each package.
- Content hash (`blake3:...`).
- Dependencies of each package.

For example, `GameRules` has a lock entry with `resolved` equal to `1.0.0`, the archive's actual `contentHash`, and an empty `dependencies` object if the library uses no other packages.

Do not manually write arbitrary `contentHash` values. The hash is computed from the actual package file and checked during restoration and cache usage.

Restore from the consuming project's directory:

```bash
cvolo restore
```

If an existing lock file is consistent with the manifest, the manager uses the pinned graph. If the file is absent or no longer matches dependency declarations, the manager resolves versions again and updates the lock.

`build` and `run` automatically restore packages for ordinary projects containing `PackageReference`. For example, when building an application on a new machine, individual archives do not need to be installed manually each time.

In CI, restoration and building can be separated:

```bash
cvolo restore
cvolo build . --configuration Release --no-restore
```

`--no-restore` does not disable dependency correctness checks. It prevents automatic restoration before building, so a consistent lock file and cache must already exist.

> **Important:** The current lock file stores sources as local `file://` paths, including absolute paths after resolution. When moving the project to another computer, verify that the sources are accessible. A lock file alone contains neither the archives nor access to files on another computer.

## Local cache

Installed packages are stored separately from the application project. By default, the cache root is the user's `.cvolo` directory.

For example, our package uses:

```text
~/.cvolo/pkg/gamerules/1.0.0/
```

Installation checks the container, metadata, and applicable trusted-key policy. The manager prepares the package for the current target using the appropriate container slice or a supported source-based restoration mechanism, where possible.

An installed package can be used by several projects. It does not need to be manually copied into each `bin` directory.

An individual archive can be installed with:

```bash
cvolo pkg install ../Feed/GameRules.1.0.0.cvlib
```

This installs the file in the cache but does not add a `PackageReference` to the application's manifest. For ordinary dependency addition, prefer `pkg add` with a configured feed.

`cvolo pkg install` without a path installs dependencies from an existing consistent lock file. If no lock file exists, use `restore`.

To inspect the cache:

```bash
cvolo pkg cache list
```

Do not manually edit installed `.cvlib` files or cache metadata: identity or hash mismatches prevent normal package usage.

## Updating the library

Suppose the library gains a new rule: assists now grant 75 points. Change the `CalculateScore` implementation in `GameRules`, then increase the package version:

```xml
<Version>1.1.0</Version>
```

From `GameDemo`, return to `Workspace` and package the new version:

```bash
cd ..
cvolo pack GameRules --output Feed/GameRules.1.1.0.cvlib
```

The local feed now contains both versions. Do not overwrite the old archive with different contents under the same `PackageId` and `Version`: clients with existing lock files or cached packages can detect a hash mismatch.

To explicitly update the application to the new version, execute:

```bash
cd GameDemo
cvolo pkg add GameRules --version 1.1.0
cvolo run .
```

```output
Score: 450
```

`pkg add` updates an existing reference with the same identifier. `Main.cvl` stays unchanged.

To permit updates within a major version rather than pinning an exact version, specify `--version "1.*"`. `cvolo pkg update` resolves dependencies again according to the declared constraints and updates the lock file. The current CLI also accepts an identifier of a direct dependency, but the implementation still resolves the graph again; do not rely on strictly isolated updates of a single package.

To remove the dependency, use `cvolo pkg remove GameRules`. Source code that continues using the library must then be changed or the library connected another way. Removing a reference does not automatically remove every package file from the shared cache.

## Packaging for multiple platforms

The same library API can be used on different architectures. Physical layout of some types and machine code may differ.

To prepare a new package version for several targets, update `Version` and add `TargetFrameworks` to the existing `PropertyGroup` in `GameRules.cvlproj`:

```xml
<Version>1.2.0</Version>
<TargetFrameworks>win-x64;linux-x64;linux-arm64;osx-arm64</TargetFrameworks>
```

From `Workspace`, request packaging for all listed targets:

```bash
cvolo pack GameRules --amalgamate --output Feed/GameRules.1.2.0.cvlib
```

The new version keeps the previously published single-target archives `1.0.0` and `1.1.0` unchanged. Do not distribute different containers with the same identifier and version in one feed.

Use `--target` for individual targets:

```bash
cvolo pack GameRules --target linux-x64 --output GameRules-linux.cvlib
```

The last command demonstrates an alternative single-target packaging mode; do not put that test container in the feed beside a published container with the same version. In this context, `--target` determines the package target triple. Suitable toolchains and native dependencies remain mandatory. A target name neither installs missing system components nor guarantees successful compilation for arbitrary platforms.

`pack` supports `--strip-source`, which removes the source buffer from the distributed container. Use this deliberately: lack of sources can restrict restoration or specialization scenarios that require them. `--system-link` is reserved in the current implementation and does not switch packaging to a separate implemented system-link profile.

## Signing and trust

By default, `pack` signs the container. If no separate key is supplied, the manager uses a local machine Ed25519 key stored in the user's `.cvolo/keys` directory.

To pack with a particular publisher key, use `--sign` with the path to a file containing exactly 32 raw bytes of an Ed25519 private seed. Do not send that file to consumers or put it in a public repository.

A signature associates the container with its signing key. However, a valid signature from an unknown key does not by itself establish that a trusted developer created the package.

Local installation supports a trusted public-key policy in `~/.cvolo/keys/trusted.json`. It contains an array of hexadecimal Ed25519 public keys. When a nonempty list is configured, packages with an unacceptable signature and unsigned packages are rejected.

`--no-sign` creates an unsigned container. Without a configured trusted-key policy, the current manager accepts local unsigned packages with a warning and continues checking container structure and integrity. For library distribution, retain signatures and provide a trusted way to obtain the public key.

## Common problems

| Situation | What to check |
| --- | --- |
| `pkg add` cannot find a package | `LocalFeed`, actual archive, identifier and version |
| Package identity is missing | `PackageId` and `Version` in the project manifest |
| Hash error | Whether the contents of a published version or feed index changed |
| Incompatible dependencies | Direct and transitive version ranges |
| Signature validation error | Archive authenticity and trusted-key configuration |
| Package function cannot be resolved | Successful restoration, declaration visibility, correct namespace |
| Suitable target content is absent | Packaging targets, consumer platform, available restoration mechanism |

Do not try to fix hash mismatches or trust errors by disabling safety checks. First establish the cause and obtain the correct archive from a trusted source.

## Chapter summary

We have followed the path from installing the compiler to using a versioned library in an application. Initially, `GameDemo` contained all game logic. Then `GameRules` became a separate project, and finally the application consumed it through `PackageReference`.

This concludes the main tutorial. Further study of Cvolo may include the Base layer, System standard library, low-level data representation, ABI, and the compiler's internal mechanisms. Consult the relevant documentation according to the needs of your project.
