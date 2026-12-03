# 6.1 Slices

When processing an array, a function does not always need to know its element count at compile time. For example, when calculating total damage during a game frame, the number of events may vary. Creating a separate function for every array size would be inconvenient.

Cvolo provides **slices** for working with a sequence of elements without specifying its size in the type.

## Slice types

In [Section 2.8, "Arrays"](../02-basics/2-8-arrays.md), we used the notation `int[4]`. The number `4` is part of the array type. For a slice, use `int[]`: square brackets without a size.

A slice contains information about the location of a sequence of elements in memory and its element count. Unlike a fixed-size array, the count is not part of the slice type.

| Type | Element type | Element count |
| --- | --- | --- |
| `int[3]` | `int` | 3 |
| `int[5]` | `int` | 5 |
| `int[]` | `int` | Determined by the slice value |

## Passing an array to a function

Write a function that calculates total damage from an array of events. The calculation requires the element count and each element's value, but not a fixed size:

```cvolo smoke
using System;

int CalculateDamage(int[] events)
{
    var total = 0;

    for (var i = 0; i < events.Length; i += 1)
    {
        total += events[i];
    }

    return total;
}

int main()
{
    int[3] first = { 10, 15, 20 };
    int[5] second = { 5, 10, 15, 20, 25 };

    Console.WriteLine(CalculateDamage(first));
    Console.WriteLine(CalculateDamage(second));
    return 0;
}
```

```output
45
75
```

In the first call, the `events` parameter describes three elements; in the second, it describes five. Both calls use one function with an `int[]` parameter.

When passing a fixed-size array to such a parameter, the compiler forms a slice. It does not need to create a new array and copy all elements into it.

## Element count

`Length` provides the number of elements in a slice:

```cvolo
int CountEvents(int[] events)
{
    return events.Length;
}
```

`Length` is read-only. Assigning a new value to this member is not a way to resize the sequence.

In `CalculateDamage`, the condition `i < events.Length` lets the same function process sequences of different sizes. The last valid index of a nonempty slice is `Length - 1`.

## Accessing elements

Slice elements are accessed by index, just like array elements. For example, to find the largest recorded damage value, compare all elements in sequence:

```cvolo
int FindMaximumDamage(int[] events)
{
    var maximum = 0;

    for (var i = 0; i < events.Length; i += 1)
    {
        if (events[i] > maximum)
        {
            maximum = events[i];
        }
    }

    return maximum;
}
```

This assumes that damage values are nonnegative. If there are no events, the function returns `0`.

The compiler provides bounds checking for array and slice element access. An index must be between `0` and `Length - 1`. Access outside the sequence causes an error at runtime rather than reading arbitrary memory.

## Slice representation in memory

A slice can be represented as two related values: the address of the first element and the element count. The elements themselves are stored separately and contiguously in memory.

Select an index to inspect its element without changing the slice itself.

```diagram
{
  "title": "Slice and its elements",
  "width": 680,
  "caption": "An address and length describe existing elements. Selecting an index neither allocates memory nor changes the length.",
  "controls": [
    {
      "kind": "tabs",
      "id": "index",
      "label": "Index",
      "options": [
        {
          "label": "0",
          "value": 0
        },
        {
          "label": "1",
          "value": 1
        },
        {
          "label": "2",
          "value": 2
        }
      ],
      "default": 0
    }
  ],
  "body": {
    "kind": "column",
    "gap": 35,
    "children": [
      {
        "kind": "group",
        "title": "Slice int[]",
        "children": [
          {
            "kind": "row",
            "gap": 12,
            "children": [
              {
                "kind": "node",
                "id": "address",
                "title": "Data address",
                "tone": "owner",
                "width": 190
              },
              {
                "kind": "node",
                "title": "Length",
                "code": "3",
                "width": 150
              }
            ]
          }
        ]
      },
      {
        "kind": "group",
        "title": "Existing data region",
        "children": [
          {
            "kind": "cells",
            "children": [
              {
                "kind": "node",
                "id": "element0",
                "title": "[0]",
                "code": "10",
                "width": 110,
                "tone": {
                  "$switch": "index",
                  "cases": {
                    "0": "read",
                    "1": "neutral",
                    "2": "neutral"
                  }
                }
              },
              {
                "kind": "node",
                "id": "element1",
                "title": "[1]",
                "code": "15",
                "width": 110,
                "tone": {
                  "$switch": "index",
                  "cases": {
                    "0": "neutral",
                    "1": "read",
                    "2": "neutral"
                  }
                }
              },
              {
                "kind": "node",
                "id": "element2",
                "title": "[2]",
                "code": "20",
                "width": 110,
                "tone": {
                  "$switch": "index",
                  "cases": {
                    "0": "neutral",
                    "1": "neutral",
                    "2": "read"
                  }
                }
              }
            ]
          }
        ]
      },
      {
        "kind": "metric",
        "title": {
          "$concat": [
            "events[",
            {
              "$var": "index"
            },
            "]"
          ]
        },
        "code": {
          "$switch": "index",
          "cases": {
            "0": "10",
            "1": "15",
            "2": "20"
          }
        },
        "width": 220
      }
    ]
  },
  "edges": [
    {
      "from": "address",
      "to": "element0",
      "fromSide": "bottom",
      "toSide": "top"
    }
  ]
}
```

This diagram shows a logical representation, not exact field sizes or alignment on a particular platform. Addresses are covered in the chapter on low-level programming.

Distinguish a description of a sequence from ownership of its memory. A slice formed from an existing array does not allocate new heap memory. At the same time, `heap` can create a dynamic buffer represented by a slice whose ownership follows the rules of [Section 4.10, "Ownership, Copying, and Moving"](../04-types/4-10-ownership.md).

> **Important:** The type `T[]` does not by itself denote an automatically growable collection. A slice provides access to a specified number of elements.

## What's next

The next article covers [6.2, "Dynamic Memory Allocation for Arrays"](6-2-dynamic-arrays.md).
