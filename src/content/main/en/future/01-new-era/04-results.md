# 4. Unions and Enums

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

A function that returns one of several results can express that explicitly with a union. New composition lets us reuse variant and constant sets without duplicating declarations.

## Explicit contract results

```cvolo
union HealthUnion<T, U>
{
    public T First;
    public U Second;
}

HealthUnion<IHealth, Enemy> Restore(IHealth value, bool enemy)
{
    if (enemy)
    {
        return (Second: Enemy());
    }

    return (First: value);
}
```

The contextual initializer and Enemy creation are illustrative; assume Enemy and a legal constructor are declared. With Player input the result is HealthUnion<Player, Enemy>. With Enemy input it is HealthUnion<Enemy, Enemy>, where First and Second remain distinct named variants. The signature declares the result type, not inference from return bodies. Unlisted return types fail. Scalar generics already suffice; variadics are not required.

## Type-generated and named alternatives

```cvolo
union Union<..N>
{
    public ..N;
}
```

The pack-body form is the approved generation direction (candidate grammar). Unnamed alternatives deduplicate canonical payload types including aliases. Generic arguments and nominal identity remain unchanged. A singleton stays a union. Q06 permits implicit injection into a unique eligible unnamed exact-type alternative under ordinary ownership and formation rules. Exact selector grammar remains a gate.

```cvolo
union FileError
{
    public int Code;
    public void NotFound;
}

union NetworkError
{
    public string Message;
    public void Timeout;
}

union Error embed FileError, NetworkError
{
    public void Unknown;
}
```

Embed imports effective alternatives of union operands, including dependent operands resolved to unions. Primitive, struct and enum operands are rejected. Pack-body generation instead produces whole payloads. Repeated canonical origins coalesce; independent names remain distinct. Source and destination tags need not match. Only the active payload is live where applicable.

```diagram cvis
diagram "Explicit result and generated variants"
{
    control scenario "Specialization": tabs
    {
        default = "0";
        options = [{ label = "Player, Enemy"; value = "0"; }, { label = "Enemy, Enemy"; value = "1"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "HealthUnion<Player, Enemy>"; text = "First: Player · Second: Enemy"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Generated"; text = "Player · Enemy"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Storage"; text = "One active payload, not two fields"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "HealthUnion<Enemy, Enemy>"; text = "First: Enemy · Second: Enemy"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Generated"; text = "Enemy (one canonical type)"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Identity"; text = "Still HealthUnion<Enemy, Enemy>"; tone = "success"; width = 540; }
            ]
        );
    }
}
```

Q60–69: effective alternatives follow source order then local declarations. Independent same-name variants merge only with proven compatible type, access, modifiers, attributes and lifecycle; Q46 remains deferred. Named and unnamed variants do not merge by payload type. Zero effective alternatives reject. Choose the smallest sufficient supported discriminator including reserved states. Singleton tag removal and shape-based NPO are allowed only with proven representation and state safety; they do not confer canonical Option/Result privileges. Exact encoding remains a gate. Raw unsafe unions are outside scope.

```diagram cvis
diagram "Union generation versus composition"
{
    control scenario "Shape": tabs
    {
        default = "0";
        options = [{ label = "Embed"; value = "0"; }, { label = "Whole payload"; value = "1"; }, { label = "Named and unnamed"; value = "2"; }, { label = "Singleton"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "union Error embed FileError"; text = "Imports Code:int and NotFound:void"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Effective alternatives"; text = "Code · NotFound; no whole FileError payload"; tone = "owner"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "Union<FileError, string>"; text = "Each pack entry generates a whole payload"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Effective alternatives"; text = "FileError · string; no flattening"; tone = "owner"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "Union<Code: int, int, int>"; text = "Label and canonical type are distinct selectors"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Effective alternatives"; text = "Code:int · unnamed int; repeated unnamed int coalesces"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Union<int, int>"; text = "One effective unnamed int alternative"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Identity"; text = "Distinct from Union<int> and int"; tone = "success"; width = 540; }
            ]
        );
    }
}
```

## Enums

```cvolo
enum BaseError : int
{
    Unknown = 0,
    NotFound = 1
}

enum NetworkError : int embed BaseError
{
    Timeout = 2,
    Disconnected = 3
}
```

NetworkError preserves original numeric values, not renumbered variants. The resulting enum is a separate nominal type storing one integral value. There is no implicit conversion from BaseError. Same-name conflicting values fail; compatible same-name/same-value constants merge. Distinct names sharing a value are permitted in composed ordinary non-Flags enums.

