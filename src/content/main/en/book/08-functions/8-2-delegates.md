# 8.2 Delegates

When processing data, it is often useful to retain a common algorithm while varying one operation. For example, a combat system may calculate final damage using either a normal rule or a critical-hit rule. The code that updates health remains the same.

In Cvolo, such an operation can be passed to a function through a **delegate**. A delegate is a value of a named type representing one callable operation with a particular signature.

## Declaring a delegate type

Describe an operation that takes base damage of type `int` and returns calculated damage of the same type:

```cvolo
delegate int DamageRule(int damage);
```

The `delegate` keyword declares a new type, `DamageRule`. It is followed by the return type, delegate name, and parameter list. There is no function body: the declaration defines only the operation's contract.

This type can be used for variables, parameters, and structure fields. To create a delegate value, supply an appropriate function or another supported callable expression.

## Passing a function as a value

Consider a complete example with two damage calculation rules:

```cvolo
using System;

delegate int DamageRule(int damage);

int NormalDamage(int damage)
{
    return damage;
}

int CriticalDamage(int damage)
{
    return damage * 2;
}

int ApplyHit(int health, int damage, DamageRule rule)
{
    val remaining = health - rule(damage);

    if (remaining < 0)
    {
        return 0;
    }

    return remaining;
}

int main()
{
    DamageRule normal = NormalDamage;
    DamageRule critical = CriticalDamage;

    Console.WriteLine(ApplyHit(100, 30, normal));
    Console.WriteLine(ApplyHit(100, 30, critical));

    return 0;
}
```

```output
70
40
```

`DamageRule normal = NormalDamage;` does not call `NormalDamage`. It converts the function into a delegate value. Parentheses appear only when calling the delegate, for example `rule(damage)` inside `ApplyHit`.

`NormalDamage` and `CriticalDamage` have the same signature: both accept and return `int`. Consequently, both are suitable for `DamageRule`.

`ApplyHit` does not know which specific rule is supplied through `rule`. It calls the rule, subtracts the result from health, and clamps the remaining health to zero. The example assumes small nonnegative values so that the arithmetic stays within the range of `int`.

## Selecting an operation at runtime

A delegate variable declared with `var` can be reassigned. For example, the rule may depend on whether a hit was critical:

```cvolo
var DamageRule rule = NormalDamage;
val isCritical = true;

if (isCritical)
{
    rule = CriticalDamage;
}

Console.WriteLine(ApplyHit(100, 30, rule));
```

```output
40
```

Unlike ordinary function overloading, covered in the previous section, the particular value of this variable is determined at runtime. Its type remains `DamageRule`, but the callable operation may change.

## Converting an overload group

When several functions share a name, that name without an argument list denotes an overload group. When converting it to a delegate, the compiler uses the expected delegate type to select the function with the corresponding signature.

```cvolo
delegate int ScaleRule(int value);

int Scale(int value)
{
    return value * 2;
}

double Scale(double value)
{
    return value * 0.5;
}

ScaleRule scale = Scale;
Console.WriteLine(scale(12));
```

```output
24
```

Converting a function group requires an exact match of return and parameter types, including the passing mechanism. The implicit argument conversion rules for ordinary calls do not replace the signature matching requirement here.

Two independently declared delegate types are distinct named types, even if their signatures are identical.

## Instance method delegates

A delegate can represent not only a standalone function but also a method of a particular instance. For example, extra damage may depend on a weapon's properties:

```cvolo
using System;

delegate int DamageRule(int damage);

struct Weapon
{
    int Bonus;
}

extension Weapon
{
    int CalculateDamage(int damage)
    {
        return damage + Bonus;
    }
}

int main()
{
    Weapon sword(Bonus: 15);
    DamageRule rule = sword.CalculateDamage;

    Console.WriteLine(rule(30));
    return 0;
}
```

```output
45
```

`sword.CalculateDamage` binds the method to the particular `sword` instance. Such a delegate is called a bound-method delegate. Calling `rule(30)` does not require passing the instance separately.

The current version of Cvolo prohibits converting a mutating instance method to a safe delegate (`CVL1322`). This applies both to methods with explicit `refvar this` and to methods whose mutable access is inferred automatically.

## Storing a delegate in a structure

A delegate is a value and can therefore be stored in a field. For example, a local combat configuration may contain the selected rule:

```cvolo
struct CombatRules
{
    DamageRule Damage;
}

extension CombatRules
{
    int Calculate(int damage)
    {
        return Damage(damage);
    }
}

val rules = CombatRules { Damage = CriticalDamage };
Console.WriteLine(rules.Calculate(20));
```

```output
40
```

This uses a standalone function without captured context, so it does not depend on the lifetime of another local instance. Delegates accessing external local data are subject to the additional restrictions in [Section 8.5, "Lifetimes of Captured Values"](8-5-closure-lifetimes.md).

An ordinary safe delegate must be initialized. It has no ordinary empty default value. In addition, the delegate's return type must not contain references, slices, or safe delegates, including within composite types. This current-version limitation is related to the absence of a provenance-transfer contract for such results.

## Memory representation

A safe delegate logically consists of two machine words: the address of an internal invocation function and the address of its context. On a conventional 64-bit target, this occupies 16 bytes.

| Delegate target | Context |
| --- | --- |
| Ordinary function | None |
| Bound method | Instance through which the method was obtained |
| Noncapturing lambda | None |
| Capturing lambda | Environment containing captured data |

A delegate represents one operation, not a list of subscribers. Creating one does not imply hidden heap allocation or automatic extension of its context's lifetime.

Safe delegates are also not native C function pointers. Native interoperability is discussed in a separate chapter later.

## What's next

[Section 8.3, "Anonymous Functions and Lambda Expressions"](8-3-lambdas.md) shows how to describe small operations directly where a delegate is created.
