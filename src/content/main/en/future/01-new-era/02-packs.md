# 2. Generic Type Packs

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

Ordinary generics change the type of a predefined field. What if the set of fields itself depends on arguments? A pack supplies an ordered list of types with optional future field names.

## Named entries and expansion

```cvolo
struct Data<..N>
{
    public ..N;
}

alias Sample = Data<Count: int, Enabled: bool>;
```

The concrete Data has real Count and Enabled fields. A pack exists at compile time, not as an array, tuple or runtime object. Direct field expansion requires names. Two int fields with distinct names are valid; generating a duplicate name is an error. Order and observable labels participate in specialization identity. At most one pack occurs in a parameter list, with fixed parameters before or after it. An empty pack is valid when the resulting declaration is valid.

## Reusing a sequence

```cvolo
alias ..Fields =
{
    int Count;
    bool Enabled;
};

alias Sample = Data<..Fields>;
```

A pack alias describes a sequence, not a value; generic aliases may substitute parameters. Length ..N.Length and indexing are logical, not byte offsets. The exact index syntax still needs recovery from the original INC.

## Logical grouping

```cvolo
struct Grouped<..N>
{
    public ..N Items;
}
```

Items is a logical namespace of flat fields. Q26–30 approve dot access, synthetic Item0/Item2 names for unnamed entries at original positions, and reject index-based and type-based group selectors. Direct structural requirements do not search arbitrary groups.

## Transforming entry types

```cvolo
struct Partial<..N>
{
    public ..N?;
}
```

The forms ..N[] and ..N? produce arrays and Option elementwise while preserving labels. Nested Option is not implicitly flattened. For example, an absent patch field and an explicit assignment of None are distinct states. This generates declarations, not modified values.

```diagram cvis
diagram "Pack → real fields"
{
    control entries "Entries": list
    {
        itemType = "string";
        maxLength = 5;
        default = ["Count: int", "Enabled: bool"];
    }

    control transform "Expansion": tabs
    {
        default = "plain";
        options = [{ label = "Plain"; value = "plain"; }, { label = "Option"; value = "option"; }, { label = "Array"; value = "array"; }];
    }

    val count = length(entries);

    action addField "Append field" when count < 5
    {
        append entries(concat("Extra", count, ": int"));
    }

    action removeField "Remove last" when count > 0
    {
        remove entries;
    }

    action resetPack "Reset"
    {
        reset entries;
        reset transform;
    }

    column
    {
        gap = 16;

        text "Ordered static entries";

        row
        {
            gap = 8;
            children = count > 0 ? entries.map((entry, index) => {
                kind = "node";
                id = concat("entry-", index);
                title = entry;
                text = concat("#", index);
                tone = "read";
                width = 102;
            }) : [{ kind = "node"; title = "Empty pack"; width = 220; tone = "neutral"; }];
        }

        code
        {
            language = "cvolo";
            code = transform == "plain" ? "struct Data<..N>\n{\n    public ..N;\n}" : transform == "option" ? "struct Partial<..N>\n{\n    public ..N?;\n}" : "struct Columns<..N>\n{\n    public ..N[];\n}";
            highlightLines = [3];
            width = 500;
        }

        text "Effective field types (label preserved)";

        row
        {
            gap = 8;
            children = count > 0 ? entries.map((entry, index) => {
                kind = "node";
                id = concat("field-", index);
                title = concat(entry, transform == "plain" ? "" : transform == "option" ? "?" : "[]");
                text = concat("#", index);
                tone = "owner";
                width = 102;
            }) : [{ kind = "node"; title = "No generated fields"; width = 250; tone = "neutral"; }];
        }

        text "This editor uses unique example labels. It models type formation, not runtime storage or arbitrary syntax parsing.";
    }
}
```

Memory size and placement follow the ordinary layout of the concrete type, not pack order as byte offsets. Initialization, ownership, moves and destruction operate on real fields. See [guarantees and evaluation](06-guarantees.md) for static foreach. The full original Variadic Generics INC is unavailable; the original grammar and exact inference implementation remain verification gates; the author decisions on grouping, defaults and control flow apply.

