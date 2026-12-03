# 8.4 Closures and Variable Capture

A lambda can access not only its own parameters but also data from the surrounding scope. For example, a target selection condition may depend on a weapon's range, and a damage calculation rule may depend on a multiplier selected for the current game mode.

**Capture** allows the necessary data or access to it to be retained when a lambda is created. A lambda together with its environment is called a **closure**.

In Cvolo, the capture mode affects copying, ownership, and the permitted lifetime of the delegate. Unlike ordinary parameter passing, capture occurs when the delegate is created rather than on each invocation.

## Capture by value

Consider a distance evaluation system. To select available targets, the current weapon range, determined by game logic, must be taken into account.

```cvolo
using System;

delegate bool DistanceFilter(int distance);

int main()
{
    var attackRange = 10;
    DistanceFilter canAttack = (distance) => distance <= attackRange;

    Console.WriteLine(canAttack(8));
    Console.WriteLine(canAttack(15));

    attackRange = 20;
    Console.WriteLine(canAttack(15));

    return 0;
}
```

```output
1
0
0
```

In the current implementation, `Console.WriteLine(bool)` prints `1` for `true` and `0` for `false`.

Here `distance` is the lambda parameter, while `attackRange` is an outer local variable captured by the lambda.

When `canAttack` is created, `attackRange` equals `10`. By default, Cvolo stores a copy of that value in the closure environment. Changing the original variable to `20` does not change the stored copy. Therefore, the last call still compares the distance against `10`.

This is useful when an operation should work with parameters fixed at its creation. For example, a hit-checking rule may use the attack range selected at the start of the current action, regardless of later changes to weapon settings.

After modifying the variable, the state can be represented schematically as follows:

```diagram
{
  "title": "Capture by value",
  "width": 670,
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "Create delegate",
          "value": 0
        },
        {
          "label": "Change variable",
          "value": 1
        }
      ],
      "default": 0
    }
  ],
  "caption": "The captured copy of attackRange remains 10.",
  "body": {
    "kind": "row",
    "gap": 60,
    "children": [
      {
        "kind": "node",
        "id": "outer",
        "title": "Outer variable",
        "width": 230,
        "code": {
          "$switch": "step",
          "cases": {
            "0": "attackRange = 10",
            "1": "attackRange = 20"
          }
        }
      },
      {
        "kind": "column",
        "gap": 42,
        "children": [
          {
            "kind": "node",
            "id": "delegate",
            "title": "canAttack",
            "width": 190,
            "tone": "read"
          },
          {
            "kind": "node",
            "id": "environment",
            "title": "Closure environment",
            "width": 230,
            "code": "attackRange = 10",
            "tone": "owner"
          }
        ]
      }
    ]
  },
  "edges": [
    {
      "from": "delegate",
      "to": "environment",
      "fromSide": "bottom",
      "toSide": "top"
    }
  ]
}
```

Default capture in Cvolo does not imply shared access to a mutable outer variable. It creates an immutable snapshot of copyable data.

## Capturing multiple variables

A lambda may capture several values. For example, final damage may depend on a weapon bonus and the target's armor:

```cvolo
delegate int DamageRule(int damage);

val weaponBonus = 15;
val targetArmor = 10;

DamageRule calculate = (damage) =>
{
    val actualDamage = damage + weaponBonus - targetArmor;

    if (actualDamage < 0)
    {
        return 0;
    }

    return actualDamage;
};

Console.WriteLine(calculate(30));
```

```output
35
```

The environment stores `weaponBonus` and `targetArmor`. `damage` is passed separately on every call, so one delegate can be applied to different base damage amounts.

Capture is determined by references to outer local variables and by-value parameters. The lambda's own parameters are not part of its environment. Accessing a global value is not a local variable capture.

## Read-only reference capture (`ref`)

Sometimes copying data is unnecessary. For example, a penalty calculation function may use an existing structure of properties. If it only needs to read the data, a closure can borrow it using `ref`:

