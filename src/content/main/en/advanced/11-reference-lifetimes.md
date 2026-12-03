# 11. Lifetime Analysis and Reference Provenance

For a safe reference, knowing the type of the referenced data is insufficient. The source of access, its permissions, and the period during which the original value remains valid must be established. This information is called reference provenance.

## Owner, Path, and Reference

```cvolo
struct Point
{
    int X;
    int Y;
}

var Point position(X: 10, Y: 20);
refvar current = refvar position;
current.X += 5;
```

In this example, `position` is the original storage location, `current` provides reference access, and `current.X` describes a path to a field. A reference does not create a separate point or transfer ownership.

Obtaining another reference from `current` must preserve the relationship to the original `position`. Tracking only the name of the most recent variable is insufficient: a conflict may arise through another path to the same owner.

## Exclusivity and Activity

In safe mode, compatibility of independent borrows is determined by access permissions. Multiple read accesses may be allowed in the absence of conflicting modification; active mutable access requires exclusivity.

Analysis accounts not only for exact field addresses but also for their relationship to the containing value. Two disjoint fields of a common owner do not guarantee that two independent mutable borrows are permitted.

```cvolo
refvar first = refvar position;
first.X += 5;

ref second = ref position;
Console.WriteLine(second.X);
```

Here mutable access ends before the subsequent read. If another access through `first` occurs after the use of `second`, the first borrow may remain active and conflict with the second.

## Subsequent-use Analysis

A reference's lexical scope determines where its name can be accessed. An active borrow is associated with reachable uses that the compiler must account for when checking access.

```text
reference creation ---- use ---- last use
      |                                       |
      +--------- active borrow ------+
```

For branches and loops, a linear search for the next statement is insufficient. If a reference is used in the next iteration, it may remain active on the back edge. If a reference is stored in another value, analysis must consider use of the derived access path rather than only the original name.

## Returning a Reference

The following code is invalid:

```cvolo
ref Point MakePoint()
{
    Point position(X: 10, Y: 20);
    return ref position;
}
```

`position` is created in the function's local scope. Exiting that scope ends its lifetime. A returned reference cannot extend that lifetime.

A reference received from the caller has different provenance:

```cvolo
ref Point SelectStart(ref Point start, ref Point finish)
{
    return start;
}
```

Here the source of the reference is not created inside the function. The returned access must be tied to the permitted lifetime of the original argument. In particular, its owner cannot be destroyed or moved while the resulting reference remains active.

## Rebinding a Reference

Rebinding a local reference changes its provenance. Correct analysis must distinguish two operations:

```cvolo
var first = 10;
var second = 20;
refvar cursor = refvar first;

cursor = 15;
cursor = refvar second;
cursor = 25;
```

The first write changes `first`, the second rebinds the reference, and the third changes `second`. Once reference accesses end, the values must be 15 and 25, respectively.

The compiler must check whether the new borrow is permitted upon rebinding and stop using obsolete provenance for subsequent operations.

## References Within Composite Values

```cvolo
struct View
{
    ref int Current;
}
```

Returning `View` by value does not mean that the referenced data automatically becomes owned by the returned instance. The lifetimes of all nested references require separate analysis.

```cvolo
View CreateView()
{
    int value = 10;
    return View { Current = ref value }; // Dangling reference.
}
```

The same problem arises when embedding a reference in `Option<ref T>`, another structure, or an active union variant. Checking only the root value's type would fail to detect the invalid reference escape.

## Storage in Global State

A global variable may outlive a function's local scope. Storing a reference to a local value in it must therefore be rejected. A write cannot be considered valid merely because the reference has the correct static type.

For heap-allocated data, physical allocation likewise does not prove an indefinite lifetime. It is necessary to establish who owns the memory and which operations can release it. Passing an address does not automatically transfer ownership.

## The `unbound` Contract

`unbound` permits construction of reference structures with overlapping paths. It must not turn local references into values that can be arbitrarily stored in external state.

```cvolo
struct CounterView
{
    refvar int Current;
}

unbound void Escape(refvar CounterView view, refvar int target)
{
    refvar int local = target;
    view.Current = local; // Error CVL1008: local reference escapes unbound.
}
```

This restriction concerns the provenance of the local binding and the external destination scope. Even if the original argument exists outside the function, internal reference access cannot be arbitrarily transferred across the mode boundary.

An unsafe block within `unbound` must not automatically cancel local-reference escape checks associated with the enclosing mode. See [Book section 11.5](../book/11-low-level/11-5-unbound.md).

## Interaction with Moves

Moving or replacing an owner may invalidate references to its fields. Ownership and reference analysis must therefore account for the common path to the resource. A partial move cannot be considered valid merely because the variable itself was not passed by reference in its entirety.

For a union, changing the active variant may likewise end the lifetime of a referenced payload. For an enumerator, the next step may change the state on which a reference to the current element depends.

## The Separate `NoAlias` Contract

An explicit `[NoAlias]` promise supplies the compiler with additional information for optimization. It is not proof of disjointness obtained automatically from the `refvar` type. Violating the promise can make optimized code incorrect.

Calling a function that uses this contract therefore requires satisfying additional unsafe-access conditions. Having only one reference argument does not prove disjointness: other paths to memory exist, including global data.

## What to Check in a Library

For each returned or stored reference value, identify its original owner, permitted mutability, maximum usage scope, and operations that end the original data's lifetime. If these requirements cannot be proven in the safe model, reconsider the contract or explicitly isolate the unsafe boundary.

See [Ownership Analysis](09-ownership-and-move-paths.md), [Option Representation](03-option-nullability.md), and the [Book article on borrowing](../book/04-types/4-11-borrowing.md).
