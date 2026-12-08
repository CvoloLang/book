# 4. safe, unbound and Shared Boundaries

> **Future concept (0.0.23, REVIEW v5.2).** This is target semantics, not existing compiler behavior. Shared is not activated in INC 11 or New Era 0.0.22. Examples are prospective; figures are teaching models, not Cvolo execution.

## Three privileges, not a safety off-switch

In REVIEW v5.2 unbound is a limited construction and rewiring tier. It does not waive ownership, lifetime, bounds, initialization-at-use, visibility, effects or thread authorization.

| Privilege | Change |
| --- | --- |
| U1 | Suppress optional project Exclusive/XOR diagnostic |
| U2 | Rewire ref/refvar fields beyond the safe singleton policy, with mandatory proof for every possible target |
| U3 | Temporarily defer required reference-field initialization to construct cycles |

An ordinary write to an already initialized reference field with a proved singleton target and valid lifetime should be legal in safe. U2 retains all may-target analysis; unbound does not make unknown effects known. U3 permits temporary internal state only, not reading, returning or exposing it to an opaque callback before valid initialization.


```diagram cvis
diagram "Deferred initialization"
{
    control scenario "Path": tabs
    {
        default = "0";
        options = [{ label = "Both branches"; value = "0"; }, { label = "Only if"; value = "1"; }, { label = "Option.None"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "start"; to = "yes"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "start"; to = "no"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "yes"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "no"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "join"; to = "publish"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "start"; to = "yes"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "start"; to = "no"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "yes"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "no"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "join"; to = "publish"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "start"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "join"; to = "publish"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "start"; title = "unbound"; text = "Required edge uninitialized"; tone = "neutral"; width = 330; }, { kind = "row"; gap = 64; children = [{ kind = "node"; id = "yes"; title = "if"; text = "InitRef"; tone = "write"; width = 190; }, { kind = "node"; id = "no"; title = "else"; text = "InitRef"; tone = "write"; width = 190; }]; }, { kind = "node"; id = "join"; title = "Join"; text = "InitRef"; tone = "success"; width = 220; }, { kind = "node"; id = "publish"; title = "Read / publication"; text = "Other mandatory proofs still required"; tone = "success"; width = 450; }] :
        scenario == "1" ? [{ kind = "node"; id = "start"; title = "unbound"; text = "Required edge uninitialized"; tone = "neutral"; width = 330; }, { kind = "row"; gap = 64; children = [{ kind = "node"; id = "yes"; title = "if"; text = "InitRef"; tone = "write"; width = 190; }, { kind = "node"; id = "no"; title = "else"; text = "UninitRef"; tone = "error"; width = 190; }]; }, { kind = "node"; id = "join"; title = "Join"; text = "MaybeInitRef"; tone = "error"; width = 220; }, { kind = "node"; id = "publish"; title = "Read / publication rejected"; text = "One reachable path lacks initialization"; tone = "error"; width = 450; }] :
        [{ kind = "node"; id = "start"; title = "Option<ref Node>"; text = "None"; tone = "read"; width = 330; }, { kind = "node"; id = "join"; title = "Initialized optional value"; text = "Live"; tone = "success"; width = 330; }, { kind = "node"; id = "publish"; title = "Ordinary valid absence"; text = "Not an uninitialized nonnullable ref"; tone = "success"; width = 450; }]);
    }
}
```


An internal sentinel is not a legal user-visible null for nonnullable ref. Even discarding a dead incomplete temporary requires proved cleanup that does not read missing fields. Moving code into unbound does not fix lifetime failures. Unsafe is a separate trusted boundary, not a synonym for unbound.

## Project policy after the release gate

```xml
<Project Sdk="Cvolo.Sdk">
  <PropertyGroup>
    <RefvarAliasing>Exclusive</RefvarAliasing>
  </PropertyGroup>
</Project>
```

After B8 the proposal defaults to Shared and allows opt-in Exclusive with **errors**, not warnings. Before B8 preserve existing behavior. Exclusive is not a noalias promise, ABI change or additional access grant. CVL1012 is intended to narrow to structural policy; CVL1008 cannot simply be disabled before proven lifetime and owning-root transfer. A real safety failure must not suggest using unbound.

## Threads do not follow from Shared

Ordinary sequential overlapping borrows do not authorize concurrent reads/writes. Unverified spawn or native callbacks retaining borrows are rejected in safe/unbound. Only explicitly verified limited owner-transfer or scoped-worker APIs may be accepted with join on all exits and excluded conflicts. Until such APIs exist the supported subset may be empty. A mutex cannot protect against a separate writer bypassing its guard; atomics need separate verified semantics. Public concurrency design is deferred.

## When this becomes available

v5.2 defines gates B0–B8. Scalar overlap is an experimental stage, not permission for all graphs. Broad Shared requires verification of per-owner cleanup, CFG retention, arrays/views, backing epochs, effects, .cvlib, actual native boundaries, diagnostics and optimization. Executable positive/negative cases and -O0/-O3 comparisons are release evidence. Support is claimed only for a verified subset.

Shared remains REVIEW, not FROZEN. This chapter preserves user-facing intent for later INC work, not evidence of current compiler soundness.

[Source INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
