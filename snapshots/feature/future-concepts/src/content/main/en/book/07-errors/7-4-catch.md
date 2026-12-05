# 7.4 Handling Errors with `catch`

In the previous article, we validated settings with `ValidatePercent` and handled both variants of `Result<int, SettingError>` using `switch`. This gives explicit control over every outcome, but may be unnecessarily verbose for simple error recovery.

Cvolo's `catch` operator lets you handle an error from a single operation directly in the statement that receives its result.

## A Fallback Value

When loading an optional volume setting, the program can use the saved value if it is valid and fall back to the standard level of `50` if it is outside the allowed range.

The following examples use `SettingError` and `ValidatePercent` from [Section 7.3, "Operation Results"](7-3-result.md). Add `main` and `using System;` to those definitions:

```cvolo
int main()
{
    int volume = ValidatePercent(75) catch 50;
    int fallback = ValidatePercent(120) catch 50;

    Console.WriteLine(volume);
    Console.WriteLine(fallback);
    return 0;
}
```

```output
75
50
```

If the function returns `Ok`, the payload is assigned to the variable. If `Err` is active, the expression to the right of `catch` is used instead. It is evaluated only when an error occurs.

The type of `volume` is `int`, not `Result<int, SettingError>`. After handling either outcome, we obtain an ordinary number.

Compare this with manual handling of the same result:

```cvolo tab="Using catch"
int volume = ValidatePercent(120) catch 50;
```

```cvolo tab="Using is"
val result = ValidatePercent(120);
var volume = 50;

if (result is Ok value)
{
    volume = value;
}
```

Both examples produce `50`. On success, both preserve the returned value. The manual form illustrates that `catch` handles an ordinary returned union rather than intercepting an exception.

> **Important:** In the current compiler version, a variable initialized with a `catch` expression requires an explicit type. The declaration `var volume = ValidatePercent(120) catch 50;` is not yet supported. Type inference remains available for ordinary `Result` values.

## A Handler with an Error Parameter

A fallback is sufficient when the reason for an error does not affect subsequent actions. If you need to log the reason or choose a recovery strategy based on the error, use a handler of the form `(error) => { ... }`:

```cvolo
int volume = ValidatePercent(120) catch (error) =>
{
    if (error == SettingError.AboveMaximum)
    {
        Console.WriteLine("Volume exceeds the maximum");
    }
    else
    {
        Console.WriteLine("Volume is below the minimum");
    }

    return 50;
};

Console.WriteLine(volume);
```

```output
Volume exceeds the maximum
50
```

`error` receives the payload of `Err`, so its type here is `SettingError`. The handler's body runs only when an error occurs. Its final `return 50;` determines the value of `volume`; it does not return from the function containing this statement.

In the current implementation, a block handler must end with an explicit `return` statement that supplies a value. That value must be compatible with the successful result and the destination type. A semicolon follows the closing brace because it terminates the variable declaration.

## Using `return` and Assignment

A result can be handled at the point where a function returns:

```cvolo
int ReadVolume(int savedValue)
{
    return ValidatePercent(savedValue) catch 50;
}
```

The caller receives a number regardless of the validation outcome. The contract of `ReadVolume` no longer communicates a possible error because the function makes the recovery decision itself.

You can also assign a handled result to a previously declared mutable variable:

```cvolo
var volume = 50;
volume = ValidatePercent(80) catch 50;
```

In the current version, `catch` expressions are handled at the level of a whole statement: an initializer, assignment, `return`, or standalone statement. They cannot be nested within arbitrary expressions. For example, this form is not supported:

```cvolo
Console.WriteLine(ValidatePercent(120) catch 50); // Compilation error.
```

Retrieve the value into a variable before passing it to another function:

```cvolo
int volume = ValidatePercent(120) catch 50;
Console.WriteLine(volume);
```

## When Not to Use a Fallback

`catch 50` deliberately turns an error into a valid number. This is appropriate for a setting with a safe standard value, but not for every operation. For example, substituting an arbitrary identifier when opening a resource fails may hide the error and lead to use of an unrelated resource.

If the caller needs the reason for failure, preserve `Result<T, E>` or handle its variants explicitly. For several related operations, the structured `try` construct is useful.

## What's Next

[Section 7.5, "The `try`, `catch`, and `finally` Construct"](7-5-try-catch-finally.md) covers handling several operations in one block.