```cvolo
[Flags]
enum BasePermissions : uint
{
    None = 0,
    Read = 1,
    Write = 2
}

[Flags]
enum Permissions : uint embed BasePermissions
{
    Execute = 4,
    All = Read | Write | Execute
}
```

Flags should preserve masks and validate destination attributes, occupied bits and composites. NonExhaustive and cross-package evolution remain separate questions.

> **Release boundary:** two payload-read failures were reported with `=`. The `:` forms are control cases, not confirmed failures. This regression is independent of New Era; fix status is unverified.

Q70–78: source values are resolved in their original scope. Omitted storage infers common exact canonical integral storage. Ordinary implicit numbering follows the last effective constant, not the maximum. Flags require explicit compatible declarations; implicit flags use the next bit above the highest occupied bit. NonExhaustive must be explicit in the destination if any source requires it. Overflow rejects. No generic enum.

```diagram cvis
diagram "Enum numbering and flags"
{
    control scenario "Policy": tabs
    {
        default = "0";
        options = [{ label = "Ordinary"; value = "0"; }, { label = "Flags"; value = "1"; }, { label = "Storage mismatch"; value = "2"; }, { label = "NonExhaustive"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "Source: High=10, Low=2"; text = "Extended: Next, Following"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Result"; text = "Next=3, Following=4; last effective value, not max+1"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "Source masks: Read=1, Other=8"; text = "Destination explicitly Flags; implicit Next"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Result"; text = "Next=16; above highest occupied bit, not first gap"; tone = "success"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; id = "slot-0"; title = "Sources: int and uint"; text = "Even when every numeric value fits"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Rejected"; text = "Exact common canonical storage required"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Source has NonExhaustive"; text = "Destination omits the attribute"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Rejected"; text = "Destination must explicitly declare NonExhaustive"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

## Diamond enum composition


```cvolo
enum Common : int
{
    None = 0
}

enum Local : int embed Common
{
    LocalFailure = 1
}

enum Remote : int embed Common
{
    RemoteFailure = 2
}

enum Failure : int embed Local, Remote
{
    Unexpected = 3
}
```


Common.None is reachable along two paths but included once. Failure contains None=0, LocalFailure=1, RemoteFailure=2, Unexpected=3. Original numbers are not recalculated by traversal order. The effective set participates in switch/exhaustiveness; one Failure variable stores one integral value, not four fields.


```diagram cvis
diagram "Shared constants and origins"
{
    control scenario "View": tabs
    {
        default = "0";
        options = [{ label = "Graph"; value = "0"; }, { label = "Effective set"; value = "1"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Common"; text = "None = 0"; tone = "read"; width = 540; },
                { kind = "node"; title = "Local / Remote"; text = "Both include Common"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Failure"; text = "Includes Local and Remote"; tone = "owner"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Failure"; text = "None=0 · LocalFailure=1 · RemoteFailure=2 · Unexpected=3"; tone = "success"; width = 540; },
                { kind = "node"; title = "None"; text = "One declaration, two origin paths"; tone = "read"; width = 540; },
                { kind = "node"; title = "Storage"; text = "One integral value"; tone = "neutral"; width = 540; }
            ]
        );
    }
}
```


The previous INC also requires existing Min/Max/Count/Name/Values metadata to agree with the effective set wherever available under current rules. Compatible merging of independent same-name same-value constants, aliases, implicit numbering, flags and NonExhaustive remain design questions. Enum embed establishes neither nominal where relationships nor method promotion.

Source: [Enum Embed Composition — previous detailed INC](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Previous-Detailed/Inc%20-%20Enum%20Embed%20Composition.md).

## Historical regression, not a new feature

```cvolo
union Te
{
    string Result;
    int s;
}

int main()
{
    val te = Te { s = 0 };
    Console.WriteLine(te.s);
    return 0;
}
```

```cvolo
union Te
{
    string Result;
}

int main()
{
    val te = Te { Result = "100" };
    Console.WriteLine(te.Result);
    return 0;
}
```

Expected stdout is 0 for the first, stdout 100 and exit 0 for the second. The report observed an incorrect number and an access violation respectively. Actual executing compiler revision and cause are unknown. Four source fixtures include both separators; stdout and exit status must be checked, not merely successful compilation.

Next: [reflection and type generation](05-reflection.md).

**Design sources:** [Explicit Contract Result Unions](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Explicit%20Contract%20Result%20Unions.md) · [Union Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Embed%20Composition.md) · [Enum Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Enum%20Embed%20Composition.md) · [Union Initializer Payload Regression](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Initializer%20Payload%20Regression.md).
