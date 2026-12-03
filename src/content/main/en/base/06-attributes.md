# 6. Built-in Attributes

Base built-in attributes describe additional declaration contracts: participation in error handling, safety requirements, type representation, diagnostics, and native interoperability.

Their declarations are located in `libraries/Base/Attributes`. Like other Base declarations, they are available without `using System;`. Their special behavior is implemented by the compiler, not by user code inside these structures.

## Attribute List

| Attribute | Purpose |
| --- | --- |
| `[Error]` | Identifies an error type. |
| `[Result]` | Result union contract. |
| `[Flags]` | Bit flags enum. |
| `[NonExhaustive]` | Extensible set of variants. |
| `[StrictMutability]` | Explicit mutability contract for struct methods. |
| `[UnsafeBody]` | Unsafe context inside a declaration body. |
| `[NoAlias]` | Additional promise about the absence of conflicting memory access. |
| `[SequentialLayout]` | Struct fields in declaration order. |
| `[MustUse]` | Diagnoses discarded results. |
| `[SuppressWarning]` | Suppresses a specified warning. |
| `[Inline]` | Inlining directive. |
| `[NeverInline]` | Prohibits inlining. |
| `[Intrinsic]` | Associates a compiler-known operation. |
| `[LibraryImport]` | Native library for external declarations. |
| `[ImportName]` | External name of an imported symbol. |
| `[ExposeName]` | Name of an exported symbol. |

In the source, full names end in `Attribute`, for example `MustUseAttribute`. Attribute syntax uses the short name `[MustUse]`.

Do not treat attributes as metadata automatically retained for inspection through `Type`. The compiler processes the corresponding contracts during analysis and code generation.

## Errors and Results

### `Error`

Marks a type representing an error for language result-handling mechanisms.

```cvolo
[Error]
enum ReadError
{
    Unavailable,
    InvalidFormat
}
```

The attribute does not turn an instance into an exception. An error value follows ordinary type rules, for example when stored in the `Err` variant of a result union.

### `Result`

Identifies a union shape suitable for language-level result handling:

```cvolo
[Result]
union ReadResult
{
    int Ok;
    ReadError Err;
}
```

Exactly two variants named `Ok` and `Err` are required. `Ok` may be `void`, whereas `Err` must carry data. Canonical `Result<T, E>` uses this attribute.

See [`Result<T, E>`](03-result.md) and [Chapter 7 of the Book](../book/07-errors/index.md).

## Enums and API Evolution

### `Flags`

Marks an enum whose values are intended for bitwise combinations. Independent flags should have non-overlapping bit masks:

```cvolo
[Flags]
enum Access
{
    None = 0,
    Read = 1,
    Write = 2,
    Execute = 4
}
```

Combining `Read` and `Write` represents both permissions. Unlike an ordinary enum, every possible combination need not be declared as a separate named variant. A fallback branch is recommended when using `switch`.

### `NonExhaustive`

Indicates that the set of variants is not final. In particular, code outside the declaring file must include a fallback when matching an annotated enum, even if it lists all currently known variants.

```cvolo
[NonExhaustive]
public enum JobState
{
    Queued,
    Running,
    Completed
}
```

This marking allows new variants to be added as an API evolves. It does not make every source type change automatically compatible with previously compiled programs.

Examples of exhaustive `switch` are given in [4.2, Enums](../book/04-types/4-2-enum.md).

## Mutability and Safety

### `StrictMutability`

By default, the compiler determines whether a method needs mutable access to the instance. Applying `[StrictMutability]` to a struct requires instance methods to declare their receiver access explicitly.

```cvolo
[StrictMutability]
struct Counter
{
    int Value;
}

extension Counter
{
    int Get(ref this)
    {
        return Value;
    }

    void Increment(refvar this)
    {
        Value += 1;
    }
}
```

`Get` obtains read-only access, while `Increment` obtains mutable access. Calls retain their ordinary syntax: `counter.Get()` and `counter.Increment()`.

Constructors and destructors do not require explicit `this` markers. For ordinary types without `[StrictMutability]`, methods may omit these markers. Use the attribute when the API author must state the contract explicitly.

### `UnsafeBody`

Provides an unsafe context inside the annotated declaration body. Unlike the `unsafe` modifier, it does not by itself make an ordinary function unsafe to call:

```cvolo
[UnsafeBody]
int ReadLocal(int value)
{
    int* address = &value;
    return *address;
}
```

This example demonstrates only the contract distinction: application code could simply return `value` directly. The developer is responsible for the correctness of all operations within the annotated body. If no unsafe facilities are used, the compiler may report `CVL1001`.

### `NoAlias`

This attribute makes a promise to the optimizer about the absence of conflicting memory accesses. It does not verify that promise at runtime.

An explicit contract for a mutable reference parameter:

```cvolo
unsafe void SetValue([NoAlias] refvar int target)
{
    target = 17;
}
```

The attribute is supported in specifically permitted contexts, such as a reference parameter of an unsafe function. An ordinary safe function without an appropriate context must not arbitrarily add such a promise.

