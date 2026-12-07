# 3.12 Collection simulations

These live models use the same bounded `list` state and declarative actions. They demonstrate logical collection behavior, not a particular runtime implementation or allocation strategy. All four models are independent. The six-item limit is chosen to keep the examples readable; the engine supports up to 128 scalar items per list.

## List

Add appends; Insert inserts at an index (including Count); Set at index replaces an existing value; RemoveAt deletes an existing item. Invalid indices disable the relevant action.

Click a cell to select it and load its current value into Value. Edit the value and press Set at index. Click the selected cell again to deselect it (index −1); indexed actions are disabled until a new selection. Enter and Space also work.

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
        min = -1;
        max = 5;
        default = 1;
    }

    val count = length(items);

    action add "Add" when (count < 6)
    {
        append items(value);
    }

    action insert "Insert" when ((index >= 0) && ((count < 6) && (index <= count)))
    {
        append items(value);
        items = (items).map((entry, position) => ((position < index) ? entry : ((position == index) ? value : at(items, (position - 1)))));
    }

    action replace "Set at index" when ((index >= 0) && (index < count))
    {
        items = (items).map((entry, position) => ((position == index) ? value : entry));
    }

    action removeItem "RemoveAt" when ((index >= 0) && (index < count))
    {
        remove items(index);
    }

    action clear "Clear" when (count > 0)
    {
        items = [];
        index = -1;
    }

    action resetItems "Reset"
    {
        reset items;
        reset value;
        reset index;
    }

    action select0 "Select cell 0" hidden when (0 < count)
    {
        value = ((index == 0) ? value : at(items, 0));
        index = ((index == 0) ? -1 : 0);
    }

    action select1 "Select cell 1" hidden when (1 < count)
    {
        value = ((index == 1) ? value : at(items, 1));
        index = ((index == 1) ? -1 : 1);
    }

    action select2 "Select cell 2" hidden when (2 < count)
    {
        value = ((index == 2) ? value : at(items, 2));
        index = ((index == 2) ? -1 : 2);
    }

    action select3 "Select cell 3" hidden when (3 < count)
    {
        value = ((index == 3) ? value : at(items, 3));
        index = ((index == 3) ? -1 : 3);
    }

    action select4 "Select cell 4" hidden when (4 < count)
    {
        value = ((index == 4) ? value : at(items, 4));
        index = ((index == 4) ? -1 : 4);
    }

    action select5 "Select cell 5" hidden when (5 < count)
    {
        value = ((index == 5) ? value : at(items, 5));
        index = ((index == 5) ? -1 : 5);
    }

    column
    {
        column
        {
            gap = 14;

            row
            {
                gap = 12;

                metric metric1
                {
                    title = "Count";
                    code = formatNumber(count);
                    width = 145;
                }

                metric metric2
                {
                    title = "Limit";
                    code = "6";
                    width = 145;
                }

                metric metric3
                {
                    title = "At index";
                    code = (((index >= 0) && (index < count)) ? formatNumber(at(items, index)) : "—");
                    width = 145;
                }
            }

            text
            {
                text = "Indexed elements";
            }

            row
            {
                gap = 6;
                children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == index) ? "owner" : "read"); action = concat("select", position); pressed = (position == index); }) : [{ kind = "node"; title = "Empty collection"; width = 250; }]);
            }
        }

        text "Integer values; six slots for this example. The limit is not an implementation capacity.";
    }
}
```

## Stack (LIFO)

Push appends; Pop removes the last item. The Top metric is a non-destructive peek.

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

    action resetItems "Reset"
    {
        reset items;
        reset value;
    }

    column
    {
        column
        {
            gap = 14;

            row
            {
                gap = 12;

                metric metric1
                {
                    title = "Count";
                    code = formatNumber(count);
                    width = 145;
                }

                metric metric2
                {
                    title = "Limit";
                    code = "6";
                    width = 145;
                }

                metric metric3
                {
                    title = "Top";
                    code = ((count > 0) ? formatNumber(at(items, (count - 1))) : "—");
                    width = 145;
                }
            }

            text
            {
                text = "Bottom → top";
            }

            row
            {
                gap = 6;
                children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == (count - 1)) ? "owner" : "read"); }) : [{ kind = "node"; title = "Empty collection"; width = 250; }]);
            }
        }

        text "Integer values; six slots for this example. The limit is not an implementation capacity.";
    }
}
```

## Queue (FIFO)

