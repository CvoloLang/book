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


```diagram cvis
diagram "Three Timeout states"
{
    control update "Update": tabs
    {
        default = "keep";
        options = [{ label = "Keep"; value = "keep"; }, { label = "Clear"; value = "clear"; }, { label = "Set"; value = "set"; }];
    }

    control timeout "Timeout": number
    {
        min = 0;
        max = 120;
        default = 60;
    }

    control present "Old value present": toggle
    {
        default = true;
    }

    control replacement "New value": number
    {
        min = 0;
        max = 120;
        default = 30;
        visibleWhen = update == "set";
    }

    action applyPatch "Apply"
    {
        timeout = update == "set" ? replacement : timeout;
        present = update == "keep" ? present : update == "set";
    }

    action resetPatch "Reset"
    {
        reset timeout;
        reset present;
        reset update;
        reset replacement;
    }

    column
    {
        gap = 14;

        row
        {
            gap = 16;
            children = [
                { kind = "node"; id = "current"; title = "Settings.Timeout"; text = present ? concat("Some(", timeout, ")") : "None"; width = 240; tone = "owner"; },
                { kind = "node"; id = "outer"; title = "Outer Option"; text = update == "keep" ? "None" : "Some"; width = 240; tone = "read"; }
            ];
        }

        node inner
        {
            title = "Inner Option";
            text = update == "keep" ? "Absent" : update == "clear" ? "None" : concat("Some(", replacement, ")");
            tone = update == "keep" ? "neutral" : "read";
            width = 240;
        }

        node result
        {
            title = "Result if applied";
            text = update == "keep" ? (present ? concat("Some(", timeout, ")") : "None") : update == "clear" ? "None" : concat("Some(", replacement, ")");
            width = 300;
            tone = "success";
        }
    }

    outer.bottom -> inner.top;
    inner.bottom -> result.top;
    current.bottom -> result.left;

}
```

Some/None in the figure is semantic notation, not newly approved nested-initializer syntax. Applying concrete changes, failure ordering, invariants and ownership are separate. A RequireConstructor type cannot be automatically constructed through projection, and a resource cannot be duplicated by an update. This illustrates why transforming types differs from transforming values.

See [packs](../01-new-era/02-packs.md).

**Related INCs:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [RequireConstructor Attribute](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20RequireConstructor%20Attribute.md).
