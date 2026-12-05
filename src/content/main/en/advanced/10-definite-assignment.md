# 10. Definite Assignment and Control-flow Analysis

A variable declaration reserves a name and specifies a type, but does not necessarily create an accessible value. Before a read, the compiler must have grounds to conclude that the required storage location has been initialized on every reachable execution path.

Definite assignment concerns value semantics, not whether memory happens to contain nonzero bytes. Even zeroed memory does not establish the validity of a `ref T`, `string`, or resource instance.

## Straight-line Execution

```cvolo
int main()
{
    var int value;
    value = 42;
    return value == 42 ? 0 : 1;
}
```

Here the write precedes the read. Removing the assignment leaves the variable declared but its value unavailable. `default(int)` could create a definite value, but a declaration without an initializer must not automatically be treated as equivalent to `default`.

## Branching and Intersection of States

```cvolo
int Select(bool flag)
{
    var int value;

    if (flag)
    {
        value = 10;
    }
    else
    {
        value = 20;
    }

    return value;
}
```

On entry to the `if`, the variable is uninitialized. Both branches assign it a value. After the merge, the existence of a value can be guaranteed regardless of `flag`.

```text
             value is uninitialized
                        |
                       if
                  /           \
            value = 10     value = 20
                  \           /
           value is assigned on both paths
```

Removing the `else` branch leaves one path without an assignment. A subsequent read must be rejected. This does not depend on which value of `flag` occurs more frequently at runtime.

## Unreachable Paths

A merge should account only for paths that actually reach that point:

```cvolo
int Select(bool flag)
{
    var int value;

    if (flag)
    {
        return 0;
    }
    else
    {
        value = 42;
    }

    return value;
}
```

The true branch returns from the function and does not contribute to the state before the final `return`. Consequently, the remaining reachable path contains an assignment. The compiler must not require unnecessary initialization on a path where the variable is never read.

## Field Initialization

A composite value requires analysis of individual storage locations:

```cvolo
struct Pair
{
    int First;
    int Second;
}

int main()
{
    var Pair pair;
    pair.First = 10;
    return pair.Second; // Error CVL4139: Second is uninitialized.
}
```

Writing to `First` does not create a value for `Second`. After both fields are filled, a fully initialized instance can be obtained:

```cvolo
var Pair pair;
pair.First = 10;
pair.Second = 20;
```

Analysis must distinguish reading one initialized field from operating on the entire object. Transferring the whole structure requires its necessary components to be available.

## Loops

A `for` or `while` loop may execute its body zero times. An assignment inside the body therefore does not establish initialization after the loop if a path exists that skips it.

```cvolo
int GetLast(int count)
{
    var int last;

    for (var i = 0; i < count; i++)
    {
        last = i;
    }

    return last; // Error: count may be <= 0.
}
```

A correct result can define the empty-sequence case separately, for example by returning `Option.None` or using a previously initialized value with a meaningful contract. Substituting an arbitrary zero merely to satisfy the check may conceal the absence of a result.

Analysis of a loop's back edge must account for the state in which control returns to the beginning. `break` creates a separate exit path, while `continue` may skip the remaining assignments of the current iteration.

## Short-circuit Evaluation and Conditional Expressions

In `a && b`, the right operand is evaluated only when `a` is true; in `a || b`, only when `a` is false. An assignment or other effect of the right operand is not unconditional.

The analysis model must account for different states on the true and false exits of a condition. The same applies to the conditional operator: exactly one branch executes, not both in sequence.

## Calls by Reference

Passing a variable to a `refvar` parameter is not a universal mechanism for deferred initialization. A mutable reference provides access to an existing value; the called function may read it before writing.

```cvolo
void Set(refvar int value)
{
    value = 42;
}

int main()
{
    var int value;
    Set(refvar value); // Invalid: an uninitialized value is passed.
    return 0;
}
```

Neither the name `Set` nor the implementation of a particular function turns `refvar` into a separate `out` contract. Safe access requires creating a value or using an initialization mechanism defined by the language.

## Initialization and Active Variants

For a union, completeness means that a valid active variant and its required payload have been established. It does not require simultaneous initialization of every alternative field.

However, a fully initialized union does not establish that every variant may be read through dot access. Additional proof of the active variant is required. After paths with different tags merge, this proof may disappear even though the union remains a valid value.

## Constructors and `default`

A constructor must create a complete instance on every normal completion path. Merely having an assignment to each field somewhere in the source is insufficient proof: an assignment may occur in a conditional branch.

`default(T)` uses a separate semantic contract for forming a value. It does not replace definite-assignment analysis or permit construction of arbitrary resource types. See [Base: Default Values](../base/04-default.md).

## Relationship to Ownership

An initialized value can become unavailable after a move. Analysis must therefore account not only for whether a write ever occurred, but also for whether the value is live on a particular path.

The following storage states can be distinguished conceptually:

| State | Read | Cleanup |
| --- | --- | --- |
| Uninitialized | Forbidden | No live value to destroy. |
| Live | Permitted subject to access rights | Destroyed if required by its type. |
| Moved | Forbidden | Not destroyed again. |
| Path-dependent state | Sufficient proof required | Actual liveness is taken into account. |

This table describes semantics, not mandatory state names in the compiler's internal implementation.

## Validating Transformations

Lowering can introduce temporaries, flags, and new merge points. It must not turn a conditionally created value into one that can be unconditionally read or destroyed. This is particularly important for errors, conditional `defer` captures, and partial array moves.

See [Ownership Analysis](09-ownership-and-move-paths.md) and [Error Handling Lowering](06-try-catch-lowering.md).
