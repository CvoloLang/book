# 2. Ownership, Lifetime and Object Graphs

> **Future concept (0.0.23, REVIEW v5.2).** This is target semantics, not existing compiler behavior. Shared is not activated in INC 11 or New Era 0.0.22. Examples are prospective; figures are teaching models, not Cvolo execution.

## A reference does not own a resource

One live move-only resource has one responsibility for destruction. A copied ref, struct field, Option or union does not acquire that responsibility just by containing an address. Every retained borrow preserves origin and lifetime obligations.

Consider the v5.2 timeline: owner x lives from t0 to t9; r is created at t1; a copy of r is stored in holder.edge at t2; the last local use of r is t3, but holder.edge remains usable until t7. The owner cannot die before the last legal use of the retained borrow.


```diagram
{
  "title": "Last use belongs to the value",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Scenario",
      "default": "0",
      "options": [
        {
          "label": "Drop after t7",
          "value": "0"
        },
        {
          "label": "Drop at t4",
          "value": "1"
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
            "title": "t1–t3",
            "text": "Local r",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "t2–t7",
            "text": "Copy holder.edge",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "t9",
            "text": "Owner drop",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "t3",
            "text": "Local name is no longer used",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "t4",
            "text": "Owner drop",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "t7",
            "text": "Retained holder.edge still needed — reject",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Dependencies survive generic wrappers, Option, unions, captures, callbacks and returns. A function may return a borrow from a valid input or longer-lived backing with proved origin and lifetime. Returning a reference to local stack or locally owned heap storage does not itself transfer ownership.

## Cyclic borrows and one owner

The source INC shows RingOwner owning a node pool. Next/Prev are non-owning edges; a borrow cycle is not an ownership cycle.


```diagram
{
  "title": "Owning graph root",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Action",
      "default": "0",
      "options": [
        {
          "label": "Live graph",
          "value": "0"
        },
        {
          "label": "Move root",
          "value": "1"
        },
        {
          "label": "Return only ref",
          "value": "2"
        },
        {
          "label": "Drop with external borrow",
          "value": "3"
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
            "title": "RingOwner",
            "text": "Owns Pool and nodes 1, 2, 3",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Borrow links",
            "text": "1 → 2 → 3 → 1",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Cycle allowed with proved lifetime",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Old owner",
            "text": "Moved",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "New owner",
            "text": "Same stable backing; obligations transferred",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Allowed if dependent references remain valid",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Local root",
            "text": "Not transferred",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Option<ref Node> does not own nodes",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Exit",
            "text": "Invalid borrowed return rejected",
            "tone": "error",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "title": "External borrow",
            "text": "Used later",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Root drop",
            "text": "Invalidates dependent backing",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Reject",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Returning an owning root may transfer actual obligations and verified internal edges; returning only a borrowed Node cannot. Graph teardown requires external dependencies to end; internal edges may expire collectively only with verified destruction order. This is not GC. On None and early-return paths unrelated local allocations are cleaned up according to their actual owner states, not exempted due to unbound or return type.

## Does moving the owner always change the address?

No. Moving an owning heap descriptor may leave the allocation stable if the new owner covers all retained lifetimes. Moving inline storage can invalidate an old address of a child field. Replacing a nested resource may invalidate its borrows even if the outer slot stays. Freeing and allocating at the same address creates a new storage epoch.

[Source INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
