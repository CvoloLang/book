# 7.3 Operation Results (`Result<T, E>`)

An absent value does not always mean an error. For example, a search for a free slot may find no suitable candidate, and that is an ordinary outcome. When validating application settings, however, the caller may need to know why the input was rejected.

Base provides `Result<T, E>` for operations that can either succeed or fail.

## The Structure of `Result<T, E>`

`Result<T, E>` is a generic union with two variants. Without methods and comments, its declaration looks like this:

```cvolo
[Result]
public union Result<T, E>
{
    T Ok;
    E Err;
}
```

- `T` - the type of a successful result, carried by `Ok`;
- `E` - the error type, carried by `Err`.

The `[Result]` attribute tells the compiler that this union satisfies the result contract and can participate in error-handling constructs. Attributes are covered in more detail in Chapter 4. You can use `Result<T, E>` without declaring it yourself.

## A Function That Validates Data

In a game, the volume level is an integer from `0` to `100`. When reading user settings, this range should be validated. Declare an enum for the two possible reasons for rejection:

```cvolo
[Error]
enum SettingError
{
    BelowMinimum,
    AboveMaximum
}
```

The `[Error]` attribute marks an error type for structured `try` and `catch` handling, which we will study later. In this example, the error contains one enum variant.

The validation function returns the input on success or the corresponding error:

```cvolo
Result<int, SettingError> ValidatePercent(int value)
{
    if (value < 0)
    {
        return Result<int, SettingError>
        {
            Err = SettingError.BelowMinimum
        };
    }

    if (value > 100)
    {
        return Result<int, SettingError>
        {
            Err = SettingError.AboveMaximum
        };
    }

    return Result<int, SettingError>
    {
        Ok = value
    };
}
```

The return type indicates that validation produces either a valid `int` or a `SettingError`. For `0`, the function returns a successful result because zero volume is valid. For `120`, it returns `AboveMaximum`. The error is returned as an ordinary value rather than thrown as an exception.

```diagram cvis
diagram "Validating the allowed range"
{
    control inputValue "value": number
    {
        min = -20;
        max = 120;
        default = 75;
    }

    val valid = (inputValue >= 0 && inputValue <= 100);

    edges = [{ from = "call"; to = "resultValue"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = valid ? "success" : "error"; style = { strokeWidth = 2.5; }; }];

    column
    {
        width = 660;
        gap = 10;
        row
        {
            gap = 48;
            node call "ValidatePercent" { code = concat("(", inputValue, ")"); width = 158; height = 68; style = { padding = 6; }; }
            group resultValue "Result<int, SettingError>"
            {
                style = { padding = 8; fontSize = 14; };
                cells
                {
                    node "Variant" { code = valid ? "Ok" : "Err"; width = 78; height = 54; tone = valid ? "success" : "error"; style = { padding = 5; }; }
                    node "Payload" { code = valid ? formatNumber(inputValue) : (inputValue < 0 ? "BelowMinimum" : "AboveMaximum"); width = 150; height = 54; tone = valid ? "success" : "error"; style = { padding = 5; fontSize = 14; }; }
                }
            }
        }
        text "Valid range: 0–100 inclusive.";
    }
}
```

## Handling a Result

Use union pattern matching to retrieve the payload. The following function can be placed alongside `ValidatePercent` in a program with `using System;`:

```cvolo
void PrintValidation(int value)
{
    val result = ValidatePercent(value);

    switch (result)
    {
        case Ok percent:
            Console.WriteLine($"Valid value: {percent}");

        case Err error:
            if (error == SettingError.BelowMinimum)
            {
                Console.WriteLine("Value is below zero");
            }
            else
            {
                Console.WriteLine("Value is above one hundred");
            }
    }
}
```

```cvolo
int main()
{
    PrintValidation(75);
    PrintValidation(-5);
    PrintValidation(120);
    return 0;
}
```

```output
Valid value: 75
Value is below zero
Value is above one hundred
```

In the `Ok` branch, `percent` has type `int`. In the `Err` branch, `error` has type `SettingError`. Both outcomes can therefore be handled without reserving special numbers.

If only the successful result is needed, use `is Ok percent`; to check for an error, use `is Err error`. Base also provides the Boolean methods `IsOk()` and `IsErr()`. Retrieving a payload still requires accounting for the active variant.

## Result Constructors

Base declares constructors for both variants of `Result<T, E>`. When the success and error types are distinct, the following forms are available:

```cvolo tab="Constructors"
val accepted = Result<int, SettingError>(75);
val rejected = Result<int, SettingError>(SettingError.AboveMaximum);
```

```cvolo tab="Explicit variants"
val accepted = Result<int, SettingError>
{
    Ok = 75
};

val rejected = Result<int, SettingError>
{
    Err = SettingError.AboveMaximum
};
```

The argument's type matters when selecting a constructor. Explicit variant initialization is useful when the argument alone cannot determine which result is intended, for example when `T` and `E` are the same type.

## Custom Result Types

Cvolo's error handling is not tied to the name `Result`. You can declare your own union with `[Result]` as long as it contains exactly two variants named `Ok` and `Err`. `Ok` may have type `void` when success produces no additional data, while `Err` must carry an error value.

The type from Base is sufficient for ordinary operations. A custom type is useful when you need a distinct named representation with the same error-handling contract.

## `Option` or `Result`?

| Type | What it communicates to the caller |
| --- | --- |
| `Option<T>` | A value is present or absent. |
| `Result<T, E>` | An operation succeeded or returned a specific error. |

Choose `Option<T>` when presence is all the caller needs to know. Use `Result<T, E>` when the reason for failure is part of the operation's contract.

## What's Next

[Section 7.4, "Handling Errors with `catch`"](7-4-catch.md) covers concise result handling without a separate `switch` for every operation.
