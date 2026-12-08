# 8. A Generic Field-Writing Algorithm

> **Future concept (0.0.22).** This is a design scenario, not a working program. Syntax from design INCs and new educational combinations are prospective; figures model semantics rather than execute the compiler.

When the type is known at compile time, runtime metadata traversal is not always necessary. An ordinary field-writing algorithm can specialize for concrete types.


```cvolo
// Prospective descriptor API:
void WriteFields<T>(ref T value, refvar Writer writer)
{
    val fields = typeof<T>().Fields;

    foreach (val field in fields)
    {
        writer.Write(field.Get(ref value));
    }
}
```

This example comes from Compile-time Reflection Core. Writer is an illustrative library type, and Get is a candidate operation signature; ordinary static val/foreach semantics are approved. A descriptor sequence is not a named type pack: it must preserve actual field identity and access. For Player with accessible Id, Name and Health, the expansion model produces Write calls for each field in a defined static order.


```diagram cvis
diagram "From descriptor to call"
{
    control stage "Stage": steps
    {
        default = 0;
        options = [{ label = "Compilation"; value = 0; }, { label = "Write Id"; value = 1; }, { label = "Write Name"; value = 2; }, { label = "Write Health"; value = 3; }];
    }

    column
    {
        gap = 14;

        code
        {
            language = "cvolo";
            code = "writer.Write(value.Id);\nwriter.Write(value.Name);\nwriter.Write(value.Health);";
            highlightLines = stage == 0 ? [] : [stage];
            width = 540;
        }

        row
        {
            gap = 8;
            children = ["Id", "Name", "Health"].map((field, index) => {
                kind = "node";
                id = concat("call-", index);
                title = field;
                text = stage > index ? "Written" : "Pending";
                tone = stage > index ? "success" : "read";
                width = 150;
            });
        }

        node
        {
            title = "Writer";
            text = stage == 0 ? "No runtime effects" : stage == 1 ? "Id" : stage == 2 ? "Id · Name" : "Id · Name · Health";
            tone = stage == 0 ? "neutral" : "owner";
            width = 500;
        }
    }
}
```

The compiler does not write data during static expansion. Get does not imply a hidden resource copy: access must honor Copy/Move, receiver, borrow and lifetime rules. Inaccessible fields or missing legal Write overloads cannot be bypassed with runtime strings. Q95–98 approve restricted static evaluation, ordinary bindings and control flow including defer; exact operation signatures and implementation remain gates.

This is not a complete universal serializer. Order and format, writer failures, schema versions, input security and explicit selection of serialized fields remain library responsibilities. Runtime reflection serves different tasks, such as an inspector receiving a field name after launch.

See [reflection](../01-new-era/05-reflection.md) and [static evaluation](../01-new-era/06-guarantees.md).

**Related INCs:** [Compile-time Reflection Core](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Reflection%20Core.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md) · [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Runtime Reflection](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Runtime%20Reflection.md).
