# 8.3 Anonymous Functions and Lambda Expressions

In the previous section, we passed named functions through delegates. However, it is not always convenient to declare a separate function for every operation. If a small condition or calculation is only used in one place, it can be described directly where the delegate is created.

A **lambda expression** defines an anonymous function and produces a delegate value corresponding to its signature. In Cvolo, a lambda's type is determined by its usage context.

## Filtering game objects

Game logic regularly needs to select objects satisfying a condition: active players, available targets, or objects within a specified region. The iteration algorithm itself may remain unchanged.

Implement a function that counts players satisfying a given condition. For simplicity, player state will contain only health.

```cvolo
using System;

struct PlayerState
{
    int Health;
}

delegate bool PlayerFilter(PlayerState player);

int CountPlayers(PlayerState[] players, PlayerFilter filter)
{
    var count = 0;

    foreach (val player in players)
    {
        if (filter(player))
        {
            count += 1;
        }
    }

    return count;
}

int main()
{
    PlayerState[4] players =
    {
        PlayerState { Health = 100 },
        PlayerState { Health = 25 },
        PlayerState { Health = 0 },
        PlayerState { Health = 50 }
    };

    PlayerFilter isAlive = (player) => player.Health > 0;
    PlayerFilter needsHealing = (player) => player.Health > 0 && player.Health < 50;

    Console.WriteLine(CountPlayers(players, isAlive));
    Console.WriteLine(CountPlayers(players, needsHealing));

    return 0;
}
```

```output
3
1
```

`CountPlayers` iterates over an array through a slice, introduced in [Section 6.1, "Slices"](../06-collections/6-1-slices.md). For each player, it invokes the supplied `filter` delegate. If the result is `true`, the counter is incremented.

The first filter selects all players with positive health. The second selects only those who are still active but have fewer than 50 health points. Since the filters differ but the counting algorithm is identical, two nearly identical iteration functions are unnecessary.

The small `PlayerState` is passed by value. In a real project, choose delegate signatures according to type size and ownership rules rather than automatically applying this choice to every structure.

## Lambda syntax

Break down `(player) => player.Health > 0`:

- `(player)` is the anonymous function's parameter list.
- `=>` separates the parameters from the body.
- `player.Health > 0` is the expression whose result is returned when the delegate is invoked.

Here the parameter type is inferred from `PlayerFilter`. The compiler knows that `player` has type `PlayerState` and that the result must have type `bool`.

The parameter type can also be specified explicitly:

```cvolo tab="Inferred type"
PlayerFilter isAlive = (player) => player.Health > 0;
```

```cvolo tab="Explicit type"
PlayerFilter isAlive = (PlayerState player) => player.Health > 0;
```

Both forms create a delegate of the same type. Explicitly specifying the parameter type does not change the signature: it must match the `PlayerFilter` declaration.

Parentheses are used even for a single parameter. If there are multiple parameters, separate them with commas:

```cvolo
delegate int DamageRule(int damage, int armor);

DamageRule calculate = (damage, armor) => damage - armor;
```

In this example, the delegate represents a simple subtraction of armor from base damage. A complete game operation would also need to clamp the result to zero.

## Block-bodied lambdas

A lambda can contain multiple statements rather than just one expression. For example, implement a damage calculation rule that checks its result:

```cvolo
using System;

delegate int DamageRule(int damage, int armor);

int main()
{
    DamageRule calculate = (damage, armor) =>
    {
        val actualDamage = damage - armor;

        if (actualDamage < 0)
        {
            return 0;
        }

        return actualDamage;
    };

    Console.WriteLine(calculate(40, 15));
    Console.WriteLine(calculate(10, 25));

    return 0;
}
```

```output
25
0
```

Inside the block, local variables can be declared, checks performed, and a result returned using `return`. If the delegate returns a value, the lambda body must finish with an appropriate return. In the current implementation, the compiler additionally checks for a final `return` in such a block (`CVL1305`).

An expression-bodied lambda does not require a separate `return` statement. A block is preferable when a computation consists of several consecutive actions or conditional branches.

## Parameterless lambdas

When an operation does not require arguments, leave the parameter list empty. For example, a simple notification that a loading stage has completed can be represented by a delegate:

```cvolo
delegate void Notification();

Notification loaded = () =>
{
    Console.WriteLine("Resources loaded");
};

loaded();
```

```output
Resources loaded
```

The message is printed when `loaded()` is called, not when the delegate is created. A lambda declaration describes an operation but does not itself execute it.

## Expected delegate type

A lambda in Cvolo does not declare its own standalone function type. The compiler needs an expected delegate type to check its parameters and return value.

For example, the following declaration is invalid:

```cvolo lines highlight="1"
val isAlive = (player) => player.Health > 0; // Error CVL1300.
```

Even explicitly specifying the parameter type does not create a named delegate type. The current version requires a corresponding context:

```cvolo
PlayerFilter isAlive = (player) => player.Health > 0;
```

The number of parameters must match the signature. If their types are stated explicitly, those types must also match. For example, `(int player) => player > 0` does not conform to `PlayerFilter`, because that delegate accepts `PlayerState` rather than `int`.

## Named function or lambda?

A lambda is particularly convenient when the operation is small, used locally, and readable at the point of creation. A named function is preferable for an independent domain operation that must be reused or tested separately.

Both forms can represent the same delegate contract. The declaration form should not change signature or safety requirements.

## What's next

In this section, lambdas worked only with their own parameters. [Section 8.4, "Closures and Variable Capture"](8-4-closures.md) shows how an anonymous function can use data from its surrounding code.
