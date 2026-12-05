# 4.9 Stack and Heap

Values require memory while a program runs. Systems programming must account not only for the type and contents of data, but also for how that memory is allocated.

Cvolo normally uses the stack for local values, while explicit dynamic allocation uses the heap and the `heap` keyword.

## Stack

The **stack** is a memory region associated with function calls. A function call may reserve stack space for its local data; when the call completes, that space becomes available for subsequent calls.

For example, calculating the visible region of a game world only requires temporarily storing the coordinates of two points:

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

int main()
{
    var min = Point
    {
        X = 10,
        Y = 20
    };

    var max = Point
    {
        X = 810,
        Y = 620
    };

    val width = max.X - min.X;
    val height = max.Y - min.Y;

    Console.WriteLine($"{width} x {height}");
    return 0;
}
```

```output
800 x 600
```

The size of `Point` is known to the compiler. These local values do not require dynamic heap allocation. In practice, the compiler may also keep individual values in processor registers or eliminate unnecessary memory accesses during optimization.

Ordinary fixed-size arrays, introduced in [Section 2.8, "Arrays"](../02-basics/2-8-arrays.md), can also be created without `heap`:

```cvolo
var int[4] damageEvents = { 15, 20, 10, 5 };
```

The element count is part of the array type and is known at compile time. Stack capacity is limited, so large temporary buffers are not always suitable for stack storage. In the current version, Cvolo reports an error if the estimated size of a single local array exceeds 1 MiB (1,048,576 bytes). This is a per-array size check, not a guarantee against total stack overflow.

## Heap

The **heap** is a memory region from which a program can allocate blocks of the required size at runtime. Unlike ordinary local values, memory allocated this way is not part of the current function's stack.

The heap is useful when the amount of data is unknown in advance or too large to place on the stack.

### Dynamically allocating memory for elements

For example, a game system may process a list of visible objects. The number of objects is known only at runtime, so the working buffer size cannot be expressed as a fixed-size array type.

Create a function that allocates a temporary identifier buffer for a given number of objects. To avoid depending on a game library, fill the buffer with sequential identifiers:

```cvolo
using System;

void ProcessVisibleObjects(int visibleCount)
{
    if (visibleCount <= 0)
    {
        return;
    }

    var int[] objectIds = heap int[visibleCount];

    for (var i = 0; i < visibleCount; i += 1)
    {
        objectIds[i] = i + 1;
    }

    Console.WriteLine($"Object count: {objectIds.Length}");
    Console.WriteLine($"Last ID: {objectIds[visibleCount - 1]}");
}

