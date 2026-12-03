# 1. Shared refvar: Multiple Borrows of One Place

> **Future concept (0.0.23, REVIEW v5.2).** This is target semantics, not existing compiler behavior. Shared is not activated in INC 11 or New Era 0.0.22. Examples are prospective; figures are teaching models, not Cvolo execution.

In sequential code several parts of an algorithm may access the same object. Shared aims not to reject writable overlap alone when all mandatory safety premises are established.


```cvolo
var health = 100;
refvar first = ref health;
refvar second = ref health;
ref reader = ref health;
first -= 20;
second += 5;
// ACCEPT: health == 85; reader observes latest value.
```

After both operations health is 85. reader observes the current value, not a snapshot: ref means read-only access through that path, not global immutability.


```diagram
{
  "title": "Three borrows, one value",
  "width": 660,
  "controls": [
    {
      "kind": "number",
      "id": "health",
      "label": "Health",
      "default": 100,
      "min": -1000,
      "max": 1000,
      "visibleWhen": false
    }
  ],
  "actions": [
    {
      "id": "first",
      "label": "first -= 20",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$var": "health"
          },
          -981
        ]
      },
      "updates": [
        {
          "target": "health",
          "op": "increment",
          "value": -20
        }
      ]
    },
    {
      "id": "second",
      "label": "second += 5",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$var": "health"
          },
          996
        ]
      },
      "updates": [
        {
          "target": "health",
          "op": "increment",
          "value": 5
        }
      ]
    },
    {
      "id": "reset",
      "label": "Reset",
      "updates": [
        {
          "target": "health",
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
        "kind": "row",
        "gap": 10,
        "children": [
          {
            "kind": "node",
            "id": "borrow-0",
            "title": "first (refvar)",
            "text": {
              "$concat": [
                {
                  "$var": "health"
                }
              ]
            },
            "tone": "write",
            "width": 180
          },
          {
            "kind": "node",
            "id": "borrow-1",
            "title": "second (refvar)",
            "text": {
              "$concat": [
                {
                  "$var": "health"
                }
              ]
            },
            "tone": "write",
            "width": 180
          },
          {
            "kind": "node",
            "id": "borrow-2",
            "title": "reader (ref)",
            "text": {
              "$concat": [
                {
                  "$var": "health"
                }
              ]
            },
            "tone": "read",
            "width": 180
          }
        ]
      },
      {
        "kind": "metric",
        "title": "health",
        "code": {
          "$concat": [
            {
              "$var": "health"
            }
          ]
        },
        "width": 240
      },
      {
        "kind": "text",
        "text": "reader observes updates but cannot write."
      }
    ]
  }
}
```

This is ordinary value mutation, not ownership transfer. Writing through reader remains invalid. Shared does not authorize releasing a resource through arbitrary borrows.


```cvolo
var int[] numbers = heap int[5];
refvar a = ref numbers[0];
refvar b = ref numbers[0];
a = 1;
b = 2;
// ACCEPT only while backing remains live, in bounds and properly owned.
```

Equal indices alone do not invalidate sequential writes. Both accesses must still be in bounds, target a live initialized payload, have the required capability and valid backing. Unknown index equality does not establish disjointness.

## Shared access is not invalidation


```cvolo
refvar hp = ref world.Player.Health;
world.UpdatePhysics();      // ACCEPT if verified not to invalidate the dependent storage/resource.
hp -= 10;
```

This is accepted only when the actual UpdatePhysics implementation is verified not to invalidate dependent storage/resources. Neighboring writes or stable value mutation do not themselves destroy a borrow.


```cvolo
refvar enemy = ref world.Enemies[0];
world.RemoveAllEnemies();   // REJECT when this may invalidate enemy's backing.
enemy.Health -= 10;
```

If RemoveAllEnemies may invalidate backing and the reference is used later, reject. Reusing the same numeric address in a new allocation does not restore the old reference.


```diagram
{
  "title": "Mutation versus invalidation",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Operation",
      "default": "0",
      "options": [
        {
          "label": "Stable write",
          "value": "0"
        },
        {
          "label": "Reallocate",
          "value": "1"
        },
        {
          "label": "Past last use",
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
            "title": "Borrow",
            "text": "refvar to live slot",
            "tone": "write",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Operation",
            "text": "Scalar changes, slot stays live",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Later use allowed when other proofs hold",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Borrow",
            "text": "Reference to old backing",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Operation",
            "text": "Old allocation ends",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Later use is invalid",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Borrow",
            "text": "No surviving copy remains usable (proved)",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Operation",
            "text": "Relocation",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Not blocked by this borrow",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Sequential Shared does not authorize concurrent writes. It also does not imply LLVM noalias, readonly or invariant.load from reference kind alone. The old Exclusive behavior remains until the release gate; a separate article explains project policy after activation.

[Source INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
