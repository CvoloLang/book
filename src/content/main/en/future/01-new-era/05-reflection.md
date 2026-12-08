# 5. Reflection and Type Generation

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

Imagine a network application. Player contains player data and local session state. We want a DTO based on explicitly selected fields without rewriting every declaration or sending the entire object over the network.

## Type information at compile time

```cvolo
// Prospective syntax:
var size = typeof<Player>().Size;
var count = typeof<Player>().Fields.Length;
```

The distinct static typeof<T>() form is approved: the historically inspected typeof(T) produces Type, while sizeof<T>(), alignof<T>(), offsetof<T>(Member) already provide layout information. A richer static descriptor identifies types and real fields, names, attributes, origins and accessibility; size and offset are known only for a resolved layout on the active target. A merged embed slot appears once. An open generic need not have a concrete size. A static descriptor is not runtime FieldInfo. Q45 exposes full metadata of accessible types, including private members; reflective value operations have separate restrictions and safety checks.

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

The static typeof<T>() form and explicit ToPack() semantics are approved; exact collection and selector signatures remain candidates. Serializable is a user-defined marker in this example, not an automatic serializer. Obtain full metadata of an accessible type, select marked fields, convert to a named pack, and expand. PlayerDto becomes the ordinary specialization Dto<Id: uint, Name: string, Current: int, Maximum: int>. SessionToken is excluded.

```diagram cvis
diagram "From Player to PlayerDto"
{
    control stage "Stage": steps
    {
        default = "0";
        options = [{ label = "Descriptors"; value = "0"; }, { label = "Filter"; value = "1"; }, { label = "ToPack"; value = "2"; }, { label = "DTO"; value = "3"; }];
    }

    column
    {
        gap = 18;

        tree
        {
            levelGap = 40;
            siblingGap = 12;
            root = {
                node = { kind = "node"; id = "player"; title = "typeof<Player>()"; width = 200; tone = "owner"; };
                children = [
                    { node = { kind = "node"; id = "identity"; title = "Identity"; width = 140; tone = "read"; }; children = [
                        { node = { kind = "node"; id = "id"; title = "Id"; text = "uint"; width = 95; tone = stage == "0" ? "read" : "success"; link = "id"; }; },
                        { node = { kind = "node"; id = "name"; title = "Name"; text = "string"; width = 95; tone = stage == "0" ? "read" : "success"; link = "name"; }; }
                    ]; },
                    { node = { kind = "node"; id = "health"; title = "Health"; width = 140; tone = "read"; }; children = [
                        { node = { kind = "node"; id = "current"; title = "Current"; text = "int"; width = 95; tone = stage == "0" ? "read" : "success"; link = "current"; }; },
                        { node = { kind = "node"; id = "maximum"; title = "Maximum"; text = "int"; width = 95; tone = stage == "0" ? "read" : "success"; link = "maximum"; }; }
                    ]; },
                    { node = { kind = "node"; id = "session"; title = "SessionToken"; text = stage == "0" ? "uint" : "Excluded"; width = 140; tone = stage == "0" ? "read" : "neutral"; }; }
                ];
            };
        }

        code
        {
            language = "cvolo";
            width = 580;
            code = stage == "0" ? "typeof<Player>().Fields" : stage == "1" ? ".Where(field => field.IsPublic)\n.Where(field => field.HasAttribute<SerializableAttribute>())" : stage == "2" ? ".ToPack()\n// Id: uint, Name: string, Current: int, Maximum: int" : "struct PlayerDto\n{\n    public uint Id;\n    public string Name;\n    public int Current;\n    public int Maximum;\n}";
        }

        text "The tree groups descriptors by origin for inspection; these are not nested physical objects. The final code is an effective shape, not rewritten source.";
    }
}
```

The new type does not automatically inherit methods, constructors, nominal evidence, private state, offsets or lifecycle attributes. Value projection is separate; projecting DTO back to Player cannot fill the missing SessionToken. HTTP and JSON run at runtime with a precompiled concrete type; reflection does not make an external API automatically secure or stable. A handwritten DTO remains a normal way to define the public schema.

