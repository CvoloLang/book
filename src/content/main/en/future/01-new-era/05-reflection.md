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

Next: [guarantees and static evaluation](06-guarantees.md).

**Design sources:** [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Runtime%20Reflection.md).
