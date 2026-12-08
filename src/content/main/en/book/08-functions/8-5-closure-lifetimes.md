# 8.5 Lifetimes of Captured Values

A delegate allows an operation to be invoked later, when it is actually needed. However, the ability to store and copy a delegate does not mean that the data required by the operation will exist indefinitely.

For example, a damage calculation rule might capture settings for the current frame or refer to a particular weapon instance. If the corresponding data has already been destroyed, that operation cannot safely be called.

Cvolo ties the permitted lifetime of a safe delegate to the provenance of its context. These rules extend the ownership and borrowing model covered in Chapter 4.

## A delegate and its environment

Consider a lambda that adds a fixed bonus to base damage:

```cvolo
delegate int DamageRule(int damage);

val bonus = 15;
DamageRule calculate = (damage) => damage + bonus;
```

When the delegate is created, the compiler forms an environment containing a copy of `bonus`. The value `calculate` contains invocation information and access to that environment.

Copying a delegate does not create an independent environment for each copy:

```cvolo
DamageRule another = calculate;

Console.WriteLine(calculate(20));
Console.WriteLine(another(30));
```

```output
35
45
```

Both delegates use the same captured bonus. Their relationship can be illustrated as follows:

```diagram cvis
diagram "Two delegates — one environment"
{
    control copied "another": toggle { default = true; }

    edges = (copied ? [
        { from = "firstDelegate"; to = "environment"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = "read"; style = { strokeWidth = 2.5; }; },
        { from = "secondDelegate"; to = "environment"; fromSide = "left"; toSide = "right"; arrow = true; gap = 3; tone = "read"; style = { strokeWidth = 2.5; }; }
    ] : [{ from = "firstDelegate"; to = "environment"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = "read"; style = { strokeWidth = 2.5; }; }]);

    column
    {
        width = 660;
        gap = 12;
        row
        {
            gap = 48;
            node firstDelegate "calculate" { code = "DamageRule"; width = 124; height = 64; tone = "read"; style = { padding = 6; fontSize = 14; }; }
            node environment "Environment" { code = "bonus = 15"; width = 148; height = 64; tone = "owner"; style = { padding = 6; fontSize = 14; }; }
            node secondDelegate "another" { code = copied ? "DamageRule" : "—"; width = 124; height = 64; tone = copied ? "read" : "neutral"; style = { padding = 6; fontSize = 14; }; }
        }
        text { width = 520; text = copied ? "The delegate is copied, not its environment." : "One delegate uses the environment."; }
    }
}
```

The environment belongs to the execution scope in which the lambda was created, not to each delegate variable. In the current safe-delegate model, the environment is not automatically moved to the heap or reference-counted.

Copying a delegate copies its invocation and context information. Ownership of captured resources is not transferred to each new variable.

## Passing a delegate for immediate use

The most natural use of closures in the current Cvolo version is passing an operation to a function that executes it before returning.

For example, a combat processing system may apply a temporary damage rule to several hits:

```cvolo
using System;

delegate int DamageRule(int damage);

int CalculateTotal(int[] hits, DamageRule rule)
{
    var total = 0;

    foreach (val hit in hits)
    {
        total += rule(hit);
    }

    return total;
}

int main()
{
    int[3] hits = { 10, 20, 30 };
    val bonus = 5;
    DamageRule calculate = (damage) => damage + bonus;

    Console.WriteLine(CalculateTotal(hits, calculate));

    return 0;
}
```

```output
75
```

Here the environment is created in `main`, and the delegate is passed to `CalculateTotal`. Every `rule(hit)` call occurs before `CalculateTotal` completes, while the original environment still exists.

A safe delegate parameter has a **non-escaping** contract. A function can invoke the delegate, copy it into its own local variables, and forward it to other functions with the same contract. It must not store the supplied value in storage that may outlive the current call.

This allows closures to be used in data processing algorithms without silently extending the lifetime of their environments.

## Borrowing during delegate use

The `ref` capture mode ties a closure to the original data. As long as a delegate that can access that data remains active, the read-only borrow must remain valid.

Consider an attempt to modify a weapon configuration while such a closure is in use:

```cvolo
delegate int DamageRule(int damage);

var bonus = 15;
DamageRule calculate = ref (damage) => damage + bonus;

bonus = 30; // Error: calculate still uses the borrowed bonus.
Console.WriteLine(calculate(20));
```

Changing `bonus` conflicts with the active borrow. The same restriction applies to moving the original value and creating an incompatible `refvar`.

It is important to account not only for the original `calculate` variable but also for possible copies. If another delegate variable can still use the environment, finishing the use of `calculate` alone must not permit an incompatible operation on the original value.

If settings should change independently of a previously created rule, use value capture. If a rule should account for parameters of the current invocation, pass them explicitly instead.

Do not assume that such a borrow automatically ends at an arbitrary point in the same way as an ordinary local reference: the current delegate lifetime analysis has its own restrictions.

## Why a capturing closure cannot be returned

Suppose we need to create a rule that adds a bonus supplied at creation. At first glance, this might be implemented as follows:

```cvolo
delegate int DamageRule(int damage);

DamageRule CreateRule(int bonus)
{
    DamageRule calculate = (damage) => damage + bonus;
    return calculate; // Error CVL1318.
}
```

After `CreateRule` completes, the capturing lambda's environment must not remain accessible through the returned delegate. The current version of Cvolo prohibits the environment from escaping its owning scope, even if `bonus` has a simple copyable type.

Replacing the capture with `move` does not solve the problem. It changes ownership of captured data, but does not make the delegate the owner of the environment itself or allow it to be returned from the function.

A similar restriction applies to `ref` capture: returning a delegate that borrows local data is prohibited (`CVL1316`).