Named packs could also support Pick/Omit or Partial and exploratory structure-of-arrays (SoA) designs, but operation sets and FieldSpec remain open. SoA cannot supply an ordinary ref to a struct scattered across separate arrays; borrowing, length and lifetime remain ordinary responsibilities.

### Grouped field conversion

Q84–86 require explicit conversion. This is a conceptual selector model; its exact result syntax remains a gate.

```diagram cvis
diagram "Grouped fields to an ordinary pack"
{
    control scenario "Conversion": steps
    {
        default = "0";
        options = [{ label = "Descriptors"; value = "0"; }, { label = "ToPack()"; value = "1"; }, { label = "Selector"; value = "2"; }, { label = "Collision"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "a"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "a"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "a"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "convert"; to = "x"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "convert"; to = "y"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "a"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "convert"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "convert"; to = "x"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "convert"; to = "y"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 40; children = [{ kind = "node"; id = "a"; title = "Current.Health"; text = "int"; tone = "read"; width = 220; }, { kind = "node"; id = "b"; title = "Maximum.Health"; text = "int"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "convert"; title = "Logical paths"; text = "Explicit mapping"; tone = "owner"; width = 300; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "x"; title = "—"; text = "int"; tone = "neutral"; width = 200; }, { kind = "node"; id = "y"; title = "—"; text = "int"; tone = "neutral"; width = 200; }]; }] :
        scenario == "1" ? [{ kind = "row"; gap = 40; children = [{ kind = "node"; id = "a"; title = "Current.Health"; text = "int"; tone = "read"; width = 220; }, { kind = "node"; id = "b"; title = "Maximum.Health"; text = "int"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "convert"; title = "ToPack()"; text = "Grouped paths"; tone = "error"; width = 300; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "x"; title = "—"; text = "int"; tone = "neutral"; width = 200; }, { kind = "node"; id = "y"; title = "—"; text = "int"; tone = "neutral"; width = 200; }]; }] :
        scenario == "2" ? [{ kind = "row"; gap = 40; children = [{ kind = "node"; id = "a"; title = "Current.Health"; text = "int"; tone = "read"; width = 220; }, { kind = "node"; id = "b"; title = "Maximum.Health"; text = "int"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "convert"; title = "ToPack(selector)"; text = "Explicit mapping"; tone = "owner"; width = 300; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "x"; title = "CurrentHealth"; text = "int"; tone = "success"; width = 200; }, { kind = "node"; id = "y"; title = "MaximumHealth"; text = "int"; tone = "success"; width = 200; }]; }] :
        [{ kind = "row"; gap = 40; children = [{ kind = "node"; id = "a"; title = "Current.Health"; text = "int"; tone = "read"; width = 220; }, { kind = "node"; id = "b"; title = "Maximum.Health"; text = "int"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "convert"; title = "ToPack(selector)"; text = "Explicit mapping"; tone = "owner"; width = 300; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "x"; title = "Health"; text = "int"; tone = "error"; width = 200; }, { kind = "node"; id = "y"; title = "Health"; text = "int"; tone = "error"; width = 200; }]; }]);
    }
}
```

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

An inspector or editor can receive a field name after the program starts. This calls for a separate opt-in API with metadata only for requested/registered types. This is a runtime loop, not static expansion. Exact API signatures remain candidates. Lookup returns Option; typed operations return Result.

```cvolo
var name = Console.ReadLine();
// Candidate signature; typed access returns Result, not Option.
val result = Reflection.ReadField<Player, int>(ref player, name);
```

Lookup returns Option; typed value operations return Result for type, owner or restriction failures. Exact signatures remain candidates. A resource field cannot be silently copied; borrowing/writing requires lifetime, capabilities and access checks. Reflection can bypass ordinary visibility subject to ReflectionRestriction and all ownership/lifetime rules; it does not grant arbitrary invocation, boxing or static type generation from a string. Runtime schemas use dynamic data or precompiled choices. No JIT or Reflection.Emit is implied.

## Three representations of information

