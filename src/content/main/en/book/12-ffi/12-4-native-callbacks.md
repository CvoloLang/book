# 12.4 Native Function Pointers and Callbacks

In ordinary FFI use, a program calls a library function. Some APIs work in the opposite direction: the library invokes a function supplied by the application. Window-system event handlers, operation-completion notifications, and many graphics library interfaces use this pattern.

A function invoked this way is called a **callback**. External code needs its address and a compatible native ABI to call it.

## Native delegates

A Cvolo native delegate describes a function pointer type with a particular signature and calling convention. Unlike ordinary delegates from Chapter 8, it is intended specifically for the native ABI.

Consider an operation that transforms an integer damage value. Declare the callback type:

```cvolo
unsafe "C" delegate int DamageModifier(int damage);
```

This declaration specifies:

- Native calling convention `"C"`.
- Return type `int`.
- One parameter of type `int`.
- Delegate type name `DamageModifier`.

The corresponding C function pointer type is:

```c
#include <stdint.h>

typedef int32_t (*damage_modifier)(int32_t damage);
```

Declaring a delegate neither creates a function instance nor allocates memory for its code. It defines the signature required when obtaining and using a function address.

## Obtaining a function address

Implement a damage modifier that halves its input. The function must have a compatible native ABI:

```cvolo
using System;

unsafe "C" delegate int DamageModifier(int damage);

unsafe "C" int HalfDamage(int damage)
{
    return damage / 2;
}

int main()
{
    unsafe
    {
        DamageModifier modifier = &HalfDamage;
        val damage = modifier(30);

        Console.WriteLine(damage);
    }

    return 0;
}
```

```output
15
```

`&HalfDamage` obtains the function address. `DamageModifier` provides the context in which the compiler checks signature and calling convention compatibility. Calling `modifier(30)` transfers control through the stored address.

Obtaining an address and invoking a native delegate require permission for unsafe operations. The `unsafe` block provides that permission in this example.

If a function is overloaded, the target native delegate type is used to select the appropriate signature. It does not allow arbitrary conversion of a function with incompatible arguments or calling convention.

## Passing a callback to C

Continue the example at the external library boundary. The C function accepts initial damage and an optional modifier, applies it, then clamps the result to zero:

```c
#include <stdint.h>

typedef int32_t (*damage_modifier)(int32_t damage);

int32_t game_resolve_damage(damage_modifier modifier, int32_t damage)
{
    int32_t result = modifier ? modifier(damage) : damage;
    return result < 0 ? 0 : result;
}
```

The function invokes the modifier synchronously and does not retain its address. This contract simplifies managing callback lifetimes.

On the Cvolo side:

```cvolo
using System;

unsafe "C" delegate int DamageModifier(int damage);

[LibraryImport("combat", win: "./combat.obj", linux: "./combat.o", mac: "./combat.o")]
extern "C"
{
    [ImportName("game_resolve_damage")]
    int ResolveDamage(DamageModifier modifier, int damage);
}

unsafe "C" int HalfDamage(int damage)
{
    return damage / 2;
}

unsafe "C" int IgnoreDamage(int damage)
{
    return 0;
}

int main()
{
    unsafe
    {
        DamageModifier armor = &HalfDamage;
        DamageModifier immunity = &IgnoreDamage;

        Console.WriteLine(ResolveDamage(armor, 30));
        Console.WriteLine(ResolveDamage(immunity, 30));
    }

    return 0;
}
```

```output
15
0
```

In the first case, the library calls `HalfDamage`; in the second, `IgnoreDamage`. The external function does not need to know these functions' names or implementation details: it has their addresses and an agreed signature.

The control flow is:

