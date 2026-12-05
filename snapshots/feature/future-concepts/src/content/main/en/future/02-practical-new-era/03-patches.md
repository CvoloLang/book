# 3. Partial Updates and Nested Option

> **Future concept (0.0.22).** This is a design scenario, not a working program. Syntax from design INCs and new educational combinations are prospective; figures model semantics rather than execute the compiler.

Settings contain an optional Timeout. Updates must distinguish leaving the setting unchanged from clearing its existing value. A single Option cannot express both meanings.


```cvolo
struct Partial<..N>
{
    public ..N?;
}

alias ..SettingsFields =
{
    int Volume;
    int? Timeout;
};

alias SettingsPatch = Partial<..SettingsFields>;
```

This educational combination uses named packs and elementwise Option formation from the INC. Volume becomes int?; Timeout becomes an Option over int?. The nested wrapper must not be implicitly flattened. There is no assumed universal Apply function: applying changes remains application code.


```diagram
{
  "title": "Three Timeout states",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Update",
      "default": "0",
      "options": [
        {
          "label": "Keep",
          "value": "0"
        },
        {
          "label": "Clear",
          "value": "1"
        },
        {
          "label": "Set 30",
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
            "title": "Outer Option",
            "text": "None",
            "tone": "neutral",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Old Timeout is unchanged",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "Outer Option",
            "text": "Some(inner None)",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Timeout becomes None",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "Outer Option",
            "text": "Some(inner Some(30))",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Result",
            "text": "Timeout becomes Some(30)",
            "tone": "success",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Some/None in the figure is semantic notation, not newly approved nested-initializer syntax. Applying concrete changes, failure ordering, invariants and ownership are separate. A RequireConstructor type cannot be automatically constructed through projection, and a resource cannot be duplicated by an update. This illustrates why transforming types differs from transforming values.

See [packs](../01-new-era/02-packs.md).

**Related INCs:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [RequireConstructor Attribute](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20RequireConstructor%20Attribute.md).
