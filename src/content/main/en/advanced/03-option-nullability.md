# 3. Representation of `Option<T>` and Optional References

An optional value carries information about the presence of data. This information must survive changes in physical representation, initialization, and ownership transitions. Safe Cvolo code uses Base `Option<T>` rather than treating a zero address as a universal representation of absence.

## Canonical Shape

```cvolo
union Option<T>
{
    void None;
    T Some;
}
```

This describes the canonical declaration, not a recommendation to redeclare it in a program. Exactly one variant is active. `None` contains no value of `T`, whereas `Some` contains a full value subject to ordinary lifecycle rules.

`T?` denotes the same type as `Option<T>`. For example, `ref Node?` expresses an optional reference (`Option<ref Node>`), not a reference that can be dereferenced without a check even when its object is absent.

## Forming a Value

```cvolo tab="Short form"
int? present = 0;
int? absent = Option.None;
```

```cvolo tab="Explicit form"
Option<int> present = Option<int> { Some = 0 };
Option<int> absent = Option<int> { None = void };
```

Zero is an ordinary `Some` payload. It cannot serve as an absence indicator. `Option.None` requires a known expected optional type; the marker alone cannot infer `T`.

`default(Option<T>)` forms `None` without constructing a `T`. Consequently, `default(T)` eligibility is not a prerequisite for an empty `Option<T>`. In particular, an absent resource does not require construction and destruction of a dummy resource.

## Discriminant-based Representation

A general union representation consists of a discriminant (tag) and an area for variant payloads. Its concrete size depends on type requirements, alignment, and the target platform.

```text
Some(0): [Some tag] [int payload: 0]
None:    [None tag] [no live int payload]
```

Unfilled storage for an inactive variant does not become an accessible value. Payload extraction must account for union state. A dot read is permitted only when the active variant is proven.

```cvolo
int ValueOrZero(Option<int> value)
{
    if (value is Some)
    {
        return value.Some;
    }

    return 0;
}
```

Without a check or other proof of active `Some`, the read is rejected. This is a static property, not advice to read bytes and determine their validity manually.

## Null-Pointer Optimization (NPO)

An ordinary checked reference does not admit a zero address as a valid referent. For `Option<ref T>` or `Option<refvar T>`, an optimization is therefore available that requires no additional tag:

```text
Some(ref): [nonzero address]
None:      [zero address]
```

This representation needs only one pointer-sized storage slot. A zero address denotes the state of the entire optional value, not a valid ordinary reference.

Checking semantics are identical for tagged and NPO representations. A `ref T` extracted from `Some` remains subject to provenance, lifetime, and access restrictions.

```cvolo
struct Node
{
    int Value;
}

int main()
{
    var Node node(Value: 7);
    Option<ref Node> next = (Some: ref node);

    if (next is Some current)
    {
        return current.Value == 7 ? 0 : 1;
    }

    return 1;
}
```

The optimization does not turn the reference into an owner of `node` or extend the node's lifetime.

## Nested Optional Values

`Option<Option<int>>` has at least three distinguishable states:

| State | Meaning |
| --- | --- |
| `None` | Outer value is absent. |
| `Some(None)` | Outer value is present but inner value is absent. |
| `Some(Some(7))` | Both values are present; payload is 7. |

If the inner layer uses NPO, the outer layer must still distinguish `None` from `Some(None)`. The same zero pattern cannot be applied unconditionally to all layers.

Repeated `?` abbreviations are unnecessary: nesting can be expressed explicitly using the generic type.

## Matching and Ownership

If `T` owns a resource, `Option<T>` must not acquire the right to copy that resource arbitrarily. By-value handling may transfer ownership of the active payload, while matching by reference can avoid moving the container.

```cvolo
struct Resource
{
    int Id;
}

extension Resource
{
    ~Resource()
    {
    }
}

int ReadId(ref Option<Resource> value)
{
    switch (ref value)
    {
        case Some resource:
            return resource.Id;

        case None:
            return -1;
    }
}
```

A reference to the payload must not outlive the container or an operation that invalidates its active variant. When replacing `Some` with `None`, the old live payload must be destroyed unless moved to another owner.

An empty variant, a moved value, and uninitialized storage are distinct states. A resource cannot be extracted from `None`, but the `None` container itself remains a valid value. See [ownership analysis](09-ownership-and-move-paths.md) for details.

## The `??` and `?.` Operators

`??` evaluates its fallback only when the value is absent. With a fallback expression of type `T`, the result is the extracted or fallback value; with a compatible `Option<T>` fallback, the optional layer can be preserved.

```cvolo
int? value = Option.None;
int fallback = value ?? 10;
int? preserved = value ?? Option<int> { Some = 10 };
```

`?.` performs access only for `Some`. Its receiver expression is evaluated once. Arguments to a skipped call are not evaluated. If the operation returns `Option<T>`, the outer optional layer must not automatically be merged with the inner layer: that would change the meaning of `Some(None)`.

## Representation Restrictions

Raw `null` belongs to the unsafe address model. It does not replace `Option.None` in ordinary code. NPO does not provide a means of bypassing this rule.

The existence, concrete width, and location of a discriminant are not a portable serialization format. Use semantic matching, and use explicitly agreed representations for external ABI.

See the [Option reference](../base/02-option.md) and [Type Layout and ABI](12-type-layout-and-abi.md).
