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

```diagram cvis
diagram "A + B state"
{
    control scenario "B.Y field": tabs
    {
        default = "0";
        options = [{ label = "Compatible public"; value = "0"; }, { label = "Private"; value = "1"; }, { label = "Protected"; value = "2"; }, { label = "Wrong type"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "A"; text = "public int X; public int Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "B"; text = "public int Y; public int Z;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "C"; text = "X · Y (A and B) · Z"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "A"; text = "public int X; public int Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "B"; text = "private int Y; public int Z;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "C"; text = "X · A.Y · B.Y (private) · Z"; tone = "owner"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "A"; text = "public int X; public int Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "B"; text = "protected int Y; public int Z;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "C"; text = "X · A.Y · B.Y (protected) · Z"; tone = "owner"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "A"; text = "public int Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "B"; text = "public float Y;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "C"; text = "Conflicting accessible fields"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

This is logical slot identity, not byte order. Hidden fields remain part of the declared layout regardless of method reachability.

### A compatible owning field

Assume both public Name declarations have proven compatible canonical type, initialization and cleanup obligations. The move and reinitialization are ordinary legal operations; this model does not permit partial moves from destructor-bearing ancestors.

```diagram cvis
diagram "One owning slot, multiple origin paths"
{
    control scenario "Operation": steps
    {
        default = "0";
        options = [{ label = "Form"; value = "0"; }, { label = "Move"; value = "1"; }, { label = "Reinit"; value = "2"; }, { label = "Drop"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "a"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "slot"; to = "resource"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "a"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "newowner"; to = "resource"; fromSide = "left"; toSide = "right"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "a"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "slot"; to = "resource"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "a"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "b"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 50; children = [{ kind = "node"; id = "a"; title = "Identity.Name"; text = "origin"; tone = "read"; width = 205; }, { kind = "node"; id = "b"; title = "Network.Name"; text = "origin"; tone = "read"; width = 205; }]; }, { kind = "node"; id = "slot"; title = "Account.Name"; text = "Live"; tone = "owner"; width = 240; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "resource"; title = "Resource"; text = "R1"; tone = "success"; width = 200; }, { kind = "node"; id = "newowner"; title = "New owner"; text = "—"; tone = "neutral"; width = 200; }]; }] :
        scenario == "1" ? [{ kind = "row"; gap = 50; children = [{ kind = "node"; id = "a"; title = "Identity.Name"; text = "origin"; tone = "read"; width = 205; }, { kind = "node"; id = "b"; title = "Network.Name"; text = "origin"; tone = "read"; width = 205; }]; }, { kind = "node"; id = "slot"; title = "Account.Name"; text = "Moved"; tone = "error"; width = 240; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "resource"; title = "Resource"; text = "R1"; tone = "success"; width = 200; }, { kind = "node"; id = "newowner"; title = "New owner"; text = "R1"; tone = "owner"; width = 200; }]; }] :
        scenario == "2" ? [{ kind = "row"; gap = 50; children = [{ kind = "node"; id = "a"; title = "Identity.Name"; text = "origin"; tone = "read"; width = 205; }, { kind = "node"; id = "b"; title = "Network.Name"; text = "origin"; tone = "read"; width = 205; }]; }, { kind = "node"; id = "slot"; title = "Account.Name"; text = "Live"; tone = "owner"; width = 240; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "resource"; title = "Resource"; text = "R2"; tone = "success"; width = 200; }, { kind = "node"; id = "newowner"; title = "New owner"; text = "R1"; tone = "owner"; width = 200; }]; }] :
        [{ kind = "row"; gap = 50; children = [{ kind = "node"; id = "a"; title = "Identity.Name"; text = "origin"; tone = "read"; width = 205; }, { kind = "node"; id = "b"; title = "Network.Name"; text = "origin"; tone = "read"; width = 205; }]; }, { kind = "node"; id = "slot"; title = "Account.Name"; text = "Destroyed"; tone = "neutral"; width = 240; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "resource"; title = "Resource"; text = "Released"; tone = "neutral"; width = 200; }, { kind = "node"; id = "newowner"; title = "New owner"; text = "R1"; tone = "owner"; width = 200; }]; }]);
    }
}
```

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

// Proposed 0.0.22 syntax:
val projected = Position2D { ..position };
```

The approved explicit Position2D { ..position } form creates a new value by satisfying every destination field by accessible name and exact type; Z is unnecessary. Missing target fields are errors even with defaults. No implicit numeric conversion, private bypass or ref cast. Copyable fields are copied; resources move only when ordinary partial-move rules permit. The typed-braced projection form is approved; parser evidence remains pending. No implicit whole-source consumption.

