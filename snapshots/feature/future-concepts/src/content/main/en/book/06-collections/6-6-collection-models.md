# 6.6 Collection Models

Arrays and slices provide an indexed sequence of elements. Collections can be implemented on top of such storage by defining additional rules for insertion, removal and access.

These are **abstract collection models**, not ready-made types or methods from the Cvolo standard library. Button names denote model operations. The diagrams neither compile source code nor simulate the actual allocator, and they do not establish implementation capacity limits. All four editors operate independently; the six-element limit is for readability.

## List

A list allows indexed access, appending, insertion and removal at arbitrary positions. In this model, insertion shifts subsequent elements right, while removal shifts them left. Try inserting 40 at index 1: the original elements at indices 1 and 2 change position.

A list implemented on a contiguous buffer must distinguish the number of occupied elements from allocated capacity. When no space remains, growth requires a new buffer and moving or copying elements according to their types.

```diagram
{
  "title": "List",
  "width": 740,
  "controls": [
    {
      "kind": "list",
      "id": "items",
      "label": "Items",
      "itemType": "number",
      "maxLength": 6,
      "default": [
        10,
        20,
        30
      ]
    },
    {
      "kind": "number",
      "id": "value",
      "label": "Value",
      "min": -999,
      "max": 999,
      "default": 40
    },
    {
      "kind": "number",
      "id": "index",
      "label": "Index",
      "min": 0,
      "max": 5,
      "default": 1
    }
  ],
  "data": {
    "count": {
      "$op": "length",
      "args": [
        {
          "$var": "items"
        }
      ]
    }
  },
  "actions": [
    {
      "id": "add",
      "label": "Add",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        }
      ]
    },
    {
      "id": "insert",
      "label": "Insert",
      "enabledWhen": {
        "$op": "and",
        "args": [
          {
            "$op": "lt",
            "args": [
              {
                "$ref": "count"
              },
              6
            ]
          },
          {
            "$op": "lte",
            "args": [
              {
                "$var": "index"
              },
              {
                "$ref": "count"
              }
            ]
          }
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        },
        {
          "target": "items",
          "op": "set",
          "value": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$var": "position"
                  },
                  {
                    "$var": "index"
                  }
                ]
              },
              "then": {
                "$var": "entry"
              },
              "else": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    {
                      "$var": "index"
                    }
                  ]
                },
                "then": {
                  "$var": "value"
                },
                "else": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$var": "position"
                        },
                        1
                      ]
                    }
                  ]
                }
              }
            }
          }
        }
      ]
    },
    {
      "id": "replace",
      "label": "Set at index",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$var": "index"
          },
          {
            "$ref": "count"
          }
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "set",
          "value": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "$if": {
                "$op": "eq",
                "args": [
                  {
                    "$var": "position"
                  },
                  {
                    "$var": "index"
                  }
                ]
              },
              "then": {
                "$var": "value"
              },
              "else": {
                "$var": "entry"
              }
            }
          }
        }
      ]
    },
    {
      "id": "remove",
      "label": "RemoveAt",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$var": "index"
          },
          {
            "$ref": "count"
          }
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove",
          "index": {
            "$var": "index"
          }
        }
      ]
    },
    {
      "id": "clear",
      "label": "Clear",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "set",
          "value": []
        }
      ]
    },
    {
      "id": "reset",
      "label": "Reset",
      "updates": [
        {
          "target": "items",
          "op": "reset"
        },
        {
          "target": "value",
          "op": "reset"
        },
        {
          "target": "index",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 14,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Count",
            "code": {
              "$format": "number",
              "value": {
                "$ref": "count"
              }
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Limit",
            "code": "6",
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "At index",
            "code": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$var": "index"
                  },
                  {
                    "$ref": "count"
                  }
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$var": "index"
                    }
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          }
        ]
      },
      {
        "kind": "text",
        "text": "Indexed elements"
      },
      {
        "kind": "row",
        "gap": 6,
        "children": {
          "$if": {
            "$op": "gt",
            "args": [
              {
                "$ref": "count"
              },
              0
            ]
          },
          "then": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "kind": "node",
              "id": {
                "$concat": [
                  "slot-",
                  {
                    "$var": "position"
                  }
                ]
              },
              "title": {
                "$format": "number",
                "value": {
                  "$var": "entry"
                }
              },
              "text": {
                "$concat": [
                  "[",
                  {
                    "$var": "position"
                  },
                  "]"
                ]
              },
              "width": 88,
              "tone": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    {
                      "$var": "index"
                    }
                  ]
                },
                "then": "owner",
                "else": "read"
              }
            }
          },
          "else": [
            {
              "kind": "node",
              "title": "Empty collection",
              "width": 250
            }
          ]
        }
      }
    ]
  },
  "caption": "Integer values; six slots for this example. The limit is not an implementation capacity."
}
```

