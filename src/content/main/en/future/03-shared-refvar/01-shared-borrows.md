# 1. Shared refvar: Multiple Borrows of One Place

> **Future concept (0.0.23, REVIEW v5.2).** This is target semantics, not existing compiler behavior. Shared is not activated in INC 11 or New Era 0.0.22. Examples are prospective; figures are teaching models, not Cvolo execution.

In sequential code several parts of an algorithm may access the same object. Shared aims not to reject writable overlap alone when all mandatory safety premises are established.


```cvolo
var health = 100;
refvar first = ref health;
refvar second = ref health;
ref reader = ref health;
first -= 20;
second += 5;
// ACCEPT: health == 85; reader observes latest value.
```

After both operations health is 85. reader observes the current value, not a snapshot: ref means read-only access through that path, not global immutability.


```diagram cvis
diagram "Three borrows, one value"
{
    control health "Health": number
    {
        default = 100;
        min = -1000;
        max = 1000;
        visibleWhen = false;
    }

    action firstWrite "first -= 20" when health >= -980
    {
        health -= 20;
    }

    action secondWrite "second += 5" when health <= 995
    {
        health += 5;
    }

    action resetValue "Reset"
    {
        reset health;
    }

    column
    {
        gap = 36;

        row
        {
            gap = 12;
            children = [
                { kind = "node"; id = "first"; title = "first"; text = "refvar"; tone = "write"; width = 155; action = "firstWrite"; },
                { kind = "node"; id = "second"; title = "second"; text = "refvar"; tone = "write"; width = 155; action = "secondWrite"; },
                { kind = "node"; id = "reader"; title = "reader"; text = "ref"; tone = "read"; width = 155; }
            ];
        }

        node place
        {
            title = "health";
            code = formatNumber(health);
            text = "One live place; one value";
            tone = "owner";
            width = 270;
        }

        metric
        {
            title = "Value observed through reader";
            code = formatNumber(health);
            width = 270;
        }

        text "Both writable paths update the same value. The reader cannot write. Sequential model only.";
    }

    first.bottom -> place.top { tone = "write"; }
    second.bottom -> place.top { tone = "write"; }
    reader.bottom -> place.top { tone = "read"; }
}
```

This is ordinary value mutation, not ownership transfer. Writing through reader remains invalid. Shared does not authorize releasing a resource through arbitrary borrows.


```cvolo
var int[] numbers = heap int[5];
refvar a = ref numbers[0];
refvar b = ref numbers[0];
a = 1;
b = 2;
// ACCEPT only while backing remains live, in bounds and properly owned.
```

Equal indices alone do not invalidate sequential writes. Both accesses must still be in bounds, target a live initialized payload, have the required capability and valid backing. Unknown index equality does not establish disjointness.

## Shared access is not invalidation


```cvolo
refvar hp = ref world.Player.Health;
world.UpdatePhysics();      // ACCEPT if verified not to invalidate the dependent storage/resource.
hp -= 10;
```

This is accepted only when the actual UpdatePhysics implementation is verified not to invalidate dependent storage/resources. Neighboring writes or stable value mutation do not themselves destroy a borrow.


```cvolo
refvar enemy = ref world.Enemies[0];
world.RemoveAllEnemies();   // REJECT when this may invalidate enemy's backing.
enemy.Health -= 10;
```

If RemoveAllEnemies may invalidate backing and the reference is used later, reject. Reusing the same numeric address in a new allocation does not restore the old reference.


```diagram cvis
diagram "Mutation versus invalidation"
{
    control scenario "Operation": tabs
    {
        default = "0";
        options = [{ label = "Stable write"; value = "0"; }, { label = "Reallocation"; value = "1"; }, { label = "Past last use"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "borrow"; to = "old"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "old"; to = "new"; fromSide = "right"; toSide = "left"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "borrow"; to = "old"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "old"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "old"; to = "new"; fromSide = "right"; toSide = "left"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "borrow"; title = "refvar hp"; text = "Storage S1 · epoch 1"; tone = "read"; width = 250; }, { kind = "row"; gap = 42; children = [{ kind = "node"; id = "old"; title = "S1 / epoch 1"; text = "Health: 90 · Live"; tone = "owner"; width = 230; }, { kind = "node"; id = "new"; title = "Later use"; text = "Same place, still live"; tone = "success"; width = 230; }]; }] :
        scenario == "1" ? [{ kind = "node"; id = "borrow"; title = "refvar hp"; text = "Storage S1 · epoch 1"; tone = "read"; width = 250; }, { kind = "row"; gap = 42; children = [{ kind = "node"; id = "old"; title = "S1 / epoch 1"; text = "Invalidated"; tone = "error"; width = 230; }, { kind = "node"; id = "new"; title = "S2 / epoch 2"; text = "New backing, not old origin"; tone = "owner"; width = 230; }]; }, { kind = "node"; id = "result"; title = "Rejected"; text = "A later use depends on expired S1"; tone = "error"; width = 420; }] :
        [{ kind = "node"; id = "borrow"; title = "refvar hp"; text = "All retained copies proved dead"; tone = "neutral"; width = 380; }, { kind = "row"; gap = 42; children = [{ kind = "node"; id = "old"; title = "S1 / epoch 1"; text = "Relocated"; tone = "neutral"; width = 230; }, { kind = "node"; id = "new"; title = "S2 / epoch 2"; text = "New backing"; tone = "owner"; width = 230; }]; }, { kind = "node"; id = "result"; title = "Not blocked by this borrow"; text = "Other ownership and lifetime checks still apply"; tone = "success"; width = 450; }]);
    }
}
```


Sequential Shared does not authorize concurrent writes. It also does not imply LLVM noalias, readonly or invariant.load from reference kind alone. The old Exclusive behavior remains until the release gate; a separate article explains project policy after activation.

[Source INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
