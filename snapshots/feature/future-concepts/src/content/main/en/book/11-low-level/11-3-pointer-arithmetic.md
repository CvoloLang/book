# 11.3 Pointer Arithmetic and Memory Access

In the previous article we worked with the address of one value. In practice, pointers are often used to access a sequence of elements. For example, an audio library may receive the address of a sample buffer and the number of samples to process.

A raw pointer to the first element does not contain the sequence length. Therefore, buffer size and lifetime must be accounted for separately when calculating addresses and reading data.

## Pointer offsets

For typed pointers, Cvolo supports adding an integer and subtracting an integer. The offset is measured in elements of the specified type, not bytes.

Consider an array of three `int` values:

```cvolo
using System;

int main()
{
    var int[3] samples = { 10, 20, 30 };

    unsafe
    {
        int* start = (int*)&samples;
        int* second = start + 1;
        int* third = start + 2;

        Console.WriteLine(*start);
        Console.WriteLine(*second);
        Console.WriteLine(*third);
    }

    return 0;
}
```

```output
10
20
30
```

Here the fixed-size array stores its elements contiguously. `&samples` obtains the address of the array, and the `(int*)` conversion allows it to be interpreted as the address of the first element.

An `int` element occupies four bytes. If the array's starting address is represented by `A`, the addresses are arranged as follows:

```diagram
{
  "title": "Typed pointer offset",
  "width": 670,
  "controls": [
    {
      "kind": "tabs",
      "id": "offset",
      "label": "Element offset",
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
  "caption": "A denotes the starting address. An int occupies four bytes. The model is restricted to three valid elements; a real pointer does not check bounds.",
  "body": {
    "kind": "column",
    "gap": 48,
    "children": [
      {
        "kind": "node",
        "id": "pointer",
        "title": {
          "$switch": "offset",
          "cases": {
            "0": "start",
            "1": "start + 1",
            "2": "start + 2"
          }
        },
        "width": 260,
        "code": {
          "$switch": "offset",
          "cases": {
            "0": "A",
            "1": "A + 4",
            "2": "A + 8"
          }
        },
        "tone": "owner"
      },
      {
        "kind": "cells",
        "children": [
          {
            "kind": "node",
            "id": "sample0",
            "title": "samples[0]",
            "width": 150,
            "code": "10",
            "text": "A",
            "tone": {
              "$switch": "offset",
              "cases": {
                "0": "read",
                "1": "neutral",
                "2": "neutral"
              }
            }
          },
          {
            "kind": "node",
            "id": "sample1",
            "title": "samples[1]",
            "width": 150,
            "code": "20",
            "text": "A + 4",
            "tone": {
              "$switch": "offset",
              "cases": {
                "0": "neutral",
                "1": "read",
                "2": "neutral"
              }
            }
          },
          {
            "kind": "node",
            "id": "sample2",
            "title": "samples[2]",
            "width": 150,
            "code": "30",
            "text": "A + 8",
            "tone": {
              "$switch": "offset",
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
  "edges": {
    "$switch": "offset",
    "cases": {
      "0": [
        {
          "from": "pointer",
          "to": "sample0",
          "fromSide": "bottom",
          "toSide": "top"
        }
      ],
      "1": [
        {
          "from": "pointer",
          "to": "sample1",
          "fromSide": "bottom",
          "toSide": "top"
        }
      ],
      "2": [
        {
          "from": "pointer",
          "to": "sample2",
          "fromSide": "bottom",
          "toSide": "top"
        }
      ]
    }
  }
}
```

The expression `start + 1` accounts for the size of `int` automatically. If the pointer were a `byte*`, an offset of one element would correspond to one byte. For a structure, element size is determined by its actual memory layout, including necessary padding.

Do not multiply the index by `sizeof<int>()` before adding it to an `int*`: the element size is already included in address calculation. Manual multiplication would scale the offset twice.

## Moving through a buffer

Subtracting an integer obtains the address of a previous element. This operation does not read memory; it only calculates a new address.