## Stack (LIFO)

A stack removes the last inserted element first. `Push` places a value on top; `Pop` removes the top. A stack can represent undo history, for example. An empty stack has no top; the model disables removal.

```diagram
{
  "title": "Stack (LIFO)",
  "width": 740,
  "controls": [
    {
      "kind": "list",
      "id": "items",
      "label": "Items",
      "itemType": "number",
      "maxLength": 6,
      "default": [
        10,
        20,
        30
      ]
    },
    {
      "kind": "number",
      "id": "value",
      "label": "Value",
      "min": -999,
      "max": 999,
      "default": 40
    }
  ],
  "data": {
    "count": {
      "$op": "length",
      "args": [
        {
          "$var": "items"
        }
      ]
    }
  },
  "actions": [
    {
      "id": "push",
      "label": "Push",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        }
      ]
    },
    {
      "id": "pop",
      "label": "Pop",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove"
        }
      ]
    },
    {
      "id": "clear",
      "label": "Clear",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "set",
          "value": []
        }
      ]
    },
    {
      "id": "reset",
      "label": "Reset",
      "updates": [
        {
          "target": "items",
          "op": "reset"
        },
        {
          "target": "value",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 14,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Count",
            "code": {
              "$format": "number",
              "value": {
                "$ref": "count"
              }
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Limit",
            "code": "6",
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "Top",
            "code": {
              "$if": {
                "$op": "gt",
                "args": [
                  {
                    "$ref": "count"
                  },
                  0
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$ref": "count"
                        },
                        1
                      ]
                    }
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          }
        ]
      },
      {
        "kind": "text",
        "text": "Bottom → top"
      },
      {
        "kind": "row",
        "gap": 6,
        "children": {
          "$if": {
            "$op": "gt",
            "args": [
              {
                "$ref": "count"
              },
              0
            ]
          },
          "then": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "kind": "node",
              "id": {
                "$concat": [
                  "slot-",
                  {
                    "$var": "position"
                  }
                ]
              },
              "title": {
                "$format": "number",
                "value": {
                  "$var": "entry"
                }
              },
              "text": {
                "$concat": [
                  "[",
                  {
                    "$var": "position"
                  },
                  "]"
                ]
              },
              "width": 88,
              "tone": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$ref": "count"
                        },
                        1
                      ]
                    }
                  ]
                },
                "then": "owner",
                "else": "read"
              }
            }
          },
          "else": [
            {
              "kind": "node",
              "title": "Empty collection",
              "width": 250
            }
          ]
        }
      }
    ]
  },
  "caption": "Integer values; six slots for this example. The limit is not an implementation capacity."
}
```

## Queue (FIFO)

A queue removes the earliest inserted element first. `Enqueue` appends a value; `Dequeue` removes the front. A queue can hold pending events, for example. A ring-buffer implementation need not shift data on each removal.

