# 11.6 Inline Assembly

When implementing low-level libraries, a particular processor instruction is sometimes needed. For example, converting binary data may require reversing the bytes of a 32-bit word, while hardware-specific components may need operations not expressed through a separate Cvolo construct.

Inline assembly allows a machine-dependent fragment to be embedded directly in a function using the `asm` expression.

Cvolo passes the fragment to LLVM together with descriptions of its input and output operands. The instruction text is therefore only part of the contract: the compiler also needs to know which values the fragment reads, which results it produces, and which registers or machine state it modifies.

Assembly code depends on architecture, instruction set, and target platform conventions. The examples below target x86-64 and require neither privileged instructions nor special equipment.

## A simple `asm` expression

Start with the `nop` instruction, which does not modify ordinary program data. This is a minimal way to check inline assembly syntax.

```cvolo
using System;

int main()
{
    unsafe
    {
        asm("nop");
    }

    Console.WriteLine("OK");
    return 0;
}
```

```output
OK
```

The string `"nop"` contains assembly instruction text. It is not executed by a string interpreter: the compiler incorporates the assembly fragment into the program's machine code.

The expression has no input operands and returns no result, so it can be used as a standalone Cvolo statement.

Inline assembly requires an unsafe context. Removing the `unsafe` block results in diagnostic `CVL1600`.

> The presence of `asm("nop")` in source code does not guarantee that the instruction will remain in the optimized program. The `volatile` mode, discussed below, marks a fragment whose execution itself matters.

## Input and output operands

When working with Cvolo values, do not assume an arbitrary local variable permanently occupies a particular register. The compiler allocates registers itself and may move values or remove unused calculations.

To pass data to an assembly expression, specify a constraint and expression separated by a colon:

```text
"r" : value
"=r" : result
```

Here `r` denotes a register operand, while `=r` denotes a register output. Output operands appear before input operands in the LLVM constraint sequence. The assembly template refers to them through `$0`, `$1`, and subsequent numbers.

An `asm<T>` expression must have exactly one output operand. `T` determines the expression's result type.

### Example: reversing byte order

Suppose a binary format stores a 32-bit word in byte order opposite to the required order. On x86, the `bswap` instruction reverses the bytes.

```diagram
{
  "title": "Byte reversal with bswap",
  "width": 650,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "Original value",
          "value": 0
        },
        {
          "label": "After bswap",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "caption": "Bytes are shown in 32-bit numeric order, most significant first, not in memory-address order.",
  "body": {
    "kind": "column",
    "gap": 20,
    "children": [
      {
        "kind": "cells",
        "children": [
          {
            "kind": "node",
            "id": "byte0",
            "title": "3",
            "width": 100,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "12",
                "1": "78"
              }
            },
            "tone": "read"
          },
          {
            "kind": "node",
            "id": "byte1",
            "title": "2",
            "width": 100,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "34",
                "1": "56"
              }
            },
            "tone": "read"
          },
          {
            "kind": "node",
            "id": "byte2",
            "title": "1",
            "width": 100,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "56",
                "1": "34"
              }
            },
            "tone": "read"
          },
          {
            "kind": "node",
            "id": "byte3",
            "title": "0",
            "width": 100,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "78",
                "1": "12"
              }
            },
            "tone": "read"
          }
        ]
      },
      {
        "kind": "node",
        "id": "word",
        "title": "Value",
        "width": 300,
        "code": {
          "$switch": "step",
          "cases": {
            "0": "0x12345678",
            "1": "0x78563412"
          }
        },
        "tone": "owner"
      }
    ]
  }
}
```

The following uses one output operand and an input with constraint `"0"`, which ties the input to the first output operand. This is necessary because `bswap` reads and modifies the same register.

```cvolo
using System;

unsafe int SwapBytes(int value)
{
    var int result = 0;
    result = asm<int>("bswap $0", "=r" : result, "0" : value);
    return result;
}

int main()
{
    var result = 0;

    unsafe
    {
        result = SwapBytes(0x12345678);
    }

    if (result == 0x78563412)
    {
        Console.WriteLine("Byte order reversed");
    }
    else
    {
        return 1;
    }

    return 0;
}
```

```output
Byte order reversed
```

The expected result follows from the semantics of the x86 `bswap` instruction and tied LLVM operands. In the current Cvolo test suite, the basic `AsmBswap` example is tested for compilation but not execution; the version with an explicitly tied input should also be verified on the target platform.

Break down the assembly expression:

- `asm<int>` specifies that the expression returns an `int`.
- `"bswap $0"` describes an operation on the first operand.
- `"=r" : result` specifies a register output whose type corresponds to the result type.
- `"0" : value` specifies an input value placed in the same register as output `$0`.

Do not specify only a `"=r"` output for an instruction that needs to read the register's original contents. Without an input operand, the compiler is not required to place `value` there beforehand.

Notice the assignment `result = asm<int>(...)`. In the current implementation, the LLVM expression's output is returned as the `asm` result rather than automatically written to the variable named in the constraint. An explicit assignment is therefore necessary to retain the result.

