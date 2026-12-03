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

Compare the fixed-size `damageEvents` array from the stack section with `objectIds` after initialization during `ProcessVisibleObjects(3)`. The diagram places these two independent examples side by side:

<figure style="margin:1.35rem 0">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 520" width="720" height="520" role="img" aria-labelledby="array-slice-title array-slice-desc" style="display:block;width:100%;max-width:720px;height:auto;margin:0 auto;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:inherit">
<title id="array-slice-title">Fixed-size array and dynamic slice</title>
<desc id="array-slice-desc">On the stack, damageEvents contains four elements. The objectIds slice contains an address and length 3. The address points to three integers on the heap: 1, 2, 3.</desc>
<defs><marker id="array-slice-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#8b5cf6"/></marker></defs>
<rect x="1" y="1" width="718" height="518" rx="14" fill="#71717a" fill-opacity="0.025" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="22" y="34" font-size="21" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Array and slice</text>
<text x="22" y="58" font-size="14" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Two ways to store elements</text>
<rect x="20" y="78" width="680" height="242" rx="10" fill="#71717a" fill-opacity="0.035" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="36" y="102" font-size="15" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">STACK  /  local variables</text>
<rect x="38" y="117" width="310" height="184" rx="10" fill="#71717a" fill-opacity="0.035" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<rect x="372" y="117" width="310" height="184" rx="10" fill="#71717a" fill-opacity="0.035" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="52" y="142" font-size="16" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Fixed-size array</text>
<text x="52" y="165" font-size="14" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">int[4] damageEvents</text>
<text x="89.5" y="190" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[0]</text>
<rect x="55" y="199" width="69" height="47" rx="0" fill="#71717a" fill-opacity="0.11" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="89.5" y="229" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">15</text>
<text x="158.5" y="190" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[1]</text>
<rect x="124" y="199" width="69" height="47" rx="0" fill="#71717a" fill-opacity="0.11" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="158.5" y="229" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">20</text>
<text x="227.5" y="190" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[2]</text>
<rect x="193" y="199" width="69" height="47" rx="0" fill="#71717a" fill-opacity="0.11" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="227.5" y="229" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">10</text>
<text x="296.5" y="190" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[3]</text>
<rect x="262" y="199" width="69" height="47" rx="0" fill="#71717a" fill-opacity="0.11" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="296.5" y="229" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">5</text>
<text x="52" y="271" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="1">4 elements inside the value</text>
<text x="52" y="289" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Length is part of int[4]</text>
<text x="386" y="142" font-size="16" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Slice with heap data</text>
<text x="386" y="165" font-size="14" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">int[] objectIds</text>
<rect x="389" y="192" width="145" height="55" rx="5" fill="#8b5cf6" fill-opacity="0.1" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<rect x="534" y="192" width="130" height="55" rx="5" fill="#71717a" fill-opacity="0.08" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="461" y="213" font-size="14" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1">Address</text>
<text x="461" y="233" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="1">of data</text>
<text x="599" y="214" font-size="14" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">Length</text>
<text x="599" y="235" font-size="17" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">3</text>
<text x="386" y="273" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="1">Slice holds address and length</text>
<text x="386" y="291" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Elements are stored separately</text>
<rect x="20" y="344" width="680" height="153" rx="10" fill="#8b5cf6" fill-opacity="0.035" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="36" y="369" font-size="15" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">HEAP  /  allocated buffer</text>
<text x="36" y="391" font-size="13" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">heap int[visibleCount]</text>
<text x="36" y="439" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">visibleCount = 3</text>
<text x="36" y="462" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.75">Elements are written in a loop.</text>
<text x="434.5" y="411" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[0]</text>
<rect x="389" y="420" width="91" height="47" rx="0" fill="#8b5cf6" fill-opacity="0.11" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<text x="434.5" y="450" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">1</text>
<text x="525.5" y="411" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[1]</text>
<rect x="480" y="420" width="91" height="47" rx="0" fill="#8b5cf6" fill-opacity="0.11" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<text x="525.5" y="450" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">2</text>
<text x="616.5" y="411" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[2]</text>
<rect x="571" y="420" width="91" height="47" rx="0" fill="#8b5cf6" fill-opacity="0.11" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<text x="616.5" y="450" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">3</text>
<path d="M461 247 V258 H360 V442 H388" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#array-slice-arrow)"/>
<text x="22" y="510" font-size="12" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Addresses and block positions are illustrative.</text>
</svg>
<figcaption style="font-size:.85em;opacity:.8;text-align:center;margin-top:.5rem">A slice holds the data address and element count, not the elements themselves.</figcaption>
</figure>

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

