# 1. Language Foundation (Base)

Base is the mandatory minimal layer of the Cvolo SDK. It contains declarations of types, contracts, and built-in operations on which the language itself relies. Unlike the System standard library, Base is not intended to provide application-level operating system facilities.

For example, optional values and error handling are part of the language model. The compiler uses the Base declarations of `Option<T>` and `Result<T, E>` to represent them. There is no need to define these types yourself or install a third-party package.

## Contents of Base

| Declaration | Purpose |
| --- | --- |
| [`Option<T>`](02-option.md) | A value that may be absent. |
| [`Result<T, E>`](03-result.md) | The success or failure of an operation. |
| [`Type`](05-type.md) | Type information obtained with `typeof`. |
| [Built-in attributes](06-attributes.md) | Contracts and instructions for the compiler. |
| [`Formatter`, `IFormattable`, `IStringable`](07-formatting.md) | Common formatting contracts. |
| [`Layout`, `Allocator`](08-memory.md) | Memory requirements and the allocation contract. |
| [`sizeof<T>()`, `alignof<T>()`, `offsetof<T>()`](09-layout-operators.md) | Queries about the memory representation of a type. |

The [`default`](04-default.md) operator belongs to the language itself rather than to Base functions. It is covered here because its semantics are associated with the canonical `Option<T>`, among other things.

The SDK source organizes these declarations as follows:

```text
libraries/
├── Base/
│   ├── Attributes/
│   ├── Builtins/
│   │   └── CompileTime.cvl
│   ├── Memory/
│   │   ├── Allocator.cvl
│   │   └── Layout.cvl
│   ├── Formatting.cvl
│   ├── Option.cvl
│   ├── Result.cvl
│   └── Type.cvl
└── System/
```

The physical division into files and directories helps organize the SDK. It does not mean that source code needs to refer to namespaces such as `Base.Memory` or `Base.Attributes`.

## Including Base

The compiler automatically includes Base source declarations when resolving the SDK. These declarations do not belong to a `Base` namespace, so `using Base;` is unnecessary.

Consider a small program that determines the number of available connection attempts. If the setting is absent, the function returns `None`:

```cvolo
int? GetRetryLimit(bool configured)
{
    if (configured)
    {
        return 3;
    }

    return Option.None;
}

int main()
{
    val limit = GetRetryLimit(true);

    if (limit is Some count)
    {
        return count == 3 ? 0 : 1;
    }

    return 1;
}
```

The program does not import System. Nevertheless, `Option<int>`, its abbreviated form `int?`, and `Option.None` are available to the compiler. The program checks the result through its exit code: `0` means success.

Unlike a user-defined union, the declaration of `Option<T>` is already supplied by the SDK. The compiler provides the abbreviated syntax and automatic construction of the `Some` variant.

## Base and System

The two layers differ both in their declarations and in how they are resolved.

| Property | Base | System |
| --- | --- | --- |
| Inclusion | Automatic | Based on referenced namespaces and dependencies |
| Namespace | Global namespace | `System` and related namespaces |
| Purpose | Fundamental language types and contracts | Application and system APIs |
| Available with `--freestanding` | Yes | No |

For example, `Formatter` is defined in Base, but writing text to the console belongs to System. This allows a value's formatting to be defined independently of a particular output device.

`using System;` is not required to use `Type`, `Layout`, or `[MustUse]`. It is required in examples that use System facilities such as `Console.WriteLine`.

## Building without System

The `--freestanding` option disables System resolution. Base sources remain available.

```bash
cvolo build Main.cvl --freestanding
```

This assumes that `Main.cvl` contains the preceding example. There is no need to remove `Option<T>` or replace it with a raw pointer for this build.

Adding `using System;` and a call to `Console.WriteLine` would introduce a dependency incompatible with `--freestanding`. The compiler rejects references to System in this mode.

> **Important:** Having no System dependency does not automatically make a program suitable for execution without an operating system or runtime environment. Entry point, linking, target platform, and memory operation requirements are separate. `--freestanding` primarily defines the SDK resolution boundary.

## Ordinary Declarations and Built-in Semantics

Base is not composed exclusively of built-in types. For example, `Layout` is declared as a structure with two fields and a factory method. `Option<T>` and `Result<T, E>` are declared using `union`, and `IFormattable` uses `interface`.

Some declarations nevertheless have special meaning to the compiler. In particular:

- `Option<T>` is used when expanding abbreviated optional type syntax;
- `[Result]` identifies a result shape suitable for error-handling constructs;
- `Type` represents information produced by `typeof`;
- memory layout operations are evaluated by the compiler;
- `Formatter.Write` declarations enable call resolution for the special formatting mechanism.

Thus, Base source describes the available entities, but understanding their full behavior requires considering compiler semantics. For example, an empty body of a built-in operation does not imply that the operation does nothing.

## Using This Section

The Book introduces language constructs progressively through practical examples. Base complements it as a reference: it describes precise declarations, value formation rules, restrictions, and their relationship with the compiler.

We begin with [`Option<T>`](02-option.md), which represents the absence of a value without raw null pointers.
