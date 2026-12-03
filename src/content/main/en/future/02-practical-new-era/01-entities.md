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

```diagram
{
  "title": "One algorithm, different owners",
  "caption": "Teaching coordinates, not a borrow checker simulation.",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "owner",
      "label": "Type",
      "default": "player",
      "options": [
        {
          "label": "Player",
          "value": "player"
        },
        {
          "label": "Projectile",
          "value": "projectile"
        }
      ]
    },
    {
      "kind": "number",
      "id": "x",
      "label": "X",
      "min": -100,
      "max": 100,
      "default": 10,
      "visibleWhen": false
    },
    {
      "kind": "number",
      "id": "y",
      "label": "Y",
      "min": -100,
      "max": 100,
      "default": 20,
      "visibleWhen": false
    }
  ],
  "actions": [
    {
      "id": "move",
      "label": "Move(+1, +2)",
      "enabledWhen": {
        "$op": "and",
        "args": [
          {
            "$op": "lt",
            "args": [
              {
                "$var": "x"
              },
              100
            ]
          },
          {
            "$op": "lt",
            "args": [
              {
                "$var": "y"
              },
              99
            ]
          }
        ]
      },
      "updates": [
        {
          "target": "x",
          "op": "increment"
        },
        {
          "target": "y",
          "op": "increment",
          "value": 2
        }
      ]
    },
    {
      "id": "reset",
      "label": "Reset",
      "updates": [
        {
          "target": "x",
          "op": "reset"
        },
        {
          "target": "y",
          "op": "reset"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 12,
    "children": [
      {
        "kind": "node",
        "title": "IPosition",
        "text": "float X; float Y;",
        "tone": "read",
        "width": 540
      },
      {
        "kind": "row",
        "gap": 8,
        "children": [
          {
            "kind": "metric",
            "title": "X",
            "code": {
              "$concat": [
                {
                  "$var": "x"
                }
              ]
            },
            "width": 150
          },
          {
            "kind": "metric",
            "title": "Y",
            "code": {
              "$concat": [
                {
                  "$var": "y"
                }
              ]
            },
            "width": 150
          }
        ]
      },
      {
        "kind": "node",
        "title": {
          "$if": {
            "$op": "eq",
            "args": [
              {
                "$var": "owner"
              },
              "player"
            ]
          },
          "then": "Player",
          "else": "Projectile"
        },
        "text": {
          "$if": {
            "$op": "eq",
            "args": [
              {
                "$var": "owner"
              },
              "player"
            ]
          },
          "then": "X, Y, Current, Maximum, Id",
          "else": "X, Y, Id"
        },
        "tone": "owner",
        "width": 540
      },
      {
        "kind": "node",
        "title": "Result",
        "text": "Only coordinates change; the owner retains its type.",
        "tone": "success",
        "width": 540
      }
    ]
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