Enqueue appends; Dequeue removes the first item. Front shows the next item to remove.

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

    action resetItems "Reset"
    {
        head = ((head + count) % 1000000);
        reset items;
        reset value;
    }

    column
    {
        column
        {
            gap = 14;

            row
            {
                gap = 12;

                metric metric1
                {
                    title = "Count";
                    code = formatNumber(count);
                    width = 145;
                }

                metric metric2
                {
                    title = "Limit";
                    code = "6";
                    width = 145;
                }

                metric metric3
                {
                    title = "Front";
                    code = ((count > 0) ? formatNumber(at(items, 0)) : "—");
                    width = 145;
                }
            }

            text
            {
                text = "Front → back";
            }

            row
            {
                gap = 6;
                children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("queue-", ((head + position) % 1000000)); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = ((position == 0) ? "owner" : "read"); }) : [{ kind = "node"; title = "Empty collection"; width = 250; }]);
            }
        }

        text "Integer values; six slots for this example. The limit is not an implementation capacity.";
    }
}
```

## Deque

Both ends accept insertion and removal. Front and Back show their current values.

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
        items = (items).map((entry, position) => ((position < 0) ? entry : ((position == 0) ? value : at(items, (position - 1)))));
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

    action resetItems "Reset"
    {
        reset items;
        reset value;
    }

    column
    {
        column
        {
            gap = 14;

            row
            {
                gap = 12;

                metric metric1
                {
                    title = "Count";
                    code = formatNumber(count);
                    width = 145;
                }

                metric metric2
                {
                    title = "Limit";
                    code = "6";
                    width = 145;
                }

                metric metric3
                {
                    title = "Front";
                    code = ((count > 0) ? formatNumber(at(items, 0)) : "—");
                    width = 145;
                }

                metric metric4
                {
                    title = "Back";
                    code = ((count > 0) ? formatNumber(at(items, (count - 1))) : "—");
                    width = 145;
                }
            }

            text
            {
                text = "Front → back";
            }

            row
            {
                gap = 6;
                children = ((count > 0) ? (items).map((entry, position) => { kind = "node"; id = concat("slot-", position); title = formatNumber(entry); text = concat("[", position, "]"); width = 88; tone = (((position == 0) || (position == (count - 1))) ? "owner" : "read"); }) : [{ kind = "node"; title = "Empty collection"; width = 250; }]);
            }
        }

        text "Integer values; six slots for this example. The limit is not an implementation capacity.";
    }
}
```

## Object identity

The FIFO example above preserves item identity via a head counter; the following explicit states illustrate transfers between separate regions. To demonstrate actual movement, author states with stable request identifiers even when their values are equal.

```diagram cvis
diagram "FIFO: request identity"
{
    control stage "Step": steps
    {
        options = [{ label = "Queued"; value = 0; }, { label = "First request processed"; value = 1; }];
        default = 0;
    }

    motion = (stage == 0 ? [{ kind = "move"; from = "processedA"; to = "requestA"; }] : [{ kind = "move"; from = "requestA"; to = "processedA"; }]);

    column
    {
        column
        {
            gap = 34;

            group
            {
                title = "Queue · front on the left";
                width = 580;

                row
                {
                    gap = 10;
                    children = (stage == 0 ? [{ kind = "node"; id = "requestA"; title = "A: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "requestB"; title = "B: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "requestC"; title = "C: 9"; width = 114; height = 52; tone = "read"; }] : [{ kind = "node"; id = "requestB"; title = "B: 7"; width = 114; height = 52; tone = "read"; }, { kind = "node"; id = "requestC"; title = "C: 9"; width = 114; height = 52; tone = "read"; }, { kind = "space"; width = 114; height = 52; }]);
                }
            }

            group
            {
                title = "Processed";
                width = 580;
                children = [(stage == 0 ? { kind = "node"; title = "No requests"; width = 114; height = 52; } : { kind = "node"; id = "processedA"; title = "A: 7"; width = 114; height = 52; tone = "success"; })];
            }
        }

        text "A and B carry the same value 7 but have different identities. A leaves; B and C retain their IDs.";
    }
}
```

## How it works

All actions are composed from `append`, `remove`, `set` and `reset`. Indexed replacement uses `$map` and `$if`. Insertion appends once, then maps the resulting list into the new order; the two operations are atomic. The list and deque index-based IDs describe slots. FIFO uses a hidden head counter so retained items keep their identities even when values are equal. These models do not claim to implement Cvolo standard library types, complexity guarantees, capacity growth, or a physical ring buffer.
