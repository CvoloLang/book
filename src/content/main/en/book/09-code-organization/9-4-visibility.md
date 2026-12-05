# 9.4 Visibility of Types and Members

Not all data and operations of a subsystem should be available to the rest of the program. For example, a combat system may store a player's current and maximum health, but changes to current health should be checked against the permitted range. If any file can write an arbitrary number into that field, even a correct damage-processing implementation cannot guarantee the desired state.

**Visibility** determines which parts of a program can access a declaration. It separates the interface for working with data from internal implementation details.

Cvolo's visibility model provides three modifiers:

| Modifier | Accessibility |
| --- | --- |
| `private` | Physical source file containing the declaration |
| `internal` | Current module; for an ordinary source build, the files of one compilation |
| `public` | Public API, intended also for external consumers |

Unlike some object-oriented languages, `private` in Cvolo limits access to the file, not just the structure body. This matters for extension blocks: they are usually placed alongside the type when they work with private fields.

## Default visibility

When no modifier is specified, ordinary top-level declarations such as structures, functions, global variables, and extension blocks have `internal` visibility.

Structure fields follow a different rule: a field without a modifier has file-level `private` visibility.

```cvolo
struct Health
{
    int Current;
    int Maximum;
}
```

Here the type `Health` itself is available within the current module, but its fields are private to its source file. Direct field access is possible within the file containing `Health`.

Do not automatically apply this rule to every kind of field in the language. In particular, in the current version, a variant of an ordinary tagged union without an explicit modifier inherits the union's visibility. An explicit modifier restricts access to that variant.

Visibility and mutability are independent. For example, `public int Value;` determines where the field is accessible from, while permission to modify its value also depends on the access kind (`val`, `var`, `ref`, or `refvar`).

## Private fields and access through methods

Consider a complete implementation of health storage. In `Health.cvl`, declare a type with private fields and an extension block:

```cvolo
namespace Game.Combat;

struct Health
{
    private int Current;
    private int Maximum;
}

extension Health
{
    Health(int maximum)
    {
        var initialHealth = maximum;
        if (initialHealth < 0)
        {
            initialHealth = 0;
        }

        Current = initialHealth;
        Maximum = initialHealth;
    }

    int CurrentValue()
    {
        return Current;
    }

    bool IsAlive()
    {
        return Current > 0;
    }

    void ApplyDamage(int damage)
    {
        if (damage <= 0)
        {
            return;
        }

        if (damage >= Current)
        {
            Current = 0;
            return;
        }

        Current -= damage;
    }

    void Restore(int amount)
    {
        if (amount <= 0)
        {
            return;
        }

        if (amount >= Maximum - Current)
        {
            Current = Maximum;
            return;
        }

        Current += amount;
    }
}
```

The constructor sets initial and maximum health. `ApplyDamage` and `Restore` maintain the range from `0` to `Maximum`: damage cannot reduce health below zero, and restoration cannot exceed maximum health.

The restoration amount is checked before addition. This prevents even a large positive value from overflowing when calculating `Current + amount`, provided the state already satisfies the specified range.

The extension block is in the same file as the structure, so its methods can access private fields. Explicit `ref this` and `refvar this` are omitted: the compiler infers the necessary access kind from the implementation. See [4.7, "Extension Blocks"](../04-types/4-7-extension-blocks.md).

In `Main.cvl`, use only the accessible operations:

```cvolo
using System;
using Game.Combat;

int main()
{
    var health = Health(100);
    health.ApplyDamage(35);
    Console.WriteLine(health.CurrentValue());

    health.Restore(70);
    Console.WriteLine(health.CurrentValue());
    return 0;
}
```

```output
65
100
```

After taking damage, health is `65`. Restoring `70` points would produce `135`, but the method limits the result to the maximum of `100`.

The field `Current` cannot be modified directly from `Main.cvl`:

