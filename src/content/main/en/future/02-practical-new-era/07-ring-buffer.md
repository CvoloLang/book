# 7. A Custom RingBuffer and Liveness

> **Future concept (0.0.22).** This is a design scenario, not a working program. Syntax from design INCs and new educational combinations are prospective; figures model semantics rather than execute the compiler.

An ordinary List can describe a live prefix with count. A ring buffer needs more: live elements can wrap around the end of allocated storage. The new storage contract should preserve custom representation, not require identical fields in every container.

## Example invariant

For teaching capacity 4, head=3 and count=2, slots 3 and 0 are live. Tail=(head+count) mod 4 is 1. Enqueue and Take change liveness; their buttons are disabled when full or empty respectively. The model defines neither a public RingBuffer syntax nor an allocator implementation.


```diagram
{
  "title": "Ring buffer: liveness and order",
  "caption": "Four slots. Models head/count and liveness only, not payloads or borrows.",
  "width": 660,
  "controls": [
    {
      "kind": "number",
      "id": "head",
      "label": "Head",
      "min": 0,
      "max": 3,
      "default": 3,
      "visibleWhen": false
    },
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
      "id": "push",
      "label": "Enqueue",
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
      "id": "pop",
      "label": "Take",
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
          "target": "head",
          "op": "set",
          "value": {
            "$op": "mod",
            "args": [
              {
                "$op": "add",
                "args": [
                  {
                    "$var": "head"
                  },
                  1
                ]
              },
              4
            ]
          }
        },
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
          "target": "head",
          "op": "reset"
        },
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
        "kind": "row",
        "gap": 10,
        "children": [
          {
            "kind": "metric",
            "title": "Head",
            "code": {
              "$concat": [
                {
                  "$var": "head"
                }
              ]
            },
            "width": 150
          },
          {
            "kind": "metric",
            "title": "Count",
            "code": {
              "$concat": [
                {
                  "$var": "count"
                }
              ]
            },
            "width": 150
          },
          {
            "kind": "metric",
            "title": "Tail",
            "code": {
              "$concat": [
                {
                  "$op": "mod",
                  "args": [
                    {
                      "$op": "add",
                      "args": [
                        {
                          "$var": "head"
                        },
                        {
                          "$var": "count"
                        }
                      ]
                    },
                    4
                  ]
                }
              ]
            },
            "width": 150
          }
        ]
      },
      {
        "kind": "row",
        "gap": 8,
        "children": [
          {
            "kind": "node",
            "id": "ring-0",
            "title": "[0]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              0,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              0,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
            "id": "ring-1",
            "title": "[1]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              1,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              1,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
            "id": "ring-2",
            "title": "[2]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              2,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              2,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
            "id": "ring-3",
            "title": "[3]",
            "text": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              3,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
                  {
                    "$op": "mod",
                    "args": [
                      {
                        "$op": "add",
                        "args": [
                          {
                            "$op": "sub",
                            "args": [
                              3,
                              {
                                "$var": "head"
                              }
                            ]
                          },
                          4
                        ]
                      },
                      4
                    ]
                  },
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
        "kind": "node",
        "title": "Allocation",
        "text": "All four slots remain allocated.",
        "tone": "read",
        "width": 540
      }
    ]
  }
}
```

## What a contract should describe

| Operation | Necessary transition |
| --- | --- |
| Enqueue | Valid vacant slot becomes live, without dropping uninitialized payload |
| Take | Transfers a live object and makes its former slot unavailable |
| Destroy | Destroys a live object exactly once |
| Borrow | Returns a reference with proven origin and lifetime, without ownership transfer |
| Relocate | Transfers unique ownership and invalidates affected references |

An empty Take does not have the effects of successful extraction; arguments consumed independently of the outcome do not automatically become available again. Wraparound must not falsely mark an entire prefix live. Proven liveness does not establish bounds, alignment, provenance or non-overlapping borrows. A pointer and predicate do not by themselves prove container correctness.

Candidate OwningStorage, StorageExtent, ElementState and method effect attributes appear in the [collections chapter](../01-new-era/07-collections.md). We do not freeze RingBuffer field names or annotations: argument roles, purity, invariant checking, error outcomes and ABI remain open. No compulsory bitmap, GC or hidden per-slot object. The model does not prove arbitrary algorithms verifiable.

**Related INCs:** [Extensible Storage and Ownership Contracts](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Extensible%20Storage%20and%20Ownership%20Contracts.md).
