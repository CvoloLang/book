# 7.5 The `try`, `catch`, and `finally` Construct

When several operations must succeed, checking each `Result` separately makes the code harder to read. For example, applying game settings requires validating volume and brightness before using them. If one setting is invalid, further processing should stop.

Cvolo's `try` construct groups such operations in one block, while `catch` blocks define what to do on failure. Unlike the exception mechanism in C#, this handles result values: the compiler transforms the construct into ordinary checks and control-flow transfers.

## Validating Several Operations

Use the `SettingError` type and `ValidatePercent` function from [Section 7.3, "Operation Results"](7-3-result.md). Both settings use the same valid range, from `0` to `100`:

```cvolo
void ApplySettings(int savedVolume, int savedBrightness)
{
    try
    {
        int volume = ValidatePercent(savedVolume);
        int brightness = ValidatePercent(savedBrightness);

        Console.WriteLine($"Volume: {volume}");
        Console.WriteLine($"Brightness: {brightness}");
    }
    catch (SettingError.BelowMinimum)
    {
        Console.WriteLine("Setting is below the minimum");
    }
    catch (SettingError.AboveMaximum)
    {
        Console.WriteLine("Setting exceeds the maximum");
    }
}
```

```cvolo
int main()
{
    ApplySettings(70, 80);
    ApplySettings(120, 80);
    ApplySettings(70, -5);
    return 0;
}
```

```output
Volume: 70
Brightness: 80
Setting exceeds the maximum
Setting is below the minimum
```

Inside `try`, calls returning a result are processed in order. Both `volume` and `brightness` have type `int`: the compiler extracts the `Ok` payload on success. If an operation returns `Err`, execution leaves the rest of the `try` body and transfers control to a matching handler.

During the second call to `ApplySettings`, brightness validation is skipped because volume validation already failed. During the third call, volume is valid, but the brightness error prevents the subsequent output statements from running.

> **Important:** `try` does not undo actions that have already taken place. If several settings must be changed only after all input has been validated, perform the changes after validation, as in this example. Do not treat `try` as a transaction.

## Forms of `catch` Blocks

Cvolo lets you choose a handler by error type or by a particular enum variant:

```cvolo
catch (SettingError.AboveMaximum)
{
    Console.WriteLine("Value is too large");
}
```

If the same action applies to all errors of a given type, bind the error value:

```cvolo
catch (SettingError error)
{
    if (error == SettingError.BelowMinimum)
    {
        Console.WriteLine("Value is too small");
    }
    else
    {
        Console.WriteLine("Value is too large");
    }
}
```

`catch (SettingError)` without a variable name and a general `catch` without parameters are also available. Handlers are tested in declaration order, and the first matching one executes. Place specific variants before a handler for the whole type, and put a general `catch` last. The compiler rejects duplicate and unreachable handlers.

Types named in explicit `catch` patterns must be marked `[Error]`. For struct and union error types, use a type handler rather than a pattern for an individual enum variant.

The compiler requires a matching handler for each error type that may arise from the handled operations in `try`. In the current version, however, type coverage does not mean exhaustive coverage of every variant: if only one enum variant is handled, another error of that type may terminate `try` without executing a handler. Do not leave such cases intentionally; add a handler for the whole type or a general `catch`. An unhandled error is not automatically propagated to an outer `try`.

## The `finally` Block

Sometimes an action must be performed after applying settings regardless of the outcome, such as logging the end of validation. Add `finally` after the handlers:

```cvolo
void ApplySettings(int savedVolume, int savedBrightness)
{
    Console.WriteLine("Validation started");

    try
    {
        int volume = ValidatePercent(savedVolume);
        int brightness = ValidatePercent(savedBrightness);
        Console.WriteLine($"Settings: {volume}, {brightness}");
    }
    catch (SettingError error)
    {
        Console.WriteLine("Invalid settings");
    }
    finally
    {
        Console.WriteLine("Validation finished");
    }
}
```

```cvolo
ApplySettings(70, 80);
ApplySettings(120, 80);
```

```output
Validation started
Settings: 70, 80
Validation finished
Validation started
Invalid settings
Validation finished
```

`finally` runs after `try` and the selected handler if an error occurred. It also executes on a normal exit from `try` via `return`. When accessing external variables, `finally` observes their current values rather than copies saved on entry to `try`.

Control flow cannot leave `finally` itself through `return` or an escaping `break` or `continue`. In the current version, a `defer` declaration inside `finally` is also prohibited.

```diagram cvis
diagram "Execution path through try / catch / finally"
{
    control scenario "Input" : tabs
    {
        options = [{ label = "(70, 80)"; value = 0; }, { label = "(120, 80)"; value = 1; }, { label = "(70, -5)"; value = 2; }];
        default = 0;
    }

    edges = (scenario == 2 ? [{ from = "volume"; to = "brightness"; fromSide = "right"; toSide = "left"; arrow = true; gap = 2; tone = "success"; style = { strokeWidth = 2.5; }; }, { from = "brightness"; to = "handler"; fromSide = "bottom"; toSide = "top"; arrow = true; gap = 2; tone = "error"; style = { strokeWidth = 2.5; }; }, { from = "handler"; to = "cleanup"; fromSide = "bottom"; toSide = "top"; arrow = true; gap = 2; tone = "success"; style = { strokeWidth = 2.5; }; }] : [
        { from = "volume"; to = (scenario == 1 ? "handler" : "brightness"); fromSide = "right"; toSide = scenario == 1 ? "top" : "left"; arrow = true; gap = 2; tone = scenario == 1 ? "error" : "success"; style = { strokeWidth = 2.5; }; },
        { from = (scenario == 0 ? "brightness" : "handler"); to = "cleanup"; fromSide = "bottom"; toSide = "top"; arrow = true; gap = 2; tone = "success"; style = { strokeWidth = 2.5; }; }
    ]);

    column
    {
        width = 660;
        gap = 44;
        row
        {
            gap = 48;
            node volume "try: volume" { code = scenario == 1 ? "Err" : "70"; width = 150; height = 58; tone = scenario == 1 ? "error" : "success"; style = { padding = 6; }; }
            node brightness "try: brightness" { code = scenario == 1 ? "—" : (scenario == 2 ? "Err" : "80"); width = 150; height = 58; tone = scenario == 1 ? "neutral" : (scenario == 2 ? "error" : "success"); style = { padding = 6; }; }
        }
        node handler "catch" { code = scenario == 0 ? "—" : (scenario == 1 ? "AboveMaximum" : "BelowMinimum"); width = 180; height = 54; tone = scenario == 0 ? "neutral" : "error"; style = { padding = 6; }; }
        node cleanup "finally" { text = "Validation finished"; width = 240; height = 54; tone = "success"; style = { padding = 6; }; }
    }
}
```

## What Exactly Does `try` Handle?

The construct is intended for compiler-supported result-producing operations, such as direct calls in variable initializers inside `try`. It does not catch arbitrary processor errors, invalid memory accesses, or process termination. It is neither a runtime exception mechanism nor automatic propagation of errors between functions.

To obtain an ordinary `Result` without structured handling, call the function outside `try` and handle the variants explicitly. The `catch` operator from the previous article is suitable for local recovery from one operation.

## What's Next

[Section 7.6, "Deferred Execution (`defer`)"](7-6-defer.md) covers final actions tied to a scope rather than to a particular error-handling construct.