Evaluate the source once. Source reads and destination initialization must be legal. Merely having a constructor does not prohibit projection if direct construction is legal. Target(source) retains ordinary constructor resolution; an arbitrary constructor is not a fallback for field mismatch. Ordinary cleanup rules apply to partial initialization. Resource extraction is not allowed if it leaves any enclosing aggregate with a user destructor partially live; embedding and merged slots do not bypass this restriction. Methods and nominal evidence are not transferred.

### Selecting fields from multiple sources

Explicit fields come first, then the projection sources. Evaluate each expression once in written order. Overridden fields are not implicitly read or moved. The model assumes ordinary legal Copy fields and an unmarked target.

```diagram cvis
diagram "Projection with explicit fields and multiple sources"
{
    control scenario "Case": tabs
    {
        default = "0";
        options = [{ label = "Unique"; value = "0"; }, { label = "Conflict"; value = "1"; }, { label = "Override"; value = "2"; }, { label = "Missing"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "px"; to = "x"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "py"; to = "y"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "id"; to = "tid"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "px"; to = "x"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "py"; to = "y"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ox"; to = "x"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "id"; to = "tid"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "py"; to = "y"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ox"; to = "x"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "id"; to = "tid"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "px"; to = "x"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "py"; to = "y"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 12; children = [{ kind = "node"; id = "px"; title = "position.X"; text = "int"; tone = "read"; width = 120; }, { kind = "node"; id = "py"; title = "position.Y"; text = "int"; tone = "read"; width = 120; }, { kind = "node"; id = "ox"; title = "other.X"; text = "—"; tone = "neutral"; width = 120; }, { kind = "node"; id = "id"; title = "identity.Id"; text = "uint"; tone = "read"; width = 120; }]; }, { kind = "row"; gap = 26; children = [{ kind = "node"; id = "x"; title = "Player.X"; text = "2"; tone = "success"; width = 140; }, { kind = "node"; id = "y"; title = "Player.Y"; text = "5"; tone = "success"; width = 140; }, { kind = "node"; id = "tid"; title = "Player.Id"; text = "42"; tone = "success"; width = 140; }]; }, { kind = "node"; id = "status"; title = "Valid projection"; text = "Exact type and unique source required"; tone = "success"; width = 500; }] :
        scenario == "1" ? [{ kind = "row"; gap = 12; children = [{ kind = "node"; id = "px"; title = "position.X"; text = "int"; tone = "read"; width = 120; }, { kind = "node"; id = "py"; title = "position.Y"; text = "int"; tone = "read"; width = 120; }, { kind = "node"; id = "ox"; title = "other.X"; text = "int"; tone = "read"; width = 120; }, { kind = "node"; id = "id"; title = "identity.Id"; text = "uint"; tone = "read"; width = 120; }]; }, { kind = "row"; gap = 26; children = [{ kind = "node"; id = "x"; title = "Player.X"; text = "Conflict"; tone = "error"; width = 140; }, { kind = "node"; id = "y"; title = "Player.Y"; text = "5"; tone = "success"; width = 140; }, { kind = "node"; id = "tid"; title = "Player.Id"; text = "42"; tone = "success"; width = 140; }]; }, { kind = "node"; id = "status"; title = "Rejected"; text = "Exact type and unique source required"; tone = "error"; width = 500; }] :
        scenario == "2" ? [{ kind = "row"; gap = 12; children = [{ kind = "node"; id = "px"; title = "position.X"; text = "int"; tone = "read"; width = 120; }, { kind = "node"; id = "py"; title = "position.Y"; text = "int"; tone = "read"; width = 120; }, { kind = "node"; id = "ox"; title = "X = 100"; text = "int"; tone = "owner"; width = 120; }, { kind = "node"; id = "id"; title = "identity.Id"; text = "uint"; tone = "read"; width = 120; }]; }, { kind = "row"; gap = 26; children = [{ kind = "node"; id = "x"; title = "Player.X"; text = "100"; tone = "success"; width = 140; }, { kind = "node"; id = "y"; title = "Player.Y"; text = "5"; tone = "success"; width = 140; }, { kind = "node"; id = "tid"; title = "Player.Id"; text = "42"; tone = "success"; width = 140; }]; }, { kind = "node"; id = "status"; title = "Valid projection"; text = "other still evaluated once; unused-source warning"; tone = "success"; width = 500; }] :
        [{ kind = "row"; gap = 12; children = [{ kind = "node"; id = "px"; title = "position.X"; text = "int"; tone = "read"; width = 120; }, { kind = "node"; id = "py"; title = "position.Y"; text = "int"; tone = "read"; width = 120; }, { kind = "node"; id = "ox"; title = "other.X"; text = "—"; tone = "neutral"; width = 120; }, { kind = "node"; id = "id"; title = "identity.Id"; text = "—"; tone = "neutral"; width = 120; }]; }, { kind = "row"; gap = 26; children = [{ kind = "node"; id = "x"; title = "Player.X"; text = "2"; tone = "success"; width = 140; }, { kind = "node"; id = "y"; title = "Player.Y"; text = "5"; tone = "success"; width = 140; }, { kind = "node"; id = "tid"; title = "Player.Id"; text = "?"; tone = "error"; width = 140; }]; }, { kind = "node"; id = "status"; title = "Rejected"; text = "Exact type and unique source required"; tone = "error"; width = 500; }]);
    }
}
```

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

