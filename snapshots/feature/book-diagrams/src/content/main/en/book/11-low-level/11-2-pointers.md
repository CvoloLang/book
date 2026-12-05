# 11.2 Pointers

Low-level memory operations frequently need to work with not only a value but also its address. For example, when filling a buffer before sending it to a graphics device, a function may receive the address of its first element rather than the array itself.

A **raw pointer** stores a memory address. In Cvolo, a pointer type is formed by adding `*` to the type of the pointed-to value: `int*`, `byte*`, `Point*`.

Unlike the references from [Section 4.6, "References"](../04-types/4-6-references.md), a raw pointer does not carry ordinary safe borrowing guarantees. Declaring a local raw pointer, obtaining an address, dereferencing, and pointer arithmetic require an unsafe context. Pointer types can nevertheless appear in structure fields and external function signatures, for example; the presence of an address field does not make operations on it automatically safe.

## Obtaining an address

The `&` operator obtains the address of an existing value. Start with an integer sample, such as a measurement from a sensor.

```cvolo
using System;

int main()
{
    var sample = 42;

    unsafe
    {
        int* address = &sample;
        Console.WriteLine(*address);
    }

    return 0;
}
```

```output
42
```

Here `sample` contains `42`, and `address` contains the address of that number. The statement `int* address = &sample;` does not allocate another `int` instance or copy its value.

```diagram
{
  "title": "Address and value",
  "width": 620,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "sample = 42",
          "value": 0
        },
        {
          "label": "address = &sample",
          "value": 1
        },
        {
          "label": "*address",
          "value": 2
        }
      ],
      "default": 0
    }
  ],
  "caption": {
    "$switch": "step",
    "cases": {
      "0": "Only sample exists.",
      "1": "The pointer stores address A, not a copy of the number.",
      "2": "Dereferencing reads 42 from sample."
    }
  },
  "body": {
    "kind": "row",
    "gap": 100,
    "children": [
      {
        "kind": "node",
        "id": "address",
        "title": "address",
        "width": 190,
        "code": {
          "$switch": "step",
          "cases": {
            "0": "—",
            "1": "A",
            "2": "A"
          }
        },
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "neutral",
            "1": "owner",
            "2": "owner"
          }
        }
      },
      {
        "kind": "node",
        "id": "sample",
        "title": "sample",
        "width": 190,
        "code": "42",
        "text": "A",
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "neutral",
            "1": "read",
            "2": "success"
          }
        }
      }
    ]
  },
  "edges": {
    "$switch": "step",
    "cases": {
      "0": [],
      "1": [
        {
          "from": "address",
          "to": "sample",
          "fromSide": "right",
          "toSide": "left",
          "label": "&sample"
        }
      ],
      "2": [
        {
          "from": "address",
          "to": "sample",
          "fromSide": "right",
          "toSide": "left",
          "label": "*address"
        }
      ]
    }
  }
}
```

The diagram is schematic: the numeric address is determined when the program runs.

In the declaration `int* address`, the asterisk is part of the type. In the expression `&sample`, the ampersand is the unary address-of operator, not the bitwise `&` operator.

## Dereferencing

The unary `*` operator reads or writes the value at an address. This operation is called **dereferencing**.

Suppose a measurement needs to be calibrated in place without creating a new data instance:

```cvolo
using System;

int main()
{
    var sample = 42;

    unsafe
    {
        int* address = &sample;
        *address = *address + 8;
    }

    Console.WriteLine(sample);
    return 0;
}
```

```output
50
```

On the right side of an assignment, `*address` reads the value at the address. On the left side, it denotes the memory location to which the result is written.

After the operation, `sample` contains `50`. The pointer still points to the same memory region.

Distinguish modifying the pointer from modifying its data. To change the address, use a mutable pointer variable; to write through the stored address, dereference it.

```cvolo
using System;

int main()
{
    var first = 10;
    var second = 20;

    unsafe
    {
        var int* address = &first;
        *address = 15;

        address = &second;
        *address = 25;
    }

    Console.WriteLine(first);
    Console.WriteLine(second);
    return 0;
}
```

```output
15
25
```

`address = &second` changes the stored address rather than transferring the value of `second` to `first`. Both variables continue to exist independently.

## Pointers as function parameters

A pointer can be passed to a low-level function. For example, a calibration procedure accepts a sample's address and an adjustment:

```cvolo
using System;

unsafe void Calibrate(int* sample, int correction)
{
    *sample = *sample + correction;
}

int main()
{
    var sample = 42;

    unsafe
    {
        Calibrate(&sample, 8);
    }

    Console.WriteLine(sample);
    return 0;
}
```

```output
50
```

Here the operation uses the address of a local variable that exists throughout the call. The function does not retain the pointer after returning.

Ordinary Cvolo code can solve the same problem with `refvar int`. The pointer illustrates the interface form needed when a raw address is already available. Do not turn every data-modifying function into an `unsafe` function.

## Null pointers

A pointer may contain `null`, which does not designate an accessible object. For example, a low-level interface may use it to indicate the absence of an address.

```cvolo
using System;

int main()
{
    unsafe
    {
        void* address = null;

        if (address == null)
        {
            Console.WriteLine("Address is absent");
        }
    }

    return 0;
}
```

```output
Address is absent
```

`null` is permitted in an unsafe context. A null pointer must not be dereferenced.

Checking `address != null` is necessary when an interface permits an absent address, but it does not establish that a non-null address is valid. A non-null address can refer to freed memory, a location outside an array, or a value of another type.

In safe interfaces, represent absence with `Option<T>` or an appropriate optional type rather than a raw null address.

## `void*` and pointer type conversion

Sometimes an interface passes an address without specifying the type of the value stored there. `void*` is used for this purpose. It is not a universal object or data container: its type does not specify how to interpret the memory at that address.

To read a value, explicitly restore an appropriate pointer type:

```cvolo
using System;

int main()
{
    var sample = 42;

    unsafe
    {
        void* storage = (void*)&sample;
        int* address = (int*)storage;
        Console.WriteLine(*address);
    }

    return 0;
}
```

```output
42
```

The conversion `(int*)storage` neither creates a new object nor performs numeric conversion of the memory contents. It tells the compiler that subsequent operations through the address should follow the representation of `int`.

The developer must ensure this assumption is correct. In the example, the original address came from an `int` variable that still exists. Converting an arbitrary buffer address to `int*` guarantees neither sufficient storage nor alignment.

## Pointers and memory lifetimes

Obtaining an address does not transfer memory ownership. A pointer does not extend a local variable's lifetime or manage allocated memory deallocation by itself.

For example, the address of an array element is usable only while the corresponding memory region exists. If the owner of a dynamic array releases it, a retained address becomes unusable for access. Such a pointer is called a **dangling pointer**.

| Property | `ref` / `refvar` | `T*` |
| --- | --- | --- |
| Access to an existing value | Yes | Yes |
| Ordinary borrowing checks | Yes | Not provided in the same form |
| `null` | A separate optional type is used | Permitted in `unsafe` |
| Address arithmetic | No | Yes, for suitable typed pointers |
| Responsibility for raw address validity | Governed by reference rules | Developer |

Do not regard `T*` as a more convenient version of `refvar T`. Pointers are intended for tasks where safe references cannot express the required low-level contract.

## What's next

[Section 11.3, "Pointer Arithmetic and Memory Access"](11-3-pointer-arithmetic.md) explains how to access consecutive buffer elements, calculate addresses, and check bounds manually.
