# 5. Reflection and Type Generation

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

Imagine a network application. Player contains player data and local session state. We want a DTO based on explicitly selected fields without rewriting every declaration or sending the entire object over the network.

## Type information at compile time

```cvolo
// Prospective syntax:
var size = typeof<Player>().Size;
var count = typeof<Player>().Fields.Length;
```

This is candidate syntax: the historically inspected typeof(T) produces Type, while sizeof<T>(), alignof<T>(), offsetof<T>(Member) already provide layout information. A richer static descriptor identifies types and real fields, names, attributes, origins and accessibility; size and offset are known only for a resolved layout on the active target. A merged embed slot appears once. An open generic need not have a concrete size. A descriptor is not runtime FieldInfo and does not grant private access.

## From description to concrete type

```cvolo
struct Identity
{
    [Serializable]
    public uint Id;

    [Serializable]
    public string Name;
}

struct Health
{
    [Serializable]
    public int Current;

    [Serializable]
    public int Maximum;
}

struct Entity<..N> embed ..N;

struct Player embed Entity<Identity, Health>
{
    public uint SessionToken;
}

struct Dto<..N>
{
    public ..N;
}

alias ..SerializableFields<T> = typeof<T>().Fields
    .Where(field => field.IsPublic)
    .Where(field => field.HasAttribute<SerializableAttribute>())
    .ToPack();

alias PlayerDto = Dto<..SerializableFields<Player>>;
```

Reflection API forms (typeof<T>(), Where, HasAttribute, ToPack) are candidates. Serializable is a user-defined marker in this example, not an automatic serializer. Obtain accessible descriptors, select marked fields, convert to a named pack, and expand. PlayerDto becomes the ordinary specialization Dto<Id: uint, Name: string, Current: int, Maximum: int>. SessionToken is excluded.

```diagram
{
  "title": "From Player to PlayerDto",
  "width": 660,
  "controls": [
    {
      "kind": "steps",
      "id": "scenario",
      "label": "Stage",
      "options": [
        {
          "label": "Source type",
          "value": "0"
        },
        {
          "label": "Filter",
          "value": "1"
        },
        {
          "label": "Pack",
          "value": "2"
        },
        {
          "label": "Concrete DTO",
          "value": "3"
        }
      ],
      "default": "0",
      "playback": {
        "interval": 1500
      }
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
            "title": "Player",
            "text": "Id · Name · Current · Maximum · SessionToken",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Descriptors",
            "text": "Origins, types and attributes",
            "tone": "read",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "Selected",
            "text": "Id · Name · Current · Maximum",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Excluded",
            "text": "SessionToken: no Serializable marker",
            "tone": "neutral",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "SerializableFields<Player>",
            "text": "Id: uint · Name: string · Current: int · Maximum: int",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Dto<..N>",
            "text": "Expand ordinary fields",
            "tone": "owner",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "PlayerDto",
            "text": "Id · Name · Current · Maximum",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Layout",
            "text": "New slots; offsets calculated again",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```

The new type does not automatically inherit methods, constructors, nominal evidence, private state, offsets or lifecycle attributes. Value projection is separate; projecting DTO back to Player cannot fill the missing SessionToken. HTTP and JSON run at runtime with a precompiled concrete type; reflection does not make an external API automatically secure or stable. A handwritten DTO remains a normal way to define the public schema.

Named packs could also support Pick/Omit or Partial and exploratory structure-of-arrays (SoA) designs, but operation sets and FieldSpec remain open. SoA cannot supply an ordinary ref to a struct scattered across separate arrays; borrowing, length and lifetime remain ordinary responsibilities.

## Explicit runtime reflection

```cvolo
var type = Reflection.GetTypeInfo<Player>();

foreach (var field in type.Fields)
{
    Console.WriteLine(field.Name);
}

var name = Console.ReadLine();
var field = type.GetField(name);
```

An inspector or editor can receive a field name after the program starts. This calls for a separate opt-in API with metadata only for requested/registered types. This is a runtime loop, not static expansion. API names and result types are open; missing lookup needs an explicit Option/Result contract.

