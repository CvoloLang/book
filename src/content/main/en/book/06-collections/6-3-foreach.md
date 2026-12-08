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

```diagram cvis
diagram "Iterating over damageEvents"
{
    control processed "Processed elements": slider
    {
        min = 0;
        max = 4;
        default = 0;
    }

    val values = [15, 20, 10, 5];

    action advance "Next element" when processed < 4
    {
        processed += 1;
    }

    action restart "Restart"
    {
        reset processed;
    }

    edges = (processed == 0 ? [] : [{ from = concat("item-", processed - 1); to = "damage"; fromSide = "bottom"; toSide = "top"; }]);

    column
    {
        width = 660;
        gap = 20;
        group "damageEvents: int[4]"
        {
            cells
            {
                children = values.map((item, i) => { kind = "node"; id = concat("item-", i); title = formatNumber(item); code = concat("[", i, "]"); tone = i == processed - 1 ? "owner" : (i < processed ? "success" : "neutral"); });
            }
        }

        row
        {
            node damage "val damage" { code = processed == 0 ? "—" : formatNumber(at(values, processed - 1)); tone = processed == 0 ? "neutral" : "read"; }
            metric "total" { code = formatNumber(sum(slice(values, 0, processed))); }
        }
        text "Shown is the state of the last processed iteration. The array remains unchanged.";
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
