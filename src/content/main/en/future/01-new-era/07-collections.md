# 7. Custom Collections and Ownership

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

This is a final-stage 0.0.22 proposal, after the 0.0.21 architecture and before Shared refvar in 0.0.23. User-defined collections should participate in storage and ownership analysis without a prescribed collection implementation.

## Storage is not a live object

```cvolo
[OwningStorage(buffer)]
[StorageExtent(buffer, capacity)]
[ElementState(buffer, IsElementLive)]
public struct List<T>
{
    T* buffer;
    nuint count;
    nuint capacity;
}

public extension List<T>
{
    bool IsElementLive(ref this, nuint index)
    {
        return index < count;
    }
}
```

This is candidate API syntax and a prefix description, **not a complete safe List**. Capacity slots are allocated but only the first count contain live objects. IsElementLive cannot prove its own count <= capacity invariant, allocation ownership, bounds or lifetime. The compiler must verify the contract or account for an explicit trusted unsafe boundary. Attributes do not themselves move or destroy resources.

Try initializing a slot and taking the last element. Capacity is fixed to four; resource identities are symbolic, growth and actual payload are not modeled. Compare Take with Destroy.

```diagram cvis
diagram "Live elements and allocated storage"
{
    control items "Live resources": list
    {
        itemType = "number";
        maxLength = 4;
        default = [1, 2];
    }

    control nextId "Next resource": number
    {
        min = 3;
        max = 999;
        default = 3;
        visibleWhen = false;
    }

    control taken "Transferred": list
    {
        itemType = "number";
        maxLength = 16;
        default = [];
    }

    control destroyed "Destroyed": number
    {
        min = 0;
        max = 999;
        default = 0;
        visibleWhen = false;
    }

    val count = length(items);

    action initialize "Initialize" when (count < 4 && nextId < 999)
    {
        append items(nextId);
        nextId += 1;
    }

    action take "Take last" when (count > 0 && length(taken) < 16)
    {
        append taken(at(items, count - 1));
        remove items;
    }

    action destroy "Destroy last" when (count > 0 && destroyed < 999)
    {
        remove items;
        destroyed += 1;
    }

    action resetValues "Reset model"
    {
        reset items;
        reset nextId;
        reset taken;
        reset destroyed;
    }

    column
    {
        gap = 16;

        row
        {
            gap = 12;
            children = [
                { kind = "metric"; title = "Count / Capacity"; code = concat(count, " / 4"); width = 165; },
                { kind = "metric"; title = "Transferred"; code = formatNumber(length(taken)); width = 150; },
                { kind = "metric"; title = "Destroyed"; code = formatNumber(destroyed); width = 150; }
            ];
        }

        row
        {
            gap = 8;
            children = [0, 1, 2, 3].map(index => {
                kind = "node";
                id = concat("slot-", index);
                title = concat("[", index, "]");
                text = index < count ? concat("R", at(items, index)) : "Vacant";
                tone = index < count ? "owner" : "neutral";
                width = 115;
            });
        }

        text "Transferred resources remain owned by the receiver:";

        column
        {
            gap = 6;
            children = length(taken) == 0 ? [{ kind = "node"; title = "—"; width = 160; tone = "neutral"; }] : [
                { kind = "node"; title = "Last received"; code = concat("R", at(taken, length(taken) - 1)); width = 250; tone = "success"; }
            ];
        }

        text "Take does not increment Destroyed. The allocation remains in both cases. Receiver cleanup is outside this bounded teaching model.";
    }
}
```

Take transfers the object and makes its source unavailable without destroying the transferred resource. Destroy destroys a live object once; replace cleans up the old object and installs the new one in the established order. Borrow does not transfer ownership; relocate preserves unique ownership and invalidates affected references.

## Custom representation
List may use count/capacity; RingBuffer head/count/capacity; ObjectPool a free list or bitmap; Dictionary control tags and key/value places. LinkedList and BTree need multiple regions and owning/non-owning links. Graph/arena may have cyclic non-owning edges with an external owner. These are acceptance targets, not a list of verified implemented collections.

Candidate method attributes: ElementInitialize, ElementTake, ElementDestroy, ElementReplace, ElementBorrow, OwnershipTransfer. They describe effects to be checked, not replacement assignment operations. Success and failure can have different effects; returned references require proven origin and lifetime.

