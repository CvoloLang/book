# 6.6 Collection Models

Arrays and slices provide an indexed sequence of elements. Collections can be implemented on top of such storage by defining additional rules for insertion, removal and access.

These are **abstract collection models**, not ready-made types or methods from the Cvolo standard library. Button names denote model operations. The diagrams neither compile source code nor simulate the actual allocator, and they do not establish implementation capacity limits. All four editors operate independently; the six-element limit is for readability.

## List

A list allows indexed access, appending, insertion and removal at arbitrary positions. In this model, insertion shifts subsequent elements right, while removal shifts them left. Try inserting 40 at index 1: the original elements at indices 1 and 2 change position.

A list implemented on a contiguous buffer must distinguish the number of occupied elements from allocated capacity. When no space remains, growth requires a new buffer and moving or copying elements according to their types.

```diagram cvis
diagram "List"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Value": number
    {
        min = -999;
        max = 999;
        default = 40;
    }

    control index "Index": number
    {
        min = 0;
        max = 5;
        default = 1;
    }

    val count = length(items);

    action add "Add" when (count < 6)
    {
        append items(value);
    }

    action insert "Insert" when ((count < 6) && (index <= count))
    {
        append items(value);
        items = (items).map((entry, position) => ((position < index) ? entry : ((position == index) ? value : items[(position - 1)])));
    }

    action replace "Set at index" when (index < count)
    {
        items = (items).map((entry, position) => ((position == index) ? value : entry));
    }

    action removeAt "RemoveAt" when (index < count)
    {
        remove items(index);
    }

    action clear "Clear" when (count > 0)
    {
        items = [];
    }

    action resetValues "Reset"
    {
        reset items;
        reset value;
        reset index;
    }

    column
    {
        gap = 14;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Count"; code = formatNumber(count); width = 130; }, { kind = "metric"; id = "metric-2"; title = "Limit"; code = "6"; width = 130; }, { kind = "metric"; id = "metric-3"; title = "At index"; code = ((index < count) ? formatNumber(items[index]) : "—"); width = 130; }]; },
            { kind = "text"; text = "Indexed elements"; },
            { kind = "row"; gap = 6; children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == index) ? "owner" : "read"); }) : [{ kind = "node"; title = "Empty collection"; width = 250; }]); },
            { kind = "text"; text = "Integer values; six slots for this example. The limit is not an implementation capacity."; }
        ];
    }
}
```

## Stack (LIFO)

A stack removes the last inserted element first. `Push` places a value on top; `Pop` removes the top. A stack can represent undo history, for example. An empty stack has no top; the model disables removal.

```diagram cvis
diagram "Stack (LIFO)"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Value": number
    {
        min = -999;
        max = 999;
        default = 40;
    }

    val count = length(items);

    action push "Push" when (count < 6)
    {
        append items(value);
    }

    action pop "Pop" when (count > 0)
    {
        remove items;
    }

    action clear "Clear" when (count > 0)
    {
        items = [];
    }

    action resetValues "Reset"
    {
        reset items;
        reset value;
    }

    column
    {
        gap = 14;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Count"; code = formatNumber(count); width = 130; }, { kind = "metric"; id = "metric-2"; title = "Limit"; code = "6"; width = 130; }, { kind = "metric"; id = "metric-3"; title = "Top"; code = ((count > 0) ? formatNumber(items[(count - 1)]) : "—"); width = 130; }]; },
            { kind = "text"; text = "Bottom → top"; },
            { kind = "row"; gap = 6; children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == (count - 1)) ? "owner" : "read"); }) : [{ kind = "node"; title = "Empty collection"; width = 250; }]); },
            { kind = "text"; text = "Integer values; six slots for this example. The limit is not an implementation capacity."; }
        ];
    }
}
```

## Queue (FIFO)

A queue removes the earliest inserted element first. `Enqueue` appends a value; `Dequeue` removes the front. A queue can hold pending events, for example. A ring-buffer implementation need not shift data on each removal.