int main()
{
    ProcessVisibleObjects(3);
    ProcessVisibleObjects(5);
    return 0;
}
```

```output
Object count: 3
Last ID: 3
Object count: 5
Last ID: 5
```

`heap int[visibleCount]` allocates heap memory for `visibleCount` elements of type `int`. The count can differ on every function call. Here it must be positive, so the function checks it before allocation. Do not rely on automatic validation of negative sizes or allocation-failure handling in the current compiler version.

The variable `objectIds` has type `int[]`, a slice through which the allocated elements are accessible. The slice stores the address of the data region and the element count, not the elements themselves. `Length` returns their count. Elements are read and modified by index, just as in an ordinary array.

Compare the fixed-size `damageEvents` array from the stack section with `objectIds` after initialization during `ProcessVisibleObjects(3)`. Switch between these two independent examples in the diagram:

```diagram
{
  "title": "Array and slice: two storage models",
  "width": 710,
  "controls": [
    {
      "kind": "tabs",
      "id": "storage",
      "label": "Representation",
      "options": [
        {
          "label": "int[4]",
          "value": 0
        },
        {
          "label": "int[]",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "caption": {
    "$switch": "storage",
    "cases": {
      "0": "Four damageEvents elements live within the value; length is part of the type.",
      "1": "objectIds holds address and Length. Three elements live in an allocated buffer."
    }
  },
  "body": {
    "$switch": "storage",
    "cases": {
      "0": {
        "kind": "column",
        "gap": 32,
        "children": [
          {
            "kind": "group",
            "title": "Stack",
            "children": [
              {
                "kind": "node",
                "id": "array",
                "title": "int[4] damageEvents",
                "width": 300
              },
              {
                "kind": "cells",
                "children": [
                  {
                    "kind": "node",
                    "id": "a0",
                    "title": "[0]",
                    "width": 110,
                    "code": "15",
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "a1",
                    "title": "[1]",
                    "width": 110,
                    "code": "20",
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "a2",
                    "title": "[2]",
                    "width": 110,
                    "code": "10",
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "a3",
                    "title": "[3]",
                    "width": 110,
                    "code": "5",
                    "tone": "read"
                  }
                ]
              }
            ]
          },
          {
            "kind": "node",
            "id": "heap",
            "title": "Heap not used",
            "width": 300
          }
        ]
      },
      "1": {
        "kind": "column",
        "gap": 32,
        "children": [
          {
            "kind": "group",
            "title": "Stack",
            "children": [
              {
                "kind": "node",
                "id": "slice",
                "title": "int[] objectIds",
                "width": 300
              },
              {
                "kind": "row",
                "gap": 24,
                "children": [
                  {
                    "kind": "node",
                    "id": "address",
                    "title": "Data address",
                    "width": 180,
                    "code": "A",
                    "tone": "owner"
                  },
                  {
                    "kind": "node",
                    "id": "len",
                    "title": "Length",
                    "width": 180,
                    "code": "3"
                  }
                ]
              }
            ]
          },
          {
            "kind": "group",
            "title": "Heap · heap int[visibleCount]",
            "children": [
              {
                "kind": "cells",
                "children": [
                  {
                    "kind": "node",
                    "id": "b0",
                    "title": "[0]",
                    "width": 130,
                    "code": "1",
                    "tone": "owner"
                  },
                  {
                    "kind": "node",
                    "id": "b1",
                    "title": "[1]",
                    "width": 130,
                    "code": "2",
                    "tone": "owner"
                  },
                  {
                    "kind": "node",
                    "id": "b2",
                    "title": "[2]",
                    "width": 130,
                    "code": "3",
                    "tone": "owner"
                  }
                ]
              }
            ]
          }
        ]
      }
    }
  },
  "edges": {
    "$switch": "storage",
    "cases": {
      "0": [],
      "1": [
        {
          "from": "address",
          "to": "b0",
          "fromSide": "bottom",
          "toSide": "top"
        }
      ]
    }
  }
}
```

A fixed-size array's element count is part of its type. A slice stores its length alongside the address, and the length may be determined at runtime. The type `int[]` does not by itself imply ownership: in this example, `objectIds` owns the buffer obtained through `heap`.

Memory allocated by `heap int[count]` is not automatically filled with zeros. Write values into the elements before reading them, as the loop in `ProcessVisibleObjects` does.

> **Important:** A dynamically selected size does not mean that the buffer grows automatically. Once the buffer in this example has been allocated, its element count remains fixed.

### Allocating memory for a structure instance

`heap` can allocate not only a sequence of elements but also an individual structure instance. For example, when constructing an object's state:

```cvolo tab="Ordinary initialization"
var point = Point
{
    X = 10,
    Y = 20
};
```

```cvolo tab="Heap allocation"
var point = heap Point
{
    X = 10,
    Y = 20
};
```

The first tab constructs an ordinary local value. The second allocates heap memory for `Point` and initializes the instance in that memory. Its coordinates can be accessed through `point` in the usual way:

```cvolo
point.X += 5;
Console.WriteLine(point.X); // 15
```

In both cases, the type of `point` is `Point`. Ordinary initialization stores the fields inside the local value. With `heap`, the compiler stores an internal address of the allocated instance and tracks memory ownership. Accessing fields does not require explicitly dereferencing a pointer.

```diagram
{
  "title": "Two ways to store Point",
  "width": 700,
  "controls": [
    {
      "kind": "tabs",
      "id": "storage",
      "label": "Storage",
      "options": [
        {
          "label": "Ordinary value",
          "value": 0
        },
        {
          "label": "heap Point",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "caption": "Same Point type and point.X / point.Y access; storage is schematic, without optimizations.",
  "body": {
    "$switch": "storage",
    "cases": {
      "0": {
        "kind": "column",
        "gap": 32,
        "children": [
          {
            "kind": "group",
            "title": "Stack · point : Point",
            "children": [
              {
                "kind": "row",
                "gap": 24,
                "children": [
                  {
                    "kind": "node",
                    "id": "x",
                    "title": "X",
                    "width": 180,
                    "code": "10",
                    "tone": "read"
                  },
                  {
                    "kind": "node",
                    "id": "y",
                    "title": "Y",
                    "width": 180,
                    "code": "20",
                    "tone": "read"
                  }
                ]
              }
            ]
          },
          {
            "kind": "node",
            "id": "heap",
            "title": "Heap not used",
            "width": 300
          }
        ]
      },
      "1": {
        "kind": "column",
        "gap": 32,
        "children": [
          {
            "kind": "group",
            "title": "Stack · point : Point",
            "children": [
              {
                "kind": "node",
                "id": "address",
                "title": "Instance address",
                "width": 280,
                "code": "A",
                "tone": "owner"
              }
            ]
          },
          {
            "kind": "group",
            "id": "value",
            "title": "Heap · Point",
            "children": [
              {
                "kind": "row",
                "gap": 24,
                "children": [
                  {
                    "kind": "node",
                    "id": "x",
                    "title": "X",
                    "width": 180,
                    "code": "10",
                    "tone": "owner"
                  },
                  {
                    "kind": "node",
                    "id": "y",
                    "title": "Y",
                    "width": 180,
                    "code": "20",
                    "tone": "owner"
                  }
                ]
              }
            ]
          }
        ]
      }
    }
  },
  "edges": {
    "$switch": "storage",
    "cases": {
      "0": [],
      "1": [
        {
          "from": "address",
          "to": "value",
          "fromSide": "bottom",
          "toSide": "top"
        }
      ]
    }
  }
}
```

`heap` affects how data is stored and how memory is managed. It is not necessary for every structure instance: `Point` is small, so an ordinary local value is generally sufficient here.

### Allocating memory with a constructor

If a structure has a constructor, it can be invoked during heap allocation. Use `PlayerState` and its constructor from the preceding article:

```cvolo
var player = heap PlayerState(10, 20, 100);
```

Memory for the instance is allocated first, and the constructor initializes it directly in that memory. Accessing `player.Health` is no different from accessing the field of an ordinary local instance.

## Releasing memory

Dynamically allocated memory must be released when it is no longer needed. In safe Cvolo code, the compiler manages the release of memory for local values created with `heap` according to ownership. In these examples, the programmer does not need to call a deallocation function manually.

For example, `objectIds` in `ProcessVisibleObjects` is no longer needed when the function completes. If ownership of the buffer has not been transferred to another value, the allocated memory is released when the function exits.

For a single structure instance created with `heap`, the compiler calls its destructor, if declared, before releasing the memory. This extends the mechanism described in [Section 4.8, "Constructors and Destructors"](4-8-constructors-and-destructors.md). In the current implementation, do not extend that guarantee to automatic destruction of every element of a dynamic buffer of structures with destructors. The buffer shown here contains ordinary `int` values that require no destructor.

Heap allocation does not make a value live indefinitely: its lifetime is governed by ownership rules, not by the mere use of `heap`.

The simulation below illustrates allocating and releasing memory blocks. It is an abstract fixed-block pool, not the actual Cvolo allocator or its ownership rules.

```diagram
{
  "title": "Fixed-block allocator",
  "width": 740,
  "caption": "Illustrative model. Allocate the first free block or release a particular occupied block.",
  "controls": [
    {
      "kind": "blocks",
      "id": "heap",
      "label": "16-byte blocks",
      "count": 8,
      "blockBytes": 16,
      "default": 37
    }
  ],
  "body": {
    "kind": "column",
    "gap": 15,
    "children": [
      {
        "$mask": "heap",
        "pick": "layout"
      },
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "title": "Capacity",
            "code": {
              "$format": "bytes",
              "value": {
                "$mask": "heap",
                "pick": "capacity"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 24
            }
          },
          {
            "kind": "metric",
            "title": "Used",
            "code": {
              "$format": "bytes",
              "value": {
                "$mask": "heap",
                "pick": "used"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 24
            }
          },
          {
            "kind": "metric",
            "title": "Free",
            "code": {
              "$format": "bytes",
              "value": {
                "$mask": "heap",
                "pick": "free"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 24
            }
          }
        ]
      }
    ]
  }
}
```

## When should you use the stack or heap?

| Property | Stack | Heap |
| --- | --- | --- |
| Typical case | Small local values and fixed-size arrays | Dynamic or large amounts of data |
| Data size | Usually known at compile time | May be determined at runtime |
| Allocation | As part of function execution | Explicitly through `heap` |
| Release | At the end of the relevant lifetime | Automatically when ownership of the allocated memory ends |

Prefer ordinary local values when dynamic allocation is unnecessary. Use `heap` when the volume of data or how it is used requires it.

## What's next

In [Section 4.10, "Ownership, Copying, and Moving"](4-10-ownership.md), we will examine how Cvolo determines who is responsible for a value and its resources during assignments and function calls.
