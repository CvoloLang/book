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

Pair<T> Duplicate<T>(T value) where typeof<T>().IsCopyType
{
    return Pair<T>
    {
        First = value,
        Second = value
    };
}
```

Q99 approves typeof<T>().IsCopyType as the canonical compiler property. A satisfied recognized constraint supplies positive Copy evidence; a user bool does not. Copy does not imply bitwise copying, raw serialization, FFI validity or thread safety.

## Logical combinations

```cvolo
where T : IHealth && IPosition
where T : IHealth || IEnergy
where T : (IHealth || IEnergy) && IIdentity
```

AND combines evidence. OR accepts either branch but the body can use only guarantees shared by every valid branch. If only IHealth has Health, IHealth || IEnergy does not permit Health access without additional proof. Matching member names across branches are insufficient: compatible guarantees and unambiguous access evidence are required. Exact grammar and requirement intersection remain open.

```diagram cvis
diagram "Generic body guarantees"
{
    control scenario "Constraint": tabs
    {
        options = [{ label = "AND"; value = "0"; }, { label = "OR"; value = "1"; }];
        default = "0";
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "IPosition"; text = "X, Y"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Available"; text = "Health, X, Y"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "IHealth"; text = "Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "IEnergy"; text = "Energy"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Available"; text = "Neither Health nor Energy is guaranteed"; tone = "error"; width = 540; }
            ]
        );
    }
}
```

## Reusable constraints

```cvolo
alias NetworkData<T> = where
    typeof<T>().IsCopyType && sizeof<T>() <= 1024;

alias NetworkEntity<T> = where
    T : IIdentity && NetworkData<T>;
