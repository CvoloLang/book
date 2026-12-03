# 9. Ownership Analysis and Partial Moves

An owning value is responsible for ending the lifetimes of resources it owns. When that value is transferred to another owner, responsibility for destruction must move with it. For composite types, tracking only the state of the entire variable is insufficient: individual fields and elements can have independent ownership states.

## Classification of Operations

Not every by-value transfer is a move. For a type that permits independent copying, another value is created. For a type with a resource lifecycle, ownership transfer prevents subsequent use of the moved value as a live value.

| Operation | Semantics |
| --- | --- |
| Copy | Both values remain independently accessible. |
| Move | The former location no longer contains an accessible live value. |
| Borrow | Access is provided without transferring ownership. |
| Reinitialization | A new live value is created in writable storage. |
| Replacement of a live value | The previous resource is destroyed, then the location contains a new value. |

Value size alone does not determine whether a move is necessary. The large-copy warning `CVL1003` concerns the cost of permitted copying; it does not turn a copyable type into a resource type.

## Ownership Paths

Consider a composite object containing two independently destroyed resources:

```cvolo
using System;

struct Resource
{
    int Id;
}

extension Resource
{
    ~Resource()
    {
        Console.WriteLine($"drop={Id}");
    }
}

struct Pair
{
    Resource First;
    Resource Second;
}

void Consume(Resource value)
{
}

int main()
{
    var pair = Pair
    {
        First = (Id: 1),
        Second = (Id: 2)
    };

    Consume(pair.First);
    Console.WriteLine(pair.Second.Id);
    return 0;
}
```

```output
drop=1
2
drop=2
```

The variable `pair` has the paths `pair.First` and `pair.Second`. After the first resource is moved, the second remains live:

```text
pair
  +-- First   moved
  +-- Second  live, Id = 2
```

Reading `pair.First.Id` or transferring the entire `pair` as a fully live instance is now invalid. At scope completion, only the remaining resource is destroyed. Destroying all of the original storage without accounting for the partial move would cause double release.

## An Ancestor with Its Own Destructor

A partial move must not violate the invariants of an object with its own destructor. If `Pair` declares a destructor that uses both fields, transferring ownership of one field can make subsequent execution of that destructor invalid.

Therefore, moving a field through an ancestor with its own destructor is prohibited where it would compromise the completeness of the object. This also applies to nested paths such as `outer.Inner.Resource` when `Inner` has its own destructor.

## Replacement and Reinitialization

For the structure without its own destructor in the previous example, the vacated field can be filled with a new value:

```cvolo
Consume(pair.First);
pair.First = Resource { Id = 3 };
```

If this is an alternative continuation immediately after initialization of `pair`, `First` is unavailable after the first statement, and both fields contain live values again after the second. The previous resource was already destroyed by its owner `Consume`, so the assignment must not destroy it again.

When replacing a still-live field, by contrast, the old value must be destroyed exactly once. This distinction may be known statically or depend on the execution path.

## Merging States

If a resource is moved in only one branch of a condition, it cannot be considered unconditionally live after the branches merge:

```cvolo
void Finish(bool early)
{
    var resource = Resource { Id = 1 };

    if (early)
    {
        Consume(resource);
    }
}
```

| Path | Destruction of Id 1 |
| --- | --- |
| `early == true` | In `Consume`; no second destruction on exit from `Finish`. |
| `early == false` | On exit from `Finish`. |

The compiler may retain an internal live-value indicator when the state cannot be determined statically. This indicator is not an accessible structure field. It supports correct cleanup and does not automatically permit source code to read a potentially moved value.

## Fixed-size Arrays

For an owning array of known length, analysis must distinguish element states. Writes to `values[0]` and `values[1]` concern different storage locations when the indices are known and accesses do not conflict.

With a dynamic index, the selected element must be proven live. The `IsLive(index)` check is provided for this purpose on suitable fixed-size arrays of resource types.

```cvolo
int main()
{
    var Resource[2] values;
    int index = 0;
    values[index] = Resource { Id = 7 };

    if (values.IsLive(index))
    {
        Consume(values[index]);
    }

    return 0;
}
```

```output
drop=7
```

`IsLive` checks availability of a particular storage location, including index validity. On the true branch, the compiler obtains a basis for operating on that element. Moving makes the element unavailable, so the same check cannot justify a second move.

## Validity of a Proof

A liveness proof concerns a particular receiver and index. Changing the index, replacing the array, moving the element, or calling a function that may modify the array's state must invalidate the corresponding proof.

```cvolo
if (values.IsLive(index))
{
    Consume(values[index]);
    // Reading values[index] again without creating a new value is invalid.
}
```

After reinitializing a dynamically selected element, `IsLive(index)` can be evaluated again to obtain a fresh proof. A check for one element cannot justify reading another merely because both have the same type.

Depending on known array states, the check may be redundant, for example when complete initialization and absence of moves are established. This does not remove the requirement for a valid index.

## `None` and Unavailable Storage

An `Option<Resource>` in the `None` state is a live container value. In an array of such elements, absence of a payload does not mean that the array element has been moved. If the entire element was transferred by ownership, its former location is unavailable regardless of which variant it contained.

Analysis must distinguish the union tag from ownership state. Replacing one variant with another requires destroying the previous live payload, but not the data of an inactive variant.

## Destruction Order

At the end of a composite value's lifetime, its live components are destroyed in the specified logical order, not the address order of an optimized layout. Reordering fields to reduce structure size must not change observable destructor order.

For partially initialized arrays or arrays with moved elements, cleanup must skip unavailable elements. Liveness indicators must correspond to actual writes, moves, and destruction, including early block exits.

## Raw Memory Boundaries

A raw pointer does not itself carry information about ownership, the active variant, or storage liveness. Therefore, an unsafe context should not be viewed as universal permission to move resource values through `*address`. An arbitrary write through a raw address does not automatically destroy the previous resource.

See also [Definite Assignment](10-definite-assignment.md), [Reference Provenance](11-reference-lifetimes.md), and the [Book article on ownership](../book/04-types/4-10-ownership.md).
