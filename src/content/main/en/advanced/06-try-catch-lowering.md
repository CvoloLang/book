# 6. Lowering `try`, `catch`, `finally`, and `defer`

Cvolo result handling does not require creating an exception object and unwinding the call stack for every erroneous outcome. An operation returns an ordinary result value, and the compiler forms active-variant checks and transitions between execution scopes.

## The `catch` Expression

Consider a standalone operation declaration:

```cvolo
[Error]
enum ValidationError
{
    Negative
}

Result<int, ValidationError> Validate(int value)
{
    if (value < 0)
    {
        return Result<int, ValidationError> { Err = ValidationError.Negative };
    }

    return Result<int, ValidationError> { Ok = value };
}
```

In the source statement:

```cvolo
int volume = Validate(-1) catch 50;
```

The call must be performed once, and the fallback value evaluated only on the error path. Conceptually:

```cvolo
var result = Validate(-1);
var int volume;

switch (result)
{
    case Ok value:
        volume = value;

    case Err:
        volume = 50;
}
```

This model shows formation of the result. The compiler must additionally account for the original variable's mutability, movement of the payload, and the exact lifetime of the temporary result.

For a handler of the form `(error) => { ... }`, the `Err` payload is bound to the handler parameter. A `return` within that body forms the replacement value rather than returning from the enclosing function. The `Ok` branch does not execute the handler body.

## Structural `try`

Within structural `try`, several operations can sequentially provide successful payloads. If an operation returns `Err`, the remaining statements of the body are not executed.

```cvolo
using System;

void ApplySettings(int first, int second)
{
    try
    {
        defer Console.WriteLine("end checks");
        int volume = Validate(first);
        int brightness = Validate(second);
        Console.WriteLine(volume + brightness);
    }
    catch (ValidationError)
    {
        Console.WriteLine("invalid");
    }
    finally
    {
        Console.WriteLine("end operation");
    }
}
```

For `ApplySettings(10, -1)`, the expected output order is:

```output
end checks
invalid
end operation
```

For `ApplySettings(10, 20)`:

```output
30
end checks
end operation
```

## Transition Model

The compiler can organize handling through an internal `try` scope, result state, and an outer dispatch block:

```text
Outer scope of the entire operation
 |
 +-- prepare dispatch state
 |
 +-- try scope
 |     |
 |     +-- call operation A
 |     |     Ok  --> extract value --> continue
 |     |     Err --> preserve error --> exit try
 |     |
 |     +-- call operation B (only if A succeeds)
 |     +-- normal body completion
 |     +-- try scope cleanup
 |
 +-- on error: select matching catch
 |     +-- execute handler and its cleanup
 |
 +-- end lifetime of temporary handling data
 +-- finally
```

Neither this diagram nor a possible error flag constitutes a mandatory machine-code structure. They describe boundaries that cannot be reordered if doing so changes behavior.

## Preserving the Error

Dispatch state must preserve the correct error value and type. If the error owns a resource, it must be moved or retained in a valid storage location before the original result is destroyed.

It is invalid to retain only the address of a temporary `Result` payload, destroy it, and then access the retained address in `catch`. Likewise, a moved error must not be destroyed twice: first with the result and then in the handler.

Several error types may use separate temporary storage locations or a shared representation. Every path must establish which values are live. Reserving storage for an error does not itself create an error object.

## Handler Selection

Handlers are checked in declaration order. Selection depends on the error type and a permitted pattern, not a string containing the user-defined type name. At most one matching handler executes for a particular error exit.

A specific variant handler must precede a general type handler. A general `catch` must follow more specific handlers.

Detailed forms and coverage rules are described in the [Try/Catch Reference](08-try-catch-reference.md). Do not assume automatic propagation of an unhandled result to an outer `try`: a returned value has no implicit exception stack.

## `finally` and Lexical Scope

`finally` belongs to the entire `try`/`catch` construct, not just the `try` body. It can conceptually be represented by a final action in an outer composite block.

```text
enter composite scope
    inner try actions
    try cleanup
    selected catch, if any
    catch cleanup
    handling-state cleanup
    finally
exit composite scope
```

Registering `finally` as an action of the inner `try` body would execute it before the handler, violating the contract. For example, a session could be closed before the handler uses that still-active session.

When implemented through `defer`, the compiler must distinguish internally generated `finally` cleanup from ordinary user value capture: `finally` accesses the current state of external variables at execution time.

## Exiting Scopes

For `return`, `break`, or `continue`, determine which lexical scopes are exited. Their final actions execute from the innermost to the outermost scope.

For example, when returning from a handler, the result expression is evaluated before the final actions executed on exit. If the result contains an owning value, it must be preserved as the returned object rather than destroyed with local variables.

A `continue` within an inner loop must not terminate the entire outer `try` if its scope remains active. Conversely, an exit to an outer label must perform cleanup for every scope actually exited.

## `defer` as a Registered Action

Registration occurs only when control reaches the `defer` statement. Multiple actions in one scope execute in reverse registration order. Ordinary values are captured at registration according to ownership rules.

```cvolo
using System;

int main()
{
    var id = 5;
    defer Console.WriteLine(id);
    id = 10;
    Console.WriteLine(id);
    return 0;
}
```

```output
10
5
```

Conditional registration may require the compiler to store an indication of whether the action was registered. A deferred action from a branch that did not execute must not run.

## Transformation Order

If `finally` is lowered to lexical cleanup, that transformation must precede final expansion of the corresponding final actions. Otherwise, generated registration will remain unaccounted for.

All compiler-generated values and transitions must preserve information about types, moves, and scopes. Forming machine-level branches does not justify disabling resource destruction rules.

## Limits of the Guarantee

A recoverable result error is not equivalent to abnormal process termination. Ordinary exit contracts do not guarantee cleanup during `panic`, hardware faults, or forced process termination. External exception mechanisms outside the `Result` model must be considered separately.

See [Operation Results](04-result-shapes.md) and [Ownership Analysis](09-ownership-and-move-paths.md).