```

Where templates are candidates: they must transport evidence, not merely a boolean. Ordinary predicates may reject a type but cannot create safety evidence. Thread capabilities and a general concurrency model are deferred.

```cvolo
struct Storage<..N> where ..N : Copyable
{
    public ..N;
}
```

Q102 distinguishes where N : Copyable (scalar) from where ..N : Copyable (every pack entry). Copyable is an illustrative ordinary contract, not the builtin Copy property. Empty packs satisfy universal requirements but not necessarily declaration legality.

## Static loop expansion

```cvolo
foreach (val field in fields)
{
    writer.Write(field.Get(ref value));
}
```

fields is a static descriptor sequence; the semantic domain determines expansion. For Id, Name and Health the model yields three concrete runtime writer.Write calls. Ordinary foreach remains a runtime loop. The compiler does not execute writer effects.

```diagram cvis
diagram "Static loop"
{
    control scenario "Stage": steps
    {
        options = [{ label = "Compilation"; value = "0"; }, { label = "Execution"; value = "1"; }];
        default = "0";
        playback = { interval = 1500; };
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "Fields"; text = "Id · Name · Health"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Expansion"; text = "Three statically selected operations"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Runtime effects"; text = "Not executed yet"; tone = "neutral"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Write #1"; text = "value.Id"; tone = "success"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Write #2"; text = "value.Name"; tone = "success"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Write #3"; text = "value.Health"; tone = "success"; width = 540; }
            ]
        );
    }
}
```

Val is not a phase qualifier. Q95 approves restricted deterministic evaluation, filters and simple reusable helpers; general CTFE remains future scope. Q96–98 approve ordinary foreach, break, continue, return and defer. Exact helper vocabulary and lowering remain gates. No hidden runtime effects during compilation.

### Runtime control in a static expansion

The model places the branch before writing Name, after activating its local defer. Every path preserves ordinary cleanup; the static shape is unchanged.

```diagram cvis
diagram "Static foreach: runtime control flow"
{
    control scenario "Execution": tabs
    {
        default = "0";
        options = [{ label = "Normal"; value = "0"; }, { label = "Continue"; value = "1"; }, { label = "Break"; value = "2"; }, { label = "Return"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "id"; to = "name"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "name"; to = "health"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "id"; to = "d1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "name"; to = "d2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "health"; to = "d3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "id"; to = "name"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "name"; to = "health"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "id"; to = "d1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "name"; to = "d2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "health"; to = "d3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "id"; to = "name"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "id"; to = "d1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "name"; to = "d2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "id"; to = "name"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "id"; to = "d1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "name"; to = "d2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "code"; id = "source"; language = "cvolo"; code = "foreach (val field in fields)\n{\n    // normal\n    writer.Write(field);\n}"; highlightLines = [1, 2, 3]; width = 500; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "id"; title = "Id"; text = "Write"; tone = "success"; width = 140; }, { kind = "node"; id = "name"; title = "Name"; text = "Write"; tone = "success"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Write"; tone = "success"; width = 140; }]; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "d1"; title = "defer Id"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d2"; title = "defer Name"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d3"; title = "defer Health"; text = "✓"; tone = "success"; width = 140; }]; }] :
        scenario == "1" ? [{ kind = "code"; id = "source"; language = "cvolo"; code = "foreach (val field in fields)\n{\n    // continue\n    writer.Write(field);\n}"; highlightLines = [2, 3]; width = 500; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "id"; title = "Id"; text = "Write"; tone = "success"; width = 140; }, { kind = "node"; id = "name"; title = "Name"; text = "continue"; tone = "owner"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Write"; tone = "success"; width = 140; }]; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "d1"; title = "defer Id"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d2"; title = "defer Name"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d3"; title = "defer Health"; text = "✓"; tone = "success"; width = 140; }]; }] :
        scenario == "2" ? [{ kind = "code"; id = "source"; language = "cvolo"; code = "foreach (val field in fields)\n{\n    // break\n    writer.Write(field);\n}"; highlightLines = [2, 3]; width = 500; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "id"; title = "Id"; text = "Write"; tone = "success"; width = 140; }, { kind = "node"; id = "name"; title = "Name"; text = "break"; tone = "owner"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Not entered"; tone = "neutral"; width = 140; }]; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "d1"; title = "defer Id"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d2"; title = "defer Name"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d3"; title = "defer Health"; text = "—"; tone = "neutral"; width = 140; }]; }] :
        [{ kind = "code"; id = "source"; language = "cvolo"; code = "foreach (val field in fields)\n{\n    // return\n    writer.Write(field);\n}"; highlightLines = [2, 3]; width = 500; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "id"; title = "Id"; text = "Write"; tone = "success"; width = 140; }, { kind = "node"; id = "name"; title = "Name"; text = "return"; tone = "owner"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Not entered"; tone = "neutral"; width = 140; }]; }, { kind = "row"; gap = 22; children = [{ kind = "node"; id = "d1"; title = "defer Id"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d2"; title = "defer Name"; text = "✓"; tone = "success"; width = 140; }, { kind = "node"; id = "d3"; title = "defer Health"; text = "—"; tone = "neutral"; width = 140; }]; }]);
    }
}
```

## A reusable constraint as part of a library contract


```cvolo
alias NetworkData<T> = where
    typeof<T>().IsCopyType && sizeof<T>() <= 1024;

alias NetworkEntity<T> = where
    T : IIdentity && NetworkData<T>;

void Process<T>(ref T value) where NetworkEntity<T>
{
    // Access to proven members and operations.
}
```


This complete source fragment adds an application of NetworkEntity<T> to Process. In a valid specialization the body can rely on constituent requirements, not just a true boolean. The grammar is a candidate. The discussed for where form is not adopted; ordinary method-local where is independent.

Universal pack checking means one invalid entry rejects the whole specialization. Repeating a type under different labels does not waive checking, and an empty pack satisfies the predicate only logically: the resulting declaration must still be legal. For IHealth || IEnergy each entry may satisfy its own branch; the whole pack need not choose one common branch.


```diagram cvis
diagram "Checking every entry"
{
    control scenario "Pack": tabs
    {
        default = "0";
        options = [{ label = "All Copy"; value = "0"; }, { label = "One resource"; value = "1"; }, { label = "Empty"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Entries"; text = "X: int · Y: int"; tone = "read"; width = 540; },
                { kind = "node"; title = "Copy evidence"; text = "Both satisfy"; tone = "success"; width = 540; },
                { kind = "node"; title = "Result"; text = "Valid subject to ordinary rules"; tone = "owner"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Entries"; text = "Id: int · Image: owning Texture"; tone = "read"; width = 540; },
                { kind = "node"; title = "Copy evidence"; text = "Image is not copyable"; tone = "error"; width = 540; },
                { kind = "node"; title = "Result"; text = "Specialization rejected"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Entries"; text = "No entries"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "Universal condition"; text = "Satisfied"; tone = "success"; width = 540; },
                { kind = "node"; title = "Declaration"; text = "Effective validity checked separately"; tone = "read"; width = 540; }
            ]
        );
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


```diagram cvis
diagram "Evaluation phases"
{
    control scenario "Value source": tabs
    {
        default = "0";
        options = [{ label = "Known type"; value = "0"; }, { label = "Scalar"; value = "1"; }, { label = "User input"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Input"; text = "Field descriptor, visibility, attribute"; tone = "read"; width = 540; },
                { kind = "node"; title = "Phase"; text = "Static filter (candidate)"; tone = "success"; width = 540; },
                { kind = "node"; title = "Result"; text = "Named pack after permitted conversion"; tone = "owner"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Input"; text = "sizeof<T>() for the active target"; tone = "read"; width = 540; },
                { kind = "node"; title = "Result"; text = "Static number; may materialize as a runtime constant"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Input"; text = "Field name received after launch"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Static alias"; text = "Runtime dependency is invalid"; tone = "error"; width = 540; },
                { kind = "node"; title = "Alternative"; text = "Explicit runtime lookup"; tone = "read"; width = 540; }
            ]
        );
    }
}
```


No hidden runtime effects during compilation. Static foreach expands concrete operations into the ordinary CFG; Q97–98 preserve control flow and P02 cleanup. Full CTFE and AST macros are outside initial scope.

Design rationale: [Capabilities](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/17%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md), [Static Evaluation](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/18%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).

Next: [custom collections](07-collections.md).

**Design sources:** [Compiler Capabilities and Constraint Templates](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compiler%20Capabilities%20and%20Constraint%20Templates.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).

[Author decision record Q81–Q108](https://github.com/IgorShaposhnikov/Cvolo002123/blob/598979c1f6a52e1385f5fd57bac23fcb4b1f3b07/0.0.22/Detailed-Review/AUTHOR-AGREED-Q81-Q108-RU.md).
