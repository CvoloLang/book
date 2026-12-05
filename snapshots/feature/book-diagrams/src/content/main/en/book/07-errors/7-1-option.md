# 7.1 Optional Values (`Option<T>` and `T?`)

A search for an object by its identifier does not always succeed. For example, a player might request a checkpoint that does not exist on the map. If a function returns an `int` coordinate, the caller cannot distinguish a missing checkpoint from a valid coordinate without an additional convention. Neither `0` nor `-1` means absence on its own: both can be valid coordinates.

Cvolo provides `Option<T>` for such situations. It represents **either a value of type `T` or its absence**, without reserving a special value among otherwise valid data.

## The Structure of `Option<T>`

`Option<T>` is a generic union from Base, the foundation of the language. It uses the same constructs introduced in [Section 4.3, "Unions"](../04-types/4-3-union.md) and [Section 4.5, "Generic Types"](../04-types/4-5-generics.md). Without methods and comments, its declaration looks like this:

```cvolo
union Option<T>
{
    void None;
    T Some;
}
```

The union has two variants:

- `None` - the value is absent; this variant carries no data;
- `Some` - a value is present; its type is determined by the argument `T`.

For example, the `Some` variant of `Option<int>` carries an `int`, while the same variant of `Option<Point>` carries a `Point` instance. In both cases, `None` indicates absence. You do not need to declare `Option<T>` yourself.

## Creating an Optional Value

Cvolo provides the shorter notation `T?` for `Option<T>`. For example, `int?` and `Option<int>` denote the same type. The shorter form is preferable in ordinary code:

```cvolo tab="Short form"
int? coordinate = 0;
int? missing = Option.None;
```

```cvolo tab="Full form"
Option<int> coordinate = Option<int>
{
    Some: 0
};

Option<int> missing = Option<int>
{
    None: void
};
```

The full form uses `:` for compatibility with the published release. The development branch extends initializer syntax; do not transfer its `=` examples to the release without verification.

In both examples, the first variable contains the number `0`, and the second holds the `None` variant. Assigning a plain value to a variable of type `T?` creates the `Some` variant. `Option.None` selects the variant without a payload when the type `Option<T>` is already known from context.

> **Important:** `int?` is not simply an `int` with an extra numeric value. It is a distinct type that represents whether a value is present. The declaration `var missing = Option.None;` is invalid because the compiler has no information from which to determine the missing payload type.

Select a variant: zero and absence remain distinct despite the same variable type.

```diagram
{
  "title": "Option<int> variants",
  "width": 650,
  "controls": [
    {
      "kind": "tabs",
      "id": "variant",
      "label": "Value",
      "options": [
        {
          "label": "Some(0)",
          "value": 0
        },
        {
          "label": "None",
          "value": 1
        },
        {
          "label": "Some(-20)",
          "value": 2
        }
      ],
      "default": 0
    }
  ],
  "caption": "Some(0) is a present value, not None. The figure shows logical form, not binary layout.",
  "body": {
    "kind": "column",
    "gap": 30,
    "children": [
      {
        "kind": "node",
        "id": "option",
        "title": "Option<int>",
        "width": 300,
        "tone": "read"
      },
      {
        "kind": "row",
        "gap": 24,
        "children": [
          {
            "kind": "node",
            "id": "tag",
            "title": "Active variant",
            "width": 220,
            "code": {
              "$switch": "variant",
              "cases": {
                "0": "Some",
                "1": "None",
                "2": "Some"
              }
            },
            "tone": "owner"
          },
          {
            "kind": "node",
            "id": "payload",
            "title": "Payload",
            "width": 220,
            "code": {
              "$switch": "variant",
              "cases": {
                "0": "0",
                "1": "—",
                "2": "-20"
              }
            },
            "tone": {
              "$switch": "variant",
              "cases": {
                "0": "read",
                "1": "neutral",
                "2": "read"
              }
            }
          }
        ]
      }
    ]
  }
}
```

## Returning an Optional Value from a Function

Let's implement a lookup for a checkpoint coordinate by identifier. For this example, the map contains two checkpoints with identifiers `1` and `2`. Coordinates may be any integer.

```cvolo smoke
using System;

int? FindCheckpointX(int id)
{
    if (id == 1)
    {
        return Option<int> { Some: 0 };
    }

    if (id == 2)
    {
        return Option<int> { Some: -20 };
    }

    return Option<int> { None: void };
}

int main()
{
    val coordinate = FindCheckpointX(1);
    val missing = FindCheckpointX(3);

    if (coordinate is Some x)
    {
        Console.WriteLine(x);
    }

    if (missing is None)
    {
        Console.WriteLine("Checkpoint not found");
    }

    return 0;
}
```

```output
0
Checkpoint not found
```

The function's return type is `int?`, so the caller knows in advance that a result may be absent. Release `0.0.21-alpha` requires an explicitly constructed `Option<int>` return value: `Some` contains the coordinate and `None` has no payload. This release does not support implicitly lifting a plain number or resolving `Option.None` directly in a return expression. The `develop/0.0.21` branch (243d157) supports target-typed `return Option.None;` (`OptionNoneTargetTyped.cvl`). No valid coordinate has lost its original meaning.

The expression `coordinate is Some x` tests the active variant and makes its `int` payload available as `x`. The next article covers variant handling in more detail.

## Updating an Optional Value

As with other types, `var` controls whether the variable can be modified. For example, a game may store the identifier of a selected checkpoint and later clear the selection:

```cvolo
var int? selected = Option.None;
selected = 2;
selected = Option.None;
```

The type of `selected` remains `Option<int>` throughout. Only the active variant and its payload, if present, change.

Initializing `Option<T>` with `default` selects `None`:

```cvolo tab="Contextual default"
int? selected = default;
```

```cvolo tab="Explicit type"
int? selected = default(int?);
```

Absence is a valid initialized state, not an uninitialized variable.

## Optional References

An ordinary safe `ref Point` must refer to an existing value. If a reference itself may be absent, use `ref Point?`. For example, a reference to a selected object in a user interface may initially be absent and later refer to an existing instance.

```cvolo
struct Point
{
    int X;
    int Y;
}

var point = Point
{
    X: 10,
    Y: 20
};

var ref Point? selected = ref point;
selected = Option.None;
```

Here, the reference itself is optional, not the value to which it refers. Absence is represented by `None`, not `null`. Safe optional values use the `Option` model; raw `null` belongs to pointer operations in unsafe code.

## What's Next

[Section 7.2, "Working with Optional Values"](7-2-optional-values.md) covers variant checks, fallback values, and conditional access to fields and methods.
