# 2. Ownership, Lifetime and Object Graphs

> **Future concept (0.0.23, REVIEW v5.2).** This is target semantics, not existing compiler behavior. Shared is not activated in INC 11 or New Era 0.0.22. Examples are prospective; figures are teaching models, not Cvolo execution.

## A reference does not own a resource

One live move-only resource has one responsibility for destruction. A copied ref, struct field, Option or union does not acquire that responsibility just by containing an address. Every retained borrow preserves origin and lifetime obligations.

Consider the v5.2 timeline: owner x lives from t0 to t9; r is created at t1; a copy of r is stored in holder.edge at t2; the last local use of r is t3, but holder.edge remains usable until t7. The owner cannot die before the last legal use of the retained borrow.


```diagram cvis
diagram "Last use belongs to the value"
{
    control dropAt "Owner drop time": tabs
    {
        default = 9;
        options = [{ label = "t9"; value = 9; }, { label = "t4"; value = 4; }];
    }

    canvas(width: 560, height: 250)
    {
        text(x: 8, y: 5)
        {
            text = "Time →";
        }

        node ownerStart "x"(x: 20, y: 40, width: 70, height: 44)
        {
            text = "t0";
            tone = "owner";
        }

        node ownerEnd "Drop"(x: dropAt == 9 ? 460 : 215, y: 40, width: 85, height: 44)
        {
            text = concat("t", dropAt);
            tone = dropAt == 9 ? "success" : "error";
        }

        node localStart "r"(x: 70, y: 110, width: 70, height: 44)
        {
            text = "t1";
            tone = "read";
        }

        node localEnd "Last r"(x: 165, y: 110, width: 85, height: 44)
        {
            text = "t3";
            tone = "read";
        }

        node retainedStart "holder.edge"(x: 120, y: 185, width: 120, height: 44)
        {
            text = "t2";
            tone = "read";
        }

        node retainedEnd "Last edge"(x: 365, y: 185, width: 105, height: 44)
        {
            text = "t7";
            tone = dropAt == 9 ? "success" : "error";
        }
    }

    ownerStart.right -> ownerEnd.left { mode = "straight"; tone = "owner"; }
    localStart.right -> localEnd.left { mode = "straight"; tone = "read"; }
    retainedStart.right -> retainedEnd.left { mode = "straight"; tone = dropAt == 9 ? "read" : "error"; }
    localStart.bottom -> retainedStart.top { mode = "straight"; tone = "read"; }
}
```


Dependencies survive generic wrappers, Option, unions, captures, callbacks and returns. A function may return a borrow from a valid input or longer-lived backing with proved origin and lifetime. Returning a reference to local stack or locally owned heap storage does not itself transfer ownership.

## Cyclic borrows and one owner

The source INC shows RingOwner owning a node pool. Next/Prev are non-owning edges; a borrow cycle is not an ownership cycle.