```diagram
{
  "title": "Queue (FIFO)",
  "width": 740,
  "controls": [
    {
      "kind": "list",
      "id": "items",
      "label": "Items",
      "itemType": "number",
      "maxLength": 6,
      "default": [
        10,
        20,
        30
      ]
    },
    {
      "kind": "number",
      "id": "value",
      "label": "Value",
      "min": -999,
      "max": 999,
      "default": 40
    },
    {
      "kind": "number",
      "id": "head",
      "label": "Head identity",
      "min": 0,
      "max": 999999,
      "default": 0,
      "visibleWhen": false
    }
  ],
  "data": {
    "count": {
      "$op": "length",
      "args": [
        {
          "$var": "items"
        }
      ]
    }
  },
  "actions": [
    {
      "id": "enqueue",
      "label": "Enqueue",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        }
      ]
    },
    {
      "id": "dequeue",
      "label": "Dequeue",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove",
          "index": 0
        },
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
              1000000
            ]
          }
        }
      ]
    },
    {
      "id": "clear",
      "label": "Clear",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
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
                  {
                    "$ref": "count"
                  }
                ]
              },
              1000000
            ]
          }
        },
        {
          "target": "items",
          "op": "set",
          "value": []
        }
      ]
    },
    {
      "id": "reset",
      "label": "Reset",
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
                  {
                    "$ref": "count"
                  }
                ]
              },
              1000000
            ]
          }
        },
        {
          "target": "items",
          "op": "reset"
        },
        {
          "target": "value",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 14,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Count",
            "code": {
              "$format": "number",
              "value": {
                "$ref": "count"
              }
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Limit",
            "code": "6",
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "Front",
            "code": {
              "$if": {
                "$op": "gt",
                "args": [
                  {
                    "$ref": "count"
                  },
                  0
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    0
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          }
        ]
      },
      {
        "kind": "text",
        "text": "Front → back"
      },
      {
        "kind": "row",
        "gap": 6,
        "children": {
          "$if": {
            "$op": "gt",
            "args": [
              {
                "$ref": "count"
              },
              0
            ]
          },
          "then": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "kind": "node",
              "id": {
                "$concat": [
                  "queue-",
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
                            "$var": "position"
                          }
                        ]
                      },
                      1000000
                    ]
                  }
                ]
              },
              "title": {
                "$format": "number",
                "value": {
                  "$var": "entry"
                }
              },
              "text": {
                "$concat": [
                  "[",
                  {
                    "$var": "position"
                  },
                  "]"
                ]
              },
              "width": 88,
              "tone": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    0
                  ]
                },
                "then": "owner",
                "else": "read"
              }
            }
          },
          "else": [
            {
              "kind": "node",
              "title": "Empty collection",
              "width": 250
            }
          ]
        }
      }
    ]
  },
  "caption": "Integer values; six slots for this example. The limit is not an implementation capacity."
}
```

## Deque

A deque allows insertion and removal at both ends. Try `PushFront`, `PushBack`, `PopFront` and `PopBack` to inspect their effect on the sequence. A deque can implement stack or queue behavior depending on the operations selected.

```diagram
{
  "title": "Deque",
  "width": 740,
  "controls": [
    {
      "kind": "list",
      "id": "items",
      "label": "Items",
      "itemType": "number",
      "maxLength": 6,
      "default": [
        10,
        20,
        30
      ]
    },
    {
      "kind": "number",
      "id": "value",
      "label": "Value",
      "min": -999,
      "max": 999,
      "default": 40
    }
  ],
  "data": {
    "count": {
      "$op": "length",
      "args": [
        {
          "$var": "items"
        }
      ]
    }
  },
  "actions": [
    {
      "id": "pushFront",
      "label": "PushFront",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        },
        {
          "target": "items",
          "op": "set",
          "value": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "$if": {
                "$op": "lt",
                "args": [
                  {
                    "$var": "position"
                  },
                  0
                ]
              },
              "then": {
                "$var": "entry"
              },
              "else": {
                "$if": {
                  "$op": "eq",
                  "args": [
                    {
                      "$var": "position"
                    },
                    0
                  ]
                },
                "then": {
                  "$var": "value"
                },
                "else": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$var": "position"
                        },
                        1
                      ]
                    }
                  ]
                }
              }
            }
          }
        }
      ]
    },
    {
      "id": "pushBack",
      "label": "PushBack",
      "enabledWhen": {
        "$op": "lt",
        "args": [
          {
            "$ref": "count"
          },
          6
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "append",
          "value": {
            "$var": "value"
          }
        }
      ]
    },
    {
      "id": "popFront",
      "label": "PopFront",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove",
          "index": 0
        }
      ]
    },
    {
      "id": "popBack",
      "label": "PopBack",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "remove"
        }
      ]
    },
    {
      "id": "clear",
      "label": "Clear",
      "enabledWhen": {
        "$op": "gt",
        "args": [
          {
            "$ref": "count"
          },
          0
        ]
      },
      "updates": [
        {
          "target": "items",
          "op": "set",
          "value": []
        }
      ]
    },
    {
      "id": "reset",
      "label": "Reset",
      "updates": [
        {
          "target": "items",
          "op": "reset"
        },
        {
          "target": "value",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 14,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "id": "metric-1",
            "title": "Count",
            "code": {
              "$format": "number",
              "value": {
                "$ref": "count"
              }
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-2",
            "title": "Limit",
            "code": "6",
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-3",
            "title": "Front",
            "code": {
              "$if": {
                "$op": "gt",
                "args": [
                  {
                    "$ref": "count"
                  },
                  0
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    0
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          },
          {
            "kind": "metric",
            "id": "metric-4",
            "title": "Back",
            "code": {
              "$if": {
                "$op": "gt",
                "args": [
                  {
                    "$ref": "count"
                  },
                  0
                ]
              },
              "then": {
                "$format": "number",
                "value": {
                  "$op": "at",
                  "args": [
                    {
                      "$var": "items"
                    },
                    {
                      "$op": "sub",
                      "args": [
                        {
                          "$ref": "count"
                        },
                        1
                      ]
                    }
                  ]
                }
              },
              "else": "—"
            },
            "width": 145
          }
        ]
      },
      {
        "kind": "text",
        "text": "Front → back"
      },
      {
        "kind": "row",
        "gap": 6,
        "children": {
          "$if": {
            "$op": "gt",
            "args": [
              {
                "$ref": "count"
              },
              0
            ]
          },
          "then": {
            "$map": {
              "$var": "items"
            },
            "as": "entry",
            "index": "position",
            "template": {
              "kind": "node",
              "id": {
                "$concat": [
                  "slot-",
                  {
                    "$var": "position"
                  }
                ]
              },
              "title": {
                "$format": "number",
                "value": {
                  "$var": "entry"
                }
              },
              "text": {
                "$concat": [
                  "[",
                  {
                    "$var": "position"
                  },
                  "]"
                ]
              },
              "width": 88,
              "tone": {
                "$if": {
                  "$op": "or",
                  "args": [
                    {
                      "$op": "eq",
                      "args": [
                        {
                          "$var": "position"
                        },
                        0
                      ]
                    },
                    {
                      "$op": "eq",
                      "args": [
                        {
                          "$var": "position"
                        },
                        {
                          "$op": "sub",
                          "args": [
                            {
                              "$ref": "count"
                            },
                            1
                          ]
                        }
                      ]
                    }
                  ]
                },
                "then": "owner",
                "else": "read"
              }
            }
          },
          "else": [
            {
              "kind": "node",
              "title": "Empty collection",
              "width": 250
            }
          ]
        }
      }
    ]
  },
  "caption": "Integer values; six slots for this example. The limit is not an implementation capacity."
}
```

