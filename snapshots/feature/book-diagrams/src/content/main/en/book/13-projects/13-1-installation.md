# 13.1 Installing the Compiler and Development Tools

So far, we have studied individual language features. Developing a complete application also requires tools to check source code, build an executable, and link libraries. This chapter examines them through a small game-logic project.

Cvolo compiles source code directly to machine code. Running a Cvolo program does not require a Cvolo virtual machine. The toolchain that produces an executable, however, consists of several components.

## Build tools

| Component | Purpose |
| --- | --- |
| Cvolo compiler | Parse source code, check types, ownership and borrowing, generate LLVM IR |
| LLVM | Represent and transform the program, generate machine code |
| Clang and system linking tools | Produce the final native file |
| Cvolo SDK | The Base layer and System standard library |
| Editor | Write source code and work with diagnostics |

The compiler itself is written in C# and .NET. This is an implementation detail rather than a requirement for application code. A prebuilt NativeAOT compiler does not require the .NET SDK for ordinary use. Building the compiler from source, however, requires the .NET 10 SDK.

## Choosing a distribution

Prebuilt releases are available in the [Cvolo repository's Releases section](https://github.com/IgorShaposhnikov/Cvolo/releases). This chapter's examples target [0.0.21-alpha](https://github.com/IgorShaposhnikov/Cvolo/releases/tag/v0.0.21-alpha).

Choose an archive matching the operating system and architecture of the computer that will run the compiler itself.

| Platform | Distribution identifier | Format |
| --- | --- | --- |
| Windows, x86-64 | `win-x64` | `.zip` |
| Linux, x86-64 | `linux-x64` | `.tar.gz` |
| Linux, ARM64 | `linux-arm64` | `.tar.gz` |
| macOS, Apple Silicon | `osx-arm64` | `.tar.gz` |

For example, Windows on x86-64 uses `cvolo-compiler-0.0.21-alpha-win-x64.zip`. Other platforms have the corresponding suffix. Separate releases of language-server tools are not compiler distributions.

The distribution's platform identifier does not automatically determine every platform for which an application or package can be built. Target compilation also depends on the available toolchain and libraries.

### Verifying the downloaded archive

The release includes `SHA256SUMS` with archive checksums. Before extraction, calculate the downloaded file's SHA-256 and compare it with the corresponding entry.

In PowerShell:

```powershell
Get-FileHash cvolo-compiler-0.0.21-alpha-win-x64.zip -Algorithm SHA256
```

On Linux:

```bash
sha256sum cvolo-compiler-0.0.21-alpha-linux-x64.tar.gz
```

On macOS, use `shasum -a 256` with the downloaded archive's name for the same purpose.

A matching checksum helps detect corruption or substitution relative to the published list. It does not replace verifying that the list itself comes from a trusted source.

## Installation

Extract the archive into a permanent directory, for example `C:\Tools\Cvolo` on Windows or `$HOME/tools/cvolo` on Linux and macOS. Retain the complete distribution: the compiler needs both the executable and accompanying components, including SDK sources.

The executable is named `Cvolo.exe` on Windows and `Cvolo` on Linux and macOS.

### Windows

Open PowerShell and change to the extracted distribution directory. If the files are directly inside `C:\Tools\Cvolo`, verify that the compiler starts:

```powershell
cd C:\Tools\Cvolo
.\Cvolo.exe --version
```

Add the directory containing `Cvolo.exe` to the user environment variable `Path` to invoke the compiler from any project directory. Open a new terminal after changing the persistent variable.

For the current PowerShell session, the following is sufficient:

```powershell
$env:Path = "C:\Tools\Cvolo;$env:Path"
cvolo --version
```

### Linux and macOS

Run the compiler directly from its extracted directory:

```bash
cd "$HOME/tools/cvolo"
./Cvolo --version
```

To use the short command name `cvolo`, create a symbolic link in the user's command directory:

```bash
mkdir -p "$HOME/.local/bin"
ln -s "$HOME/tools/cvolo/Cvolo" "$HOME/.local/bin/cvolo"
export PATH="$HOME/.local/bin:$PATH"
cvolo --version
```

These commands assume the specified directories match the actual extraction location and that the `cvolo` link does not already exist. If it does, first verify which distribution it points to. For persistent use, add the `PATH` setting to your shell configuration.

The rest of the book uses the `cvolo` command. If it is not on `PATH`, substitute the full path to the executable.

## Checking linking tools

Building a native application requires a working Clang installation and system linking components. The official 0.0.21-alpha release archives do not bundle Clang. Install the appropriate system toolchain. For example, use LLVM on Windows, your distribution's Clang packages on Linux, or the Xcode command-line tools on macOS.

Check system Clang:

```bash
clang --version
```

The presence of this command does not prove all system libraries and the linker are configured. Therefore, verify an actual Cvolo build rather than only checking version output.

## First verification program

Create a separate `CompilerSmoke` directory containing `Main.cvl`:

```cvolo
using System;

int main()
{
    Console.WriteLine("Cvolo is ready");
    return 0;
}
```

From `CompilerSmoke`, execute:

```bash
cvolo check Main.cvl
cvolo run Main.cvl
```

Expected program output:

```output
Cvolo is ready
```

`check` validates the source without producing an executable. `run` additionally builds and runs the program. If the first succeeds but the second fails at linking, investigate the toolchain rather than changing valid source code.

If necessary, use `cvolo build Main.cvl --verbose`: detailed output can help identify the selected linker.

## Base and System

The supplied libraries consist of two layers. Base contains fundamental types and attributes, such as `Option<T>` and `Result<T, E>`. System provides environment-dependent operations, including console input and output.

Base is included automatically by the compiler. System is loaded according to the namespaces used and their dependencies. The program above does not require installing System as a separate package: `using System;` refers to the Cvolo SDK.

Do not copy Base and System source files into each application project. The compiler discovers the SDK tree itself. A local SDK tree found relative to the source files may take precedence over the distributed copy; account for this when experimenting with the language's own sources.

## Building the compiler from source

This is primarily intended for developing Cvolo itself. Use the .NET 10 SDK and compatible native tools.

```bash
git clone --branch develop/0.0.21 https://github.com/IgorShaposhnikov/Cvolo.git
cd Cvolo
dotnet build src/Cvolo.slnx
```

The commands above build the developer solution. To produce a standalone distribution, follow the platform-specific publishing procedure in the repository. When developing locally on platforms other than Windows x64, account for the build RID and native LLVM dependencies.

A development-branch build may differ from a published release even with the same base version number. Pin a specific compiler tag or revision for reproducible work.

## Editor and diagnostics

Cvolo sources are ordinary text files with the `.cvl` extension. A text editor and terminal are sufficient to begin. Language-server tools and editor extensions are installed separately from the compiler; use compatible versions of the relevant extension.

If editor support is unavailable, `check`, `build`, and `run` continue to work independently.

| Symptom | What to check |
| --- | --- |
| `cvolo` command not found | Executable path, `PATH`, and Unix filename case |
| Compiler does not start | Distribution architecture and OS, execution permissions |
| Base or `System` types cannot be resolved | Complete extracted SDK and appropriate `using` directives |
| Checking succeeds but building fails | Clang, linker, system libraries |
| Behavior differs from an example | Compiler version (`cvolo --version`) and project settings |

## What's next

[Section 13.2, "Creating a Project"](13-2-creating-projects.md) moves from a single source file to a project with its own manifest and multiple sources.