## The cost of safety
Ordinary unannotated types retain existing rules. Proven facts need no unnecessary runtime checks. A permitted uncertain operation needs a sufficient check before the unsafe action; safe code is rejected if neither proof nor supported checking is sufficient. Partially available owners carry necessary liveness and cleanup facts across supported boundaries. No compulsory bitmap, GC, global registry or per-slot object. This is not a promise of zero overhead for every operation.

Public attributes, argument roles, proof limits, ABI and conditional effects require approval; do not treat them as ready SDK APIs. Shared refvar belongs to a separate later release.

## Liveness, availability and proof

Allocation, slot, live object and resource are different things. Even if zero-sized elements have the same address their logical slots may differ. IsElementLive returns a boolean for liveness in its valid query domain. MaybeLive is uncertainty in compiler knowledge, not a mandatory third runtime state. False for an index outside capacity does not prove a vacant valid slot exists there.

| Fact | What it does not prove by itself |
| --- | --- |
| Allocated memory | An object is initialized |
| Live object | Reading through a particular pointer is legal |
| Equal address | Two places have identical logical identity |
| Known owner | No overlapping borrow exists |
| Declared predicate | Its assertion is correct |

Safe access needs relevant bounds, alignment, provenance, allocation lifetime and capability. Known invalid operations are compile-time errors; sufficient dynamic checking is a retained design direction, with exact supported proof/check policy deferred by Q108. If no sufficient check or proof exists, safe code is rejected. Verified contracts and trusted unsafe assumptions are distinct.


