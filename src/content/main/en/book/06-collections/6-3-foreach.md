# 6.3 The foreach Loop

When processing every element in a sequence, an index is often used only to obtain the next value. In such cases, the **`foreach`** loop is a convenient alternative to `for`.

A `foreach` loop provides successive elements of an array, slice, or user-defined type that supports the appropriate iteration mechanism.

## Iterating over an array

Calculate total damage during a game frame:

```cvolo
using System;

int main()
{
    int[4] damageEvents = { 15, 20, 10, 5 };
    var total = 0;

    foreach (val damage in damageEvents)
    {
        total += damage;
    }

    Console.WriteLine(total);
    return 0;
}
```

```output
50
```

In the header `foreach (val damage in damageEvents)`:

- `val damage` declares a local variable for the current iteration, with its type inferred by the compiler.
- `in` separates the variable declaration from the expression being iterated over.
- `damageEvents` is the array whose elements are processed in sequence.

The loop body is enclosed in braces. On each iteration, `damage` receives the next value. For an array, iteration starts at the first element and ends at the last.

Compare two ways of implementing the calculation:

```cvolo tab="foreach"
var total = 0;

foreach (val damage in damageEvents)
{
    total += damage;
}
```

```cvolo tab="for"
var total = 0;

for (var i = 0; i < 4; i += 1)
{
    total += damageEvents[i];
}
```

If the index is not needed for calculations, the first version is usually easier to read. If you need to access adjacent elements or use an arbitrary step, an ordinary indexed loop may be more convenient.

```diagram
{
  "title": "Accumulating a sum with foreach",
  "width": 720,
  "caption": "damage is a local iteration value. The source array is unchanged.",
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "Before loop",
          "value": 0
        },
        {
          "label": "[0] = 15",
          "value": 1
        },
        {
          "label": "[1] = 20",
          "value": 2
        },
        {
          "label": "[2] = 10",
          "value": 3
        },
        {
          "label": "[3] = 5",
          "value": 4
        }
      ],
      "default": 0
    }
  ],
  "body": {
    "kind": "column",
    "gap": 18,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "node",
            "id": "cell0",
            "title": "[0]",
            "width": 130,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "15",
                "1": "15",
                "2": "15",
                "3": "15",
                "4": "15"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "owner",
                "2": "success",
                "3": "success",
                "4": "success"
              }
            }
          },
          {
            "kind": "node",
            "id": "cell1",
            "title": "[1]",
            "width": 130,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "20",
                "1": "20",
                "2": "20",
                "3": "20",
                "4": "20"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "owner",
                "3": "success",
                "4": "success"
              }
            }
          },
          {
            "kind": "node",
            "id": "cell2",
            "title": "[2]",
            "width": 130,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "10",
                "1": "10",
                "2": "10",
                "3": "10",
                "4": "10"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "neutral",
                "3": "owner",
                "4": "success"
              }
            }
          },
          {
            "kind": "node",
            "id": "cell3",
            "title": "[3]",
            "width": 130,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "5",
                "1": "5",
                "2": "5",
                "3": "5",
                "4": "5"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "neutral",
                "3": "neutral",
                "4": "owner"
              }
            }
          }
        ]
      },
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "node",
            "id": "damage",
            "title": "damage",
            "width": 220,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "—",
                "1": "15",
                "2": "20",
                "3": "10",
                "4": "5"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "read",
                "2": "read",
                "3": "read",
                "4": "read"
              }
            }
          },
          {
            "kind": "node",
            "id": "total",
            "title": "total",
            "width": 220,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "0",
                "1": "15",
                "2": "35",
                "3": "45",
                "4": "50"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "owner",
                "1": "owner",
                "2": "owner",
                "3": "owner",
                "4": "owner"
              }
            }
          }
        ]
      }
    ]
  }
}
```

## Loop variable type

The element type can be specified explicitly. Both forms below are equivalent for an array of `int`:

```cvolo tab="Inferred type"
foreach (val damage in damageEvents)
{
    Console.WriteLine(damage);
}
```

```cvolo tab="Explicit type"
foreach (int damage in damageEvents)
{
    Console.WriteLine(damage);
}
```

In both cases, the current iteration variable is immutable. An explicitly specified type must match the element type. For example, `foreach (double damage in damageEvents)` is not a way to automatically convert all elements of this array: the compiler reports a type mismatch.

## Iterating over a slice

The syntax is the same when working with a slice. Rewrite the damage calculation from [Section 6.1, "Slices"](6-1-slices.md):

```cvolo
int CalculateDamage(int[] events)
{
    var total = 0;

    foreach (val damage in events)
    {
        total += damage;
    }

    return total;
}
```

The function processes all elements regardless of their count. For an empty sequence, the loop body never executes, and the result is `0`.

For arrays and slices, the compiler lowers `foreach` to indexed iteration. A fixed-size array's bound is known in advance; a slice uses its element count. No additional enumerator object is created for these types.

## Controlling loop execution

Inside `foreach`, you can use `break` and `continue`, introduced in Chapter 3. For example, process damage events until the player's health is exhausted, skipping zero-valued events:

```cvolo
using System;

int main()
{
    int[5] events = { 20, 0, 30, 60, 10 };
    var health = 100;

    foreach (val damage in events)
    {
        if (damage == 0)
        {
            continue;
        }

        health -= damage;

        if (health <= 0)
        {
            health = 0;
            break;
        }

        Console.WriteLine(health);
    }

    Console.WriteLine($"Final health: {health}");
    return 0;
}
```

```output
80
50
Final health: 0
```

`continue` skips processing a zero-valued event and proceeds to the next element. `break` ends the entire loop when health is exhausted. The final event with value `10` is not processed.

## Mutable local variables

If an element's value needs modification only for an intermediate calculation, use `var`:

```cvolo
int[3] damageEvents = { 10, 20, 30 };

foreach (var damage in damageEvents)
{
    damage *= 2;
    Console.WriteLine(damage);
}

Console.WriteLine(damageEvents[0]);
```

```output
20
40
60
10
```

Here `damage` is a mutable local copy of the current element. Doubling the value does not modify the original array. On the next iteration, the variable receives another element's value.

> **Important:** `var` in the `foreach` header does not grant write access to the original element. Use `refvar` to modify elements of the collection.

## What's next

The next article covers [6.4, "Iteration by Reference"](6-4-reference-iteration.md).
