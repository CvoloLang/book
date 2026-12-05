# 4. Representation of Operation Results

Recoverable error handling in Cvolo is based on union values. The indication of success or failure is part of the returned value. The compiler recognizes a special result shape so that language constructs can extract a successful value and route an error to its handler.

## Canonical Base Shape

```cvolo
[Result]
public union Result<T, E>
{
    T Ok;
    E Err;
}
```

`Ok` and `Err` are not two simultaneously existing fields. Exactly one variant is active in every valid instance. The choice of variant does not depend on the numeric value of its payload.

For example, a successful value of `0` and an error with numeric code `0` can exist independently. They are distinguished by the active variant, not by a convention about whether zero is valid.

## Result Shape Requirements

A user-defined result type does not have to be named `Result`. The following conditions matter:

| Requirement | Meaning |
| --- | --- |
| Union with `[Result]` | Explicitly associates the type with the language result model. |
| Exactly one `Ok` | Represents successful completion. |
| Exactly one `Err` | Represents typed unsuccessful completion. |
| No additional variants | Preserves the unambiguous distinction between two outcomes. |
| `Err` carries data | An error has a type and a value. |
| `Ok` may be `void` | Success may require no additional data. |

The attribute alone does not make a structure or arbitrary union a valid result shape. Concrete payload types are established after substitution of generic arguments.

```cvolo
[Error]
enum OpenError
{
    InvalidId,
    NotAvailable
}

[Result]
union OpenResult<T>
{
    T Ok;
    OpenError Err;
}

OpenResult<int> ValidateId(int id)
{
    if (id < 0)
    {
        return OpenResult<int> { Err = OpenError.InvalidId };
    }

    return OpenResult<int> { Ok = id };
}
```

The name `OpenResult` has no special role here. The compiler obtains the result shape and error type from the declaration's semantic information.

## Success Without a Payload

An operation that need not return a value on success can define `Ok` as a payload-free variant:

```cvolo
[Result]
union CheckResult
{
    void Ok;
    OpenError Err;
}

CheckResult CheckId(int id)
{
    if (id < 0)
    {
        return CheckResult { Err = OpenError.InvalidId };
    }

    return CheckResult { Ok = void };
}
```

This operation reports whether a condition was satisfied. Success does not require creating a dummy `int` or `bool`.

## Error Type

`E` determines the contents of the error variant. Structural error handling imposes additional language rules, including marking error types with `[Error]`.

`[Result]` and `[Error]` have different purposes: the first describes a container of two outcomes, while the second identifies the type of an error value. They must not substitute for one another.

Ordinary `is` and `switch` matching remain ways to work with a union as data. Using `try` adds error-routing requirements rather than turning an error into a runtime exception object.

## Constructors and Variant Selection

Base declares constructors for successful and erroneous payloads. When their types are distinguishable, overload resolution can select the appropriate constructor.

However, when `T` and `E` coincide or conversions between them are ambiguous, the variant must be selected explicitly:

```cvolo
Result<int, int> success = Result<int, int> { Ok = 7 };
Result<int, int> failure = Result<int, int> { Err = 7 };
```

These values differ semantically even when they store the same number. Do not determine the outcome by comparing its payload with a conventional error code.

## Representation and Extraction

Conceptual representation:

```text
Result<T, E>
    |
    +-- Ok  -> live T value (or no payload for void)
    |
    +-- Err -> live E value
```

The physical representation may include a tag and shared storage. The sizes of `T` and `E`, alignment requirements, and permitted optimizations determine layout without changing the active-variant rule.

Reading `result.Ok` without proof of success is invalid. `IsOk()` and `IsErr()` provide Boolean information; payload extraction should prefer a matching construct that directly establishes the active variant.

## Ownership Transfer

If the successful value or error owns a resource, ordinary ownership transfer rules must be preserved. For example, when `Ok` is moved into a caller's variable, the container's destructor must not destroy that resource again.

Changing the active variant requires ending the previous live payload's lifetime and establishing the new one. An error exit from `try` must account for destruction of local values created before the error occurred.

A temporary value formed for dispatch is not exempt from ownership rules. It must hold a live error or a permitted copy, rather than refer to an already destroyed payload.

## Difference from a Behavioral Protocol

Result handling is not defined by the presence of methods such as `IsError()` or `GetValue()`. Such methods may be useful as a library interface but do not replace a valid union shape.

The compiler must use semantically resolved `Ok` and `Err` variants rather than invoke arbitrary user methods merely because their names match.

## Relationship to `try` and `catch` Lowering

The `catch` expression replaces an error outcome with a value compatible with the successful payload. Structural `try` stops executing its body upon a handled error outcome and transfers control to the corresponding handler.

Both constructs use a single call result. Calling the operation again to extract `Ok` or obtain `Err` would violate observable behavior when the function has external effects.

See [Try/Catch Lowering](06-try-catch-lowering.md) and the [Error Handling Reference](08-try-catch-reference.md). The public Base API is described in [Result<T, E>](../base/03-result.md).