```cvolo lines highlight="2"
var health = Health(100);
health.Current = -50; // Error: private field of another file.
```

The compiler rejects this access because of the field's visibility (`CVL1030`). Declaring the variable with `var` does not remove that restriction: it permits modification through accessible operations, not wider access to the instance's fields.

### Initializing private fields

Visibility is also checked when constructing an instance using a field initializer:

```cvolo
var health = Health { Current = 150, Maximum = 100 };
```

If this statement is in `Main.cvl`, it is invalid. Private fields cannot be initialized from another file through a structure literal. Use the accessible constructor `Health(100)` instead.

Direct access remains possible within `Health.cvl` itself. File-level visibility establishes a trust boundary, so code inside the file is still responsible for maintaining invariants. In particular, making fields private does not make every method of constructing a value automatically correct.

## A namespace does not override file-level visibility

If `Main.cvl` also declares `namespace Game.Combat;`, that does not grant access to the private fields of `Health`. Both files belong to one namespace but remain distinct physical files.

For the same reason, an external extension block declared in a separate file does not gain access to `Current` and `Maximum` merely because it extends `Health`.

This organization allows closely related implementation details and helper operations to reside in one file, leaving other subsystems dependent only on accessible methods.

## Function visibility

Modifiers also apply to functions. For example, calculating item costs may use an internal helper operation:

```cvolo
namespace Game.Inventory;

private int CalculateSubtotal(int price, int count)
{
    return price * count;
}

int CalculateTotal(int price, int count, int delivery)
{
    return CalculateSubtotal(price, count) + delivery;
}
```

`CalculateSubtotal` is accessible only in this file. `CalculateTotal` has `internal` visibility and can be called from other files in the current compilation. If needed, `CalculateTotal` can be made `public` when intended for use across module boundaries.

Under the visibility model, `using Game.Inventory;` should not expose a private function. The directive affects name lookup rather than access permissions.

## Extension-block visibility

An extension block itself has a visibility modifier. Members without their own modifier inherit the block's visibility, and explicit modifiers can only narrow it.

```cvolo
public struct Score
{
    private int Points;
}

public extension Score
{
    Score(int points)
    {
        Points = points;
    }

    int Value()
    {
        return Points;
    }

    private void Reset()
    {
        Points = 0;
    }
}

internal void ResetRound(refvar Score score)
{
    score.Reset();
}
```

The `public extension Score` block gives the constructor and `Value` method public visibility. `Reset` has explicit file-level visibility. It is available to `ResetRound` in the same file but cannot be called directly from other files. `ResetRound` represents an internal module operation that can be used by game-round management code.

A separate `public` modifier on each public member is unnecessary here. If a team prefers to spell out API boundaries explicitly, it can be specified without changing visibility.

Widening visibility in the opposite direction is invalid:

```cvolo
internal extension Score
{
    public int Value()
    {
        return 0;
    }
}
```

This block is a separate example of an invalid declaration rather than an addition to the preceding code. The compiler produces `CVL1031`: a method cannot have wider visibility than its containing extension block.

## `internal` and `public` at a module boundary

For a simple program compiled from several source files, `internal` enables communication among all its files. Therefore, it is unnecessary to declare every type and function `public` merely to use it in another file.

`public` is intended for declarations that form an accessible library API. Public declarations must also take into account the visibility of types in their signatures. For example, a public function should not expose `Box<Secret>` if `Secret` is private to its file. The compiler checks the visibility of the generic type argument in this case (`CVL1038`).

An ordinary source build cannot demonstrate the entire boundary between `internal` and `public`, since all those files form a single compilation. Interactions between separate projects and packages are covered in Chapter 13. Here it is enough to choose `internal` for internal subsystems and `public` for deliberately exposed APIs.

## What's next

Visibility can restrict access not only to types and functions but also to data that exists throughout a program's execution. [Section 9.5, "Global Variables"](9-5-globals.md) examines these declarations, their initialization, and mutability.