The existing Type contains id and name but does not itself enumerate all fields. The design does not replace Type with arbitrary compiler objects or require expanded metadata in every application.

| Representation | Purpose | Can it determine a new static type? |
| --- | --- | --- |
| Static Type/Field descriptor | Semantic facts, field identity, legal access | Yes, via permitted static transformation |
| Named pack | Ordered names and types of future members | Yes, via pack expansion |
| Runtime metadata | Name lookup after launch, inspectors and editors | No |

A Field descriptor identifies a concrete slot of its owner, not merely the type of a field with a particular name. ToPack deliberately changes the meaning: future members acquire their own identity and layout. A merged embed slot has one descriptor and potentially multiple origins. Independently hidden fields retain distinct identities and ordinary lexical access rules. Reflective operations are governed separately by Q45 and ReflectionRestriction.

Name, count and size may materialize as scalar constants without a full runtime table. That does not permit storing an arbitrary static descriptor in a runtime variable. Initial coverage is types and fields; parameters, methods, union variants, enum constants and attributes need category-specific rules. Ordinary val/var static bindings are approved; exact sequence representation remains open.

## An inspector with typed reads

Suppose a Player has accessible int Health=80 and uint Id=42, and private int Secret with ReflectionRestriction(Read). This is a separate teaching model, not a replacement declaration for the preceding Player. The inspector requests int through the candidate ReadField API. Select a field name:


```diagram cvis
diagram "Runtime field lookup"
{
    control scenario "Name": tabs
    {
        default = "0";
        options = [{ label = "Health"; value = "0"; }, { label = "Id"; value = "1"; }, { label = "Secret"; value = "2"; }, { label = "Unknown name"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Request"; text = "ReadField<Player, int>(ref player, name)"; tone = "read"; width = 540; },
                { kind = "node"; title = "Field"; text = "int Health = 80"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Result"; text = "Result.Ok(80) when Copy is legal"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Request"; text = "Expected int"; tone = "read"; width = 540; },
                { kind = "node"; title = "Field"; text = "uint Id = 42"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Result"; text = "Result: exact-type error"; tone = "error"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; title = "Request"; text = "ReflectionRestriction(Read)"; tone = "read"; width = 540; },
                { kind = "node"; title = "Result"; text = "Result: read restriction; value not displayed"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Request"; text = "Field absent"; tone = "read"; width = 540; },
                { kind = "node"; title = "Result"; text = "Option.None"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


Q45/Q89–93 distinguish metadata lookup (Option) from typed value operations (Result). Full metadata of accessible types includes private members, but ReflectionRestriction and ordinary ownership, lifetime, borrow and representation safety still apply. Resource reads cannot secretly copy an owner. Reference returns require proven provenance and lifetime; union access requires the active variant.

Tables should be emitted explicitly for requested or registered types, not every object. Registration of closed generic types, linker retention, table lifetime/immutability and ABI remain open. A single 32-bit Type.id hash cannot prove type equality, nor can equal display names. Lookup cost and binary size require measurement rather than promises of zero or necessarily high overhead.

## The complete network scenario

The full original HTTP/JSON example is restored in the [practical chapter](../02-practical-new-era/02-network-dto.md). It motivates Type-to-Type transformation rather than an automatic value mapper. A separate CreateStruct/AddField or mutable AST system is unnecessary in the first version. Pick/Omit, common fields and differences are library-operation directions, not already approved builtin APIs.

Design rationale: [Compile-time Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/14%20-%20Compile-time%20Reflection%20Core.md), [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/15%20-%20Runtime%20Reflection.md), [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/16%20-%20Reflection%20Pack%20Transformations.md).

Next: [guarantees and static evaluation](06-guarantees.md).

**Design sources:** [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Runtime%20Reflection.md).

[Author decision record Q81–Q108](https://github.com/IgorShaposhnikov/Cvolo002123/blob/598979c1f6a52e1385f5fd57bac23fcb4b1f3b07/0.0.22/Detailed-Review/AUTHOR-AGREED-Q81-Q108-RU.md).