Transfer of an already valid value is not construction: copy/move/borrow/return need not invoke the constructor again. Unmarked types preserve ordinary legal construction. A union may receive a valid marked payload but may not manufacture it by bypassing the attribute. Q16: RequireConstructor does not propagate through embed; real nested marked values still require legal formation or transfer. Implicit default/zero formation of a marked type is rejected even with a parameterless constructor; explicit legal calls are valid. Delegation, unsafe and exact authority remain review gates; unsupported safe construction paths are rejected.

### Formation is not transfer

The examples distinguish Q15/Q16 formation rules. The constructor and subsequent mutation cases assume ordinary legal authority. Attribute recognition and exact constructor grammar still need compiler verification.

```diagram cvis
diagram "RequireConstructor: formation versus transfer"
{
    control scenario "Case": tabs
    {
        default = "0";
        options = [{ label = "Default"; value = "0"; }, { label = "Constructor"; value = "1"; }, { label = "Mutation"; value = "2"; }, { label = "Embed"; value = "3"; }, { label = "Nested field"; value = "4"; }];
    }

    edges = (scenario == "0" ? [{ from = "policy"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "authority"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "policy"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "authority"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "policy"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "authority"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "3" ? [{ from = "policy"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "authority"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "policy"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "authority"; to = "target"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "code"; id = "src"; language = "cvolo"; code = "Percentage value;"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "policy"; title = "Percentage"; text = "RequireConstructor"; tone = "read"; width = 215; }, { kind = "node"; id = "authority"; title = "Formation path"; text = "Implicit"; tone = "error"; width = 215; }]; }, { kind = "node"; id = "target"; title = "Percentage"; text = "Not formed"; tone = "error"; width = 300; }] :
        scenario == "1" ? [{ kind = "code"; id = "src"; language = "cvolo"; code = "Percentage(150)"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "policy"; title = "Percentage"; text = "RequireConstructor"; tone = "read"; width = 215; }, { kind = "node"; id = "authority"; title = "Formation path"; text = "Explicit constructor"; tone = "success"; width = 215; }]; }, { kind = "node"; id = "target"; title = "Percentage"; text = "Value = 100"; tone = "owner"; width = 300; }] :
        scenario == "2" ? [{ kind = "code"; id = "src"; language = "cvolo"; code = "value.Value = 150"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "policy"; title = "Percentage"; text = "RequireConstructor"; tone = "read"; width = 215; }, { kind = "node"; id = "authority"; title = "Formation path"; text = "Already live"; tone = "success"; width = 215; }]; }, { kind = "node"; id = "target"; title = "Percentage"; text = "Value = 150"; tone = "owner"; width = 300; }] :
        scenario == "3" ? [{ kind = "code"; id = "src"; language = "cvolo"; code = "Player embed Health"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "policy"; title = "Health"; text = "RequireConstructor"; tone = "read"; width = 215; }, { kind = "node"; id = "authority"; title = "Formation path"; text = "Distinct owner"; tone = "success"; width = 215; }]; }, { kind = "node"; id = "target"; title = "Player"; text = "Own formation policy"; tone = "owner"; width = 300; }] :
        [{ kind = "code"; id = "src"; language = "cvolo"; code = "Entity.Health"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "policy"; title = "Health"; text = "RequireConstructor"; tone = "read"; width = 215; }, { kind = "node"; id = "authority"; title = "Formation path"; text = "Unauthorized literal"; tone = "error"; width = 215; }]; }, { kind = "node"; id = "target"; title = "Health"; text = "Not formed"; tone = "error"; width = 300; }]);
    }
}
```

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


```diagram cvis
diagram "One Current, two origins"
{
    control scenario "Stage": tabs
    {
        default = "0";
        options = [{ label = "Before Reset"; value = "0"; }, { label = "Health.Reset"; value = "1"; }, { label = "Energy.Reset"; value = "2"; }, { label = "Finish"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Player"; text = "Current · Level"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Origins"; text = "Health.Current = Energy.Current (one slot)"; tone = "read"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Current"; text = "100"; tone = "write"; width = 540; },
                { kind = "node"; title = "Level"; text = "Not assigned by this method yet"; tone = "neutral"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; title = "Current"; text = "50"; tone = "write"; width = 540; },
                { kind = "node"; title = "Level"; text = "Not assigned by this method yet"; tone = "neutral"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Current"; text = "50"; tone = "success"; width = 540; },
                { kind = "node"; title = "Level"; text = "1"; tone = "success"; width = 540; }
            ]
        );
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
