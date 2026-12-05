# 8. Rules and Semantics of `try`, `catch`, `finally`, and `defer`

This article describes result-handling forms, handler validity, and lexical scope completion rules. Result representation is covered in [article 4](04-result-shapes.md), and the compilation mechanism in [article 6](06-try-catch-lowering.md).

## An Error as a Return Value

```cvolo
[Error]
enum SettingError
{
    BelowMinimum,
    AboveMaximum
}

Result<int, SettingError> ValidatePercent(int value)
{
    if (value < 0)
    {
        return Result<int, SettingError> { Err = SettingError.BelowMinimum };
    }

    if (value > 100)
    {
        return Result<int, SettingError> { Err = SettingError.AboveMaximum };
    }

    return Result<int, SettingError> { Ok = value };
}
```

Calling this function outside a special context returns `Result<int, SettingError>`. Ordinary variant matching can be used to access its payload. The `catch` construct expresses recovery more concisely.

## The `catch` Expression

```cvolo
int volume = ValidatePercent(120) catch 50;
```

If `Ok` is active, its value becomes the result. If `Err` is active, the fallback expression is evaluated. The fallback type must be compatible with the success type.

For more complex handling, use a handler:

```cvolo
int volume = ValidatePercent(-1) catch (error) =>
{
    if (error == SettingError.BelowMinimum)
    {
        return 0;
    }

    return 100;
};
```

The `error` parameter contains the operation's error. In this example, the result is 0. Every reachable handler path required to produce a value must form an appropriate result.

In the syntax used here, the variable type is specified explicitly when initializing through `catch`. The expression is used at supported statement boundaries, not arbitrarily within any computation.

## Structural `try`

```cvolo
using System;

void Apply(int first, int second)
{
    try
    {
        int volume = ValidatePercent(first);
        int brightness = ValidatePercent(second);
        Console.WriteLine(volume + brightness);
    }
    catch (SettingError.BelowMinimum)
    {
        Console.WriteLine("below minimum");
    }
    catch (SettingError error)
    {
        Console.WriteLine("invalid setting");
    }
}
```

A successful payload is extracted into a location expecting `int`. On the `Err` path, control leaves the `try` body and proceeds to a matching handler. Subsequent operations in the body are not executed. Previous external effects are not rolled back.

## Handler Forms

| Form | Purpose |
| --- | --- |
| `catch (SettingError.BelowMinimum)` | Specific permitted enum error variant. |
| `catch (SettingError error)` | Error of the specified type, binding its value. |
| `catch (SettingError)` | Error of the specified type, without binding. |
| `catch` | General handler. |

Patterns must follow error-type rules. Named enum variants can be selected. Structure errors are handled by type; an arbitrary structure field cannot be treated as an enum variant.

Handlers are considered from top to bottom. The first matching handler receives control, and the others are not executed. Duplicate or provably unreachable handlers are invalid.

## Error Coverage

A matching handler is required for every error type arising on a handled path. Checking type coverage and checking coverage of every value of that type are different tasks.

When handling only one enum variant, do not assume that the remaining variants automatically return to the caller. For reliable complete coverage, use a handler for the entire type or a general `catch`. If the error reason must be passed onward, explicitly return the corresponding `Result`.

This also removes ambiguity in nested `try` constructs: a returned value does not become an implicitly propagated exception.

## `finally`

The final block executes on ordinary exit from the entire construct, after the selected handler if one ran. It is also taken into account on ordinary early exits from the scope.

```cvolo
using System;

int main()
{
    var current = 1;

    try
    {
        current = 2;
        int value = ValidatePercent(-1);
        current = value;
    }
    catch (SettingError)
    {
        current = 3;
    }
    finally
    {
        Console.WriteLine(current);
    }

    return 0;
}
```

```output
3
```

`finally` observes the current value of `current`. It does not capture its initial value upon entry into `try`.

## `defer`

A deferred action is registered when its statement executes and runs on exit from the designated lexical scope.

```cvolo
{
    defer Console.WriteLine("first registered");
    defer Console.WriteLine("second registered");
    Console.WriteLine("body");
}
```

```output
body
second registered
first registered
```

Ordinary values used by a deferred action are captured at registration. Capturing resource values must preserve ownership rules. Reference access requires the original value to remain valid when cleanup runs.

## Labeled Scopes

```cvolo
session:
{
    {
        defer session
        {
            Console.WriteLine("close session");
        }

        Console.WriteLine("prepare");
    }

    Console.WriteLine("work");
}
```

```output
prepare
work
close session
```

The action is assigned to the outer `session` block. Its execution is not tied to exit from the inner scope. The label must identify a permitted enclosing scope, and captured values must remain available until that scope completes.

The `defer` body cannot execute `return`, `break`, or `continue` that exits the deferred action itself. Do not create a nested `defer` registration within its body.

## Combining the Mechanisms

| Mechanism | What it completes |
| --- | --- |
| Destructor | Lifetime of a particular owning instance. |
| `defer` | An action registered for block exit. |
| `finally` | The entire result-handling operation. |

A `defer` registered within the `try` body executes on exit from that body before the corresponding `catch`. `finally` executes after handling. On abnormal process termination, these ordinary control-flow guarantees do not apply automatically.

See the [Book chapter on errors](../book/07-errors/index.md).
