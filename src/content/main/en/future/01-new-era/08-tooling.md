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

```diagram cvis
diagram "Type Expansion View"
{
    control detail "Detail": tabs
    {
        default = "source";
        options = [{ label = "Source"; value = "source"; }, { label = "Expansion"; value = "expanded"; }, { label = "Layout"; value = "layout"; }];
    }

    column
    {
        gap = 12;

        code source
        {
            language = "cvolo";
            code = "struct PlayerState\n{\n    public ..Fields;\n}";
            highlightLines = [3];
            width = 540;
        }

        column
        {
            gap = 4;
            children = detail == "source" ? [
                { kind = "text"; text = "Virtual region collapsed; source unchanged."; }
            ] : [
                { kind = "node"; id = "id"; code = "public uint Id;"; text = "Player.Id"; width = 540; tone = "read"; style = { textAlign = "start"; }; link = "id"; },
                { kind = "node"; id = "x"; code = "public float X;"; text = "Player.X"; width = 540; tone = "read"; style = { textAlign = "start"; }; link = "x"; },
                { kind = "node"; id = "health"; code = "public int Health;"; text = "Player.Health"; width = 540; tone = "read"; style = { textAlign = "start"; }; link = "health"; }
            ];
        }

        column
        {
            gap = 12;
            children = detail == "layout" ? [
                { kind = "text"; text = "Target facts only; no byte offsets assigned in this model."; },
                { kind = "row"; gap = 8; children = [
                    { kind = "node"; id = "layout-id"; title = "Id"; text = "offset ?"; width = 150; tone = "owner"; link = "id"; },
                    { kind = "node"; id = "layout-x"; title = "X"; text = "offset ?"; width = 150; tone = "owner"; link = "x"; },
                    { kind = "node"; id = "layout-health"; title = "Health"; text = "offset ?"; width = 150; tone = "owner"; link = "health"; }
                ]; }
            ] : [{ kind = "text"; text = "No source edits."; }];
        }
    }
}
```

The figure deliberately assigns no byte offsets. The IDE must obtain them from actual layout, respecting padding, origin and merged slots. Union views show alternative, overlapping payload and discriminator; enum views show numeric values and integral storage, not separate physical fields. Runtime reflection requests appear separately.

## Why this matters

Navigate to a conflicting field's origin, inspect excluded accessible filter candidates, and see only shared guarantees for OR constraints. Q45 permits full metadata of accessible types, including private fields; inaccessible type definitions must not be exposed. Hover, inlay hints, virtual documents and panels are possible implementations; editors with limited capabilities need readable fallbacks. This is an IDE proposal, not extra runtime API.

## Preferred view: virtual fields in the editor

The first variant from the INC is an expandable virtual region directly after the source declaration:

```text
// Generated fields: 3 | size 12B | align 4B
struct PlayerState
{
    public ..Fields;
    | Generated from Player · [Replicated]
    | Player.Id     offset 0B  size 4B
    | public uint Id;
    | Player.X      offset 4B  size 4B
    | public float X;
    | Player.Health offset 8B  size 4B
    | public int Health;
}
```

This illustrates three four-byte fields, not a universal target layout promise. Metadata is muted and field declarations emphasized; no line is inserted into source. A merged slot appears once with all authorized origins. A bodyless declaration uses hover or a separate virtual view rather than fake braces and source ranges.


```diagram cvis
diagram "Effective representation"
{
    control category "Category": tabs
    {
        default = "struct";
        options = [{ label = "Struct"; value = "struct"; }, { label = "Merged embed"; value = "merged"; }, { label = "Union"; value = "union"; }, { label = "Enum"; value = "enum"; }, { label = "Open generic"; value = "open"; }];
    }

    column
    {
        gap = 16;

        code
        {
            language = "cvolo";
            width = 540;
            code = category == "struct" ? "struct PlayerState\n{\n    public ..Fields;\n}" : category == "merged" ? "struct Player embed Health, Energy;" : category == "union" ? "union Value\n{\n    int Code;\n    long Position;\n}" : category == "enum" ? "enum Failure : int\n{\n    None = 0,\n    Unexpected = 3\n}" : "struct Box<T>\n{\n    public T Value;\n}";
        }

        column
        {
            gap = 8;
            children = category == "struct" ? [
                { kind = "memory-layout"; id = "layout"; title = "Example target facts"; width = 500; scale = 32; segments = [{ id = "id"; name = "Id"; bytes = 4; tone = "read"; }, { id = "x"; name = "X"; bytes = 4; tone = "read"; }, { id = "health"; name = "Health"; bytes = 4; tone = "read"; }]; }
            ] : category == "merged" ? [
                { kind = "node"; id = "merged"; code = "public int Current;"; text = "Health.Current · Energy.Current"; tone = "owner"; width = 500; }
            ] : category == "union" ? [
                { kind = "node"; id = "payload"; title = "Shared payload area"; text = "Code | Position"; tone = "owner"; width = 500; },
                { kind = "node"; id = "tag"; title = "Discriminator"; text = "Target-dependent encoding"; tone = "read"; width = 500; }
            ] : category == "enum" ? [
                { kind = "row"; gap = 12; children = [{ kind = "node"; id = "none"; title = "None"; code = "0"; width = 150; tone = "read"; }, { kind = "node"; id = "unexpected"; title = "Unexpected"; code = "3"; width = 150; tone = "read"; }]; },
                { kind = "node"; id = "value"; title = "One integral value"; code = "int"; width = 500; tone = "owner"; }
            ] : [
                { kind = "node"; id = "open"; code = "public T Value;"; text = "Size / offset / alignment unknown"; width = 500; tone = "neutral"; }
            ];
        }

        text "Only the struct example supplies illustrative concrete sizes. All actual IDE facts must come from the compiler.";
    }
}
```


