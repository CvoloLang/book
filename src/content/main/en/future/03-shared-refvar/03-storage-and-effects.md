# 3. Containers, Effects and Identity

> **Future concept (0.0.23, REVIEW v5.2).** This is target semantics, not existing compiler behavior. Shared is not activated in INC 11 or New Era 0.0.22. Examples are prospective; figures are teaching models, not Cvolo execution.

## Owned arrays and borrowed views

The same T[] spelling or physical pointer/length layout does not establish the same ownership. Role follows the operation that produces the value.

| Value | Obligation |
| --- | --- |
| heap T[n], owning descriptor | One owner of allocation and owned elements; move transfers responsibility |
| Local T[n] | Owns inline elements, not separate heap allocation |
| View/slice/subslice | Borrows backing and range, never frees backing |
| Wrapper with owned array | Carries actual owner obligation |
| Wrapper with borrowed view | Carries dependency, not ownership |
| Unknown FFI descriptor | Do not guess role or promise safe retention without a contract |

This is a target distinction, not new array syntax or a mandatory runtime tag. If roles cannot be reliably distinguished, ambiguous operations remain unsupported pending an explicit API contract.

## Why a function may run while a borrow survives

Reachability and actual effects matter, not function names. ReadPosition may leave Health untouched; UpdatePhysics may modify Position/Velocity without invalidating Health. Reserve may destroy old backing; a callback may retain a reference beyond the call. An opaque implementation cannot be assumed effect-free for reachable storage. When an isolated local is provably unreachable, a missing summary does not by itself invalidate that local.


```diagram cvis
diagram "What the called function does"
{
    control scenario "Call": tabs
    {
        default = "0";
        options = [{ label = "UpdatePhysics"; value = "0"; }, { label = "Reserve"; value = "1"; }, { label = "Opaque call"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "call"; to = "position"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "call"; to = "velocity"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "borrow"; to = "health"; fromSide = "top"; toSide = "bottom"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "call"; to = "old"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "call"; to = "new"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "borrow"; to = "old"; fromSide = "top"; toSide = "bottom"; mode = "rounded"; }] :
        [{ from = "call"; to = "reachable"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "borrow"; to = "reachable"; fromSide = "top"; toSide = "bottom"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "call"; title = "UpdatePhysics"; text = "Verified effects"; tone = "owner"; width = 260; }, { kind = "row"; gap = 20; children = [{ kind = "node"; id = "position"; title = "Position"; text = "Stable write"; tone = "write"; width = 140; }, { kind = "node"; id = "velocity"; title = "Velocity"; text = "Stable write"; tone = "write"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Live; preserved"; tone = "success"; width = 140; }]; }, { kind = "node"; id = "borrow"; title = "hp"; text = "Later use permitted if other proofs hold"; tone = "success"; width = 460; }] :
        scenario == "1" ? [{ kind = "node"; id = "call"; title = "Reserve"; text = "May reallocate"; tone = "error"; width = 260; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "old"; title = "Backing S1"; text = "May end"; tone = "error"; width = 210; }, { kind = "node"; id = "new"; title = "Backing S2"; text = "Possible new backing"; tone = "owner"; width = 210; }]; }, { kind = "node"; id = "borrow"; title = "element"; text = "Later use rejected without proof of preservation"; tone = "error"; width = 470; }] :
        [{ kind = "node"; id = "call"; title = "Unknown effects"; text = "Not an empty summary"; tone = "error"; width = 300; }, { kind = "row"; gap = 30; children = [{ kind = "node"; id = "reachable"; title = "Reachable backing"; text = "Cannot assume preserved"; tone = "error"; width = 230; }, { kind = "node"; id = "isolated"; title = "Isolated local"; text = "Proved unreachable"; tone = "success"; width = 230; }]; }, { kind = "node"; id = "borrow"; title = "Later use"; text = "Reject reachable dependency without sufficient guarantees"; tone = "error"; width = 470; }]);
    }
}
```


Effects include read, write, invalidation, owner transfer, borrow retention/return, escape, callbacks and threads. Some/None and normal/error exits need conditional effects. If a reference may point to x or y, destructive replacement potentially affects both; one cannot establish x survives by conveniently choosing y. An ordinary scalar write through such a path need not destroy either resource. Verified .cvlib summaries must bind to the actual implementation/ABI, not merely exist in a file; otherwise they are opaque. Native/unsafe promises remain trusted boundaries.

## Gameplay entity identity

In ECS it matters whether memory is valid and whether the slot still contains the same entity.


```diagram cvis
diagram "Swap-remove and identity"
{
    control scenario "Scenario": tabs
    {
        default = "0";
        options = [{ label = "Storage invalidated"; value = "0"; }, { label = "Slot stays live"; value = "1"; }, { label = "Generation handle"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "before"; to = "old"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "old"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "before"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "original"; to = "slot"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "slot"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "handle"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "slot"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "before"; title = "refvar"; text = "S1 · epoch 1"; tone = "read"; width = 250; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "old"; title = "Slot S1"; text = "Entity 42 · Invalid"; tone = "error"; width = 210; }, { kind = "node"; id = "new"; title = "Slot S2"; text = "Entity 77 · Live"; tone = "owner"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Rejected"; text = "Old storage epoch expired"; tone = "error"; width = 420; }] :
        scenario == "1" ? [{ kind = "node"; id = "before"; title = "refvar"; text = "S1 · epoch 1"; tone = "read"; width = 250; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "original"; title = "Before"; text = "Entity 42"; tone = "neutral"; width = 210; }, { kind = "node"; id = "slot"; title = "After"; text = "Entity 77 · S1"; tone = "owner"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Different entity"; text = "Only if resource and borrow epoch remain valid"; tone = "success"; width = 480; }] :
        [{ kind = "node"; id = "handle"; title = "Handle"; text = "Index 0 · generation 1"; tone = "read"; width = 280; }, { kind = "node"; id = "slot"; title = "Slot 0"; text = "Entity 77 · generation 2"; tone = "owner"; width = 280; }, { kind = "node"; id = "result"; title = "None / Error"; text = "Library identity check fails"; tone = "error"; width = 420; }]);
    }
}
```


Not every EntityId change is a UAF; a container may separately invalidate its borrowing epoch. Generational handles are a library contract, not a hidden wrapper around every refvar. This chapter does not introduce runtime ECS.

## Resource replacement

v5.2 proposes an observable order: evaluate destination and RHS once in existing evaluation order, prepare the new payload, then destroy the old resource and commit the new owner. RHS failure before destructive replacement must not destroy the old destination merely because assignment was attempted. During Replacing, callbacks cannot read the old payload absent a separate verified contract. Abnormal destructor exits require a defined recovery policy; such safe/unbound replacements are unsupported until then. Swap is a different operation, exchanging owners without destroying both values.

The target must be reconciled with actual lowering and catch/defer/abort policy before activation. Automatic unwinding is not assumed.

[Source INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
