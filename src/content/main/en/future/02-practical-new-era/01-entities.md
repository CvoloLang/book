# 1. Game Entities Without a Common Base Structure

> **Future concept (0.0.22).** This is a design scenario, not a working program. Syntax from design INCs and new educational combinations are prospective; figures model semantics rather than execute the compiler.

A game has players, projectiles and scenery. All may have coordinates, but not all need health. Instead of one base object with unused fields, assemble concrete types from components.

## Components and an algorithm

```cvolo
struct Position
{
    public float X;
    public float Y;
}

struct Health
{
    public int Current;
    public int Maximum;
}

struct Entity<..N> embed ..N
{
    public uint Id;
}

alias Player = Entity<Position, Health>;
alias Projectile = Entity<Position>;

struct protocol IPosition
{
    float X;
    float Y;
}

void Move(refvar IPosition value, float dx, float dy)
{
    value.X += dx;
    value.Y += dy;
}
```

This educational combination uses attested embed, pack and structural-contract forms. Player and Projectile are different closed Entity specializations; aliases do not create extra nominal types. Both contain X, Y and Id; only Player has Current and Maximum. Move accepts either without nominal IPosition conformance.

```diagram cvis
diagram "One algorithm, different owners"
{
    control owner "Type": tabs
    {
        default = "player";
        options = [{ label = "Player"; value = "player"; }, { label = "Projectile"; value = "projectile"; }];
    }

    control x "X": number
    {
        min = -100;
        max = 100;
        default = 10;
        visibleWhen = false;
    }

    control y "Y": number
    {
        min = -100;
        max = 100;
        default = 20;
        visibleWhen = false;
    }

    action move "Move(+1, +2)" when ((x < 100) && (y < 99))
    {
        x += 1;
        y += 2;
    }

    action resetValues "Reset"
    {
        reset x;
        reset y;
    }

    column
    {
        gap = 12;
        children = [
            { kind = "node"; title = "IPosition"; text = "float X; float Y;"; tone = "read"; width = 540; },
            { kind = "row"; gap = 8; children = [{ kind = "metric"; title = "X"; code = concat(x); width = 150; }, { kind = "metric"; title = "Y"; code = concat(y); width = 150; }]; },
            { kind = "node"; title = ((owner == "player") ? "Player" : "Projectile"); text = ((owner == "player") ? "X, Y, Current, Maximum, Id" : "X, Y, Id"); tone = "owner"; width = 540; },
            { kind = "node"; title = "Result"; text = "Only coordinates change; the owner retains its type."; tone = "success"; width = 540; },
            { kind = "text"; text = "Teaching coordinates, not a borrow checker simulation."; }
        ];
    }
}
```

The selector changes the demonstrated owner shape, not a runtime specialization. Coordinates are shared teaching state, not two persistent game instances.

## What must remain true

| Case | Expected meaning |
| --- | --- |
| Player / Projectile | Both satisfy IPosition |
| int X instead of float X | Does not satisfy the contract |
| Hidden X without authority | Does not satisfy the contract |
| Two compatible public X fields through embed | One physical slot |
| Two independent private X fields | Separate slots |
| Reference to Entity as Position | Not implicitly available |

The algorithm receives an ordinary mutable borrow of the concrete owner, not independently borrowable coordinates and health. Memory field order is not part of the contract. Dynamic component addition and runtime ECS are outside this design. Resource merging, constructor lifecycle and extension authority still require review.

See [contracts](../01-new-era/01-contracts.md) and [composition](../01-new-era/03-composition.md).

**Related INCs:** [Advanced Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Advanced%20Embed%20Composition.md) · [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md) · [Visibility and Protected Access](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Visibility%20and%20Protected%20Access.md).
