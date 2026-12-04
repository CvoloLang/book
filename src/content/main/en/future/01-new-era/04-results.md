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
union HealthUnion<T, U> embed T, U;
union Union<..N> embed ..N;
```

Generated alternatives deduplicate repeated canonical payload types, including aliases. This does not remove generic arguments or change nominal specialization identity. A one-alternative union stays a union. Generated selector syntax and implicit payload injection remain open.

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

This includes named source variants, not their payload fields. Repeated canonical origins coalesce; independently named alternatives do not collapse solely because payload types match. Dependent union operands (nested payload versus including alternatives) need a separate policy. Source and destination tags need not match. Exactly one payload is active; only its live resource is destroyed.

```diagram
{
  "title": "Explicit result and generated variants",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Specialization",
      "options": [
        {
          "label": "Player, Enemy",
          "value": "0"
        },
        {
          "label": "Enemy, Enemy",
          "value": "1"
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
            "title": "HealthUnion<Player, Enemy>",
            "text": "First: Player · Second: Enemy",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Generated",
            "text": "Player · Enemy",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Storage",
            "text": "One active payload, not two fields",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "HealthUnion<Enemy, Enemy>",
            "text": "First: Enemy · Second: Enemy",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Generated",
            "text": "Enemy (one canonical type)",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Identity",
            "text": "Still HealthUnion<Enemy, Enemy>",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```

The proposal orders effective alternatives by written source order, then local variants. Canonical-origin dedup differs from generated-type dedup. Named and generated alternatives do not merge solely by payload type. Independent same-name merges require compatible type, visibility, attributes and lifecycle (policy open). Special Option/Result/Error semantics, NPO representation, methods and nominal evidence do not transfer automatically. Semantic authorization and layout eligibility for NPO are distinct: whether the final composed union independently qualifies for NPO remains open, as do supported variant counts and discriminator encoding. Raw unsafe unions are out of scope. Tag rules concern tagged unions; inactive variants are not simultaneously live fields.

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

NetworkError preserves original numeric values, not renumbered variants. The resulting enum is a separate nominal type storing one integral value. There is no implicit conversion from BaseError. Same-name conflicting values fail; exact storage, alias and automatic numbering policy needs approval.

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

Source expressions evaluate in their original lexical scope; resolved numbers are preserved. The initial proposal requires equal canonical integral storage; omitted storage inference and implicit numbering remain open. Overflow is invalid, with no silent narrowing/widening/sign reinterpretation. Explicit local constants can refer to included constants. Flags is not inherited blindly: explicit compatible attributes and zero, masks and occupied bits are review items. No generic enum is introduced.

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


```diagram
{
  "title": "Shared constants and origins",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "View",
      "default": "0",
      "options": [
        {
          "label": "Graph",
          "value": "0"
        },
        {
          "label": "Effective set",
          "value": "1"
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
            "title": "Common",
            "text": "None = 0",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Local / Remote",
            "text": "Both include Common",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Failure",
            "text": "Includes Local and Remote",
            "tone": "owner",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Failure",
            "text": "None=0 · LocalFailure=1 · RemoteFailure=2 · Unexpected=3",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "None",
            "text": "One declaration, two origin paths",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Storage",
            "text": "One integral value",
            "tone": "neutral",
            "width": 540
          }
        ]
      }
    }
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