```diagram
{
  "title": "Native callback invocation",
  "width": 620,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "Call C",
          "value": 0
        },
        {
          "label": "Callback",
          "value": 1
        },
        {
          "label": "Return to C",
          "value": 2
        },
        {
          "label": "Return result",
          "value": 3
        }
      ],
      "default": 0
    }
  ],
  "caption": {
    "$switch": "step",
    "cases": {
      "0": "Cvolo supplies the HalfDamage address and 30.",
      "1": "C invokes the function through its supplied address.",
      "2": "HalfDamage returns 15; C clamps the result to zero.",
      "3": "C returns 15 to the caller."
    }
  },
  "body": {
    "kind": "column",
    "gap": 62,
    "children": [
      {
        "kind": "node",
        "id": "main",
        "title": "Cvolo main",
        "width": 310,
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "owner",
            "1": "neutral",
            "2": "neutral",
            "3": "success"
          }
        }
      },
      {
        "kind": "node",
        "id": "native",
        "title": "C game_resolve_damage",
        "width": 310,
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "read",
            "1": "owner",
            "2": "success",
            "3": "read"
          }
        }
      },
      {
        "kind": "node",
        "id": "callback",
        "title": "Cvolo HalfDamage",
        "width": 310,
        "tone": {
          "$switch": "step",
          "cases": {
            "0": "neutral",
            "1": "read",
            "2": "owner",
            "3": "neutral"
          }
        }
      }
    ]
  },
  "edges": {
    "$switch": "step",
    "cases": {
      "0": [
        {
          "from": "main",
          "to": "native",
          "fromSide": "bottom",
          "toSide": "top",
          "label": "30 + callback"
        }
      ],
      "1": [
        {
          "from": "native",
          "to": "callback",
          "fromSide": "bottom",
          "toSide": "top",
          "label": "30"
        }
      ],
      "2": [
        {
          "from": "callback",
          "to": "native",
          "fromSide": "top",
          "toSide": "bottom",
          "label": "15"
        }
      ],
      "3": [
        {
          "from": "native",
          "to": "main",
          "fromSide": "top",
          "toSide": "bottom",
          "label": "15"
        }
      ]
    }
  }
}
```

## Receiving a pointer from an external library

A native function pointer may be a return value as well as an argument. For example, a library can provide one of several predefined calculation strategies:

```c
#include <stdint.h>

typedef int32_t (*damage_modifier)(int32_t damage);

static int32_t reduce(int32_t damage)
{
    return damage / 2;
}

damage_modifier game_get_modifier(void)
{
    return reduce;
}
```

The corresponding declaration and usage are:

```cvolo
using System;

unsafe "C" delegate int DamageModifier(int damage);

[LibraryImport("modifier", win: "./modifier.obj", linux: "./modifier.o", mac: "./modifier.o")]
extern "C"
{
    [ImportName("game_get_modifier")]
    DamageModifier GetModifier();
}

int main()
{
    unsafe
    {
        DamageModifier modifier = GetModifier();

        if (modifier != null)
        {
            Console.WriteLine(modifier(30));
        }
    }

    return 0;
}
```

```output
15
```

Here the library always returns a non-null pointer. The check illustrates how to handle an API whose contract permits null.

## Absence of a callback

Some native APIs use a null pointer as a special value: no handler is registered, or an operation should proceed without one.

A native delegate can explicitly be initialized with `null` or `default(DelegateType)` in an unsafe context. Comparing it with `null` is permitted in that context too.

For example, use `ResolveDamage` from the preceding example:

```cvolo
unsafe
{
    DamageModifier modifier = null;
    Console.WriteLine(ResolveDamage(modifier, 30));
}
```

```output
30
```

A null pointer is passed only because the C function explicitly allows it in its contract. Such a delegate cannot be invoked directly: it does not point to a function. Do not rely on an automatic check before every native call.

## Callback lifetimes and state

The functions above do not capture local variables. Their addresses represent native functions, not closures with additional data. Ordinary Cvolo delegates and native delegates have different contracts and do not convert to one another automatically.

If a library needs application state, its C API may additionally accept a user-data pointer (`void* user_data`). Such a pointer can be supplied only if the signature contains a corresponding parameter. Do not assume a native delegate stores context or extends the lifetime of data itself.

When registering a long-lived callback, consider:

- The point until which the library may invoke the function.
- Whether it may be invoked from another thread.
- The lifetime of the supplied user context.
- The unregister operation and guarantees about completion of calls already in progress.
- The lifetime of the loaded library containing callback code.

For synchronous `ResolveDamage`, it is sufficient to keep arguments valid until return. Asynchronous notifications require a different contract. Do not pass an address of local state if the library might access it after the function ends.

## Compiler checks

The current Cvolo version validates several conditions for native delegates:

| Situation | Diagnostic |
| --- | --- |
| Obtaining an address without a target native delegate type | `CVLF2010` |
| Function signature mismatch | `CVLF2012` |
| Calling convention mismatch | `CVLF2013` |
| Obtaining an address without the required unsafe context | `CVLF2016` |
| Direct native delegate invocation in a safe context | `CVLF2021` |
| Declaring a generic native delegate | `CVLF2062` |

These checks prevent some declaration-level errors but cannot prove the validity of an address received from external code. Do not bypass an ABI mismatch through forced pointer conversion.

## What's next

[Section 12.5, "Exporting Functions"](12-5-export-functions.md) examines the reverse direction of FFI: creating Cvolo libraries whose functions can be called by other languages using exported names.
