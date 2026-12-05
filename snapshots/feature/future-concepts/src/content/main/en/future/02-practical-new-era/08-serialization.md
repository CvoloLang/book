# 8. A Generic Field-Writing Algorithm

> **Future concept (0.0.22).** This is a design scenario, not a working program. Syntax from design INCs and new educational combinations are prospective; figures model semantics rather than execute the compiler.

When the type is known at compile time, runtime metadata traversal is not always necessary. An ordinary field-writing algorithm can specialize for concrete types.


```cvolo
// Prospective descriptor API:
void WriteFields<T>(ref T value, refvar Writer writer)
{
    alias ..Fields = typeof<T>().Fields.ToDescriptors();

    foreach (var field in ..Fields)
    {
        writer.Write(field.Get(ref value));
    }
}
```

This example comes from Compile-time Reflection Core. Writer is an illustrative library type, and ToDescriptors and Get are candidates. A descriptor sequence is not a named type pack: it must preserve actual field identity and access. For Player with accessible Id, Name and Health, the expansion model produces Write calls for each field in a defined static order.


```diagram
{
  "title": "From descriptor to call",
  "width": 660,
  "controls": [
    {
      "kind": "steps",
      "id": "scenario",
      "label": "Stage",
      "default": "0",
      "options": [
        {
          "label": "Compilation",
          "value": "0"
        },
        {
          "label": "Runtime 1",
          "value": "1"
        },
        {
          "label": "Runtime 2",
          "value": "2"
        },
        {
          "label": "Runtime 3",
          "value": "3"
        }
      ],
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
            "title": "Type descriptor",
            "text": "Player",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Fields",
            "text": "Id · Name · Health",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Checks",
            "text": "Access, concrete types, suitable Write overloads",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Write #1",
            "text": "value.Id",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Others",
            "text": "Not written yet",
            "tone": "neutral",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Write #2",
            "text": "value.Name",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Next",
            "text": "value.Health",
            "tone": "neutral",
            "width": 540
          }
        ],
        "3": [
          {
            "kind": "node",
            "title": "Write #3",
            "text": "value.Health",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Three ordinary operations; library defines format",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```

The compiler does not write data during static expansion. Get does not imply a hidden resource copy: access must honor Copy/Move, receiver, borrow and lifetime rules. Inaccessible fields or missing legal Write overloads cannot be bypassed with runtime strings. Open decisions include static descriptor binding, errors, control flow, defer and evaluation restrictions.

This is not a complete universal serializer. Order and format, writer failures, schema versions, input security and explicit selection of serialized fields remain library responsibilities. Runtime reflection serves different tasks, such as an inspector receiving a field name after launch.

See [reflection](../01-new-era/05-reflection.md) and [static evaluation](../01-new-era/06-guarantees.md).

**Related INCs:** [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md) · [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Runtime%20Reflection.md).
