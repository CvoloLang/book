# 2. Network DTOs From Explicitly Selected Fields

> **Future concept (0.0.22).** This is a design scenario, not a working program. Syntax from design INCs and new educational combinations are prospective; figures model semantics rather than execute the compiler.

A network protocol needs a stable public contract, not all internal player data. The source INC describes an HTTP/JSON example selecting fields by a user marker. Here we isolate the boundary between types and values.

## A compile-time schema

```cvolo
struct Player
{
    [Serializable]
    public uint Id;

    [Serializable]
    public int Health;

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

Serializable is a user-defined marker; typeof<T>(), Where, HasAttribute and ToPack remain candidate APIs. For the shown selection PlayerDto corresponds to Dto<Id: uint, Health: int>. Editing a marker changes the static schema, not a running object's value.

```diagram
{
  "title": "Selecting DTO fields",
  "caption": "The toggle models editing a source marker and recompiling.",
  "width": 660,
  "controls": [
    {
      "kind": "toggle",
      "id": "markHealth",
      "label": "Mark Health",
      "default": true
    }
  ],
  "body": {
    "kind": "column",
    "gap": 10,
    "children": [
      {
        "kind": "node",
        "title": "Player",
        "text": "Id: uint · Health: int · SessionToken: uint",
        "tone": "owner",
        "width": 540
      },
      {
        "kind": "node",
        "title": "Selected",
        "text": {
          "$if": {
            "$var": "markHealth"
          },
          "then": "Id · Health",
          "else": "Id"
        },
        "tone": "read",
        "width": 540
      },
      {
        "kind": "node",
        "title": "Excluded",
        "text": {
          "$if": {
            "$var": "markHealth"
          },
          "then": "SessionToken",
          "else": "Health · SessionToken"
        },
        "tone": "neutral",
        "width": 540
      },
      {
        "kind": "node",
        "title": "PlayerDto",
        "text": {
          "$if": {
            "$var": "markHealth"
          },
          "then": "uint Id; int Health;",
          "else": "uint Id;"
        },
        "tone": "success",
        "width": 540
      },
      {
        "kind": "node",
        "title": "Reverse projection",
        "text": "Missing SessionToken — required field absent.",
        "tone": "error",
        "width": 540
      }
    ]
  }
}
```

## A runtime value

```cvolo
// Candidate projection syntax:
var dto = PlayerDto(player);
```

The candidate call form should produce an independent DTO. For the two scalar fields this is ordinary copying subject to Copy. Reverse projection fails: Player requires SessionToken even if it could have a default. Adding an owning field requires checking whether partial move is legal, not promising that the whole source stays usable.

In the source HTTP/JSON scenario Deserialize<PlayerDto> reads a known type, the application explicitly constructs Player with local SessionToken, updates health and serializes the DTO. It does not construct runtime types from received JSON. Actual HTTP/JSON APIs, error handling and format schemas need library contracts; no new SDK functions are prescribed here.

## Observable expectations

Unmarked fields do not enter the pack; a hidden marker cannot grant access; DTO fields have their own layout; Player methods and constructors are not transferred. Type generation alone does not guarantee safe serialization or schema compatibility. A network protocol needs separate format and version rules.

## The full example from the design INC

The original linear scenario with a composed Player is preserved below. It demonstrates the complete chain: component declarations → field selection → concrete PlayerDto → runtime HTTP/JSON → explicit creation and modification of Player → sending selected fields.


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

int main()
{
    var response = Http.Get("/api/player/42");
    var dto = Json.Deserialize<PlayerDto>(response.Body);

    var player = Player
    {
        Id: dto.Id,
        Name: dto.Name,
        Current: dto.Current,
        Maximum: dto.Maximum,
        SessionToken: 12345
    };

    player.Current = player.Maximum;

    var updated = PlayerDto
    {
        Id: player.Id,
        Name: player.Name,
        Current: player.Current,
        Maximum: player.Maximum
    };

    Http.Post("/api/player/42", Json.Serialize(ref updated));

    return 0;
}
```


This is the original prospective example, not a verified program. Http and Json are illustrative APIs, Serializable is a user marker; error handling and dependencies were omitted in the source. Strings and other fields obey existing Copy/Move classification: no claim is made that every transfer of Name leaves the source fully available. Actual initialization and resource use must be checked before turning this into an executable test.

SessionToken is deliberately absent in the DTO and formed locally. Deserialization does not construct new types from runtime JSON. Changing Current and Maximum does not change the DTO shape. The example does not introduce automatic projection: both directions of value formation are explicit. This preserves the motivation for type generation without depending on the unresolved structural conversion syntax.

See [reflection](../01-new-era/05-reflection.md) and [projection](../01-new-era/03-composition.md).

**Related INCs:** [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Structural Type Conversion](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Type%20Conversion.md) · [RequireConstructor Attribute](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20RequireConstructor%20Attribute.md).
