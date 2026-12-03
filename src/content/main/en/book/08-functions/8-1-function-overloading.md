# 8.1 Function Overloading

The same operation may apply to data of different types or require different sets of parameters. For example, in a two-dimensional game, damage may be specified directly as an integer or calculated from attack properties. From the game logic's perspective, this is one operation, even though the way the damage amount is obtained differs.

**Function overloading** allows several functions with the same name but different parameter lists to be declared. At a call site, the compiler selects the appropriate function based on the supplied arguments.

Do not confuse function overloading with operator overloading from Chapter 4: here we work with ordinary named functions.

## Overloading by parameter type

Describe two ways to inflict damage. The first accepts a damage amount, while the second accepts an attack description containing base damage and the target's armor. Assume that these properties are nonnegative.

```cvolo
using System;

struct Attack
{
    int Damage;
    int Armor;
}

int CalculateDamage(int damage)
{
    return damage;
}

int CalculateDamage(Attack attack)
{
    val damage = attack.Damage - attack.Armor;

    if (damage < 0)
    {
        return 0;
    }

    return damage;
}

int main()
{
    Attack strike(Damage: 40, Armor: 15);

    Console.WriteLine(CalculateDamage(10));
    Console.WriteLine(CalculateDamage(strike));

    return 0;
}
```

```output
10
25
```

In the first call, the argument has type `int`, so the first function is used. In the second, a structure of type `Attack` is passed, and the compiler selects the second function. It accounts for the target's armor and clamps the result to a minimum of zero.

Both functions perform the same task: they determine the actual amount of damage. They do not need names such as `CalculateIntegerDamage` and `CalculateAttackDamage`, since the difference is already expressed by their parameter types.

## Overloading by parameter count

The number of parameters can also distinguish overloads. For example, when restoring health, the maximum permissible value must be taken into account. If that value is known in advance, a shorter call form can be provided:

```cvolo
int Heal(int health, int amount, int maxHealth)
{
    val restored = health + amount;

    if (restored > maxHealth)
    {
        return maxHealth;
    }

    return restored;
}

int Heal(int health, int amount)
{
    return Heal(health, amount, 100);
}
```

```cvolo
Console.WriteLine(Heal(80, 30));
Console.WriteLine(Heal(80, 30, 150));
```

```output
100
110
```

The two-parameter overload calls the main three-parameter implementation. Thus the health limit is defined in one place. Assume that the supplied values are nonnegative and that their sum is representable as an `int`.

For a simple constant default, a parameter with a default value can also be used if the function's contract provides one. Overloads are useful when the shorter call requires additional calculations or accepts data of another type.

## Passing by value and by reference

Function selection considers not only the data type but also how the argument is passed. For example, functions accepting `int` and `ref int` are distinct overloads.

```cvolo
using System;

void Record(int damage)
{
    Console.WriteLine($"Damage: {damage}");
}

void Record(ref int damage)
{
    Console.WriteLine($"Logged damage: {damage}");
}

int main()
{
    val damage = 25;

    Record(damage);
    Record(ref damage);

    return 0;
}
```

```output
Damage: 25
Logged damage: 25
```

This small example illustrates differences between signatures rather than recommending duplicate logging functions. The first call passes a value; the second passes a read-only reference, as in [Section 4.6, "References"](../04-types/4-6-references.md).

## Selecting the best matching function

If an implicit conversion is available for an argument, several overloads may be applicable. An exact type match takes precedence over an allowed conversion.

```cvolo
int Select(int value)
{
    return 1;
}

int Select(double value)
{
    return 2;
}

Console.WriteLine(Select(42));
```

```output
1
```

With multiple arguments, the compiler considers the quality of each argument match, not merely the number of matching types. For ordinary fixed-arity functions, one overload is preferable if its matches are no worse than another's for all supplied arguments and better for at least one. If the matches are incomparable, there may be no unique best overload.

### Ambiguous calls

Consider two overloads accepting `float` and `double`:

```cvolo
void SetScale(float scale)
{
    Console.WriteLine("float");
}

void SetScale(double scale)
{
    Console.WriteLine("double");
}
```

The integer constant `42` can be represented exactly by both types. In the current version of Cvolo, this call is ambiguous:

```cvolo lines highlight="1"
SetScale(42); // Error: ambiguous overload.
```

The declaration order does not resolve the conflict. If the developer intends to select the `double` version, the conversion can be specified explicitly:

```cvolo
SetScale((double)42);
```

```output
double
```

Do not overload a function solely by its return type or parameter names. This is insufficient to distinguish operations in ordinary calls with positional arguments.

## When to use overloads

Overloads group variants of the same operation, not arbitrary functions sharing a name. If two functions have fundamentally different purposes, distinct names will be clearer.

So far, the compiler has selected an implementation directly at the call site. Sometimes, however, an operation must be stored in a variable and passed to another part of a program. Cvolo provides delegates for this purpose.

## What's next

[Section 8.2, "Delegates"](8-2-delegates.md) introduces functions as values and shows how to pass them to other functions.