```cvolo
using System;

struct Armor
{
    int Defense;
    int Resistance;
}

delegate int DamageRule(int damage);

int main()
{
    Armor armor(Defense: 15, Resistance: 5);

    DamageRule calculate = ref (damage) =>
    {
        val actualDamage = damage - armor.Defense;

        if (actualDamage < 0)
        {
            return 0;
        }

        return actualDamage;
    };

    Console.WriteLine(calculate(40));
    Console.WriteLine(calculate(10));

    return 0;
}
```

```output
25
0
```

The `ref` keyword before the parameter list specifies the capture mode for the entire lambda. The environment contains read-only access to the original `armor` value rather than an independent structure copy.

The structure in the example is small, so by-value capture would also be reasonable. `ref` is especially useful for data that is undesirable or impossible to copy.

Borrowing does not transfer ownership. The original value must remain available for as long as the delegate can use the borrowed context. Modifying or moving the original value in a way that conflicts with the active borrow is prohibited. The next section examines this in detail.

## Ownership capture (`move`)

The `move` mode is used when the closure environment should acquire its own ownership of data. Cvolo applies ordinary copy and move rules to each captured type.

- Copyable values are copied into the environment.
- Move-only values transfer their ownership to the environment.

For an integer bonus, for example, `move` does not change the behavior compared with default capture:

```cvolo
delegate int DamageRule(int damage);

val bonus = 15;
DamageRule calculate = move (damage) => damage + bonus;

Console.WriteLine(calculate(30));
Console.WriteLine(bonus);
```

```output
45
15
```

`bonus` has the copyable type `int`, so the original value remains accessible. A move-only resource is different: once ownership is transferred, the original variable can no longer be used as the owner of that resource.

Default capture of a move-only value is prohibited (`CVL1306`). For such a value, deliberately select ownership transfer using `move` or borrowing using `ref`.

Capture with `move` does not grant permission to modify the closure's hidden state or extract its owned resource during a call. A safe delegate represents a repeatedly callable operation; the current version does not support a single-use consumption model for captured values.

## Mutability of captured data

Captured data is read-only inside a lambda. This also applies to values declared with `var` in the outer scope.

For example, an attempt to create a hit counter with mutable captured state is invalid:

```cvolo
delegate void HitHandler();

var hitCount = 0;

HitHandler onHit = () =>
{
    hitCount = hitCount + 1; // Error CVL1312.
};
```

The `move` mode does not allow modifying a captured variable either. The syntax `refvar () => ...` is recognized by the parser but prohibited in the current compiler (`CVL1311`).

If an operation really needs to modify state, pass that state explicitly through a `refvar` parameter of an ordinary function or a delegate of the appropriate type. Mutable access then belongs to a particular call rather than a hidden environment.

```cvolo
delegate void HitHandler(refvar int count);

void RegisterHit(refvar int count)
{
    count += 1;
}

var hitCount = 0;
HitHandler onHit = RegisterHit;

onHit(refvar hitCount);
onHit(refvar hitCount);

Console.WriteLine(hitCount);
```

```output
2
```

In this version, the delegate does not capture `hitCount`. It receives a reference on each call, allowing the compiler to check mutable access according to the ordinary borrowing rules.

## Capture type restrictions

Not every type can be stored in an environment. The current version prohibits capturing existing local `ref` and `refvar` bindings, as well as slices and composite values carrying mutable borrowing capabilities.

This restriction applies regardless of capture mode. For example, capturing a `ref int` as an ordinary value cannot be used to bypass reference lifetime checks. Instead, capture the original value in a permitted way or supply the data at invocation time.

## Comparing capture modes

| Mode | Copyable value | Move-only value | Ownership of original data |
| --- | --- | --- | --- |
| Default | Immutable copy | Error | Not transferred |
| `move` | Immutable copy | Move | Transferred for move-only types |
| `ref` | Read-only borrow | Read-only borrow | Not transferred |
| `refvar` | Unsupported | Unsupported | — |

Choose the mode based on the operation's purpose, not just the data size. Snapshot capture is useful for fixed configuration, `ref` for reading original values without copying, and `move` for transferring ownership of a suitable resource.

## What's next

[Section 8.5, "Lifetimes of Captured Values"](8-5-closure-lifetimes.md) explains why copying a delegate does not extend its environment's lifetime and which operations on closures the compiler prohibits.