Even a function with a single reference parameter can alias global or previously retained addresses. Therefore, calls to functions with an explicit `NoAlias` contract are forbidden from ordinary safe contexts (`CVL1014`). This also applies to certain `unbound` or `[UnsafeBody]` functions, even though their ordinary counterparts may be called from safe code.

Violating the promise can cause undefined behavior in optimized programs. Do not use `[NoAlias]` to bypass borrowing checks. If ordinary `ref` and `refvar` rules suffice, prefer them.

See [4.7, Extension Blocks](../book/04-types/4-7-extension-blocks.md), [4.11, Borrowing and Lifetimes](../book/04-types/4-11-borrowing.md), and [11.1, Safe and Unsafe Code](../book/11-low-level/11-1-unsafe.md).

## Data Representation

### `SequentialLayout`

Preserves struct field declaration order with natural alignment.

```cvolo
[SequentialLayout]
struct NativeHeader
{
    byte Kind;
    int Length;
}
```

The attribute disables automatic field layout optimization for the annotated type, including its closed generic specializations. It neither disables alignment nor specifies packed storage without padding.

For example, on a target where `int` has four-byte alignment, three padding bytes may follow `Kind`. Check size and offsets with `sizeof`, `alignof`, and `offsetof`.

For passing a structure by value across a native boundary, `[SequentialLayout]` is necessary but not sufficient: the compiler additionally checks field eligibility and supported ABI forms.

See [12.3, Transferring Data Between Cvolo and C](../book/12-ffi/12-3-native-data.md).

## Diagnostic Control

### `MustUse`

Marks a return value as important to the caller. For example, a function that computes the next index does not modify the passed index itself:

```cvolo
[MustUse]
int NextIndex(int index)
{
    return index + 1;
}
```

```cvolo
NextIndex(5); // Warning CVL1013: result discarded.
```

Proper use retains the result:

```cvolo
val next = NextIndex(5);
```

Intentional discard can be indicated explicitly using `_ = NextIndex(5);`. The attribute can also be applied to the result type. Its purpose is to indicate the importance of the result at the call site, not to guarantee that a retained value will later participate in a computation.

### `SuppressWarning`

Suppresses a specific warning within the corresponding declaration:

```cvolo
struct Counter
{
    int Value;
}

extension Counter
{
    [SuppressWarning("CVL1011")]
    void Increment()
    {
        Value += 1;
    }
}
```

Here the method uses automatic mutability inference. The attribute suppresses the warning about automatically selecting mutable access but does not disable the analysis itself.

Do not suppress warnings instead of addressing their causes when they indicate an actual API design error. The attribute does not suppress arbitrary compilation errors.

## Optimization and Built-in Operations

### `Inline` and `NeverInline`

```cvolo
[Inline]
int ClampToZero(int value)
{
    if (value < 0)
    {
        return 0;
    }

    return value;
}
```

`Inline` expresses the intent to inline the function. `NeverInline` specifies the opposite requirement. They should not be applied to the same declaration: the compiler checks for conflicts.

These attributes concern code generation and optimization. They do not change argument-passing rules or computation results. Even with `Inline`, a particular machine-code sequence should not be described as universally guaranteed without checking the selected configuration and target.

### `Intrinsic`

Associates a function declaration with a compiler-known operation by name, for example `[Intrinsic("abs")]`.

This is not a way to define custom machine instructions by arbitrary string names. The compiler must support the corresponding operation and signature. Such declarations are primarily intended for the SDK and low-level libraries.

## Native Interoperability

### `LibraryImport` and `ImportName`

`LibraryImport` associates an external declaration block with a logical native library name. `ImportName` specifies the external name of an individual symbol:

```cvolo
[LibraryImport("native")]
extern "C"
{
    [ImportName("native_version")]
    int GetVersion();
}
```

This declaration assumes that a library with the corresponding symbol is available at link time. It neither implements `GetVersion` nor dynamically loads a file on every call.

Native library paths can be specified for the target platform in project configuration. The SDK also provides `win:`, `linux:`, and `mac:` arguments for `LibraryImport` blocks.

### `ExposeName`

Specifies the symbol name available to native callers:

```cvolo
expose extern "C"
{
    [ExposeName("packet_version")]
    public int GetVersion()
    {
        return 1;
    }
}
```

External code refers to `packet_version`, while Cvolo source uses `GetVersion`. Full interoperability also requires agreeing on calling convention, data types, and how the library is linked.

See [12.1, External Functions](../book/12-ffi/12-1-extern-functions.md), [12.5, Exporting Functions](../book/12-ffi/12-5-export-functions.md), and [12.6, Linking Native Libraries](../book/12-ffi/12-6-native-libraries.md).

## Choosing an Attribute

Attributes should reflect the requirements of a particular declaration. Everyday code does not need to mark every method `Inline`, every structure `SequentialLayout`, or every mutating operation `StrictMutability`.

Use attributes where they express a necessary contract, not as decoration. General syntax is covered in [4.15, Attributes](../book/04-types/4-15-attributes.md).