```diagram cvis
diagram "Slot access"
{
    control scenario "Known facts": tabs
    {
        default = "0";
        options = [{ label = "Proven"; value = "0"; }, { label = "Dynamic index"; value = "1"; }, { label = "Known vacant"; value = "2"; }, { label = "Unproven"; value = "3"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Operation"; text = "Live slot, bounds and borrow established"; tone = "read"; width = 540; },
                { kind = "node"; title = "Result"; text = "Allowed; redundant check unnecessary"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Operation"; text = "Sufficient supported check exists"; tone = "read"; width = 540; },
                { kind = "node"; title = "Result"; text = "Check before access; failure follows panic policy"; tone = "owner"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; title = "Operation"; text = "Read a moved-out object"; tone = "error"; width = 540; },
                { kind = "node"; title = "Result"; text = "Compile-time error"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Operation"; text = "Unknown provenance or overlap"; tone = "error"; width = 540; },
                { kind = "node"; title = "Result"; text = "Reject safe code without sufficient checking"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


### Inferred and declared liveness

Q104–106 prioritize inference and verified optional contracts. This model does not settle the deferred proof/check or unsafe trust policy (Q108).

```diagram cvis
diagram "Custom liveness predicate is not an assertion"
{
    control scenario "Case": tabs
    {
        default = "0";
        options = [{ label = "Inferred"; value = "0"; }, { label = "Declared"; value = "1"; }, { label = "False claim"; value = "2"; }, { label = "Out of bounds"; value = "3"; }, { label = "Mutation"; value = "4"; }];
    }

    edges = (scenario == "0" ? [{ from = "index"; to = "s1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "s1"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "index"; to = "s1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "s1"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "index"; to = "s4"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "s4"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "3" ? [{ from = "index"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "index"; to = "s1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "s1"; to = "proof"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "3"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "1"; tone = "read"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Proven liveness"; text = "Inferred from code"; tone = "success"; width = 500; }] :
        scenario == "1" ? [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "3"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "1"; tone = "read"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Proven liveness"; text = "Verified predicate"; tone = "success"; width = 500; }] :
        scenario == "2" ? [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "3"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "4"; tone = "read"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Rejected"; text = "true ≠ Live"; tone = "error"; width = 500; }] :
        scenario == "3" ? [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "3"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "6"; tone = "error"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Rejected"; text = "No valid slot"; tone = "error"; width = 500; }] :
        [{ kind = "row"; gap = 15; children = [{ kind = "node"; id = "count"; title = "count"; text = "2"; tone = "owner"; width = 160; }, { kind = "node"; id = "cap"; title = "capacity"; text = "6"; tone = "read"; width = 160; }, { kind = "node"; id = "index"; title = "index"; text = "1"; tone = "read"; width = 160; }]; }, { kind = "row"; gap = 8; children = [{ kind = "node"; id = "s0"; title = "[0]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s1"; title = "[1]"; text = "Live"; tone = "success"; width = 76; }, { kind = "node"; id = "s2"; title = "[2]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s3"; title = "[3]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s4"; title = "[4]"; text = "Empty"; tone = "neutral"; width = 76; }, { kind = "node"; id = "s5"; title = "[5]"; text = "Empty"; tone = "neutral"; width = 76; }]; }, { kind = "node"; id = "proof"; title = "Revalidate proof"; text = "Dependent facts invalidated"; tone = "owner"; width = 500; }]);
    }
}
```

## Success and failure have different effects

Some on extraction transfers an object from a valid live slot without destroying the transferred resource. None when no extraction occurred must not inherit successful Take effects. If an argument was consumed on both paths, failure does not automatically restore it. Ok/Err similarly require the actual described effects. Exact outcome clauses for annotations remain open.


```diagram cvis
diagram "Conditional Take"
{
    control scenario "Outcome": tabs
    {
        default = "0";
        options = [{ label = "Some"; value = "0"; }, { label = "None"; value = "1"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Before"; text = "Slot holds resource R"; tone = "owner"; width = 540; },
                { kind = "node"; title = "After"; text = "Slot unavailable; result owns R"; tone = "success"; width = 540; },
                { kind = "node"; title = "Destruction"; text = "Result owner is responsible for R"; tone = "read"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Before"; text = "No object to extract"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "After"; text = "No successful transfer occurred"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "Arguments"; text = "Consumption common to both outcomes remains"; tone = "read"; width = 540; }
            ]
        );
    }
}
```


Q107 recommendation (not approved): temporary invariant violations during internal mutation would require tracking actual lifetime transitions and restoring the invariant at required observation boundaries. A callback or destructor must not observe count claiming a live object that has already moved. Changing a counter or tag does not itself create or restore an object. No new panic-unwinding policy is introduced.

## Different containers, shared operation semantics

| Representation | What the future model should express |
| --- | --- |
| Fixed array | Partial move across supported boundaries, live-only cleanup |
| HeapArray | Allocator instance, live slots, logical ZST identity |
| List | Live prefix, shift, grow, replace without mandatory bitmap |
| RingBuffer | Wraparound, empty/full, transfer of live elements |
| ObjectPool | Independent release/reuse, stale handles |
| Dictionary | Tags, tombstones, key/value, rehash and error cleanup |
| LinkedList | Owning chain, non-owning back links, detach/splice |
| BTree | Transfer of median and child owners in split/merge, partial cleanup |
| Graph/arena | External owner and non-owning cycles without automatic GC |

The ObjectPool figure uses a conceptual occupied/vacant state only for illustration: the API may use a free list or another representation. Releasing a slot does not free the entire allocation. An old handle does not automatically access a new object in the same slot; the actual generation policy is container-specific.


```diagram cvis
diagram "Reusing a slot"
{
    control scenario "State": tabs
    {
        default = "0";
        options = [{ label = "Before release"; value = "0"; }, { label = "Release"; value = "1"; }, { label = "Reuse"; value = "2"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "Slot 1"; text = "Live object A"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Handle"; text = "Refers to A under valid conditions"; tone = "read"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Slot 1"; text = "Vacant; A destroyed under release contract"; tone = "neutral"; width = 540; },
                { kind = "node"; title = "Handle"; text = "No longer grants access to A"; tone = "error"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Slot 1"; text = "New object B"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Old handle"; text = "Index alone cannot authorize access to B"; tone = "error"; width = 540; }
            ]
        );
    }
}
```


These containers are acceptance targets, not ready implementations. Type attributes bind region and predicate declarations; method attributes describe actual effects. A region effect may conservatively be a may-effect, not proof of exactly one changed element. Place selection, purity, lifetime, trust, conditional effects and package ABI need their own rules. Necessary liveness facts and cleanup obligations travel with partially available owners only across supported boundaries.

Measure actual allocations, checks, metadata and operation costs. A proven prefix needs no extra bitmap, but this is not zero overhead for every dynamic access. See the [practical RingBuffer model](../02-practical-new-era/07-ring-buffer.md).

Next: [inspecting the effective type](08-tooling.md).

**Design sources:** [Extensible Storage and Ownership Contracts](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Extensible%20Storage%20and%20Ownership%20Contracts.md).
