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

With compatible public Y fields, C has one Y slot, not two. Type, accessibility, mutability and lifecycle must be compatible. Independent hidden state does not merge by name. Resource fields with incompatible or unproven initialization/destruction cannot merge. One slot means one object, one move state and one destruction obligation. The order of individual embedded origins' constructor and destructor actions remains open: it cannot override the approved physical-field cleanup order or permit dropping a shared slot twice.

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

This example assumes Health and Energy are reachable origins. `base<T>` explicitly selects a field or method of a reachable embedded origin (direct or transitive) in a receiver-backed implementation, even without a name conflict. It is not a value, cast or access bypass. Qualifiers selecting a merged slot write the same slot. A destination's own method takes precedence; unrelated competing methods are not selected by embed order. A method requiring the old concrete receiver layout cannot simply be transplanted.

An original method preserves its declaration's lexical authority when specialized for the composed owner. An arbitrary external extension cannot gain private access by naming the receiver. Declaring-file, explicit implementation association and module authorization are candidate boundaries. Internal remains module-based; merging internal fields requires equivalent access domains. Protected does not grant access to arbitrary ancestor or sibling receivers.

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

Evaluate the source once. Source reads and destination initialization must be legal. Merely having a constructor does not prohibit projection if direct construction is legal. Candidate Target(source) must not ambiguously capture an existing constructor overload; an arbitrary constructor is not a fallback for field mismatch. Ordinary cleanup rules apply to partial initialization. Resource extraction is not allowed if it leaves any enclosing aggregate with a user destructor partially live; embedding and merged slots do not bypass this restriction. Methods and nominal evidence are not transferred.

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

Transfer of an already valid value is not construction: copy/move/borrow/return need not invoke the constructor again. Unmarked types preserve ordinary legal construction. A union may receive a valid marked payload but may not manufacture it by bypassing the attribute. Embed does not waive origin requirements. Default/zero-init, generic default, delegation, unsafe and authority remain review items; unsupported safe construction paths are rejected.

## Bodyless declarations

```cvolo
struct Player embed Position, Health;
```

A semicolon is a complete definition with no local members, equivalent to empty braces when the effective type is valid, not a forward declaration. This is the final syntax refinement of the Generics/Embed group. Empty union/enum types do not automatically become legal; extension shorthand remains a proposal.

The full set of independent examples from the source INC:

```cvolo
struct A;
struct B<T> embed T;
public struct Record<..N> embed ..N;
```

```cvolo
public struct Marker;
public struct SerializableAttribute;
struct Player embed Position, Health;
union Error embed FileError, NetworkError;
union HealthUnion<T, U> embed T, U;
union Union<..N> embed ..N;
enum ErrorCode : int embed FileErrorCode, NetworkErrorCode;
struct protocol IEntity : IPosition, IHealth;
protocol ICharacter : IEntity, IAttack;
interface IApplication : IStartable, IDisposable;
```

Each form requires support for the respective category. Empty structs are not necessarily zero-sized. Extension A; remains a candidate, not automatic conformance. The meaning of ; for functions, delegates and namespaces is unchanged; void F(); is not an empty executable function. Existing braced syntax with legal trailing ; remains valid. Equivalent forms have identical semantics and ABI.

## Nominal constraints and structural matches


```cvolo
uint GetId<T>(ref T value)
    where T : Identity
{
    return value.Id;
}
```


This requires exact Identity or a reachable canonical embedded ancestor. An unrelated struct with uint Id does not qualify automatically; use a structural contract for that. The body specializes for T. Neither assigning Player to Identity, referencing Player as ref Identity, nor passing it to a concrete ref Identity function follows from embed. Equal offsets do not grant such a conversion.

## Two methods can mutate one slot

The detailed INC preserves an important shared Current example:


```cvolo
struct Health
{
    public int Current;
}

struct Energy
{
    public int Current;
}

extension Health
{
    void Reset(refvar this)
    {
        Current = 100;
    }
}

extension Energy
{
    void Reset(refvar this)
    {
        Current = 50;
    }
}

struct Player embed Health, Energy
{
    public int Level;
}

extension Player
{
    void Reset(refvar this)
    {
        base<Health>.Reset();
        base<Energy>.Reset();
        Level = 1;
    }
}
```


With compatible public fields, Reset yields Current=50 and Level=1. The first call writes 100, the second writes 50 to the same physical slot. Health and Energy are not independent subobjects here. Competing methods without an outer resolution are not selected by embed order; distinct overloads can coexist. Associated functions and constructors are not automatically promoted.


```diagram
{
  "title": "One Current, two origins",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Stage",
      "default": "0",
      "options": [
        {
          "label": "Before Reset",
          "value": "0"
        },
        {
          "label": "Health.Reset",
          "value": "1"
        },
        {
          "label": "Energy.Reset",
          "value": "2"
        },
        {
          "label": "Finish",
          "value": "3"
        }
      ]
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
            "title": "Player",
            "text": "Current · Level",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Origins",
            "text": "Health.Current = Energy.Current (one slot)",
            "tone": "read",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Current",
            "text": "100",
            "tone": "write",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Level",
            "text": "Not assigned by this method yet",
            "tone": "neutral",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Current",
            "text": "50",
            "tone": "write",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Level",
            "text": "Not assigned by this method yet",
            "tone": "neutral",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "title": "Current",
            "text": "50",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Level",
            "text": "1",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```


If same-name fields have different access domains, the result differs:

```cvolo
struct A
{
    public int X;
}

struct B
{
    protected int X;
}

struct C embed A, B
{
}

extension C
{
    void Set(refvar this)
    {
        base<A>.X = 100;
        base<B>.X = 200;
    }
}
```

With authorized protected access these are two slots, A.X=100 and B.X=200. The qualifier creates no ancestor reference, grants no private access and does not split borrowing of a merged slot. Authority and protected receiver policy remain open.

Source: [Advanced Embed Composition — previous detailed INC](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Previous-Detailed/Inc%20-%20Advanced%20Embed%20Composition.md).

Next: [unions and enums](04-results.md).

**Design sources:** [Advanced Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Advanced%20Embed%20Composition.md) · [Visibility and Protected Access](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Visibility%20and%20Protected%20Access.md) · [Structural Type Conversion](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Type%20Conversion.md) · [RequireConstructor Attribute](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20RequireConstructor%20Attribute.md) · [Bodyless Type Declarations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Bodyless%20Type%20Declarations.md).
