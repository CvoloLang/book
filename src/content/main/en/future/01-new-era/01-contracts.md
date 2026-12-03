# 1. Behavioral and Data Contracts

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

Imagine a library that reads values, restores game entities' health, and checks their state. The game should not have to inherit a library type or arrange fields in a particular order. Behavior and data need different contracts.

## Generic interfaces

```cvolo
interface IValue<T>
{
    T Get();
}

struct Book
{
    int Value;
}

extension Book : IValue<int>
{
    int Get()
    {
        return Value;
    }
}
```

Book is not generic but explicitly implements IValue<int>. Contract arguments are independent of owner arguments. IValue<int> and IValue<bool> are distinct even if their signatures happen to agree. Substitutions survive inheritance and for prerequisites: for example, `interface IBook<T> : IReader<T> for ITagged<T> { }` requires the appropriate IReader specialization and structural ITagged evidence. Matching methods alone does not establish nominal evidence. Historical source inspection found generic interface support; the original full INC is missing.

## Method-local constraints

```cvolo
extension Container<T>
{
    void Assign<U>(refvar this, ref U source) where U : IValue<T>
    {
        // Method body.
    }
}
```

The requirement belongs to Assign<U>, not every method or Container<T> instance. Express a relationship between container and source types without restricting the whole container. Explicit and inferred arguments receive the same checks; no new overload ranking is implied. This is a signature example, not a complete assignment algorithm.

## Structural field contracts

```cvolo
struct protocol IHealth
{
    int Health;
}

struct Player
{
    public int Health;
    public uint Id;
}

void Kill(refvar IHealth value)
{
    value.Health = 0;
}

void KillGeneric<T>(refvar T value) where T : IHealth
{
    value.Health = 0;
}
```

A struct protocol requires accessible real stored fields with exact names and canonical types. Player has an additional Id; order and offsets do not matter. An independent struct can match without referencing the library. A float Health, int? Health, inaccessible field, or Health() method does not match. Union variants are not simultaneously stored fields.

Choose a concrete owner to see what the call checks.

```diagram
{
  "title": "IHealth contract",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Concrete type",
      "options": [
        {
          "label": "Player",
          "value": "0"
        },
        {
          "label": "Other owner",
          "value": "1"
        },
        {
          "label": "Wrong type",
          "value": "2"
        },
        {
          "label": "Inaccessible",
          "value": "3"
        }
      ],
      "default": "0"
    }
  ],
  "body": {
    "kind": "column",
    "gap": 12,
    "children": {
      "$switch": "scenario",
      "cases": {
        "0": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "IHealth",
            "text": "int Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Player",
            "text": "int Health; uint Id;",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Matches",
            "text": "Select the real Player.Health field",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "IHealth",
            "text": "int Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Enemy",
            "text": "uint Id; int Health;",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Matches",
            "text": "Field order is irrelevant",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "IHealth",
            "text": "int Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Other",
            "text": "float Health;",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Rejected",
            "text": "No implicit conversion",
            "tone": "error",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "IHealth",
            "text": "int Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Other",
            "text": "private int Health;",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Rejected",
            "text": "A contract does not grant access",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```

## Data and behavior together

```cvolo
struct protocol IPosition
{
    float X;
    float Y;
}

struct protocol IEntity : IPosition, IHealth
{
    uint Id;
}

protocol ICharacter : IEntity
{
    void Attack();
}
```

A data-only protocol cannot acquire methods even through inheritance. An ordinary protocol can combine field and method requirements. Compatible repeated inherited requirements coalesce; conflicting ones fail. A generic data-only contract such as IValue<int> can match owners with different generic arity; ordinary protocols and interfaces retain their own rules. A constraint on an ordinary struct, where T : Identity, is nominal, not a shape match.

## Returning the same concrete type

```cvolo
IHealth Restore(IHealth value)
{
    value.Health = 100;
    return value;
}
```

For a Player input the result is Player, including Id. This is the short form of the idea T Restore<T>(T value) where T : IHealth, not an abstract runtime object. Returning a different matching owner is invalid. Value passing uses Copy/Move for the entire owner; ref and refvar retain ordinary read-only and mutable borrow rules. The contract does not create field-limited borrowing or thread safety. Ambiguous input bindings and reference returns need further design.

Next: [generic type packs](02-packs.md).

**Design sources:** [Generic Interfaces](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Generic%20Interfaces.md) · [Generic Extension Method Constraints](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Generic%20Extension%20Method%20Constraints.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md).