```diagram cvis
diagram "Owning graph root"
{
    control scenario "Action": tabs
    {
        default = "0";
        options = [{ label = "Live graph"; value = "0"; }, { label = "Move root"; value = "1"; }, { label = "Return ref"; value = "2"; }, { label = "Drop with borrow"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "root"; to = "pool"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "n1"; to = "n2"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n2"; to = "n3"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n3"; to = "n1"; fromSide = "bottom"; toSide = "bottom"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "root"; to = "pool"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "n1"; to = "n2"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n2"; to = "n3"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n3"; to = "n1"; fromSide = "bottom"; toSide = "bottom"; mode = "rounded"; }, { from = "previous"; to = "root"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "root"; to = "pool"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "n1"; to = "n2"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n2"; to = "n3"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n3"; to = "n1"; fromSide = "bottom"; toSide = "bottom"; mode = "rounded"; }, { from = "n2"; to = "external"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "root"; to = "pool"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "n1"; to = "n2"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n2"; to = "n3"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n3"; to = "n1"; fromSide = "bottom"; toSide = "bottom"; mode = "rounded"; }, { from = "n2"; to = "external"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "root"; title = "RingOwner"; text = "Owns pool"; tone = "owner"; width = 270; }, { kind = "node"; id = "pool"; title = "Pool"; text = "One actual backing"; tone = "owner"; width = 230; }, { kind = "row"; gap = 36; children = [{ kind = "node"; id = "n1"; title = "Node 1"; text = "Next → 2"; tone = "read"; width = 125; }, { kind = "node"; id = "n2"; title = "Node 2"; text = "Next → 3"; tone = "read"; width = 125; }, { kind = "node"; id = "n3"; title = "Node 3"; text = "Next → 1"; tone = "read"; width = 125; }]; }, { kind = "node"; id = "result"; title = "Live graph"; text = "Non-owning cycle; one owner"; tone = "success"; width = 480; }] :
        scenario == "1" ? [{ kind = "node"; id = "previous"; title = "Old root"; text = "Moved"; tone = "neutral"; width = 220; }, { kind = "node"; id = "root"; title = "New owner"; text = "Moved ownership; stable backing"; tone = "owner"; width = 270; }, { kind = "node"; id = "pool"; title = "Pool"; text = "One actual backing"; tone = "owner"; width = 230; }, { kind = "row"; gap = 36; children = [{ kind = "node"; id = "n1"; title = "Node 1"; text = "Next → 2"; tone = "read"; width = 125; }, { kind = "node"; id = "n2"; title = "Node 2"; text = "Next → 3"; tone = "read"; width = 125; }, { kind = "node"; id = "n3"; title = "Node 3"; text = "Next → 1"; tone = "read"; width = 125; }]; }, { kind = "node"; id = "result"; title = "Conditional move"; text = "Only if all dependencies remain valid"; tone = "success"; width = 480; }] :
        scenario == "2" ? [{ kind = "node"; id = "root"; title = "RingOwner"; text = "Owns pool"; tone = "owner"; width = 270; }, { kind = "node"; id = "pool"; title = "Pool"; text = "One actual backing"; tone = "owner"; width = 230; }, { kind = "row"; gap = 36; children = [{ kind = "node"; id = "n1"; title = "Node 1"; text = "Next → 2"; tone = "read"; width = 125; }, { kind = "node"; id = "n2"; title = "Node 2"; text = "Next → 3"; tone = "read"; width = 125; }, { kind = "node"; id = "n3"; title = "Node 3"; text = "Next → 1"; tone = "read"; width = 125; }]; }, { kind = "node"; id = "external"; title = "Option<ref Node>"; text = "Borrow only; no owner transfer"; tone = "error"; width = 320; }, { kind = "node"; id = "result"; title = "Return rejected"; text = "Local backing cannot escape as a borrow"; tone = "error"; width = 480; }] :
        [{ kind = "node"; id = "root"; title = "RingOwner"; text = "Owns pool"; tone = "owner"; width = 270; }, { kind = "node"; id = "pool"; title = "Pool"; text = "One actual backing"; tone = "owner"; width = 230; }, { kind = "row"; gap = 36; children = [{ kind = "node"; id = "n1"; title = "Node 1"; text = "Next → 2"; tone = "read"; width = 125; }, { kind = "node"; id = "n2"; title = "Node 2"; text = "Next → 3"; tone = "read"; width = 125; }, { kind = "node"; id = "n3"; title = "Node 3"; text = "Next → 1"; tone = "read"; width = 125; }]; }, { kind = "node"; id = "external"; title = "External borrow"; text = "Later use requires backing"; tone = "error"; width = 320; }, { kind = "node"; id = "result"; title = "Drop rejected"; text = "External dependency still usable"; tone = "error"; width = 480; }]);
    }
}
```


Returning an owning root may transfer actual obligations and verified internal edges; returning only a borrowed Node cannot. Graph teardown requires external dependencies to end; internal edges may expire collectively only with verified destruction order. This is not GC. On None and early-return paths unrelated local allocations are cleaned up according to their actual owner states, not exempted due to unbound or return type.

## Does moving the owner always change the address?

No. Moving an owning heap descriptor may leave the allocation stable if the new owner covers all retained lifetimes. Moving inline storage can invalidate an old address of a child field. Replacing a nested resource may invalidate its borrows even if the outer slot stays. Freeing and allocating at the same address creates a new storage epoch.

[Source INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
