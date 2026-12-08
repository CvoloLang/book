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

```diagram cvis
diagram "IHealth contract"
{
    control scenario "Concrete type": tabs
    {
        default = "0";
        options = [{ label = "Player"; value = "0"; }, { label = "Other owner"; value = "1"; }, { label = "Wrong type"; value = "2"; }, { label = "Inaccessible"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "int Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Player"; text = "int Health; uint Id;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Matches"; text = "Select the real Player.Health field"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "int Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Enemy"; text = "uint Id; int Health;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Matches"; text = "Field order is irrelevant"; tone = "success"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "int Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Other"; text = "float Health;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Rejected"; text = "No implicit conversion"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "int Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Other"; text = "private int Health;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Rejected"; text = "A contract does not grant access"; tone = "error"; width = 540; }
            ]
        );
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

A data-only protocol cannot acquire methods even through inheritance. An ordinary protocol can combine field and method requirements. Compatible repeated inherited requirements coalesce; conflicting ones fail. A separately declared data-only contract such as IValue<int> (not the interface in the independent earlier example) can match owners with different generic arity; ordinary protocols and interfaces retain their own rules. A constraint on an ordinary struct, where T : Identity, is nominal, not a shape match.

## Returning the same concrete type

```cvolo
IHealth Restore(IHealth value)
{
    value.Health = 100;
    return value;
}
```

For a Player input the result is Player, including Id. This is the short form of the idea T Restore<T>(T value) where T : IHealth, not an abstract runtime object. Returning a different matching owner is invalid. Value passing uses Copy/Move for the entire owner; ref and refvar retain ordinary read-only and mutable borrow rules. The contract does not create field-limited borrowing or thread safety. Q19/Q40–43: every direct or nested structural input occurrence binds independently. A structural return annotation requires exactly one canonical matching input occurrence, even if multiple occurrences bind the same owner. Explicit shared generic T expresses equality; distinct parameters express independence. No result-only inference. Q44 reference returns require verified safe returned-reference infrastructure. These rules do not replace ordinary behavioral contract binding.

```diagram cvis
diagram "Independent input occurrences"
{
    control scenario "Signature": tabs
    {
        default = "0";
        options = [{ label = "Sum"; value = "0"; }, { label = "One input"; value = "1"; }, { label = "Ambiguous"; value = "2"; }, { label = "Explicit generics"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "first"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "second"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "first"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "first"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "second"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "first"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "code"; id = "signature"; language = "cvolo"; code = "int Sum(ref IHealth first, ref IHealth second)"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 60; children = [{ kind = "node"; id = "first"; title = "IHealth"; text = "Player"; tone = "owner"; width = 210; }, { kind = "node"; id = "second"; title = "IHealth"; text = "Enemy"; tone = "read"; width = 210; }]; }, { kind = "node"; id = "result"; title = "int"; text = "Concrete result"; tone = "success"; width = 300; }] :
        scenario == "1" ? [{ kind = "code"; id = "signature"; language = "cvolo"; code = "IHealth Restore(IHealth value)"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 60; children = [{ kind = "node"; id = "first"; title = "IHealth"; text = "Player"; tone = "owner"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Player"; text = "Concrete result"; tone = "success"; width = 300; }] :
        scenario == "2" ? [{ kind = "code"; id = "signature"; language = "cvolo"; code = "IHealth Pick(IHealth first, IHealth second)"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 60; children = [{ kind = "node"; id = "first"; title = "IHealth"; text = "Player"; tone = "owner"; width = 210; }, { kind = "node"; id = "second"; title = "IHealth"; text = "Enemy"; tone = "read"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Ambiguous"; text = "Two matching occurrences"; tone = "error"; width = 300; }] :
        [{ kind = "code"; id = "signature"; language = "cvolo"; code = "T SelectFirst<T,U>(T first, U second)"; highlightLines = [1]; width = 540; }, { kind = "row"; gap = 60; children = [{ kind = "node"; id = "first"; title = "T"; text = "Player"; tone = "owner"; width = 210; }, { kind = "node"; id = "second"; title = "U"; text = "Enemy"; tone = "read"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Player"; text = "Concrete result"; tone = "success"; width = 300; }]);
    }
}
```

## A complete dependent method constraint example

The earlier agreed INC preserves a complete example using two source types, showing an actual expected result rather than just the Assign signature.


```cvolo
using System;

interface IValue<T>
{
    T Get();
}

struct IntSource
{
    public int Value;
}

extension IntSource : IValue<int>
{
    int Get()
    {
        return Value;
    }
}

struct LongSource
{
    public long Value;
}

extension LongSource : IValue<long>
{
    long Get()
    {
        return Value;
    }
}

struct Container<T>
{
    public T Value;
}

extension Container<T>
{
    void Assign<U>(refvar this, ref U source)
        where U : IValue<T>
    {
        Value = source.Get();
    }
}

int main()
{
    var ints = Container<int> { Value: 0 };
    var longs = Container<long> { Value: 0 };
    var a = IntSource { Value: 42 };
    var b = LongSource { Value: 77 };

    ints.Assign<IntSource>(ref a);
    longs.Assign<LongSource>(ref b);

    Console.WriteLine(ints.Value);
    Console.WriteLine(longs.Value);

    return 0;
}
```


Expected output is 42 and 77, not executed test results. Calling Container<int> with LongSource fails IValue<int>, despite numeric compatibility between int and long. The constraint does not restrict neighboring methods. Owner and method arguments are substituted independently. Concrete calls need no extra runtime contract object. Ordinary Copy/Move and receiver rules still apply.

```diagram cvis
diagram "Method-local specialization"
{
    control scenario "Call": tabs
    {
        default = "0";
        options = [{ label = "int + IntSource"; value = "0"; }, { label = "long + LongSource"; value = "1"; }, { label = "int + LongSource"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "owner"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "arg"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "bound"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "owner"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "arg"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "bound"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "owner"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "arg"; to = "bound"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "bound"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 64; children = [{ kind = "node"; id = "owner"; title = "Container<int>"; text = "T = int"; tone = "owner"; width = 220; }, { kind = "node"; id = "arg"; title = "IntSource"; text = "IValue<int>"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "bound"; title = "U : IValue<int>"; text = "Substituted method bound"; tone = "success"; width = 300; }, { kind = "node"; id = "result"; title = "Accepted"; text = "Value = 42"; tone = "success"; width = 300; }] :
        scenario == "1" ? [{ kind = "row"; gap = 64; children = [{ kind = "node"; id = "owner"; title = "Container<long>"; text = "T = long"; tone = "owner"; width = 220; }, { kind = "node"; id = "arg"; title = "LongSource"; text = "IValue<long>"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "bound"; title = "U : IValue<long>"; text = "Substituted method bound"; tone = "success"; width = 300; }, { kind = "node"; id = "result"; title = "Accepted"; text = "Value = 77"; tone = "success"; width = 300; }] :
        [{ kind = "row"; gap = 64; children = [{ kind = "node"; id = "owner"; title = "Container<int>"; text = "T = int"; tone = "owner"; width = 220; }, { kind = "node"; id = "arg"; title = "LongSource"; text = "IValue<long>"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "bound"; title = "U : IValue<int>"; text = "Substituted method bound"; tone = "error"; width = 300; }, { kind = "node"; id = "result"; title = "Rejected"; text = "Wrong closed interface"; tone = "error"; width = 300; }]);
    }
}
```

## One generic data contract for independent owner shapes


```cvolo
using System;

struct protocol IValue<T>
{
    T Value;
}

struct Box<T>
{
    public T Value;
}

struct Counter
{
    public int Value;
}

struct Holder<T>
    where T : IValue<int>
{
    public T Item;
}

int Read(ref IValue<int> value)
{
    return value.Value;
}

int main()
{
    Box<int> box = Box<int>
    {
        Value: 42
    };

    Counter counter = Counter
    {
        Value: 7
    };

    Holder<Counter> holder = Holder<Counter>
    {
        Item: counter
    };

    Console.WriteLine(Read(ref box));
    Console.WriteLine(Read(ref counter));

    return 0;
}
```


Expected output is 42 and 7. Counter has no generic parameters but satisfies IValue<int>; Box<bool> does not. This is specific to data-only protocols. The earlier INC separately preserves the existing context-dependent ordinary-protocol policy (width-lock for direct dispatch, existing exception for constructed generic where checks). A nominal interface does not require equal owner and contract arity: it needs explicit conformance to the exact closed specialization. Ordinary (including mixed) protocols retain their existing context-dependent policy; an inherited data-only contract adds field requirements without its own width-lock.

Data-only inheritance permits only data-only bases, even if an ordinary protocol currently has only fields. A for prerequisite restricts owners without importing members. Repeated local requirements remain duplicates; compatible inherited requirements merge. In the first design a field and method with the same simple name conflict. These details are retained from the historical revision for review before freezing.

### Inheritance imports members; `for` does not

The following data-only example assumes IIdentity requires Id, and IHealthy declares Health. Q39 permits forwarding the proven prerequisite for the same owner under ordinary access and borrowing rules.

```diagram cvis
diagram "Inheritance versus prerequisite"
{
    control scenario "Relation": tabs
    {
        default = "0";
        options = [{ label = "Inheritance :"; value = "0"; }, { label = "Prerequisite for"; value = "1"; }];
    }

    edges = (scenario == "0" ? [{ from = "identity"; to = "health"; fromSide = "bottom"; toSide = "top"; label = ":"; mode = "rounded"; }, { from = "identity"; to = "evidence"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "health"; to = "body"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "identity"; to = "health"; fromSide = "bottom"; toSide = "top"; label = "for"; mode = "rounded"; }, { from = "identity"; to = "evidence"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "evidence"; to = "body"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "node"; id = "identity"; title = "IIdentity"; text = "uint Id"; tone = "read"; width = 220; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "health"; title = "IHealthy"; text = "int Health"; tone = "owner"; width = 220; }, { kind = "node"; id = "evidence"; title = "Imported member"; text = "uint Id"; tone = "success"; width = 220; }]; }, { kind = "node"; id = "body"; title = "entity.Id"; text = "Member access"; tone = "success"; width = 420; }] :
        [{ kind = "node"; id = "identity"; title = "IIdentity"; text = "uint Id"; tone = "read"; width = 220; }, { kind = "row"; gap = 50; children = [{ kind = "node"; id = "health"; title = "IHealthy"; text = "int Health"; tone = "owner"; width = 220; }, { kind = "node"; id = "evidence"; title = "Evidence only"; text = "uint Id"; tone = "neutral"; width = 220; }]; }, { kind = "node"; id = "body"; title = "GetId(ref entity)"; text = "Forward same owner; direct Id access rejected"; tone = "success"; width = 420; }]);
    }
}
```

## Generating requirements, not only fields


```cvolo
struct Record<..N>
{
    public ..N;
}

struct protocol IHealth
{
    int Health;
}

alias Player = Record<Name: string, Health: int>;
```


Player has a real Health field after expansion. A group-scoped Items.Health does not automatically become direct Health.


```cvolo
struct protocol IRecord<..N>
{
    ..N;
}

struct protocol IOptionalRecord<..N>
{
    ..N?;
}
```


IRecord<Health: int, Name: string> requires two fields; IOptionalRecord with the same arguments requires their corresponding Option types. This is conditional integration after Variadic Generics, not a new independent pack rule. Labels are required, nested Option is preserved, and requirements create no storage. Grouped requirement syntax ..N Items; is not introduced. The full original variadic INC is still missing.


```diagram cvis
diagram "Generating requirements"
{
    control scenario "Contract": tabs
    {
        default = "0";
        options = [{ label = "IRecord"; value = "0"; }, { label = "IOptionalRecord"; value = "1"; }, { label = "Group"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Pack"; text = "Health: int · Name: string"; tone = "read"; width = 540; },
                { kind = "node"; title = "Requirements"; text = "int Health; string Name;"; tone = "success"; width = 540; },
                { kind = "node"; title = "Storage"; text = "No physical protocol object"; tone = "neutral"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Pack"; text = "Health: int · Name: string"; tone = "read"; width = 540; },
                { kind = "node"; title = "Requirements"; text = "int? Health; string? Name;"; tone = "success"; width = 540; },
                { kind = "node"; title = "Storage"; text = "No physical protocol object"; tone = "neutral"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Owner"; text = "Items.Health"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Direct requirement"; text = "Health"; tone = "read"; width = 540; },
                { kind = "node"; title = "Rejected"; text = "A group does not promote a direct name"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


## Independent packages

Combat need not depend on GameData, nor GameData on Combat.

Package A:

```cvolo
namespace Combat;

public struct protocol IHealth
{
    int Health;
}

public void Kill(refvar IHealth value)
{
    value.Health = 0;
}
```

Package B:

```cvolo
namespace GameData;

public struct Player
{
    public int Health;
    public int Level;
}
```

Application:

```cvolo
using System;
using Combat;
using GameData;

int main()
{
    var player = Player
    {
        Health: 100,
        Level: 7
    };

    Kill(ref player);
    Console.WriteLine(player.Health);

    return 0;
}
```

Expected output is 0; Level remains 7. Kill(ref player) is preserved from the historical example; its compatibility with the actual refvar call grammar needs verification, not silent rewriting. An inaccessible Health field from another package must fail. Specialization cannot grant access absent in the original library context.

## No mandatory Base


```cvolo
struct protocol IData
{
    int Value;
}

struct Data
{
    public int Value;
}

int Read(ref IData data)
{
    return data.Value;
}

int main()
{
    Data data = Data
    {
        Value: 7
    };

    return Read(ref data) - 7;
}
```


Expected exit code is 0 in a supported no-Base build. Structural contracts need no reflection, SDK or runtime tables. This is a historical INC requirement, not confirmed current support.

Recovered detail sources: [Structural Data Protocols — previous detailed INC](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Previous-Detailed/Inc%20-%20Structural%20Data%20Protocols.md), [Generic Extension Method Constraints - Agreed — previous detailed INC](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Previous-Detailed/Inc%20-%20Generic%20Extension%20Method%20Constraints%20-%20Agreed.md).

## Independent interface and owner parameters

The reconstructed INC preserves this generic dispatch example:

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

T Read<T, B>(IValue<T> book, B evidence) where B : IValue<T>
{
    return book.Get();
}
```

Book need not have its own T parameter. In Read the first argument's contract and the second argument's constraint depend on a common T, but B denotes its own concrete type. This is not assignment between interface objects or runtime boxing. IValue<int> differs from IValue<bool> even when some specialized signatures coincide.

## Inheritance and prerequisites


```cvolo
protocol ITagged<T>
{
    T Tag();
}

interface IReader<T>
{
    T Read();
}

interface IBook<T> : IReader<T> for ITagged<T>
{
}
```

IBook<int> inherits IReader<int> specifically and requires ITagged<int>. These are different relationships: inheritance forms interface requirements while for checks a prerequisite contract. Each source's generic parameters are substituted according to its own declaration, not by matching names or owner parameter count.


```diagram cvis
diagram "Independent contracts"
{
    control scenario "Scenario": tabs
    {
        default = "0";
        options = [{ label = "Both satisfied"; value = "0"; }, { label = "Wrong Tag"; value = "1"; }, { label = "Signatures only"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "IBook<int>"; text = "Inherits IReader<int>"; tone = "read"; width = 540; },
                { kind = "node"; title = "Prerequisite"; text = "ITagged<int> satisfied"; tone = "success"; width = 540; },
                { kind = "node"; title = "Result"; text = "Valid evidence if all other requirements hold"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "IBook<int>"; text = "Inherits IReader<int>"; tone = "read"; width = 540; },
                { kind = "node"; title = "Prerequisite"; text = "ITagged<bool> instead of ITagged<int>"; tone = "error"; width = 540; },
                { kind = "node"; title = "Result"; text = "A matching name cannot replace exact specialization"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Owner"; text = "Read and Tag signatures match"; tone = "read"; width = 540; },
                { kind = "node"; title = "IBook<int>"; text = "No explicit nominal conformance"; tone = "error"; width = 540; },
                { kind = "node"; title = "Result"; text = "Does not automatically implement the interface"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

A canonical inherited requirement reached through a diamond is not duplicated; incompatible signatures and cycles fail. A protocol may also require a specialized nominal interface through for. The missing complete original INC prevents guaranteeing every historical inference, overload and package-dispatch detail. The reconstructed example is source evidence, not an executed test result.

[Design rationale (RU)](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/01%20-%20Generic%20Interfaces.md).

Next: [generic type packs](02-packs.md).

**Design sources:** [Generic Interfaces](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Generic%20Interfaces.md) · [Generic Extension Method Constraints](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Generic%20Extension%20Method%20Constraints.md) · [Structural Data Protocols](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Structural%20Data%20Protocols.md).
