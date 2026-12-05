# 1. Language Model

Cvolo combines a static type system, value lifetime management, and direct manipulation of native data. Source code must describe not only computations but also the conditions under which data may be read, modified, moved, and destroyed.

This section covers semantic language contracts. They are useful when implementing libraries, compilers, and development tools, and when verifying complex programs. The Book explains how to use language constructs; Advanced specifies which properties those constructs must preserve regardless of implementation.

## System Layers

| Layer | Responsibility |
| --- | --- |
| Language | Syntax, types, name resolution, access rules, control flow, and value lifecycles. |
| Base | Fundamental declarations required by language constructs: `Option<T>`, `Result<T, E>`, `Type`, attributes, and other basic contracts. |
| System | Standard library APIs included according to program dependencies. |
| Packages | User and third-party libraries distributed separately from the SDK. |
| Code generation | Value representation, machine code, target ABI, and permitted optimizations. |

```text
Source code + Base declarations + selected libraries
                         |
                         v
               Semantic binding
                         |
                         v
              Checks and transformations
                         |
                         v
               Target-platform code
```

This diagram describes dependencies, not a mandatory ordering of internal compiler passes. Some checks require resolved types; some transformations precede final analysis. In every case, transformations must preserve the meaning of the source code.

## Reading Semantic Contracts

The articles use the following terms:

- **Must** - a requirement on observable behavior or program validation.
- **Must not** - behavior that violates the contract.
- **May** - a permitted representation or implementation choice that preserves the contract.

A temporary variable, flag, or block in a lowering model does not require the compiler to create an object with that name or that exact sequence of machine instructions. Other implementations are permitted if evaluation order, value destruction, and access permissions are preserved.

## Values and Storage Locations

Distinguish a type, a value, and its storage location. A type determines permitted operations and representation requirements. The storage location determines where the value exists and the paths through which it can be accessed.

```cvolo
struct Point
{
    int X;
    int Y;
}

var Point position(X: 10, Y: 20);
refvar current = refvar position;
current.X += 5;
```

`position` and `current` do not contain two independent `Point` instances. The reference provides another path to an existing value. Changes to `current.X` become observable through `position` after the conflicting borrow ends.

When passing by value, the choice between copying and moving follows the type's semantics. Do not infer ownership rules solely from value size or the presence of an address in its representation.

## Safety Modes

Ordinary code is subject to initialization, mutability, ownership, and borrowing checks. They prevent use of values for which the required access conditions are not satisfied.

| Mode | Principal purpose |
| --- | --- |
| Safe | Ordinary operations on values and checked references. |
| `unbound` | Manipulation of reference structures requiring relaxed borrow exclusivity while preserving provenance and visibility checks. |
| `unsafe` | Operations on raw addresses, low-level representation, and machine-dependent instructions. |

These modes are not three positions of a single switch, each disabling every preceding restriction. For example, `unbound` does not itself permit raw-pointer dereferencing, while `unsafe` does not replace the rules for structural reference-field mutation.

```cvolo
unsafe int ReadValue(int* address)
{
    return *address;
}
```

Calling this function requires an unsafe context. The type `int*` does not establish the availability of four bytes at that address, their initialization, or alignment. These are caller contract requirements.

`[UnsafeBody]` has a different purpose: it allows an unsafe implementation without automatically making the call itself unsafe. The function author remains responsible for the correctness of its safe interface.

## Identity and Representation

Do not confuse semantic properties with memory representation:

- `Option<ref T>` permits an absent reference even if it physically occupies one pointer.
- Moving a value may be implemented by copying bytes, but the former owner loses the right to use the moved resource.
- A structure may have an optimized physical field order while access by name preserves its source meaning.
- `Result<T, E>` contains one active variant; handling it does not require classical exceptions.

## Generics and Binding

A generic declaration defines a family of specializations. Checking operations dependent on a type parameter must account for the concrete specialization, including `where` constraints, method accessibility, and the validity of `default(T)`.

The presence of `T` in a declaration does not prove that a value of `T` can be created from zeros or independently copied. These requirements must be checked separately during specialization.

An interface expresses explicitly declared conformance. A protocol expresses structural conformance. Their use must not implicitly introduce allocation or dynamic dispatch merely because a function parameter has an abstract type.

## Observable Behavior and Optimizations

When comparing implementations, return values, external effects, evaluation order, valid memory accesses, and destruction of live resources matter. An unused technical flag may be eliminated by the optimizer; a destructor call with external effects cannot be arbitrarily duplicated.

The absence of an additional runtime object for array `foreach` or `Result` handling does not mean that the entire code is always cost-free. User functions, enumerators, and handlers may perform their own allocations and other operations.

## Specification Boundaries

Names of internal compiler classes, placement of temporary variables in registers, and LLVM IR form are not source APIs. Advanced discusses transformation details only where they explain observable guarantees.

The following articles refine the [Base and System contract](02-base-system-contract.md), representation of [optional values](03-option-nullability.md) and [operation results](04-result-shapes.md), and analysis of [ownership](09-ownership-and-move-paths.md) and [lifetimes](11-reference-lifetimes.md).
