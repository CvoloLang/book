# 8. Inspecting the Effective Type

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

When a structure comes from a pack, several embeds or a reflection filter, source declarations become compact, but developers still need to understand what was produced. Type Expansion View is a proposed read-only effective declaration view, not source rewriting.

## From declaration to fields

```cvolo
struct PlayerState
{
    public ..Fields;
}
```

For a concrete pack containing Id, X and Health, the editor could show virtual field declarations, origins and actual target layout. An open generic shows only known guarantees; unknown offsets are not fabricated.

```diagram
{
  "title": "Type Expansion View",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Detail",
      "options": [
        {
          "label": "Source",
          "value": "0"
        },
        {
          "label": "Expansion",
          "value": "1"
        },
        {
          "label": "Layout",
          "value": "2"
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
            "title": "PlayerState",
            "text": "public ..Fields;",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Source file",
            "text": "Unchanged",
            "tone": "success",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "Fields",
            "text": "Id: uint · X: float · Health: int",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "PlayerState",
            "text": "uint Id; float X; int Health;",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-2",
            "title": "Origins",
            "text": "Each field has a source description",
            "tone": "success",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "id": "slot-0",
            "title": "Concrete specialization",
            "text": "Size, alignment, offsets are target facts",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "id": "slot-1",
            "title": "Open generic",
            "text": "Unknown layout stays unknown",
            "tone": "neutral",
            "width": 540
          }
        ]
      }
    }
  }
}
```

The figure deliberately assigns no byte offsets. The IDE must obtain them from actual layout, respecting padding, origin and merged slots. Union views show alternative, overlapping payload and discriminator; enum views show numeric values and integral storage, not separate physical fields. Runtime reflection requests appear separately.

## Why this matters

Navigate to a conflicting field's origin, inspect excluded accessible filter candidates, and see only shared guarantees for OR constraints. Do not expose inaccessible private package data. Hover, inlay hints, virtual documents and panels are possible implementations; editors with limited capabilities need readable fallbacks. This is an IDE proposal, not extra runtime API.

## What's next

These chapters preserve the intended user-facing design. They neither replace INCs nor claim 0.0.22 is available. The next step is to compare examples and limits with full sources, recover individual requirements and approve open syntax choices. [Back to New Era](index.md).

**Design sources:** [Type Expansion View](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Type%20Expansion%20View.md).