A separate advanced panel showing filter stages, exclusion reasons, resulting pack and layout is a useful second option, not a mandatory MVP. Real compiler symbols and target layout supply the facts, not independent editor calculations. Navigation targets actual declarations and origins, never fabricated locations. LSP clients need appropriate fallbacks; Q45 permits full metadata of accessible types, including private fields; linked inaccessible types must not be disclosed.

[Design rationale (RU)](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/19%20-%20Type%20Expansion%20View.md).

### Rejecting stale inspection results

The same rule applies when the target or package revision changes. Inspection never triggers runtime reflection registration.

```diagram cvis
diagram "Compiler snapshot and IDE response"
{
    control scenario "Event": steps
    {
        default = "0";
        options = [{ label = "Request"; value = "0"; }, { label = "Edit"; value = "1"; }, { label = "Old response"; value = "2"; }, { label = "Current response"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "compiler"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ide"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "response"; to = "view"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "compiler"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ide"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "response"; to = "view"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "compiler"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ide"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "response"; to = "view"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "compiler"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ide"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "response"; to = "view"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 60; children = [{ kind = "node"; id = "compiler"; title = "Compiler"; text = "S1 · T1 · P1"; tone = "owner"; width = 220; }, { kind = "node"; id = "ide"; title = "IDE"; text = "S1"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "response"; title = "Response"; text = "—"; tone = "neutral"; width = 330; }, { kind = "node"; id = "view"; title = "Type Expansion View"; text = "Waiting"; tone = "neutral"; width = 440; }] :
        scenario == "1" ? [{ kind = "row"; gap = 60; children = [{ kind = "node"; id = "compiler"; title = "Compiler"; text = "S2 · T1 · P1"; tone = "owner"; width = 220; }, { kind = "node"; id = "ide"; title = "IDE"; text = "S2"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "response"; title = "Response"; text = "—"; tone = "neutral"; width = 330; }, { kind = "node"; id = "view"; title = "Type Expansion View"; text = "Waiting"; tone = "neutral"; width = 440; }] :
        scenario == "2" ? [{ kind = "row"; gap = 60; children = [{ kind = "node"; id = "compiler"; title = "Compiler"; text = "S2 · T1 · P1"; tone = "owner"; width = 220; }, { kind = "node"; id = "ide"; title = "IDE"; text = "S2"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "response"; title = "Response"; text = "S1 · T1 · P1"; tone = "error"; width = 330; }, { kind = "node"; id = "view"; title = "Type Expansion View"; text = "Discard stale data"; tone = "error"; width = 440; }] :
        [{ kind = "row"; gap = 60; children = [{ kind = "node"; id = "compiler"; title = "Compiler"; text = "S2 · T1 · P1"; tone = "owner"; width = 220; }, { kind = "node"; id = "ide"; title = "IDE"; text = "S2"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "response"; title = "Response"; text = "S2 · T1 · P1"; tone = "success"; width = 330; }, { kind = "node"; id = "view"; title = "Type Expansion View"; text = "Actual fields and known layout"; tone = "success"; width = 440; }]);
    }
}
```

## What's next

These chapters preserve the intended user-facing design. They neither replace INCs nor claim 0.0.22 is available. The next step is to compare examples and limits with full sources, recover individual requirements and approve open syntax choices. [Back to New Era](index.md).

**Design sources:** [Type Expansion View](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Type%20Expansion%20View.md).

[Author decision record Q81–Q108](https://github.com/IgorShaposhnikov/Cvolo002123/blob/598979c1f6a52e1385f5fd57bac23fcb4b1f3b07/0.0.22/Detailed-Review/AUTHOR-AGREED-Q81-Q108-RU.md).
