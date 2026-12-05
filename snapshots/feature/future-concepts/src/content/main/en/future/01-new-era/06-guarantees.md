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

CopyType is a candidate compiler-recognized constraint, with IsCopyType<T>() as an alternative. It expresses the existing Copy/Resource Move classification. Positive compiler-proven Copy evidence is required, not merely the absence of known Resource Move classification. If T cannot be copied the algorithm is ineligible. Copy does not mean safe bitwise copying, raw serialization or thread safety. sizeof<T>() <= 64 is a layout fact, not proof of native ABI correctness. GPU/FFI also requires field formats, offsets, stride, endian and matching ABI.

## Logical combinations

```cvolo
where T : IHealth && IPosition
where T : IHealth || IEnergy
where T : (IHealth || IEnergy) && IIdentity
```

AND combines evidence. OR accepts either branch but the body can use only guarantees shared by every valid branch. If only IHealth has Health, IHealth || IEnergy does not permit Health access without additional proof. Matching member names across branches are insufficient: compatible guarantees and unambiguous access evidence are required. Exact grammar and requirement intersection remain open.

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

## A reusable constraint as part of a library contract


```cvolo
alias NetworkData<T> = where
    IsCopyType<T>() && sizeof<T>() <= 1024;

alias NetworkEntity<T> = where
    T : IIdentity && NetworkData<T>;

void Process<T>(ref T value) where NetworkEntity<T>
{
    // Access to proven members and operations.
}
```


This complete source fragment adds an application of NetworkEntity<T> to Process. In a valid specialization the body can rely on constituent requirements, not just a true boolean. The grammar is a candidate. The discussed for where form is not adopted; ordinary method-local where is independent.

Universal pack checking means one invalid entry rejects the whole specialization. Repeating a type under different labels does not waive checking, and an empty pack satisfies the predicate only logically: the resulting declaration must still be legal. For IHealth || IEnergy each entry may satisfy its own branch; the whole pack need not choose one common branch.


```diagram
{
  "title": "Checking every entry",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Pack",
      "default": "0",
      "options": [
        {
          "label": "All Copy",
          "value": "0"
        },
        {
          "label": "One resource",
          "value": "1"
        },
        {
          "label": "Empty",
          "value": "2"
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
            "title": "Entries",
            "text": "X: int · Y: int",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "CopyType",
            "text": "Both satisfy",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Valid subject to ordinary rules",
            "tone": "owner",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Entries",
            "text": "Id: int · Image: owning Texture",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "CopyType",
            "text": "Image is not copyable",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Specialization rejected",
            "tone": "error",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Entries",
            "text": "No entries",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Universal condition",
            "text": "Satisfied",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Declaration",
            "text": "Effective validity checked separately",
            "tone": "read",
            "width": 540
          }
        ]
      }
    }
  }
}
```


Texture is a hypothetical Resource Move Type, not an existing API. A compiler capability is not an arbitrary user predicate. Similar names CopyType, BitwiseCopyable, Zeroable or ThreadTransferable do not imply identical guarantees. The latter require separate rules; thread capabilities are deferred. Negation and static refinement of an OR branch are not part of a frozen initial semantics.

## A reusable descriptor filter


```cvolo
bool ShouldSerialize(Field field)
{
    if (!field.IsPublic)
    {
        return false;
    }

    return !field.HasAttribute<IgnoreAttribute>();
}
```


This is the original example of an investigated static function. If Field is a compile-time-only descriptor, classification by signature is possible; an explicit [CompileTime] or keyword was another option. No form is frozen. Where(ShouldSerialize) would be useful when selection rules repeat across types, but does not promise execution of arbitrary ordinary Cvolo functions during compilation.

The proposed first stage supports restricted expressions, statically bound lambdas and permitted descriptor queries. Capturing runtime values in a static filter is invalid; evaluation order, overflow, permitted calls, loops/recursion and limits still require definition.


```diagram
{
  "title": "Evaluation phases",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Value source",
      "default": "0",
      "options": [
        {
          "label": "Known type",
          "value": "0"
        },
        {
          "label": "Scalar",
          "value": "1"
        },
        {
          "label": "User input",
          "value": "2"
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
            "title": "Input",
            "text": "Field descriptor, visibility, attribute",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Phase",
            "text": "Static filter (candidate)",
            "tone": "success",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Named pack after permitted conversion",
            "tone": "owner",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Input",
            "text": "sizeof<T>() for the active target",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Static number; may materialize as a runtime constant",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Input",
            "text": "Field name received after launch",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Static alias",
            "text": "Runtime dependency is invalid",
            "tone": "error",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Alternative",
            "text": "Explicit runtime lookup",
            "tone": "read",
            "width": 540
          }
        ]
      }
    }
  }
}
```


No hidden HTTP, clocks, files or mutable runtime globals during compilation. Layout uses the target, not the host platform. Static foreach expands operations without executing runtime effects; break/continue/return/defer semantics need separate agreement. No general AST macro or full evaluator without demonstrated need.

Design rationale: [Capabilities](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/17%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md), [Static Evaluation](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/18%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).

Next: [custom collections](07-collections.md).

**Design sources:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).
