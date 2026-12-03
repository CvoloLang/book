# 3. Type Composition and Construction

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

Ordinary composition through fields creates nested values. Advanced embed assembles one type from several state descriptions without creating independent parent objects.

## Multiple sources and generic embed

```cvolo
struct Player embed Position, Health, Identity
{
    public uint Level;
}

struct Versioned<T> embed T
{
    public uint Version;
}

struct Entity<..N> embed ..N
{
    public uint Id;
}
```

Player is an independent owner, not pointers to Position, Health and Identity. Its fields follow ordinary layout; no vtable, automatic ancestor cast or parent reference appears. Origins remain available for method resolution and nominal constraints. A shared canonical diamond ancestor contributes once; cycles are rejected.

## Compatible fields

```cvolo
struct A
{
    public int X;
    public int Y;
}

struct B
{
    public int Y;
    public int Z;
}

struct C embed A, B
{
}
```

With compatible public Y fields, C has one Y slot, not two. Type, accessibility, mutability and lifecycle must be compatible. Independent hidden state does not merge by name. Resource fields with incompatible or unproven initialization/destruction cannot merge. One slot means one object, one move state and one destruction obligation.

```diagram
{
  "title": "A + B state",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "B.Y field",
      "options": [
        {
          "label": "Compatible public",
          "value": "0"
        },
        {
          "label": "Private",
          "value": "1"
        },
        {
          "label": "Protected",
          "value": "2"
        },
        {
          "label": "Wrong type",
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
            "title": "A",
            "text": "public int X; public int Y;",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "B",
            "text": "public int Y; public int Z;",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "C",
            "text": "X · Y (A and B) · Z",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "A",
            "text": "public int X; public int Y;",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "B",
            "text": "private int Y; public int Z;",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "C",
            "text": "X · A.Y · B.Y (private) · Z",
            "tone": "owner",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "A",
            "text": "public int X; public int Y;",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "B",
            "text": "protected int Y; public int Z;",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "C",
            "text": "X · A.Y · B.Y (protected) · Z",
            "tone": "owner",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "A",
            "text": "public int Y;",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "B",
            "text": "public float Y;",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "C",
            "text": "Conflicting accessible fields",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```

This is logical slot identity, not byte order. Hidden fields remain part of the declared layout regardless of method reachability.

## Visibility and method origins

```cvolo
struct Identity
{
    public uint Id;
    protected uint Generation;
    private uint Secret;
}

struct Player embed Identity
{
}
```

In the proposed model an authorized Player extension can access Generation, not Secret. External code can access Id. Private belongs to the declaring type; protected permits authorized nominal descendants in valid receiver contexts. Which extensions receive authority, migration from file-private and internal merge policy remain open.

```cvolo
extension Player
{
    void Reset(refvar this)
    {
        base<Health>.Reset();
        base<Energy>.Reset();
    }
}
```

This example assumes Health and Energy are reachable origins. base<T> selects an original declaration in a receiver-backed implementation. It is not a value, cast or access bypass. Qualifiers selecting a merged slot write the same slot. A destination's own method takes precedence; unrelated competing methods are not selected by embed order. A method requiring the old concrete receiver layout cannot simply be transplanted.

## Structural projection

```cvolo
struct Position3D
{
    public float X;
    public float Y;
    public float Z;
}

struct Position2D
{
    public float X;
    public float Y;
}

// Candidate syntax:
var projected = Position2D(position);
```

The candidate Position2D(position) form creates a new value by satisfying every destination field by accessible name and exact type; Z is unnecessary. Missing target fields are errors even with defaults. No implicit numeric conversion, private bypass or ref cast. Copyable fields are copied; resources move only when ordinary partial-move rules permit. Projection syntax and whole-source consuming conversion remain open.

## Controlled construction

```cvolo
[RequireConstructor]
struct Percentage
{
    public int Value;
}

extension Percentage
{
    Percentage(int value)
    {
        Value = value > 100 ? 100 : value;
    }
}
```

The candidate attribute requires an authorized construction path: direct aggregate initialization or projection cannot bypass it. It is not readonly; valid objects can be transferred, returned and modified under ordinary rules. The example caps the upper value, not a lifetime percentage invariant. Default, arrays, nested formation and embed cannot silently bypass construction; exact lifecycle and constructor authority remain open.

## Bodyless declarations

```cvolo
struct Player embed Position, Health;
```

A semicolon is a complete definition with no local members, equivalent to empty braces when the effective type is valid, not a forward declaration. This is the final syntax refinement of the Generics/Embed group. Empty union/enum types do not automatically become legal; extension shorthand remains a proposal.

Next: [unions and enums](04-results.md).

**Design sources:** [Advanced Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Advanced%20Embed%20Composition.md) · [Visibility and Protected Access](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Visibility%20and%20Protected%20Access.md) · [Structural Type Conversion](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Type%20Conversion.md) · [RequireConstructor Attribute](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20RequireConstructor%20Attribute.md) · [Bodyless Type Declarations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Bodyless%20Type%20Declarations.md).
