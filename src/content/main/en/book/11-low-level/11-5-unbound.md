# 11.5 The `unbound` Mode

Cvolo's safe borrowing rules prevent conflicting access to a single value. However, not every data structure is convenient to implement using these rules. For example, updating a doubly linked list or graph can require modifying multiple references to connected nodes, with different access paths potentially leading to the same instance.

Solving this problem does not always require raw pointers. Cvolo provides the `unbound` mode, which relaxes restrictions on overlapping references while retaining a number of provenance, lifetime, and visibility checks.

Use this mode to implement limited low-level operations on reference-based structures rather than arbitrarily bypassing safe borrowing rules.

## Conflicting references in safe code

In [Section 4.11, "Borrowing and Lifetimes"](../04-types/4-11-borrowing.md), we examined restrictions on creating references. Recall that an active mutable reference cannot coexist with an independently created conflicting reference to the same value.

```cvolo
void UpdateValue(refvar int target)
{
    var int value = 0;

    refvar first = refvar value;
    refvar second = refvar value; // Error: first is still active.

    first = 10;
    second = first + 32;
    target = value;
}
```

When `second` is created, `first` is still used by subsequent statements. The compiler cannot permit this combination of mutable borrows in safe code.

In this case, the operation could use one variable or reference. For a more complex data structure in which multiple access paths are part of its representation, this is not always possible without changing the algorithm or structure.

## Declaring an `unbound` function

The `unbound` modifier precedes a function's return type:

```cvolo
using System;

unbound void UpdateValue(refvar int target)
{
    var int value = 0;

    refvar first = refvar value;
    refvar second = refvar value;

    first = 10;
    second = first + 32;
    target = value;
}

int main()
{
    var result = 0;
    UpdateValue(refvar result);

    Console.WriteLine(result);
    return 0;
}
```

```output
42
```

In `unbound`, the compiler does not apply ordinary exclusive borrowing checks to these local references. Both refer to `value`, so a modification through `first` is visible when reading through `second`, and vice versa.

```diagram
{
  "title": "Two references in unbound",
  "width": 640,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "Create references",
          "value": 0
        },
        {
          "label": "first = 10",
          "value": 1
        },
        {
          "label": "second = first + 32",
          "value": 2
        }
      ],
      "default": 0
    }
  ],
  "caption": "Both references point to one value. This is a local unbound scenario, not copying.",
  "body": {
    "kind": "column",
    "gap": 42,
    "children": [
      {
        "kind": "row",
        "gap": 70,
        "children": [
          {
            "kind": "node",
            "id": "first",
            "title": "refvar first",
            "width": 190,
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "read",
                "1": "owner",
                "2": "read"
              }
            }
          },
          {
            "kind": "node",
            "id": "second",
            "title": "refvar second",
            "width": 190,
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "read",
                "1": "read",
                "2": "owner"
              }
            }
          }
        ]
      },
      {
        "kind": "node",
        "id": "value",
        "title": "value",
        "width": 260,
        "code": {
          "$switch": "step",
          "cases": {
            "0": "0",
            "1": "10",
            "2": "42"
          }
        },
        "tone": "owner"
      }
    ]
  },
  "edges": [
    {
      "from": "first",
      "to": "value",
      "fromSide": "bottom",
      "toSide": "top"
    },
    {
      "from": "second",
      "to": "value",
      "fromSide": "bottom",
      "toSide": "top"
    }
  ]
}
```

Notice that this is not value copying. The mutable references retain their `refvar` semantics. The developer is responsible for ensuring that operations through overlapping access paths occur in the correct order and preserve data structure invariants.

An ordinary `unbound` function can be invoked from safe code. In the example, `main` passes one reference to the result, while additional conflicting references exist inside `UpdateValue` and are not retained after the call.

The current grammar provides `unbound` as a function modifier. Unlike `unsafe`, do not use the form `unbound { ... }`: a separate block syntax is not provided in the version discussed here.

## Reference-typed fields

A structure may contain a reference to an existing value. For example, a small view object lets another subsystem work with a selected counter:

```cvolo
struct CounterView
{
    refvar int Current;
}
```

The presence of a `refvar` field does not make the structure the owner of its referent. The counter must live long enough for all accesses through `CounterView`.

Such a structure can be created in safe code. However, directly assigning to a reference field is restricted: managing reference connections requires a designated context.

```cvolo
int main()
{
    var count = 10;
    var view = CounterView { Current = refvar count };

    var other = 25;
    view.Current = refvar other; // Error: direct modification of a reference field.
    return 0;
}
```

Declaring `var view` does not remove this restriction. It determines instance mutability, not the mode for working with reference fields.

## Modifying a reference-based structure

Consider an operation that actually requires managing reference connections. Two nodes of a doubly linked list need to refer to each other. `Next` and `Prev` contain mutable references to neighboring nodes.

```cvolo
using System;

struct Node
{
    refvar Node Next;
    refvar Node Prev;
    int Value;
}

unbound int SumLinkedNodes()
{
    var first = Node { Value = 1 };
    var second = Node { Value = 2 };

    first.Next = refvar second;
    second.Prev = refvar first;

    val forward = first.Value + first.Next.Value;
    val backward = second.Prev.Value;

    return forward + backward;
}

int main()
{
    Console.WriteLine(SumLinkedNodes());
    return 0;
}
```