## Value and identity

Two elements may contain the same value while representing different objects or events. The following diagram shows that after removing the first request, the second does not become the first object: position changes, but identity does not.

```diagram
{
  "title": "FIFO: request identity",
  "width": 680,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "Queued",
          "value": 0
        },
        {
          "label": "First request processed",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "motion": {
    "$switch": "step",
    "cases": {
      "0": [
        {
          "kind": "move",
          "from": "processed-a",
          "to": "request-a"
        }
      ],
      "1": [
        {
          "kind": "move",
          "from": "request-a",
          "to": "processed-a"
        }
      ]
    }
  },
  "body": {
    "kind": "column",
    "gap": 34,
    "children": [
      {
        "kind": "group",
        "title": "Queue · front on the left",
        "width": 580,
        "children": [
          {
            "kind": "row",
            "gap": 10,
            "children": {
              "$switch": "step",
              "cases": {
                "0": [
                  {
                    "kind": "node",
                    "id": "request-a",
                    "title": "A: 7",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "request-b",
                    "title": "B: 7",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "request-c",
                    "title": "C: 9",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  }
                ],
                "1": [
                  {
                    "kind": "node",
                    "id": "request-b",
                    "title": "B: 7",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "request-c",
                    "title": "C: 9",
                    "width": 114,
                    "height": 52,
                    "tone": "read"
                  },
                  {
                    "kind": "space",
                    "width": 114,
                    "height": 52
                  }
                ]
              }
            }
          }
        ]
      },
      {
        "kind": "group",
        "title": "Processed",
        "width": 580,
        "children": [
          {
            "$switch": "step",
            "cases": {
              "0": {
                "kind": "node",
                "title": "No requests",
                "width": 114,
                "height": 52
              },
              "1": {
                "kind": "node",
                "id": "processed-a",
                "title": "A: 7",
                "width": 114,
                "height": 52,
                "tone": "success"
              }
            }
          }
        ]
      }
    ]
  },
  "caption": "A and B carry the same value 7 but have different identities. A leaves; B and C retain their IDs."
}
```

## Summary

A collection implementation must separately choose its representation, resizing rules, element ownership and access contract. These decisions determine operation costs and reference safety. Cvolo implementations must follow the moving, borrowing and lifetime rules from [Chapter 4](../04-types/index.md).

The next chapter covers [optional values and error handling](../07-errors/index.md).
