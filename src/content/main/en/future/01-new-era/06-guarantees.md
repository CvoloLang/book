# 6. Guarantees and Static Evaluation

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

A generic algorithm sometimes needs proof that a value can be copied or that a type has a particular representation on the target. An arbitrary function returning true must not authorize an unsafe operation.

## Compiler capabilities

```cvolo
struct Pair<T>
{
    public T First;
    public T Second;
}

Pair<T> Duplicate<T>(T value) where T : CopyType
{
    return Pair<T>
    {
        First = value,
        Second = value
    };
}
```

CopyType is a candidate compiler-recognized constraint, with IsCopyType<T>() as an alternative. It expresses the existing Copy/Resource Move classification. If T cannot be copied the algorithm is ineligible. Copy does not mean safe bitwise copying, raw serialization or thread safety. sizeof<T>() <= 64 is a layout fact, not proof of native ABI correctness. GPU/FFI also requires field formats, offsets, stride, endian and matching ABI.

## Logical combinations

```cvolo
where T : IHealth && IPosition
where T : IHealth || IEnergy
where T : (IHealth || IEnergy) && IIdentity
```

AND combines evidence. OR accepts either branch but the body can use only guarantees shared by every valid branch. If only IHealth has Health, IHealth || IEnergy does not permit Health access without additional proof. Exact grammar and requirement intersection remain open.

```diagram
{
  "title": "Generic body guarantees",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Constraint",
      "options": [
        {
          "label": "AND",
          "value": "0"
        },
        {
          "label": "OR",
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
            "title": "IHealth",
            "text": "Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "IPosition",
            "text": "X, Y",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Available",
            "text": "Health, X, Y",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "IHealth",
            "text": "Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "IEnergy",
            "text": "Energy",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Available",
            "text": "Neither Health nor Energy is guaranteed",
            "tone": "error",
            "width": 540
          }
        ]
      }
    }
  }
}
```

## Reusable constraints

```cvolo
alias NetworkData<T> = where
    IsCopyType<T>() && sizeof<T>() <= 1024;

alias NetworkEntity<T> = where
    T : IIdentity && NetworkData<T>;
```

Where templates are candidates: they must transport evidence, not merely a boolean. Ordinary predicates may reject a type but cannot create safety evidence. Thread capabilities and a general concurrency model are deferred.

```cvolo
struct Storage<..N> where ..N : CopyType
{
    public ..N;
}
```

Both where ..N : CopyType and where N : CopyType are being considered. Every entry must satisfy the requirement, not merely one. Empty packs satisfy a universal condition but still need a valid effective declaration. With OR each entry may satisfy a different branch.

## Static loop expansion

```cvolo
foreach (var field in ..Fields)
{
    writer.Write(field.Get(ref value));
}
```

Fields is a proposed static descriptor sequence. For Id, Name and Health the model yields three concrete runtime writer.Write calls. Ordinary foreach remains a runtime loop. The compiler does not execute writer effects.

```diagram
{
  "title": "Static loop",
  "width": 660,
  "controls": [
    {
      "kind": "steps",
      "id": "scenario",
      "label": "Stage",
      "options": [
        {
          "label": "Compilation",
          "value": "0"
        },
        {
          "label": "Execution",
          "value": "1"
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
            "title": "Fields",
            "text": "Id · Name · Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Expansion",
            "text": "Three statically selected operations",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Runtime effects",
            "text": "Not executed yet",
            "tone": "neutral",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "Write #1",
            "text": "value.Id",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Write #2",
            "text": "value.Name",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Write #3",
            "text": "value.Health",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Val is not a compile-time qualifier. No mandatory comptime marker is needed for already static alias/where contexts. Start with restricted deterministic expressions and filters, then investigate reusable functions. Exact marker, captures, arithmetic, limits and break/continue/return/defer remain open. Network, files, clocks and arbitrary runtime effects must not run implicitly. A runtime value cannot become a static pack argument.

Next: [custom collections](07-collections.md).

**Design sources:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).
