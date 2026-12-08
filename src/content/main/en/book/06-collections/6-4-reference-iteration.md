# 6.4 Iteration by Reference

In [Section 6.3, "The foreach Loop"](6-3-foreach.md), we iterated over elements to read them and modified their local copies. However, some operations must modify data directly in the original collection.

For example, updating a game world may require shifting the coordinates of every moving object. Creating a temporary copy of each object's coordinates does not solve this problem: changes must be retained in the array itself.

## Modifying elements through `refvar`

Use `foreach (refvar item in collection)` to obtain a mutable reference to the current element.

Start with a simple example: double the values in a damage array while a game modifier is active.

```cvolo
using System;

int main()
{
    var int[3] damageEvents = { 10, 20, 30 };

    foreach (refvar damage in damageEvents)
    {
        damage *= 2;
    }

    foreach (val damage in damageEvents)
    {
        Console.WriteLine(damage);
    }

    return 0;
}
```

```output
20
40
60
```

During the first iteration, `damage` refers to `damageEvents[0]`; during the second, to `damageEvents[1]`; and during the third, to `damageEvents[2]`. Assigning through this reference modifies the corresponding array element.

The mutable reference rules from [Section 4.6, "References"](../04-types/4-6-references.md) apply here, along with additional iteration restrictions.

## The difference between `var` and `refvar`

Compare two independent examples, each beginning with an array containing `10`, `20`, and `30`:

```cvolo tab="Modifying elements"
var int[3] values = { 10, 20, 30 };

foreach (refvar value in values)
{
    value *= 2;
}

Console.WriteLine(values[0]); // 20
```

```cvolo tab="Modifying a copy"
var int[3] values = { 10, 20, 30 };

foreach (var value in values)
{
    value *= 2;
}

Console.WriteLine(values[0]); // 10
```

In the first tab, the loop variable refers to the current element. In the second, it contains a separate value. The difference is not just permission to write, but also where the written result goes.

```diagram cvis
diagram "Copy or reference to an element"
{
    control mode "Mode": tabs
    {
        options = [{ label = "var"; value = "copy"; }, { label = "refvar"; value = "reference"; }];
        default = "reference";
    }

    control stage "Iteration": steps
    {
        options = [{ label = "Before loop"; value = 0; }, { label = "[0]"; value = 1; }, { label = "[1]"; value = 2; }, { label = "[2]"; value = 3; }, { label = "After loop"; value = 4; }];
        default = 0;
    }

    val active = (stage > 0 && stage < 4);
    val values = [10, 20, 30];

    edges = (active ? (mode == "reference" ? [{ from = "local"; to = concat("item-", stage - 1); fromSide = "bottom"; toSide = "top"; label = "refvar"; }] : [{ from = concat("item-", stage - 1); to = "local"; fromSide = "top"; toSide = "bottom"; label = "Copy"; }]) : []);

    column
    {
        width = 660;
        gap = 20;
        node local "value *= 2" { code = active ? concat(mode == "reference" ? "refvar: " : "var: ", at(values, stage - 1) * 2) : "—"; tone = active ? "read" : "neutral"; }
        group "values: int[3]"
        {
            cells
            {
                children = values.map((item, i) => { kind = "node"; id = concat("item-", i); title = formatNumber(mode == "reference" && i < stage ? item * 2 : item); code = concat("[", i, "]"); tone = active && i == stage - 1 ? "owner" : (mode == "reference" && i < stage ? "success" : "neutral"); });
            }
        }
        text { text = mode == "reference" ? "Writing through the reference changes the array element." : "Only the local copy changes; the array retains its original values."; }
    }
}
```

## Iterating over structures

Mutable references are particularly useful for arrays of structures. For example, update object positions in a plane using the familiar `Point` type:

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

int main()
{
    var Point[2] positions =
    {
        Point { X = 10, Y = 20 },
        Point { X = 30, Y = 40 }
    };

    foreach (refvar position in positions)
    {
        position.X += 5;
        position.Y += 10;
    }

    foreach (val position in positions)
    {
        Console.WriteLine($"{position.X}, {position.Y}");
    }

    return 0;
}
```

```output
15, 30
35, 50
```

Each iteration modifies fields of one existing `Point` instance. There is no need to create a new structure and assign it to the array element by index.

## Syntax restrictions

When using `refvar`, the loop variable's type is inferred automatically. An explicit type in this form is not supported:

```cvolo
foreach (refvar int damage in damageEvents)
{
    damage *= 2;
}
```

The compiler rejects this header. The correct form is `foreach (refvar damage in damageEvents)`.

There is no separate `foreach (ref item in collection)` form in the current syntax. When iterating over a user-defined type, `val` can itself provide read-only access through a reference if the enumerator returns one. The next section examines this case.

## Lifetime restrictions

A reference to the current element is created for use inside the loop body. It cannot be stored in a location that outlives that block or returned from a function as a reference. The compiler checks such attempts and produces `CVL1088`.

The current implementation also restricts passing the reference loop variable to functions with reference parameters: the analyzer does not permit the reference to escape the loop body in this way. For this reason, the examples in this article perform modifications directly through `position` or `damage`.

During iteration, do not replace the original collection or call its methods from the loop body. The compiler imposes an immutable structural-borrow contract on the iterated value. With `refvar`, the permitted write mechanism is modifying the current element through the loop variable.

These restrictions do not prohibit accessing the collection after iteration has finished.

## Choosing an iteration mode

| Mode | Can modify the variable | Modifies the original element |
| --- | --- | --- |
| `val` | No | No |
| `var` | Yes | No |
| `refvar` | Yes | Yes |

Use `val` for reading, `var` for intermediate calculations, and `refvar` to update original elements.

## What's next

[Section 6.5, "Custom Enumerators"](6-5-custom-enumerators.md) explains how to add `foreach` support to user-defined types.
