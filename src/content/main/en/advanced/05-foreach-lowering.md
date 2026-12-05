# 5. Lowering `foreach` During Compilation

`foreach` describes sequential traversal of a source. For arrays and slices, the compiler can implement it as an indexed loop; for user-defined types, it can use a sequence of enumerator method calls. These paths must preserve the same access permissions, lifetimes, and body execution order.

## Semantic Binding

Before lowering the loop, the source type, element type, permitted variable binding, and borrowing scope must be established. The mere presence of `GetEnumerator()` is insufficient: suitable `MoveNext()` and `Current()` methods must also be accessible.

For example:

```cvolo
var int[3] values = { 10, 20, 30 };

foreach (refvar item in values)
{
    item += 1;
}
```

Here `item` denotes the storage location of the current element. If lowering first copies the number into a temporary and then creates a reference to the copy, the program modifies the wrong object. The binding form must therefore be resolved before selecting the code generation strategy.

Depending on the binding, the semantic result can be a local value, read-only reference, or mutable reference. The full table of binding forms appears in the [foreach Reference](07-foreach-reference.md).

## Fixed-size Arrays

The source loop:

```cvolo
int[3] values = { 10, 20, 30 };
var sum = 0;

foreach (val item in values)
{
    sum += item;
}
```

Is conceptually equivalent to:

```cvolo
for (var i = 0; i < 3; i++)
{
    val item = values[i];
    sum += item;
}
```

The length is part of the array type. Such traversal requires neither a separate heap-allocated enumerator nor method dispatch for every element. The compiler may unroll the loop, eliminate provably redundant checks, or vectorize it if observable behavior is preserved.

This model describes the order of obtaining values. It does not claim that `val` must materialize an element copy: access may be implemented without unnecessary copying while preserving binding semantics.

## Slices and Dynamic Buffers

A slice describes an accessible sequence through an address and length. Traversal must retain the original receiver and sequence bound.

```text
Loop entry
    |
    +-- evaluate source once
    +-- obtain accessible length
    +-- set index to 0
            |
            v
      index < length? -- no --> exit
            |
           yes
            v
      bind current element
      execute body and its cleanup
      increment index
            |
            +--------------------> bound check
```

The length may be retained in a temporary value. If the receiver is an expression with external effects, such as a function call, it must not be reevaluated before each iteration. The lifetime of the value obtained on entry must cover every necessary access during traversal.

## Mutable Reference Binding

For an array with available mutable access, `refvar` conceptually corresponds to obtaining a reference to an indexed element:

```cvolo
for (var i = 0; i < 3; i++)
{
    refvar item = refvar values[i];
    item += 1;
}
```

The reference applies within the current iteration. The next index must become accessible after the preceding borrow and associated cleanup have ended. The compiler must not turn an iteration reference into access that persists unchecked after the loop ends.

## Structural Path

A user-defined source can compute elements without storing them in an array. After resolving the methods, traversal can be modeled as:

```cvolo
{
    var enumerator = source.GetEnumerator();

    while (enumerator.MoveNext())
    {
        val item = enumerator.Current();
        // Original foreach body.
    }
}
```

This is a conceptual fragment with a placeholder named `source`, not a universal substitution that can be made before type binding. In particular, `Current()` may return a reference. The compiler must preserve the corresponding access mode rather than unconditionally copy the value.

`GetEnumerator()` is called once per loop entry. `MoveNext()` is called before obtaining the next value. `Current()` must not be called after `false` is returned, or called again merely to check its type at runtime.

## Control-flow Boundaries

| Outcome | Next action |
| --- | --- |
| Normal completion of the body | Iteration cleanup, then next index or `MoveNext()`. |
| `continue` | Cleanup of the iteration being exited, then next element. |
| `break` | Iteration cleanup and end of traversal without obtaining another element. |
| `return` | Evaluate the result, clean up exited scopes, and return. |
| Source exhaustion | End the scope of the enumerator or temporary source. |

If the enumerator has a destructor, its lifetime covers traversal rather than a single `Current()` call. The destructor runs once when the enumerator's lifetime ends, including normal early exit from the loop.

## Borrowing the Source

Permission to modify an individual element does not imply permission to replace the entire array or invalidate the buffer during iteration. The compiler must account for the structural borrow of the source. Changes that invalidate retained addresses, bounds, or enumerator state must not be allowed through conflicting safe access.

This is particularly important when a user-defined enumerator stores a reference to the collection. Returning an enumerator by value does not itself transfer ownership of the entire collection.

## Observable Execution Order

```cvolo
using System;

int main()
{
    int[3] values = { 10, 20, 30 };

    foreach (val item in values)
    {
        defer Console.WriteLine(item);

        if (item == 20)
        {
            break;
        }
    }

    return 0;
}
```

```output
10
20
```

A `defer` action is registered in every executed iteration. The second iteration ends through `break`, but its cleanup is preserved. The third element is not processed.

## Implementation Requirements

Lowering must account for already resolved types and operations, preserve lexical `defer` boundaries, relationships with labeled exits, and borrowing information. The built-in path requires no separate runtime enumerator; the structural path must not arbitrarily replace selected methods with different overloads.

The specific sequence of passes and names of temporaries are implementation details. The normative requirement is to preserve observable call order, access permissions, and the ending of value lifetimes.
