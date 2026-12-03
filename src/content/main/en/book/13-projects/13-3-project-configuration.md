# 13.3 Project Configuration

In [Section 13.2, "Creating a Project"](13-2-creating-projects.md), we created `GameDemo`. Its sources define the scoring algorithm, while `GameDemo.cvlproj` defines the build parameters.

This separation allows compilation settings and dependencies to change without modifying application code. For example, an executable can be renamed without changing the namespace, `main` function, or project directory.

## The `.cvlproj` format

A project file is an XML document. The initial application configuration is:

```xml
<Project Sdk="Cvolo.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <AssemblyName>GameDemo</AssemblyName>
  </PropertyGroup>
</Project>
```

The root `Project` element contains project settings. `PropertyGroup` specifies individual properties, while `ItemGroup` can declare dependencies.

The format resembles .NET projects but is processed by Cvolo tools. Similar XML does not imply that Cvolo supports all MSBuild capabilities: imported targets, arbitrary tasks, conditions, and property substitutions must not be used without confirming support in the relevant compiler version.

Use ordinary XML without XML namespaces and put the main properties in one `PropertyGroup`, as expected by the current loader.

## Build output type

`OutputType` specifies the project's purpose.

```xml
<OutputType>Exe</OutputType>
```

This is an executable application with an entry point. It may use other projects and packages, but its main output is a native executable.

A library uses a different value:

```xml
<OutputType>Library</OutputType>
```

A library does not need an application entry point. It provides types and functions to consumer code.

If a library has a package identifier and version, ordinary `build` creates a `.cvlib` for the current platform. A library without package identity uses the ordinary library compilation path. [Section 13.5, "Libraries and Dependencies"](13-5-libraries-and-dependencies.md) covers project references, while Section 13.6 prepares packages for distribution.

## Output filename

`AssemblyName` defines the output name, not the namespace.

```xml
<AssemblyName>ScoreCalculator</AssemblyName>
```

Setting this value in `GameDemo` and building with the default configuration produces `ScoreCalculator.exe` on Windows and `ScoreCalculator` on Unix-like systems. The project directory and `GameDemo.cvlproj` filename remain unchanged.

If `AssemblyName` is absent, the loader uses the project filename without its extension. Specify a filename, not a path or platform-specific executable suffix.

For the remaining examples, retain the original value `GameDemo`.

## Optional-type configuration

[Section 7.1, "Optional Values"](../07-errors/7-1-option.md) used `int?` as shorthand for `Option<int>`. This form is enabled by default.

To require only the full form, specify:

```xml
<StrictOption>true</StrictOption>
```

This rule affects permissible source syntax. For example, the following fragment is rejected when the mode is enabled:

```cvolo
int? coordinate = 10;
```

Write the complete type instead:

```cvolo
Option<int> coordinate = 10;
```

`Option<T>` itself is not disabled, and the semantics of present and absent values remain unchanged. Only the shorthand syntax becomes unavailable.

For a one-off check, use `cvolo check GameDemo --strict-option`. A project property is convenient because the rule applies whenever the manifest is used, independently of whether the developer remembers the corresponding command-line option.

## Compiling without System

By default, the compiler can include both SDK layers, Base and System. Base provides fundamental language constructs, while System contains operations for a supported runtime environment.

For low-level projects, use:

```xml
<Freestanding>true</Freestanding>
```

In this mode, Base is permitted but System dependencies are rejected. For example, `GameDemo` uses `Console.WriteLine` and therefore does not conform to this mode.

To check a minimal program without System, create a separate `Minimal` directory with `Main.cvl`:

```cvolo
int main()
{
    return 0;
}
```

Check the code with:

```bash
cvolo check Minimal --freestanding
```

`Freestanding` does not automatically produce a bootloader, operating system, or entirely platform-independent executable. It restricts SDK usage. Entry-point, linking, and external-function requirements depend on the task and target platform.

Do not enable this mode for `GameDemo`: the application needs System to display the result.

## Package identity

A normal application created with `new` needs only the basic settings. Package management uses additional properties:

```xml
<PackageId>GameDemo</PackageId>
<Version>1.0.0</Version>
```

`PackageId` identifies the project in the package system; `Version` specifies its version. The package name and `AssemblyName` need not match: one identifies a dependency, the other names the build output.

The version must conform to the supported Semantic Versioning format. For example, `1.2.3` specifies major = 1, minor = 2, and patch = 3. This is the project's version, not the language or compiler version.

### Package target platforms

To distribute one library on several platforms, specify a list of targets:

```xml
<TargetFrameworks>win-x64;linux-x64;linux-arm64;osx-arm64</TargetFrameworks>
```

Despite the property name, these are native compilation targets, not .NET versions. Values are separated by semicolons.

The property is used when packing with `--amalgamate`. An ordinary application build does not automatically create four executables merely because the manifest contains this property.

## Dependencies and item groups

Unlike individual properties, project and package references form collections of items.

For example, to reference an adjacent project:

```xml
<ItemGroup>
  <ProjectReference Include="../GameRules/GameRules.cvlproj" />
</ItemGroup>
```

The path is relative to the `.cvlproj` directory. Here `GameRules` is located beside `GameDemo`.

A published package version uses a different notation:

```xml
<ItemGroup>
  <PackageReference Include="GameRules" Version="1.0.0" />
</ItemGroup>
```

Here `Include` denotes a package identifier rather than a path to a file. Do not combine these mechanisms for the same set of declarations. Sections 13.5 and 13.6 contain practical examples of both.

## Project settings and command options

Not every CLI option is a `.cvlproj` property. For example, `Debug` or `Release` is selected with `--configuration`, and optimization level with `--optimize` (`-O`). Do not automatically transfer CLI option names into XML.

| Task | Supported mechanism |
| --- | --- |
| Output name | `AssemblyName` |
| Project type | `OutputType` |
| Disallow `T?` shorthand | `StrictOption`, `--strict-option` |
| Compile without System | `Freestanding`, `--freestanding` |
| Package identity | `PackageId` and `Version` |
| Local package source | `LocalFeed` |
| Multi-target packaging | `TargetFrameworks` and `pack --amalgamate` |
| Build configuration and optimization | CLI options |

## What's next

[Section 13.4, "Building and Running"](13-4-build-and-run.md) examines how the compiler uses project settings, where artifacts are stored, and the differences between source checking, LLVM IR generation, and native builds.