```diagram cvis
diagram "Why a closure cannot escape"
{
    control scenario "Operation": tabs
    {
        options = [{ label = "Call inside CreateRule"; value = 0; }, { label = "return calculate"; value = 1; }];
        default = 0;
    }

    edges = (scenario == 0 ? [{ from = "localDelegate"; to = "contextValue"; fromSide = "right"; toSide = "left"; arrow = true; gap = 3; tone = "read"; style = { strokeWidth = 2.5; }; }] : [{ from = "localDelegate"; to = "outsideValue"; fromSide = "bottom"; toSide = "top"; arrow = true; gap = 3; tone = "error"; style = { strokeWidth = 2.5; }; }]);

    column
    {
        width = 660;
        gap = 44;
        group "CreateRule(int bonus)"
        {
            style = { padding = 10; fontSize = 14; };
            row
            {
                gap = 48;
                node localDelegate "calculate" { code = "DamageRule"; width = 148; height = 64; tone = "read"; style = { padding = 6; fontSize = 14; }; }
                node contextValue "Local environment" { code = "bonus = 15"; width = 180; height = 64; tone = "owner"; style = { padding = 6; fontSize = 14; }; }
            }
        }
        node outsideValue
        {
            title = scenario == 0 ? "Valid local call" : "CVL1318";
            text = scenario == 0 ? "The environment is alive." : "Return forbidden: the environment cannot outlive the function.";
            width = 440;
            tone = scenario == 0 ? "success" : "error";
            style = { padding = 8; fontSize = 14; };
        }
    }
}
```

### Passing configuration explicitly

If a rule must be stored and used over a long period, its data can be separated from the operation. For example, describe the damage rule configuration with a structure:

```cvolo
using System;

struct DamageRule
{
    int Bonus;
}

extension DamageRule
{
    int Calculate(int damage)
    {
        return damage + Bonus;
    }
}

DamageRule CreateRule(int bonus)
{
    return DamageRule { Bonus = bonus };
}

int main()
{
    val rule = CreateRule(15);

    Console.WriteLine(rule.Calculate(20));
    Console.WriteLine(rule.Calculate(30));

    return 0;
}
```

```output
35
45
```

The function returns an ordinary structure value. It contains the required data, and `Calculate` operates on that instance. There is no closure environment that must outlive `CreateRule`.

If the task is to choose among several independent operations, a delegate without captured context can be returned. For example:

```cvolo
delegate int DamageRule(int damage);

int NormalDamage(int damage)
{
    return damage;
}

int CriticalDamage(int damage)
{
    return damage * 2;
}

DamageRule SelectRule(bool critical)
{
    if (critical)
    {
        DamageRule rule = CriticalDamage;
        return rule;
    }

    DamageRule rule = NormalDamage;
    return rule;
}
```

Both targets are ordinary functions that do not depend on `SelectRule`'s local data. The returned delegate therefore has no borrowed local context. A noncapturing lambda does not require such an environment either.

## Restrictions on returning delegate parameters

Even when a particular argument does not capture data, an ordinary function accepting a safe delegate cannot return that parameter:

```cvolo
delegate int DamageRule(int damage);

DamageRule Identity(DamageRule rule)
{
    return rule; // Error CVL1320.
}
```

The function signature does not tell the compiler how long the supplied delegate's context will exist. The current model therefore applies a uniform non-escaping contract to these parameters. Storing a parameter in long-lived storage is also prohibited (`CVL1319`).

For this reason, a permanent subscription mechanism that accepts arbitrary safe delegates and stores them for future calls cannot be implemented simply by copying the familiar C# event model.

## Lifetime of a bound method

A delegate created from an instance method contains context allowing it to access a particular instance. That instance must exist whenever the delegate is invoked.

For example, a weapon method returning its bonus can be used locally:

```cvolo
delegate int BonusGetter();

struct Weapon
{
    int Bonus;
}

extension Weapon
{
    int GetBonus()
    {
        return Bonus;
    }
}

Weapon sword(Bonus: 15);
BonusGetter getBonus = sword.GetBonus;

Console.WriteLine(getBonus());
```

```output
15
```

However, returning such a delegate from the function where the local `sword` was created is prohibited (`CVL1321`). A copy of the delegate does not become the weapon's owner or extend its lifetime.

As explained in Section 8.2, a bound method requiring mutable access to its instance cannot be converted to a safe delegate at all in the current version (`CVL1322`).

## End of the environment's lifetime

The language model specifies destruction of the closure environment during ordinary completion of its owning scope. The environment's contents depend on the capture mode:

- Default capture contains its own copies of data.
- `move` capture may contain values whose ownership has been transferred to the environment.
- `ref` capture does not own the borrowed original values and must not destroy them.

Under the safe closure contract, resources owned by an environment must be destroyed exactly once when that environment ends. Copying a delegate must not duplicate that destruction.

This describes the environment ownership model. Support for specific scenarios involving resource capture and destruction should be checked against the compiler version in use; the examples in this chapter do not require transferring a resource with a destructor into a closure environment.

## Main rules

| Operation | Condition |
| --- | --- |
| Invoking a delegate | Its context remains valid |
| Copying a delegate | Must not extend the context's lifetime |
| Passing a delegate to a function | The parameter does not escape the call |
| Returning an ordinary function delegate | Allowed without borrowed local context |
| Returning a capturing closure | Prohibited in the current version |
| Returning a safe delegate parameter | Prohibited in the current version |
| Returning a bound method of a local instance | Prohibited in the current version |

## What's next

In this chapter, we learned to select overloads, represent functions as delegate values, create lambdas, and capture variables while respecting ownership and lifetime rules. These mechanisms separate algorithms from individual operations while retaining explicit control over data.

The next chapter covers code organization: namespaces, declaration visibility, and splitting programs into multiple files.