## Fixed arguments around a pack

In the reconstructed model one pack may occur between fixed parameters. Consider a binding diagram, not a new declaration syntax. When one type is required on each side, the first and last arguments bind to them and the remaining arguments bind to the pack. With two arguments the middle is empty; one argument leaves a required position missing. A label in a fixed position rejects. Pack-containing generic parameter lists have no defaults in 0.0.22; automatic variadic inference is in scope, with exact binding stages still to verify.


```diagram cvis
diagram "Generic argument distribution"
{
    control scenario "Arguments": tabs
    {
        default = "0";
        options = [{ label = "A, B, C, D"; value = "0"; }, { label = "A, D"; value = "1"; }, { label = "A"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Leading fixed"; text = "A"; tone = "read"; width = 540; },
                { kind = "node"; title = "Pack"; text = "B, C"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Trailing fixed"; text = "D"; tone = "read"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Leading fixed"; text = "A"; tone = "read"; width = 540; },
                { kind = "node"; title = "Pack"; text = "Empty"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "Trailing fixed"; text = "D"; tone = "read"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Required positions"; text = "Insufficient arguments"; tone = "error"; width = 540; },
                { kind = "node"; title = "Result"; text = "Cannot invent a missing type"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


## A group is not a nested structure

For Grouped<int, Weight: float, bool>, the actual logical paths are Items.Item0, Items.Weight and Items.Item2. Dot access selects the actual slot. Both group indexing and selection by type are unsupported, even for a unique type.


```diagram cvis
diagram "Logical Items group"
{
    control selection "Access": tabs
    {
        default = "named";
        options = [{ label = "Items.Weight"; value = "named"; }, { label = "Items.Item0"; value = "synthetic"; }, { label = "Items[0]"; value = "index"; }, { label = "By type"; value = "type"; }];
    }

    edges = selection == "named" ? [{ from = "access"; to = "weight"; fromSide = "bottom"; toSide = "top"; }] : selection == "synthetic" ? [{ from = "access"; to = "item0"; fromSide = "bottom"; toSide = "top"; }] : [];

    column
    {
        gap = 24;

        code
        {
            language = "cvolo";
            code = "alias Sample = Grouped<int, Weight: float, bool>;";
            width = 540;
        }

        node access
        {
            title = selection == "named" ? "sample.Items.Weight" : selection == "synthetic" ? "sample.Items.Item0" : selection == "index" ? "sample.Items[0]" : "Type-based selector";
            text = selection == "named" || selection == "synthetic" ? "Exact logical path" : "Unsupported selector";
            tone = selection == "named" || selection == "synthetic" ? "success" : "error";
            width = 300;
        }

        row
        {
            gap = 10;
            children = [
                { kind = "node"; id = "item0"; title = "Items.Item0"; text = "int"; width = 155; tone = selection == "synthetic" ? "owner" : "read"; },
                { kind = "node"; id = "weight"; title = "Items.Weight"; text = "float"; width = 155; tone = selection == "named" ? "owner" : "read"; },
                { kind = "node"; id = "item2"; title = "Items.Item2"; text = "bool"; width = 155; tone = "read"; }
            ];
        }

        text "Three ordinary slots; Items is not a stored object. Synthetic names use original pack positions.";
    }
}
```


Pack length ..N.Length and logical index refer to the type sequence, not byte placement. Even layout optimization that reorders physical fields does not alter pack index. Two access paths to the same slot do not create independent borrow or drop obligations. Reusing an alias does not create a new nominal type; order and observable names survive. Arbitrary implicit body-based shape inference and runtime tuple storage were not selected as the pack model.

Static foreach expands in order with an iteration-local binding; Q96–98 preserve ordinary break, continue, return and defer semantics. Runtime type lists cannot produce packs. Embed, union, reflection and per-entry constraints have their own integration rules, not hidden changes to the original pack semantics.

[Design rationale (RU)](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/02%20-%20Variadic%20Generics.md).

Next: [type composition](03-composition.md).

**Design sources:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md).
