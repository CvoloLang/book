# 2. Generic Type Packs

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

Ordinary generics change the type of a predefined field. What if the set of fields itself depends on arguments? A pack supplies an ordered list of types with optional future field names.

## Named entries and expansion

```cvolo
struct Data<..N>
{
    public ..N;
}

alias Sample = Data<Count: int, Enabled: bool>;
```

The concrete Data has real Count and Enabled fields. A pack exists at compile time, not as an array, tuple or runtime object. Direct field expansion requires names. Two int fields with distinct names are valid; generating a duplicate name is an error. Order and observable labels participate in specialization identity. At most one pack occurs in a parameter list, with fixed parameters before or after it. An empty pack is valid when the resulting declaration is valid.

## Reusing a sequence

```cvolo
alias ..Fields =
{
    int Count;
    bool Enabled;
};

alias Sample = Data<..Fields>;
```

A pack alias describes a sequence, not a value; generic aliases may substitute parameters. Length ..N.Length and indexing are logical, not byte offsets. The exact index syntax still needs recovery from the original INC.

## Logical grouping

```cvolo
struct Grouped<..N>
{
    public ..N Items;
}
```

Items is a logical group of flat fields, not another nested structure. Type-based selection must be unambiguous: two int entries cannot select an arbitrary field. Exact group-access syntax remains open. Direct structural requirements do not search arbitrary groups.

## Transforming entry types

```cvolo
struct Partial<..N>
{
    public ..N?;
}
```

The forms ..N[] and ..N? produce arrays and Option elementwise while preserving labels. Nested Option is not implicitly flattened. For example, an absent patch field and an explicit assignment of None are distinct states. This generates declarations, not modified values.

```diagram
{
  "title": "Pack → real fields",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Expansion",
      "options": [
        {
          "label": "Plain",
          "value": "0"
        },
        {
          "label": "Option",
          "value": "1"
        },
        {
          "label": "Repeated type",
          "value": "2"
        },
        {
          "label": "Repeated name",
          "value": "3"
        }
      ],
      "default": "0"
    }
  ],
  "body": {
    "kind": "column",
    "gap": 12,
    "children": {
      "$switch": "scenario",
      "cases": {
        "0": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "N",
            "text": "Count: int, Enabled: bool",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Data",
            "text": "int Count; bool Enabled;",
            "tone": "owner",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "N",
            "text": "Count: int, Enabled: bool",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Partial",
            "text": "int? Count; bool? Enabled;",
            "tone": "owner",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "N",
            "text": "X: int, Y: int",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Data",
            "text": "Two independent fields",
            "tone": "success",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "N",
            "text": "X: int, X: bool",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Data",
            "text": "Name collision; no resulting type",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Memory size and placement follow the ordinary layout of the concrete type, not pack order as byte offsets. Initialization, ownership, moves and destruction operate on real fields. See [guarantees and evaluation](06-guarantees.md) for static foreach. The full original Variadic Generics INC is unavailable; group selectors, argument/default details and control flow are not frozen.

## Fixed arguments around a pack

In the reconstructed model one pack may occur between fixed parameters. Consider a binding diagram, not a new declaration syntax. When one type is required on each side, the first and last arguments bind to them and the remaining arguments bind to the pack. With two arguments the middle is empty; one argument leaves a required position missing. Exact default and inference rules still need recovery.


```diagram
{
  "title": "Generic argument distribution",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Arguments",
      "default": "0",
      "options": [
        {
          "label": "A, B, C, D",
          "value": "0"
        },
        {
          "label": "A, D",
          "value": "1"
        },
        {
          "label": "A",
          "value": "2"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 12,
    "children": {
      "$switch": "scenario",
      "cases": {
        "0": [
          {
            "kind": "node",
            "title": "Leading fixed",
            "text": "A",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Pack",
            "text": "B, C",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Trailing fixed",
            "text": "D",
            "tone": "read",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Leading fixed",
            "text": "A",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Pack",
            "text": "Empty",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Trailing fixed",
            "text": "D",
            "tone": "read",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Required positions",
            "text": "Insufficient arguments",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Cannot invent a missing type",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


## A group is not a nested structure

Flat fields may be accessible through a logical group, but the addressed object is still a single physical slot. For Count:int, Limit:int, Enabled:bool, selection by int is ambiguous; named Count and Limit distinguish fields. Selecting bool is unambiguous in this model. Exact selector spelling has not been recovered, so the figure deliberately introduces no new Cvolo syntax.


```diagram
{
  "title": "Logical Items group",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Selection",
      "default": "0",
      "options": [
        {
          "label": "By name Count",
          "value": "0"
        },
        {
          "label": "By type int",
          "value": "1"
        },
        {
          "label": "By type bool",
          "value": "2"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 12,
    "children": {
      "$switch": "scenario",
      "cases": {
        "0": [
          {
            "kind": "node",
            "title": "Items",
            "text": "Count:int · Limit:int · Enabled:bool",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Concrete Count slot",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Items",
            "text": "Count:int · Limit:int · Enabled:bool",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Two candidates; require unambiguous selection",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Items",
            "text": "Count:int · Limit:int · Enabled:bool",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Single matching Enabled slot",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Pack length ..N.Length and logical index refer to the type sequence, not byte placement. Even layout optimization that reorders physical fields does not alter pack index. Two access paths to the same slot do not create independent borrow or drop obligations. Reusing an alias does not create a new nominal type; order and observable names survive. Arbitrary implicit body-based shape inference and runtime tuple storage were not selected as the pack model.

Static foreach is ordered expansion with an iteration-local binding; exact break/continue/return/defer rules remain open. Runtime type lists cannot produce packs. Embed, union, reflection and per-entry constraints have their own integration rules, not hidden changes to the original pack semantics.

[Design rationale (RU)](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/02%20-%20Variadic%20Generics.md).

Next: [type composition](03-composition.md).

**Design sources:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md).
