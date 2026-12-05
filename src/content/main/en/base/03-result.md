# 3. `Result<T, E>`

`Result<T, E>` represents one of two outcomes of an operation: success with a result of type `T`, or failure with an error value of type `E`.

Unlike `Option<T>`, this type allows the caller to determine why an operation did not succeed. It belongs to Base and is supported by language error-handling constructs.

## Declaration

The canonical union from Base has the following form:

```cvolo
[Result]
public union Result<T, E>
{
    T Ok;
    E Err;
}
```

| Variant | Payload |
| --- | --- |
| `Ok` | The result of a successful operation. |
| `Err` | A value describing the error. |

`[Result]` is a built-in attribute. It associates the union shape with error handling. The name `Result` is not the only way to declare this contract: a user-defined union of the appropriate shape can also be annotated.

## Creating a Result

For example, validate the size of a data transfer block. The size must be positive and must not exceed a specified limit. Failure reasons are represented by an enum:

```cvolo
[Error]
enum PacketError
{
    InvalidSize,
    AboveLimit
}

Result<int, PacketError> ValidateSize(int size)
{
    if (size <= 0)
    {
        return Result<int, PacketError> { Err = PacketError.InvalidSize };
    }

    if (size > 1024)
    {
        return Result<int, PacketError> { Err = PacketError.AboveLimit };
    }

    return Result<int, PacketError> { Ok = size };
}
```

`[Error]` identifies an error type for the language's error-handling model. It neither creates an exception object nor automatically invokes a handler.

If the function returns `Err`, it is an ordinary return value. The caller can handle it immediately, pass it onward, or use an appropriate recovery value.

## Constructors

The `Result<T, E>` extension declares two constructors:

```cvolo
Result(T successValue)
{
    Ok = successValue;
}

Result(E errorValue)
{
    Err = errorValue;
}
```

If the specialization has distinguishable argument types, constructor selection determines the active variant:

```cvolo tab="Constructors"
val success = Result<int, PacketError>(128);
val failure = Result<int, PacketError>(PacketError.AboveLimit);
```

```cvolo tab="Contextual initialization"
Result<int, PacketError> success = (Ok: 128);
Result<int, PacketError> failure = (Err: PacketError.AboveLimit);
```

```cvolo tab="Explicit initialization"
val success = Result<int, PacketError> { Ok = 128 };
val failure = Result<int, PacketError> { Err = PacketError.AboveLimit };
```

If `T` and `E` are identical or overload resolution is ambiguous, select the variant explicitly. For example, `Result<int, int> { Ok = 7 }` and `Result<int, int> { Err = 7 }` have different active variants despite identical payload types. The ability to form such an `Err` does not make `int` an `[Error]`-annotated type for structural `catch`.

## Checking a Result

`IsOk()` and `IsErr()` return `bool` and check the active variant without extracting its payload. For `Ok`, `IsOk()` returns `true` and `IsErr()` returns `false`. For `Err`, the values are reversed. Neither operation modifies the result or transfers ownership of its payload.

```cvolo
val result = ValidateSize(128);
val accepted = result.IsOk();
val rejected = result.IsErr();
```

Use variant matching to obtain the payload:

```cvolo
int main()
{
    val result = ValidateSize(2048);

    switch (result)
    {
        case Ok size:
            return 1;

        case Err error:
            return error == PacketError.AboveLimit ? 0 : 2;
    }
}
```

Here `main` uses the previously declared `PacketError` and `ValidateSize`. Exit code `0` means that validation returned the expected error.

> **Important:** A call to `IsOk()` alone should not be treated as proof of the active variant for a subsequent read of `result.Ok`. Use `is Ok value` or a `switch` branch to access the payload. The compiler checks active variants through control-flow analysis.

## Handling with `catch`

If failure can be replaced with a standard size, use the `catch` operator:

```cvolo
int size = ValidateSize(2048) catch 128;
```

On `Ok`, the successful value is used. On `Err`, the fallback expression is evaluated. Here the result is `128`.

When the error reason needs to be handled, use a handler:

```cvolo
int size = ValidateSize(2048) catch (error) =>
{
    if (error == PacketError.AboveLimit)
    {
        return 1024;
    }

    return 128;
};
```

The handler's return value becomes the result of the `catch` expression. It does not return from the enclosing function. The examples specify the variable type explicitly to show that `catch` returns the successful value rather than a `Result<T, E>` container.

A handler is appropriate only when the recovery strategy satisfies the requirements of the operation. If the caller needs the reason for failure, do not replace it with an arbitrary number.

Structural `try` / `catch` organizes error handling for several related operations. It does not rely on exception stack unwinding: the compiler transforms result variant handling into ordinary control flow. See [Section 7.5](../book/07-errors/7-5-try-catch-finally.md) for the syntax.

## User-defined Result Shapes

Under the `[Result]` contract, a union must have exactly two variants, `Ok` and `Err`. The success variant may be `void`, while the error variant must carry a value.

For example, an access permission check does not need to return data on success:

```cvolo
[Error]
enum AccessError
{
    Denied
}

[Result]
union AccessResult
{
    void Ok;
    AccessError Err;
}

AccessResult CheckAccess(bool allowed)
{
    if (allowed)
    {
        return AccessResult { Ok = void };
    }

    return AccessResult { Err = AccessError.Denied };
}
```

The successful variant represents only the fact that the operation succeeded. This type can be handled with an ordinary `switch` or `is Ok`. Do not attempt to extract a value from `Ok` when it is declared as `void`.

Specific forms of `try` and `catch` depend on the requirements for the result and error types. `[Result]` does not make arbitrary signatures valid for every form of these constructs.

## Result Ownership

Like other unions, `Result<T, E>` can contain a resource type. Passing a result by value follows ownership rules determined by the types of its variants. For example, a resource loading result may contain an owning object in `Ok`.

Checking the error state must not accidentally destroy or move the successful value. To read a container with a resource payload, use appropriate reference access; to transfer the resource itself, pass it by value according to the ownership rules.

## Comparison with `Option<T>`

| Situation | Suitable type |
| --- | --- |
| Searching for an element that may be absent | `Option<T>` |
| Reading a setting while reporting invalid data | `Result<T, E>` |
| An operation without a return payload that can fail | A user-defined `[Result]` with `void Ok` |

`Result<T, E>` has no universal default value. A sequence of zero bytes does not establish whether an operation was actually performed. Initialize the result with a meaningful variant.

See also [7.3, Operation Results](../book/07-errors/7-3-result.md), [7.4, Error Handling with catch](../book/07-errors/7-4-catch.md), and [built-in attributes](06-attributes.md).