```cvolo
var name = Console.ReadLine();
int? result = Reflection.ReadField<Player, int>(ref player, name);
```

Typed reads are candidates: wrong exact type, missing or inaccessible field yields None or a defined error. A resource field cannot be silently copied; borrowing/writing requires lifetime, capabilities and access checks. Metadata does not grant private access, arbitrary invocation, boxing or the ability to form a static type from a string. Runtime schemas use dynamic data or precompiled choices. No JIT or Reflection.Emit is implied.

## Three representations of information

The existing Type contains id and name but does not itself enumerate all fields. The design does not replace Type with arbitrary compiler objects or require expanded metadata in every application.

| Representation | Purpose | Can it determine a new static type? |
| --- | --- | --- |
| Static Type/Field descriptor | Semantic facts, field identity, legal access | Yes, via permitted static transformation |
| Named pack | Ordered names and types of future members | Yes, via pack expansion |
| Runtime metadata | Name lookup after launch, inspectors and editors | No |

A Field descriptor identifies a concrete slot of its owner, not merely the type of a field with a particular name. ToPack deliberately changes the meaning: future members acquire their own identity and layout. A merged embed slot has one descriptor and potentially multiple origins. Independently hidden fields retain distinct identities without becoming accessible to outside code.

Name, count and size may materialize as scalar constants without a full runtime table. That does not permit storing an arbitrary static descriptor in a runtime variable. Initial coverage is types and fields; parameters, methods, union variants, enum constants and attributes need category-specific rules. The typeof spelling, local static bindings and descriptor-sequence representation remain open.

## An inspector with typed reads

Suppose a Player has accessible int Health=80 and uint Id=42, and hidden int Secret. This is a separate teaching model, not a replacement declaration for the preceding Player. The inspector requests int through the candidate ReadField API. Select a field name:


```diagram
{
  "title": "Runtime field lookup",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Name",
      "default": "0",
      "options": [
        {
          "label": "Health",
          "value": "0"
        },
        {
          "label": "Id",
          "value": "1"
        },
        {
          "label": "Secret",
          "value": "2"
        },
        {
          "label": "Unknown name",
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
            "title": "Request",
            "text": "ReadField<Player, int>(ref player, name)",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Field",
            "text": "int Health = 80",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Some(80) when Copy is legal",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Request",
            "text": "Expected int",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Field",
            "text": "uint Id = 42",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "None / exact-type error",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Request",
            "text": "External context without access",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "None / access error; value not displayed",
            "tone": "error",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "title": "Request",
            "text": "Field absent",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "None / missing-field error",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Some/None describe a possible contract, not a finalized choice of Option/Result. Runtime metadata grants no more authority than ordinary access. Resource reads cannot secretly copy an owner. Reference returns require a lifetime tied to the actual owner; writes require a valid mutable receiver and legal lifecycle transitions. Union access requires an active-variant check. Disclosure of hidden metadata names is a separate open policy.

Tables should be emitted explicitly for requested or registered types, not every object. Registration of closed generic types, linker retention, table lifetime/immutability and ABI remain open. A single 32-bit Type.id hash cannot prove type equality, nor can equal display names. Lookup cost and binary size require measurement rather than promises of zero or necessarily high overhead.

## The complete network scenario

The full original HTTP/JSON example is restored in the [practical chapter](../02-practical-new-era/02-network-dto.md). It motivates Type-to-Type transformation rather than an automatic value mapper. A separate CreateStruct/AddField or mutable AST system is unnecessary in the first version. Pick/Omit, common fields and differences are library-operation directions, not already approved builtin APIs.

Design rationale: [Compile-time Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/14%20-%20Compile-time%20Reflection%20Core.md), [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/15%20-%20Runtime%20Reflection.md), [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/16%20-%20Reflection%20Pack%20Transformations.md).

Next: [guarantees and static evaluation](06-guarantees.md).

**Design sources:** [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Runtime%20Reflection.md).
