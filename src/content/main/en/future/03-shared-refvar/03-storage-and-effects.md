# 3. Containers, Effects and Identity

> **Future concept (0.0.23, REVIEW v5.2).** This is target semantics, not existing compiler behavior. Shared is not activated in INC 11 or New Era 0.0.22. Examples are prospective; figures are teaching models, not Cvolo execution.

## Owned arrays and borrowed views

The same T[] spelling or physical pointer/length layout does not establish the same ownership. Role follows the operation that produces the value.

| Value | Obligation |
| --- | --- |
| heap T[n], owning descriptor | One owner of allocation and owned elements; move transfers responsibility |
| Local T[n] | Owns inline elements, not separate heap allocation |
| View/slice/subslice | Borrows backing and range, never frees backing |
| Wrapper with owned array | Carries actual owner obligation |
| Wrapper with borrowed view | Carries dependency, not ownership |
| Unknown FFI descriptor | Do not guess role or promise safe retention without a contract |

This is a target distinction, not new array syntax or a mandatory runtime tag. If roles cannot be reliably distinguished, ambiguous operations remain unsupported pending an explicit API contract.

## Why a function may run while a borrow survives

Reachability and actual effects matter, not function names. ReadPosition may leave Health untouched; UpdatePhysics may modify Position/Velocity without invalidating Health. Reserve may destroy old backing; a callback may retain a reference beyond the call. An opaque implementation cannot be assumed effect-free for reachable storage. When an isolated local is provably unreachable, a missing summary does not by itself invalidate that local.


```diagram
{
  "title": "What the called function does",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Call",
      "default": "0",
      "options": [
        {
          "label": "UpdatePhysics",
          "value": "0"
        },
        {
          "label": "Reserve",
          "value": "1"
        },
        {
          "label": "Opaque call",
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
            "title": "Dependency",
            "text": "hp → Player.Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Verified effects",
            "text": "Stable Position/Velocity writes, no invalidation",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Later hp",
            "text": "Allowed with ordinary proofs",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Dependency",
            "text": "element → buffer.backing",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "May invalidate",
            "text": "Old allocation may end",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Later element",
            "text": "Reject",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Dependency",
            "text": "Reachable region",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Effects",
            "text": "Unknown; not an empty summary",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Later use",
            "text": "Reject without sufficient guarantees",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Effects include read, write, invalidation, owner transfer, borrow retention/return, escape, callbacks and threads. Some/None and normal/error exits need conditional effects. If a reference may point to x or y, destructive replacement potentially affects both; one cannot establish x survives by conveniently choosing y. An ordinary scalar write through such a path need not destroy either resource. Verified .cvlib summaries must bind to the actual implementation/ABI, not merely exist in a file; otherwise they are opaque. Native/unsafe promises remain trusted boundaries.

## Gameplay entity identity

In ECS it matters whether memory is valid and whether the slot still contains the same entity.


```diagram
{
  "title": "Swap-remove and identity",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Scenario",
      "default": "0",
      "options": [
        {
          "label": "Storage invalidated",
          "value": "0"
        },
        {
          "label": "Slot stays live",
          "value": "1"
        },
        {
          "label": "Generation handle",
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
            "title": "Slot",
            "text": "Old address is invalid",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "refvar",
            "text": "Later access rejected",
            "tone": "error",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Slot",
            "text": "Now holds another entity",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "refvar",
            "text": "Memory safety does not guarantee original EntityId",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "API",
            "text": "May define separate epoch policy",
            "tone": "neutral",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Handle",
            "text": "Old generation",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Resolve",
            "text": "None / error under library contract",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Not every EntityId change is a UAF; a container may separately invalidate its borrowing epoch. Generational handles are a library contract, not a hidden wrapper around every refvar. This chapter does not introduce runtime ECS.

## Resource replacement

v5.2 proposes an observable order: evaluate destination and RHS once in existing evaluation order, prepare the new payload, then destroy the old resource and commit the new owner. RHS failure before destructive replacement must not destroy the old destination merely because assignment was attempted. During Replacing, callbacks cannot read the old payload absent a separate verified contract. Abnormal destructor exits require a defined recovery policy; such safe/unbound replacements are unsupported until then. Swap is a different operation, exchanging owners without destroying both values.

The target must be reconciled with actual lowering and catch/defer/abort policy before activation. Automatic unwinding is not assumed.

[Source INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