```cvolo
using System;

int main()
{
    var int[3] samples = { 10, 20, 30 };

    unsafe
    {
        int* start = (int*)&samples;
        int* last = start + 2;
        int* previous = last - 1;

        Console.WriteLine(*previous);
    }

    return 0;
}
```

```output
20
```

The form `1 + start` is also supported. To calculate a position, it is generally clearer to write `start + index`: the index is visibly measured from the beginning of the buffer.

Do not automatically transfer every pointer operation from C or C++. For example, when calculating the element count between two positions in the educational examples, keep explicit indices rather than relying on subtraction of two pointers.

## Indexing through a pointer

The notation `pointer[index]` can access sequence elements. It corresponds to accessing a value at an address offset by `index` elements.

```cvolo
using System;

int main()
{
    var int[3] samples = { 10, 20, 30 };

    unsafe
    {
        int* start = (int*)&samples;
        start[1] = 42;

        val index = 2;
        start[index] = 99;

        int* second = &start[1];
        Console.WriteLine(*second);
    }

    Console.WriteLine(samples[2]);
    return 0;
}
```

```output
42
99
```

Pointer indexing can read a value, modify it, and obtain an element's address. Changes affect the original array directly: no independent data copy is created.

The result type of indexing corresponds to the pointer's element type. For example, indexing `float*` returns `float` rather than `int`.

The index must be an integer. Using `start[1.5f]` is invalid. Raw pointer indexing outside an unsafe context is also prohibited.

> Unlike an ordinary array or slice, a pointer does not contain the buffer length. `start[index]` does not provide a bounds check.

## Processing a sequence of elements

Implement a simple measurement summation function. Such an interface may be used by a low-level library receiving a sequence of samples from another component.

```cvolo
using System;

unsafe int SumSamples(int* samples, int count)
{
    var sum = 0;

    for (var i = 0; i < count; i++)
    {
        sum += samples[i];
    }

    return sum;
}

int main()
{
    var int[4] samples = { 10, 20, 30, 40 };
    var total = 0;

    unsafe
    {
        total = SumSamples((int*)&samples, 4);
    }

    Console.WriteLine(total);
    return 0;
}
```

```output
100
```

The function receives two independent parameters: the address of the first element and the element count. The type `int*` itself does not establish that `count` values actually reside at that address.

The contract of `SumSamples` requires `count` to be nonnegative and, when nonzero, requires the memory to contain at least `count` initialized `int` elements accessible for reading. This example also assumes that the sum fits in an `int`.

A zero element count causes no memory access because the loop does not execute. With a nonzero count, passing a null or otherwise invalid address violates the contract.

## Checking an index

When a low-level function receives an index from another part of a program, check it before calculating and dereferencing an address. The following function reads the selected sample and returns `0` when the index is outside the valid range. In this example, zero is an agreed fallback for an absent sample.

```cvolo
unsafe int ReadSampleOrZero(int* samples, int count, int index)
{
    if (samples == null || index < 0 || index >= count)
    {
        return 0;
    }

    return samples[index];
}
```

The checks protect against a null pointer and an invalid index relative to the supplied length. They cannot establish that `count` corresponds to the actual allocated memory, so the function remains unsafe.

If an absent value must be distinguished from a real zero-valued sample, an optional result, discussed in Chapter 7, is preferable for an ordinary interface.

## Address-based and safe representations

When data already resides in a Cvolo array or slice, summing it through a raw pointer is usually unnecessary. A slice contains its length and provides a more appropriate interface for ordinary code. A raw address is useful primarily at the boundary with a low-level component that supplies an address and size.

When working with such components, maintain consistent units. If length is expressed in elements, compare indices with the element count. If an external interface supplies a length in bytes, first determine how many whole elements fit in the buffer and verify the size against the data format.

Also account for alignment: an address suitable for reading one `byte` need not be suitable for reading an `int` or a structure. Pointer type conversion does not correct alignment.

## What's next

[Section 11.4, "Unsafe Unions"](11-4-unsafe-unions.md) examines several typed representations of a single memory region and their differences from ordinary Cvolo unions.