```output
4
```

The first assignment connects the first node's `Next` field to the second node. The second establishes the reverse connection. Calculating `forward` gives `1 + 2 = 3`, while `backward` refers to the first node and returns `1`. Both nodes remain local values of the function.

```diagram
{
  "title": "Connecting two nodes",
  "width": 670,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "Before linking",
          "value": 0
        },
        {
          "label": "first.Next",
          "value": 1
        },
        {
          "label": "second.Prev",
          "value": 2
        }
      ],
      "default": 0
    }
  ],
  "caption": "Only initialized links are shown. Other reference fields must not be read.",
  "body": {
    "kind": "column",
    "gap": 100,
    "children": [
      {
        "kind": "node",
        "id": "first",
        "title": "first",
        "width": 190,
        "code": "Value = 1"
      },
      {
        "kind": "node",
        "id": "second",
        "title": "second",
        "width": 190,
        "code": "Value = 2"
      }
    ]
  },
  "edges": {
    "$switch": "step",
    "cases": {
      "0": [],
      "1": [
        {
          "from": "first",
          "to": "second",
          "fromSide": "bottom",
          "toSide": "top",
          "label": "Next"
        }
      ],
      "2": [
        {
          "from": "first",
          "to": "second",
          "fromSide": "right",
          "toSide": "right",
          "label": "Next"
        },
        {
          "from": "second",
          "to": "first",
          "fromSide": "left",
          "toSide": "left",
          "label": "Prev"
        }
      ]
    }
  }
}
```

In this limited example, the compiler permits deferred initialization of the reference fields. Only two explicitly established access paths are used: `first.Next` and `second.Prev`. The uninitialized `first.Prev` and `second.Next` fields must not be read. Do not treat this initialization pattern as a way to create a safe empty reference.

For a complete list, whose end nodes lack a neighbor on one side, absence should be represented with `Option<refvar Node>` and the corresponding fields explicitly initialized to `None`. See [7.1, "Optional Values"](../07-errors/7-1-option.md). This example demonstrates connecting nodes and accessing them, not a complete collection implementation.

Do not unnecessarily move an entire application into `unbound`. Operations that do not need to modify connections or use overlapping borrows should remain in safe code.

## Lifetime restrictions

Relaxing exclusivity checks does not disable reference lifetime validation. In particular, a local reference created inside `unbound` cannot be stored without restriction in a structure owned by the caller.

Consider an invalid attempt to modify an external counter view:

```cvolo
struct CounterView
{
    refvar int Current;
}

unbound void Escape(refvar CounterView view, refvar int target)
{
    refvar int local = target;
    view.Current = local; // Error: local reference escapes unbound.
}
```

Here `view` refers to an object that may outlive `Escape`. The current compiler prohibits storing a local reference created within the mode in such an external reference field. A similar restriction applies to writing a local reference into a global variable.

Compiler tests cover this case with diagnostic `CVL1008`. Even if the stored reference in a particular example comes from a parameter, do not assume that every rebinding of an external structure will be accepted: reference provenance and escape rules apply.

Another error is returning a structure containing a reference to a local value that will be destroyed:

```cvolo
struct CounterView
{
    refvar int Current;
}

unbound CounterView CreateView(int initial)
{
    var count = initial;
    var view = CounterView { Current = refvar count };
    return view; // Error: reference to the local value count.
}
```

Moving `CounterView` itself does not extend the lifetime of `count`. For returned reference-based objects, establish valid provenance and lifetimes for every reference separately.

## Visibility and raw pointers

`unbound` does not grant access to private fields in another source file. If an operation accesses an inaccessible reference field, the compiler retains visibility restrictions; the corresponding check may report `CVL1035`.

This mode also does not permit ordinary raw pointer operations. Obtaining addresses with `&`, dereferencing with `*`, and indexing `T*` require an `unsafe` context.

```cvolo
unbound void Update(refvar int target)
{
    int* address = &target; // Error: unbound is not unsafe.
}
```

Do not use a nested `unsafe` block to bypass `unbound` restrictions: the compiler continues tracking local references escaping the surrounding mode. For example, the `RefEscapeUnsafeInUnbound` test checks that storing such a reference in a global variable remains prohibited.

## Comparing modes

| Capability | Safe code | `unbound` | `unsafe` |
| --- | --- | --- | --- |
| Ordinary `ref` and `refvar` | Yes | Yes | Yes |
| Independently overlapping mutable borrows | Restricted | Allowed inside the mode | Ordinary safe guarantees do not apply |
| Direct reference-field modification | Prohibited | Permitted with additional checks | Prohibited outside the current `unbound` context |
| Raw pointers and `asm` | No | No | Yes |
| `unbound` escape checks | Not applicable | Retained | Retained for surrounding `unbound` |

The current compiler may report `CVL1010` if `unbound` provides no useful capabilities, for example for a simple function without reference parameters that adds two numbers. This is not an absolute requirement for reference parameters: valid factory functions returning reference-based values exist. Follow the actual diagnostic and function contract.

Use ordinary safe code by default, `unbound` for implementing connections that cannot be expressed with ordinary borrowing, and `unsafe` for operations on raw addresses, native interfaces, and machine instructions.

## What's next

[Section 11.6, "Inline Assembly"](11-6-inline-assembly.md) examines the direct use of processor instructions and the contract between an assembly expression and the compiler.