<figure style="margin:1.35rem 0">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 521" width="720" height="521" role="img" aria-labelledby="point-storage-title point-storage-desc" style="display:block;width:100%;max-width:720px;height:auto;margin:0 auto;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:inherit">
<title id="point-storage-title">Ordinary Point value and heap-allocated Point</title>
<desc id="point-storage-desc">On the left, a local Point contains X and Y. On the right, a local variable stores the internal address of a heap-allocated Point. Both variables have type Point and use the same field access.</desc>
<defs><marker id="point-storage-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#8b5cf6"/></marker></defs>
<rect x="1" y="1" width="718" height="519" rx="14" fill="#71717a" fill-opacity="0.025" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="22" y="34" font-size="21" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Two ways to store Point</text>
<text x="22" y="58" font-size="14" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Same type, different storage</text>
<rect x="20" y="76" width="330" height="421" rx="10" fill="#71717a" fill-opacity="0.025" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<rect x="370" y="76" width="330" height="421" rx="10" fill="#71717a" fill-opacity="0.025" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="36" y="102" font-size="16" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Ordinary value</text>
<text x="386" y="102" font-size="16" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Heap value</text>
<text x="36" y="126" font-size="13" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">var Point point =</text>
<text x="36" y="145" font-size="13" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">    Point { X = 10, Y = 20 };</text>
<text x="386" y="126" font-size="13" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">var Point point =</text>
<text x="386" y="145" font-size="12.5" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">    heap Point { X = 10, Y = 20 };</text>
<rect x="36" y="160" width="298" height="150" rx="10" fill="#71717a" fill-opacity="0.045" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<rect x="386" y="160" width="298" height="150" rx="10" fill="#71717a" fill-opacity="0.045" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="50" y="184" font-size="13" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">STACK  /  local value</text>
<text x="400" y="184" font-size="13" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">STACK  /  local variable</text>
<text x="50" y="207" font-size="14" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">point : Point</text>
<text x="400" y="207" font-size="14" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">point : Point</text>
<rect x="51" y="218" width="268" height="52" rx="5" fill="#71717a" fill-opacity="0.1" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<path d="M185 218 V270" fill="none" stroke="#71717a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
<text x="118" y="250" font-size="16" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">X = 10</text>
<text x="252" y="250" font-size="16" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">Y = 20</text>
<text x="50" y="291" font-size="12.5" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.8">Fields stored inside the value</text>
<rect x="401" y="218" width="268" height="52" rx="5" fill="#8b5cf6" fill-opacity="0.1" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<text x="535" y="240" font-size="15" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1">Instance address</text>
<text x="535" y="258" font-size="12" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.75">internal storage</text>
<text x="400" y="291" font-size="12.5" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.8">Variable type remains Point</text>
<rect x="36" y="342" width="298" height="131" rx="10" fill="#8b5cf6" fill-opacity="0.025" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<rect x="386" y="342" width="298" height="131" rx="10" fill="#8b5cf6" fill-opacity="0.055" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="50" y="367" font-size="13" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">HEAP</text>
<text x="400" y="367" font-size="13" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">HEAP</text>
<text x="185" y="410" font-size="15" font-weight="500" text-anchor="middle" fill="currentColor" opacity="0.75">Not used</text>
<text x="185" y="432" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72">for this value</text>
<text x="400" y="390" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="1">Allocated storage for Point</text>
<rect x="401" y="401" width="268" height="46" rx="5" fill="#8b5cf6" fill-opacity="0.12" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<path d="M535 401 V447" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
<text x="468" y="430" font-size="16" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">X = 10</text>
<text x="602" y="430" font-size="16" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">Y = 20</text>
<path d="M535 270 V280 H675 V424 H669" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#point-storage-arrow)"/>
<text x="400" y="465" font-size="12" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.82">Fields initialized in place</text>
<text x="22" y="511" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.8">Both use point.X and point.Y for field access.</text>
</svg>
<figcaption style="font-size:.85em;opacity:.8;text-align:center;margin-top:.5rem">Simplified storage model without optimizations.</figcaption>
</figure>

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