```diagram cvis
diagram "Queue (FIFO)"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Value": number
    {
        min = -999;
        max = 999;
        default = 40;
    }

    control head "Head identity": number
    {
        min = 0;
        max = 999999;
        default = 0;
        visibleWhen = false;
    }

    val count = length(items);

    action enqueue "Enqueue" when (count < 6)
    {
        append items(value);
    }

    action dequeue "Dequeue" when (count > 0)
    {
        remove items(0);
        head = ((head + 1) % 1000000);
    }

    action clear "Clear" when (count > 0)
    {
        head = ((head + count) % 1000000);
        items = [];
    }

    action resetValues "Reset"
    {
        head = ((head + count) % 1000000);
        reset items;
        reset value;
    }

    column
    {
        gap = 14;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Count"; code = formatNumber(count); width = 130; }, { kind = "metric"; id = "metric-2"; title = "Limit"; code = "6"; width = 130; }, { kind = "metric"; id = "metric-3"; title = "Front"; code = ((count > 0) ? formatNumber(items[0]) : "—"); width = 130; }]; },
            { kind = "text"; text = "Front → back"; },
            { kind = "row"; gap = 6; children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("queue-", ((head + position) % 1000000)); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == 0) ? "owner" : "read"); }) : [{ kind = "node"; title = "Empty collection"; width = 250; }]); },
            { kind = "text"; text = "Integer values; six slots for this example. The limit is not an implementation capacity."; }
        ];
    }
}
```

## Deque

A deque allows insertion and removal at both ends. Try `PushFront`, `PushBack`, `PopFront` and `PopBack` to inspect their effect on the sequence. A deque can implement stack or queue behavior depending on the operations selected.

```diagram cvis
diagram "Deque"
{
    control items "Items": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Value": number
    {
        min = -999;
        max = 999;
        default = 40;
    }

    val count = length(items);

    action pushFront "PushFront" when (count < 6)
    {
        append items(value);
        items = (items).map((entry, position) => ((position < 0) ? entry : ((position == 0) ? value : items[(position - 1)])));
    }

    action pushBack "PushBack" when (count < 6)
    {
        append items(value);
    }

    action popFront "PopFront" when (count > 0)
    {
        remove items(0);
    }

    action popBack "PopBack" when (count > 0)
    {
        remove items;
    }

    action clear "Clear" when (count > 0)
    {
        items = [];
    }

    action resetValues "Reset"
    {
        reset items;
        reset value;
    }

    column
    {
        gap = 14;
        children = [
            { kind = "row"; gap = 12; children = [{ kind = "metric"; id = "metric-1"; title = "Count"; code = formatNumber(count); width = 130; }, { kind = "metric"; id = "metric-2"; title = "Limit"; code = "6"; width = 130; }, { kind = "metric"; id = "metric-3"; title = "Front"; code = ((count > 0) ? formatNumber(items[0]) : "—"); width = 130; }, { kind = "metric"; id = "metric-4"; title = "Back"; code = ((count > 0) ? formatNumber(items[(count - 1)]) : "—"); width = 130; }]; },
            { kind = "text"; text = "Front → back"; },
            { kind = "row"; gap = 6; children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = (((position == 0) || (position == (count - 1))) ? "owner" : "read"); }) : [{ kind = "node"; title = "Empty collection"; width = 250; }]); },
            { kind = "text"; text = "Integer values; six slots for this example. The limit is not an implementation capacity."; }
        ];
    }
}
```

## Value and identity

Two elements may contain the same value while representing different objects or events. The following diagram shows that after removing the first request, the second does not become the first object: position changes, but identity does not.

```diagram cvis
diagram "FIFO: request identity"
{
    control phase "Step": steps
    {
        options = [{ label = "Queued"; value = 0; }, { label = "First request processed"; value = 1; }];
        default = 0;
    }

    motion = (phase == 0 ? [{ kind = "move"; from = "processed-a"; to = "request-a"; }] : [{ kind = "move"; from = "request-a"; to = "processed-a"; }]);

    column
    {
        gap = 20;
        children = [
            { kind = "group"; title = "Queue · front on the left"; width = 580; children = [{ kind = "row"; gap = 10; children = (phase == 0 ? [{ kind = "node"; id = "request-a"; title = "A: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "request-b"; title = "B: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "request-c"; title = "C: 9"; width = 114; height = 52; tone = "read"; }] : [{ kind = "node"; id = "request-b"; title = "B: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "request-c"; title = "C: 9"; width = 114; height = 52; tone = "read"; }, { kind = "space"; width = 114; height = 52; }]); }]; },
            { kind = "group"; title = "Processed"; width = 580; children = [(phase == 0 ? { kind = "node"; title = "No requests"; width = 114; height = 52; } : { kind = "node"; id = "processed-a"; title = "A: 7"; width = 114; height = 52; tone = "success"; })]; },
            { kind = "text"; text = "A and B carry the same value 7 but have different identities. A leaves; B and C retain their IDs."; }
        ];
    }
}
```

## Summary

A collection implementation must separately choose its representation, resizing rules, element ownership and access contract. These decisions determine operation costs and reference safety. Cvolo implementations must follow the moving, borrowing and lifetime rules from [Chapter 4](../04-types/index.md).

The next chapter covers [optional values and error handling](../07-errors/index.md).