The output operand must be an addressable expression, not an arbitrary numeric literal. For clarity, use a mutable local variable of a suitable type.

## Named operands

If an assembly expression contains several operands, giving them names can be clearer than counting their positions manually. Cvolo supports a name in square brackets before the constraint and a template reference of the form `%[name]`.

For example, the preceding function can be written as follows:

```cvolo
unsafe int SwapBytes(int value)
{
    var int result = 0;
    result = asm<int>("bswap %[output]", [output] "=r" : result, "0" : value);
    return result;
}
```

During code generation, Cvolo converts `%[output]` into the corresponding positional LLVM operand. Input and output semantics remain the same as in the previous example.

A name helps communicate an operand's purpose but does not replace the constraint: the compiler still needs to know whether the value is read or written and what operand placement is permitted.

## `volatile` and side effects

If an assembly fragment does not return a used result, the optimizer may consider it unnecessary. When execution of the instruction itself matters, indicate this explicitly using `volatile`:

```cvolo
using System;

int main()
{
    unsafe
    {
        asm volatile("nop");
    }

    Console.WriteLine("OK");
    return 0;
}
```

Here `volatile` is passed to LLVM as the inline assembly's side-effect flag. The fragment cannot be treated as an ordinary calculation whose result is unused.

However, `volatile` is not a universal memory-ordering guarantee, does not create a mutex, and does not make operations atomic. Inter-thread synchronization requires separate mechanisms with an appropriate memory model.

## Modified registers and machine state

An assembly fragment may modify registers not specified in its input and output operands. These changes must be communicated to the compiler through clobber constraints.

A clobber is written as a separate string argument. Consider converting a 32-bit color word from `AARRGGBB` to `RRGGBBAA` channel order: rotating eight bits to the left moves the highest byte to the lowest position.

On x86, the `rol` instruction can express this operation and, unlike `bswap`, changes processor flags:

```cvolo
using System;

unsafe int RotateChannels(int packed)
{
    var int result = 0;
    result = asm<int>("roll $$8, $0", "=r" : result, "0" : packed, "cc");
    return result;
}

int main()
{
    var result = 0;

    unsafe
    {
        result = RotateChannels(0x11223344);
    }

    if (result == 0x22334411)
    {
        Console.WriteLine("Channels rotated");
    }
    else
    {
        return 1;
    }

    return 0;
}
```

```output
Channels rotated
```

In the template, `$0` denotes the output register, while `$$8` passes the literal immediate operand `$8` in AT&T assembly syntax. The `"0"` constraint ties the input to the output. The string `"cc"` indicates possible modifications to processor flags.

The operation rotates the bits of the word itself. It does not define the byte order in memory or replace verification of formats used by specific graphics APIs. Like the preceding example, this code is architecture-dependent and requires verification with the target compiler.

If a fragment reads or writes memory in a way not described by its operands, a `"memory"` clobber may be necessary. Without it, the optimizer may not account for those accesses. However, `"memory"` itself does not imply a hardware barrier instruction or thread synchronization.

The set of accepted register names and special clobbers is limited in the current implementation. For example, a compiler test checks that `asm("nop", "r15")` is rejected with diagnostic `CVL1602` even though x86-64 has an `r15` register. Do not assume that every constraint accepted by another compiler is already supported by Cvolo.

## Current implementation restrictions

Inline assembly does not support every form familiar from GCC or Clang. In particular:

- An expression with an explicit result type requires exactly one output operand (`CVL1603`).
- An output is identified by a constraint beginning with `=`; do not rely on the GCC `+r` form for a combined read-write operand.
- The compiler checks constraint and register availability; instruction correctness additionally depends on LLVM and the target architecture.
- A result needed after the expression must be retained through an ordinary Cvolo assignment.

The grammar also recognizes `alignstack` and `intel` options. The educational examples do not use them as portable ABI control mechanisms: verify the behavior of those forms separately through generated LLVM IR and the target platform.

The compiler does not prove that the specified instructions fulfill the declared contract. For example, a syntactically valid string may modify a register not listed as a clobber or read a value not described by an input constraint. Such mistakes are particularly dangerous under optimization: a program may work with one build configuration and behave differently with another.

## When `asm` is necessary

If an operation can already be expressed through ordinary Cvolo arithmetic or bitwise operators, those are usually preferable. For example, byte reversal can be implemented with masks and shifts, and the optimizer may select appropriate machine instructions itself.

Inline assembly is justified when a particular instruction or machine-dependent contract is genuinely required. Concentrate such code in a small function with a clear interface and verify it on every supported architecture.

For a new implementation, verify both its result and generated LLVM IR. The command `cvolo build Main.cvl --llvm --emit-ir` displays IR without linking; use `cvolo run Main.cvl -O0` and `cvolo run Main.cvl -O3` to check behavior. Successful compilation alone does not establish the correctness of assembly constraints and results.

## What's next

[Chapter 12, "Native Interoperability"](../12-ffi/index.md) examines external function declarations, calling conventions, data representation across the C ABI boundary, and linking native libraries.
