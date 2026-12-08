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
    control scenario "Detail": tabs
    {
        options = [{ label = "Source"; value = "0"; }, { label = "Expansion"; value = "1"; }, { label = "Layout"; value = "2"; }];
        default = "0";
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "PlayerState"; text = "public ..Fields;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Source file"; text = "Unchanged"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "Fields"; text = "Id: uint · X: float · Health: int"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "PlayerState"; text = "uint Id; float X; int Health;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Origins"; text = "Each field has a source description"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Concrete specialization"; text = "Size, alignment, offsets are target facts"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Open generic"; text = "Unknown layout stays unknown"; tone = "neutral"; width = 540; }
            ]
        );
    }
}
```

The figure deliberately assigns no byte offsets. The IDE must obtain them from actual layout, respecting padding, origin and merged slots. Union views show alternative, overlapping payload and discriminator; enum views show numeric values and integral storage, not separate physical fields. Runtime reflection requests appear separately.

## Why this matters

Navigate to a conflicting field's origin, inspect excluded accessible filter candidates, and see only shared guarantees for OR constraints. Do not expose inaccessible private package data. Hover, inlay hints, virtual documents and panels are possible implementations; editors with limited capabilities need readable fallbacks. This is an IDE proposal, not extra runtime API.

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
    control scenario "Category": tabs
    {
        default = "0";
        options = [{ label = "Struct"; value = "0"; }, { label = "Merged embed"; value = "1"; }, { label = "Union"; value = "2"; }, { label = "Enum"; value = "3"; }, { label = "Open generic"; value = "4"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "PlayerState"; text = "Id · X · Health"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Layout"; text = "Size / alignment / offsets from compiler"; tone = "read"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Current"; text = "One physical slot"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Origins"; text = "Health.Current · Energy.Current"; tone = "read"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; title = "Discriminator"; text = "Active alternative"; tone = "read"; width = 540; },
                { kind = "node"; title = "Payload"; text = "Overlapping variant storage"; tone = "owner"; width = 540; }
            ] :
            scenario == "3" ? [
                { kind = "node"; title = "Constants"; text = "Names and numbers"; tone = "read"; width = 540; },
                { kind = "node"; title = "Storage"; text = "One integral value"; tone = "owner"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Known"; text = "Declared requirements"; tone = "read"; width = 540; },
                { kind = "node"; title = "Layout"; text = "Unknown sizes and offsets are not displayed"; tone = "neutral"; width = 540; }
            ]
        );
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
