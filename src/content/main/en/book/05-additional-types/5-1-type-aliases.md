# 5.1 Type Aliases

A program may use the same data type for different purposes. For example, in a game system, integers can represent character identifiers, health points, or the current level number. An `int` declaration alone does not always make the meaning of a value clear.

Cvolo lets you give an existing type an additional name using `alias`. Such a name is called a **type alias**. Aliases help express the purpose of data or shorten a complex type name without creating a new type.

## Declaring an alias

Suppose that a player's state must contain an identifier. Unlike an array index, an identifier denotes the player itself, regardless of which element currently stores its state.

Declare `PlayerId` as an alias for `int`:

```cvolo
alias PlayerId = int;
```

Here:

- `alias` is the keyword used to declare a type alias;
- `PlayerId` is the alias name;
- `int` is the existing type receiving an additional name.

`PlayerId` can now be used as the type of a variable, field, parameter, or function return value. Consider looking up a player by identifier:

```cvolo
using System;

alias PlayerId = int;

struct PlayerState
{
    PlayerId Id;
    int Health;
}

bool MatchesPlayer(ref PlayerState player, PlayerId id)
{
    return player.Id == id;
}

int main()
{
    val player = PlayerState
    {
        Id = 42,
        Health = 100
    };

    PlayerId targetId = 42;

    if (MatchesPlayer(ref player, targetId))
    {
        Console.WriteLine(player.Health);
    }

    return 0;
}
```

```output
100
```

In the signature of `MatchesPlayer`, the name `PlayerId` explains the purpose of the second parameter: it is a player identifier, not a health value or an array index. The `Id` field and the `id` parameter still have the same type, `int`, as before the alias declaration.

## An alias does not create a new type

When an alias is used, the compiler resolves it to the type it refers to. Consequently, `PlayerId` and `int` values can be assigned to each other without an additional conversion:

```cvolo
PlayerId playerId = 42;
int number = playerId;
PlayerId anotherId = number;
```

Operations available on the original type remain available through the alias. For example, `PlayerId` values can be added and compared just like ordinary integers.

Declare two aliases for different identifiers:

```cvolo
alias PlayerId = int;
alias ItemId = int;

PlayerId playerId = 42;
ItemId itemId = playerId;
```

The final assignment is valid despite the different purposes of the variables. Both aliases denote `int`.

> **Important:** An alias improves readability, but does not impose additional restrictions on assignment or supported operations. It does not create a separate type, change data size, or add value checks.

If the compiler needs to distinguish player identifiers from item identifiers, declare separate structures instead:

```cvolo
struct PlayerId
{
    int Value;
}

struct ItemId
{
    int Value;
}
```

These declarations replace the earlier aliases rather than supplementing them. `PlayerId` and `ItemId` are now distinct user-defined types, even though each contains an `int` field.

## Aliases for user-defined and generic types

An alias may denote a built-in type, an existing structure, or a particular generic type.

In [Section 4.5, "Generic Types"](../04-types/4-5-generics.md), we declared `Pair<T, U>` to store two values of different types. In a game system, the same structure could store an item identifier and its quantity.

```cvolo
struct Pair<T, U>
{
    T First;
    U Second;
}

alias ItemId = int;
alias ItemCount = Pair<ItemId, int>;
```

`ItemCount` denotes the concrete type `Pair<int, int>`. It can be used in variable and parameter declarations:

```cvolo
ItemCount entry = Pair<int, int>
{
    First = 17,
    Second = 3
};

int count = entry.Second;
```

This example uses the original type `Pair<int, int>` to construct the instance and the alias `ItemCount` to declare the variable. The structure's field names remain unchanged: `First` and `Second` are still accessed using dot notation.

There is no need to declare a separate structure with identical fields and reproduce the original type's methods.

## Generic aliases

An alias may have its own type parameters. For example, a program may need to associate numeric identifiers with data of different types. The same `Pair` structure can be used:

```cvolo
alias Identified<T> = Pair<int, T>;
```

When using `Identified<T>`, the first type argument of `Pair` is always `int`, while the second depends on the specified type argument `T`.

| Alias | Original type |
| --- | --- |
| `Identified<int>` | `Pair<int, int>` |
| `Identified<string>` | `Pair<int, string>` |
| `Identified<Point>` | `Pair<int, Point>` |

Consider two instances in which identifiers are associated with different data:

```cvolo
Identified<string> namedItem = Pair<int, string>
{
    First = 17,
    Second = "Health potion"
};

Identified<int> stack = Pair<int, int>
{
    First = 17,
    Second = 3
};
```

Both use the original `Pair` structure, but the alias avoids repeating the first type argument. `Identified<int>` and `Identified<string>` remain distinct concrete types because they denote different specializations of `Pair`.

The list of type parameters is written in angle brackets after the alias name. When a generic alias is used, the corresponding type arguments must be supplied. The parameter `T` belongs to the alias; it does not declare a new type or a structure field.

## Alias chains

An alias may refer to another alias. For example, if all identifiers in a subsystem use the same integer type, define a common name:

```cvolo
alias Id = int;
alias PlayerId = Id;
alias ItemId = Id;
```

When resolving `PlayerId` or `ItemId`, the compiler follows the alias chain until it reaches the original type, `int`.

The chain must lead to an existing type. If aliases refer to each other in a cycle, the original type cannot be determined:

```cvolo
alias First = Second;
alias Second = First;
```

These declarations cause a compilation error. Similarly, an alias cannot refer to itself or have the same name as an existing type.

## When should you use an alias or a structure?

| Goal | Approach |
| --- | --- |
| Express the purpose of an existing type | `alias PlayerId = int;` |
| Shorten a concrete generic type name | `alias ItemCount = Pair<int, int>;` |
| Fix some generic type arguments | `alias Identified<T> = Pair<int, T>;` |
| Create a distinct type with its own fields and behavior | `struct` |

Aliases are particularly useful when the same long type name occurs in several function signatures. When a separate type is needed to prevent accidentally mixing values, use a user-defined type instead of an alias.

## What's next

The next article covers [5.2, "Default Values"](5-2-default-values.md).
