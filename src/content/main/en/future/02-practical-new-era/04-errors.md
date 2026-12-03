# 4. Explicit Results and Composed Errors

> **Future concept (0.0.22).** This is a design scenario, not a working program. Syntax from design INCs and new educational combinations are prospective; figures model semantics rather than execute the compiler.

File and network libraries can define their own errors. An application needs a common variant set without redeclaring each error. Union embed assembles alternatives, not all payloads into a single object.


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

union RequestError embed FileError, NetworkError
{
    public void Unknown;
}
```

RequestError is a separate union with Code, NotFound, Message, Timeout and Unknown. A named void alternative is not erased because another is also void. Source and destination tags need not agree. Do not assume automatic conversion from FileError to RequestError: transfer between unions needs explicit rules.

## When equal types mean different things

```cvolo
union HealthUnion<T, U>
{
    public T First;
    public U Second;
}

union GeneratedHealthUnion<T, U> embed T, U;
```

For Enemy, Enemy, named HealthUnion retains First and Second because they have distinct result meanings. GeneratedHealthUnion has one generated Enemy alternative; its generic identity still contains two arguments.


```diagram
{
  "title": "Alternatives and active payload",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Scenario",
      "default": "0",
      "options": [
        {
          "label": "File error",
          "value": "0"
        },
        {
          "label": "Network error",
          "value": "1"
        },
        {
          "label": "Same type",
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
            "title": "RequestError",
            "text": "Code · NotFound · Message · Timeout · Unknown",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Active variant",
            "text": "NotFound (void)",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Others",
            "text": "Not live payloads",
            "tone": "neutral",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "RequestError",
            "text": "Code · NotFound · Message · Timeout · Unknown",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Active variant",
            "text": "Message: string",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Cleanup",
            "text": "Only the live active resource",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "HealthUnion<Enemy, Enemy>",
            "text": "First · Second",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "GeneratedHealthUnion<Enemy, Enemy>",
            "text": "Enemy",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Type",
            "text": "Two nominal declarations",
            "tone": "neutral",
            "width": 540
          }
        ]
      }
    }
  }
}
```

A function with bound return HealthUnion<IHealth, Enemy> returns HealthUnion<Player, Enemy> for Player input. The result is declared, not inferred from return statements. Generated selectors, implicit injection and dependent union operand policy remain open. The existing payload-read regression must be resolved before shipping these capabilities.

See [unions and enums](../01-new-era/04-results.md).

**Related INCs:** [Explicit Contract Result Unions](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Explicit%20Contract%20Result%20Unions.md) · [Union Embed Composition](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Embed%20Composition.md) · [Union Initializer Payload Regression](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Union%20Initializer%20Payload%20Regression.md).
