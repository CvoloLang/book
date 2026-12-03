# 7. Custom Collections and Ownership

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

This is a final-stage 0.0.22 proposal, after the 0.0.21 architecture and before Shared refvar in 0.0.23. User-defined collections should participate in storage and ownership analysis without a prescribed collection implementation.

## Storage is not a live object

```cvolo
[OwningStorage(buffer)]
[StorageExtent(buffer, capacity)]
[ElementState(buffer, IsElementLive)]
public struct List<T>
{
    T* buffer;
    nuint count;
    nuint capacity;
}

public extension List<T>
{
    bool IsElementLive(ref this, nuint index)
    {
        return index < count;
    }
}
```

This is candidate API syntax and a prefix description, **not a complete safe List**. Capacity slots are allocated but only the first count contain live objects. IsElementLive cannot prove its own count <= capacity invariant, allocation ownership, bounds or lifetime. The compiler must verify the contract or account for an explicit trusted unsafe boundary. Attributes do not themselves move or destroy resources.

Try initializing a slot and taking the last element. Capacity is fixed to four here; growth and payload are intentionally not modeled.

```diagram
{
  "title": "Live elements and allocated storage",
  "caption": "Teaching model of a four-slot prefix, not a List<T> implementation.",
  "width": 660,
  "controls": [
    {
      "kind": "number",
      "id": "count",
      "label": "Count",
      "min": 0,
      "max": 4,
      "default": 2,
      "visibleWhen": false
    }
  ],
  "actions": [
    {
      "id": "append",
      "label": "Initialize",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$var": "count"
          },
          4
        ]
      },
      "updates": [
        {
          "target": "count",
          "op": "increment"
        }
      ]
    },
    {
      "id": "take",
      "label": "Take last",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$var": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "count",
          "op": "increment",
          "value": -1
        }
      ]
    },
    {
      "id": "reset",
      "label": "Reset",
      "updates": [
        {
          "target": "count",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 12,
    "children": [
      {
        "kind": "metric",
        "title": "Count / Capacity",
        "code": {
          "$concat": [
            {
              "$var": "count"
            },
            " / 4"
          ]
        },
        "width": 200
      },
      {
        "kind": "row",
        "gap": 8,
        "children": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "[0]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  0,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "Live",
              "else": "Vacant"
            },
            "tone": {
              "$if": {
                "$op": "lt",
                "args": [
                  0,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "owner",
              "else": "neutral"
            },
            "width": 135
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "[1]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  1,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "Live",
              "else": "Vacant"
            },
            "tone": {
              "$if": {
                "$op": "lt",
                "args": [
                  1,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "owner",
              "else": "neutral"
            },
            "width": 135
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "[2]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  2,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "Live",
              "else": "Vacant"
            },
            "tone": {
              "$if": {
                "$op": "lt",
                "args": [
                  2,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "owner",
              "else": "neutral"
            },
            "width": 135
          },
          {
            "kind": "node",
            "id": "slot-3",
            "title": "[3]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  3,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "Live",
              "else": "Vacant"
            },
            "tone": {
              "$if": {
                "$op": "lt",
                "args": [
                  3,
                  {
                    "$var": "count"
                  }
                ]
              },
              "then": "owner",
              "else": "neutral"
            },
            "width": 135
          }
        ]
      },
      {
        "kind": "text",
        "text": "Allocation remains; slot liveness changes."
      }
    ]
  }
}
```

Take transfers the object and makes its source unavailable without destroying the transferred resource. Destroy destroys a live object once; replace cleans up the old object and installs the new one in the established order. Borrow does not transfer ownership; relocate preserves unique ownership and invalidates affected references.

## Custom representation
List may use count/capacity; RingBuffer head/count/capacity; ObjectPool a free list or bitmap; Dictionary control tags and key/value places. LinkedList and BTree need multiple regions and owning/non-owning links. Graph/arena may have cyclic non-owning edges with an external owner. These are acceptance targets, not a list of verified implemented collections.

Candidate method attributes: ElementInitialize, ElementTake, ElementDestroy, ElementReplace, ElementBorrow, OwnershipTransfer. They describe effects to be checked, not replacement assignment operations. Success and failure can have different effects; returned references require proven origin and lifetime.

## The cost of safety
Ordinary unannotated types retain existing rules. Proven facts need no unnecessary runtime checks. A permitted uncertain operation needs a sufficient check before the unsafe action; safe code is rejected if neither proof nor supported checking is sufficient. Partially available owners carry necessary liveness and cleanup facts across supported boundaries. No compulsory bitmap, GC, global registry or per-slot object. This is not a promise of zero overhead for every operation.

Public attributes, argument roles, proof limits, ABI and conditional effects require approval; do not treat them as ready SDK APIs. Shared refvar belongs to a separate later release.

Next: [inspecting the effective type](08-tooling.md).

**Design sources:** [Extensible Storage and Ownership Contracts](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Extensible%20Storage%20and%20Ownership%20Contracts.md).
