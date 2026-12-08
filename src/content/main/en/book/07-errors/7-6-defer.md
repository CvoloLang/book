# 7.6 Deferred Execution (`defer`)

An operation often requires a final action regardless of the path the program takes. For example, a resource processing system may log the start of an operation and must also report its completion, including when a function returns early.

Cvolo provides the `defer` keyword for this purpose. It registers an action to run when execution leaves the corresponding block.

## Registering a Deferred Action

Consider a function that checks whether a resource can be prepared. For this example, we pass a Boolean indicating whether data is available, without depending on an external library:

```cvolo
using System;

void PrepareResource(bool available)
{
    Console.WriteLine("Preparation started");
    defer Console.WriteLine("Preparation finished");

    if (!available)
    {
        Console.WriteLine("Data unavailable");
        return;
    }

    Console.WriteLine("Resource ready");
}

int main()
{
    PrepareResource(true);
    PrepareResource(false);
    return 0;
}
```

```output
Preparation started
Resource ready
Preparation finished
Preparation started
Data unavailable
Preparation finished
```

The call after `defer` does not execute immediately. It is registered when control reaches the statement and runs when execution leaves the function body. Both paths therefore print a completion message. If `return` occurred before registration, the action would not have been scheduled.

Several statements can be grouped with braces:

```cvolo
defer
{
    Console.WriteLine("Processing finished");
    Console.WriteLine("Updating the log");
}
```

Both statements run when execution leaves the block, in their ordinary top-to-bottom order.

## Scope and Execution Order

Each deferred action is associated with the block in which it was registered. This may be a function body, a nested block, or a loop body. Multiple actions execute in reverse registration order (LIFO):

```cvolo
{
    Console.WriteLine("Opening session");
    defer Console.WriteLine("Closing session");

    Console.WriteLine("Starting operation");
    defer Console.WriteLine("Finishing operation");

    Console.WriteLine("Working");
}
```

```output
Opening session
Starting operation
Working
Finishing operation
Closing session
```

The operation finishes before the session in which it was performed. This is a natural order for dependent actions. Here, we only print messages; we do not open real external resources.

When execution leaves a loop body, the deferred action registered during that iteration also runs. When leaving both an inner and an outer block, the inner block's actions run first.

```diagram cvis
diagram "Reverse defer order"
{
    control stage "Step": steps
    {
        options = [{ label = "Register session close"; value = 0; }, { label = "Register operation finish"; value = 1; }, { label = "Work"; value = 2; }, { label = "Exit: finish operation"; value = 3; }, { label = "Exit: close session"; value = 4; }];
        default = 0;
    }

    column
    {
        width = 660;
        gap = 12;
        row
        {
            gap = 32;
            group "Pending actions"
            {
                style = { padding = 8; fontSize = 14; };
                column
                {
                    gap = 6;
                    node "Finish operation" { code = "defer"; width = 200; height = 48; tone = stage >= 1 && stage < 3 ? "owner" : "neutral"; style = { padding = 5; fontSize = 14; }; }
                    node "Close session" { code = "defer"; width = 200; height = 48; tone = stage < 4 ? "owner" : "neutral"; style = { padding = 5; fontSize = 14; }; }
                }
            }
            group "Executed actions"
            {
                style = { padding = 8; fontSize = 14; };
                column
                {
                    gap = 6;
                    node { title = stage >= 3 ? "Finish operation" : "—"; width = 200; height = 48; tone = stage >= 3 ? "success" : "neutral"; style = { padding = 5; fontSize = 14; }; }
                    node { title = stage >= 4 ? "Close session" : "—"; width = 200; height = 48; tone = stage >= 4 ? "success" : "neutral"; style = { padding = 5; fontSize = 14; }; }
                }
            }
        }
        text { width = 500; text = stage < 3 ? "Deferred actions have not executed yet." : "The last registered action executes first."; }
    }
}
```

## Capturing Values

In Cvolo, `defer` captures the values of external variables used as ordinary expressions at registration time. This matters if a variable changes before execution leaves the block:

```cvolo
var id = 5;
defer Console.WriteLine(id);
id = 10;
Console.WriteLine(id);
```

```output
10
5
```

The first message contains the current value of `id`; the second contains the value saved at registration. For an identifier, this is an ordinary copy of a number. Capturing a resource-owning type must follow copying and moving rules; a deferred action does not create an independent copy of every object.

In the current implementation, expressions inside interpolated strings are not included in this capture. If the message text must be saved at registration, build the string in a separate variable first and pass it to `defer` as an ordinary argument.

This differs from `finally`, which accesses the current values of external variables when its final block executes.

## Deferring an Action to an Outer Block

When necessary, an action can be attached to a named outer block. For example, an inner stage can arrange completion of the entire session:

```cvolo
session:
{
    {
        defer session
        {
            Console.WriteLine("Session finished");
        }

        Console.WriteLine("Preparing");
    }

    Console.WriteLine("Working");
}
```

```output
Preparing
Working
Session finished
```

`defer session { ... }` attaches the action to the exit of the `session` block rather than the inner block. The label must be in scope at registration. On early exit through `break session;`, the deferred actions of the blocks being exited also run.

## Interaction with `try` and `finally`

Deferred actions registered inside `try` run when execution leaves its body, including when an operation returns `Err`. They run before the selected `catch`. The `finally` block belongs to the entire construct and runs after result handling.

For example, if an action registered inside `try` finishes a work stage and an outer `finally` finishes the whole operation, the inner action executes first.

> **Important:** `defer` does not replace destructors or automatic management of resources owned by a value. Do not manually release a resource through `defer` if its destructor already handles that release. Also, control flow cannot escape a `defer` body through `return`, `break`, or `continue`; nested `defer` is prohibited in the current version.

## When to Use `defer`

| Mechanism | Purpose |
| --- | --- |
| Destructor | End a particular instance's lifetime and release the resources it owns. |
| `finally` | Run a final action for a `try`/`catch` construct. |
| `defer` | Run an action on exit from a particular block, registered where the action becomes necessary. |

Choose the mechanism according to what the action belongs to: an instance, an error-handling operation, or a particular scope.

## What's Next

We have covered representing absent values, returning errors, and arranging final actions. In the next chapter, we will move on to functions as values.
