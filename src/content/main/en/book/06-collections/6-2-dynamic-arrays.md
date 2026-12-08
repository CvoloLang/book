# 6.2 Dynamic Memory Allocation for Arrays

The size of a fixed-size array type is specified at compile time. However, the amount of data a program processes often becomes known only at runtime: for example, the number of objects in a loaded scene or the buffer size for processing a message.

[Section 4.9, "Stack and Heap"](../04-types/4-9-stack-and-heap.md) introduced `heap`. Now consider its use for sequences of elements.

## Creating a dynamic array

To allocate memory for a specified number of elements, use `heap T[count]`, where `T` is the element type and `count` is the number of elements.

For example, create a working buffer for scene object identifiers. Pass the object count to the function:

```cvolo
using System;

void ProcessObjects(int count)
{
    if (count <= 0)
    {
        return;
    }

    var int[] ids = heap int[count];

    for (var i = 0; i < count; i += 1)
    {
        ids[i] = i + 1;
    }

    Console.WriteLine(ids.Length);
    Console.WriteLine(ids[count - 1]);
}

int main()
{
    ProcessObjects(3);
    ProcessObjects(5);
    return 0;
}
```

```output
3
3
5
5
```

`heap int[count]` allocates memory for elements of type `int`. The variable `ids` has type `int[]`, introduced in [Section 6.1, "Slices"](6-1-slices.md).

The first call creates a three-element buffer, and the second creates a five-element buffer. The size is determined by the function argument rather than a separate type declaration.

In the example, each element is assigned a value before being read. Do not expect newly allocated memory to contain useful initial data.

## Fixed-size arrays and dynamic buffers

Compare two ways of creating a working buffer of five integers:

```cvolo tab="Fixed-size array"
var int[5] ids = { 1, 2, 3, 4, 5 };
```

```cvolo tab="Dynamic buffer"
var int[] ids = heap int[5];

for (var i = 0; i < ids.Length; i += 1)
{
    ids[i] = i + 1;
}
```

After initialization, both provide five elements with identical values. Their types and allocation mechanisms differ.

| Property | `int[5]` | `heap int[count]` |
| --- | --- | --- |
| Value type | Fixed-size array | `int[]` |
| Size | Part of the type | Determined at allocation |
| Element storage | In the array's own storage | In an allocated heap region |
| Changing element count | Not supported | Requires a different allocation |

Using `heap` does not turn a buffer into a list. Even if its element count was calculated at runtime, the size of the particular allocated block does not change automatically.

## Processing a dynamic buffer

A function can fill a buffer and process its elements with an ordinary loop. For example, calculate the total number of arbitrary units of work for scene objects:

```cvolo
int CalculateWork(int count)
{
    if (count <= 0)
    {
        return 0;
    }

    var int[] work = heap int[count];

    for (var i = 0; i < work.Length; i += 1)
    {
        work[i] = (i + 1) * 2;
    }

    var total = 0;

    for (var i = 0; i < work.Length; i += 1)
    {
        total += work[i];
    }

    return total;
}
```

When `CalculateWork(3)` is called, the buffer contains `2`, `4`, and `6`, and the function returns `12`. In a real system, the values might come from visibility calculations or object processing; here, a simple calculation avoids depending on a game API.

```diagram cvis
diagram "Accumulate work"
{
    control processed "Processed elements": slider
    {
        min = 0;
        max = 5;
        default = 0;
    }

    val workValues = [2, 4, 6, 8, 10];

    action advance "Next element" when processed < 5
    {
        processed += 1;
    }

    action restart "Restart"
    {
        reset processed;
    }

    column
    {
        width = 660;
        cells
        {
            children = workValues.map((item, idx) => { kind = "node"; title = formatNumber(item); style = { fill = idx < processed ? "#0D9488" : "#71717A"; fillOpacity = idx < processed ? 0.22 : 0.06; }; });
        }

        metric "total"
        {
            code = formatNumber(sum(slice(workValues, 0, processed)));
        }
    }
}
```

## Ownership of allocated memory

A dynamically allocated buffer requires deallocation. In safe Cvolo code this is handled automatically according to ownership rules. In the previous example, the memory belongs to the local value `work` and is released when its lifetime ends.

Passing an owning buffer to a function by value may transfer ownership. For example:

```cvolo
void ConsumeBuffer(int[] data)
{
    Console.WriteLine(data.Length);
}
```

```cvolo lines highlight="5"
var int[] buffer = heap int[3];
buffer[0] = 10;
ConsumeBuffer(buffer);

Console.WriteLine(buffer[0]); // Error: ownership has been transferred.
```

After ownership has been transferred, the previous variable can no longer be used to access the buffer. This is not the same as passing a fixed-size array to a slice parameter in the previous article.

[Section 4.10, "Ownership, Copying, and Moving"](../04-types/4-10-ownership.md) explains move semantics in more detail.

```diagram cvis
diagram "Moving an owning buffer"
{
    control phase "Stage": steps
    {
        options = [{ label = "Allocate and write"; value = 0; }, { label = "ConsumeBuffer(buffer)"; value = 1; }, { label = "Return"; value = 2; }];
        default = 0;
    }

    edges = (phase == 0 ? [{ from = "buffer"; to = "storage"; fromSide = "bottom"; toSide = "top"; }] : (phase == 1 ? [{ from = "data"; to = "storage"; fromSide = "bottom"; toSide = "top"; }] : []));

    column
    {
        width = 660;
        gap = 20;
        row
        {
            node buffer "buffer: int[]" { code = phase == 0 ? "Length = 3" : "Moved"; tone = phase == 0 ? "owner" : "neutral"; moved = phase != 0; }
            node data "data: int[]" { code = phase == 0 ? "—" : (phase == 1 ? "Length = 3" : "Destroyed"); tone = phase == 1 ? "owner" : "neutral"; moved = phase == 2; }
        }
        group "heap"
        {
            column
            {
                node storage "int[3]" { tone = phase == 2 ? "neutral" : "owner"; moved = phase == 2; }
                cells
                {
                    children = [0, 1, 2].map(i => { kind = "node"; title = concat("[", i, "]"); code = phase == 2 ? "—" : (i == 0 ? "10" : "?"); tone = phase == 2 ? "neutral" : (i == 0 ? "success" : "neutral"); });
                }
            }
        }
        text { text = phase == 2 ? "Memory is released on leaving ConsumeBuffer." : "One buffer, one owner. ? denotes an uninitialized element."; }
    }
}
```

## Choosing an allocation mechanism

A fixed-size array is convenient when the element count is known in advance and a small amount of data does not require dynamic allocation. `heap` is useful when the size is determined by input data or when keeping a large buffer among local values is undesirable.

Do not allocate memory on the heap merely to use `T[]`: a function with a slice parameter can also be called with an ordinary array.

## What's next

The next article covers [6.3, "The foreach Loop"](6-3-foreach.md): iterating over elements without manually managing an index.
