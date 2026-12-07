# 3.14 Buffers, hash tables and algorithm traces

These examples use ordinary layout primitives, expressions and actions. The ring buffer and hash table execute bounded state operations; the call stack and BFS are explicit educational traces. None claims to implement the Cvolo standard library or compiler.

## Ring buffer

Try Enqueue until the buffer is full, then Dequeue and Enqueue again. Physical positions never move; only Head, Tail and slot contents change. Values are restricted to 0–99 so −1 can represent an empty slot internally.

```diagram cvis
diagram "Ring buffer · fixed capacity"
{
    control value "Value": number
    {
        min = 0;
        max = 99;
        default = 40;
    }

    control slots "Slots": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30, -1, -1, -1];
        visibleWhen = false;
    }

    control head "Head": number
    {
        min = 0;
        max = 5;
        default = 0;
        visibleWhen = false;
    }

    control count "Count": number
    {
        min = 0;
        max = 6;
        default = 3;
        visibleWhen = false;
    }

    val tail = ((head + count) % 6);

    action enqueue "Enqueue" when (count < 6)
    {
        slots = (slots).map((entry, position) => ((position == tail) ? value : entry));
        count += 1;
    }

    action dequeue "Dequeue" when (count > 0)
    {
        slots = (slots).map((entry, position) => ((position == head) ? -1 : entry));
        head = ((head + 1) % 6);
        count += -1;
    }

    action resetTrace "Reset"
    {
        reset slots;
        reset head;
        reset count;
        reset value;
    }

    ring0.right -> ring1.left
    {
        tone = "neutral";
        style = { strokeWidth = 1.3; strokeOpacity = 0.7; };
    }

    ring1.right -> ring2.left
    {
        tone = "neutral";
        style = { strokeWidth = 1.3; strokeOpacity = 0.7; };
    }

    ring2.bottom -> ring3.top
    {
        tone = "neutral";
        style = { strokeWidth = 1.3; strokeOpacity = 0.7; };
    }

    ring3.left -> ring4.right
    {
        tone = "neutral";
        style = { strokeWidth = 1.3; strokeOpacity = 0.7; };
    }

    ring4.left -> ring5.right
    {
        tone = "neutral";
        style = { strokeWidth = 1.3; strokeOpacity = 0.7; };
    }

    ring5.top -> ring0.bottom
    {
        tone = "neutral";
        style = { strokeWidth = 1.3; strokeOpacity = 0.7; };
    }

    column
    {
        column
        {
            gap = 24;

            row
            {
                gap = 12;

                metric headValue
                {
                    title = "Head";
                    code = concat(head);
                    width = 128;
                }

                metric tailValue
                {
                    title = "Tail";
                    code = concat(tail);
                    width = 128;
                }

                metric countValue
                {
                    title = "Count";
                    code = concat(count);
                    width = 128;
                }

                metric capacityValue
                {
                    title = "Capacity";
                    code = concat(6);
                    width = 128;
                }
            }

            group
            {
                title = "Physical slots · clockwise";
                gap = 68;

                row
                {
                    gap = 42;

                    node ring0
                    {
                        title = ((at(slots, 0) == -1) ? "—" : concat(at(slots, 0)));
                        width = 132;
                        height = 84;
                        text = concat("[", 0, "] ", (((head == 0) && (tail == 0)) ? "H / T" : ((head == 0) ? "H" : ((tail == 0) ? "T" : " "))));
                        tone = ((at(slots, 0) == -1) ? "neutral" : ((head == 0) ? "owner" : "read"));
                        style = { fillOpacity = ((at(slots, 0) == -1) ? 0.035 : 0.14); };
                    }

                    node ring1
                    {
                        title = ((at(slots, 1) == -1) ? "—" : concat(at(slots, 1)));
                        width = 132;
                        height = 84;
                        text = concat("[", 1, "] ", (((head == 1) && (tail == 1)) ? "H / T" : ((head == 1) ? "H" : ((tail == 1) ? "T" : " "))));
                        tone = ((at(slots, 1) == -1) ? "neutral" : ((head == 1) ? "owner" : "read"));
                        style = { fillOpacity = ((at(slots, 1) == -1) ? 0.035 : 0.14); };
                    }

                    node ring2
                    {
                        title = ((at(slots, 2) == -1) ? "—" : concat(at(slots, 2)));
                        width = 132;
                        height = 84;
                        text = concat("[", 2, "] ", (((head == 2) && (tail == 2)) ? "H / T" : ((head == 2) ? "H" : ((tail == 2) ? "T" : " "))));
                        tone = ((at(slots, 2) == -1) ? "neutral" : ((head == 2) ? "owner" : "read"));
                        style = { fillOpacity = ((at(slots, 2) == -1) ? 0.035 : 0.14); };
                    }
                }

                row
                {
                    gap = 42;

                    node ring5
                    {
                        title = ((at(slots, 5) == -1) ? "—" : concat(at(slots, 5)));
                        width = 132;
                        height = 84;
                        text = concat("[", 5, "] ", (((head == 5) && (tail == 5)) ? "H / T" : ((head == 5) ? "H" : ((tail == 5) ? "T" : " "))));
                        tone = ((at(slots, 5) == -1) ? "neutral" : ((head == 5) ? "owner" : "read"));
                        style = { fillOpacity = ((at(slots, 5) == -1) ? 0.035 : 0.14); };
                    }

                    node ring4
                    {
                        title = ((at(slots, 4) == -1) ? "—" : concat(at(slots, 4)));
                        width = 132;
                        height = 84;
                        text = concat("[", 4, "] ", (((head == 4) && (tail == 4)) ? "H / T" : ((head == 4) ? "H" : ((tail == 4) ? "T" : " "))));
                        tone = ((at(slots, 4) == -1) ? "neutral" : ((head == 4) ? "owner" : "read"));
                        style = { fillOpacity = ((at(slots, 4) == -1) ? 0.035 : 0.14); };
                    }

                    node ring3
                    {
                        title = ((at(slots, 3) == -1) ? "—" : concat(at(slots, 3)));
                        width = 132;
                        height = 84;
                        text = concat("[", 3, "] ", (((head == 3) && (tail == 3)) ? "H / T" : ((head == 3) ? "H" : ((tail == 3) ? "T" : " "))));
                        tone = ((at(slots, 3) == -1) ? "neutral" : ((head == 3) ? "owner" : "read"));
                        style = { fillOpacity = ((at(slots, 3) == -1) ? 0.035 : 0.14); };
                    }
                }
            }
        }

        text "H = next read, T = next write. Equal indices can mean empty or full; Count distinguishes them. An empty slot is shown as —.";
    }
}
```

## Hash table

Keys 0 and 5 collide. Inserting 10 probes the first two slots and uses the third. Try a key that is already present, then fill the table. Search stops at the first empty slot or matching key, or after five probes. There are no tombstones because deletion is deliberately omitted.

```diagram cvis
diagram "Hash table · linear probing"
{
    control key "Key": number
    {
        min = 0;
        max = 99;
        default = 10;
    }

    control buckets "Table": list
    {
        itemType = "number";
        maxLength = 5;
        default = [0, 5, -1, -1, -1];
        visibleWhen = false;
    }

    val start = (key % 5);
    val probe0 = ((start + 0) % 5);
    val probe1 = ((start + 1) % 5);
    val probe2 = ((start + 2) % 5);
    val probe3 = ((start + 3) % 5);
    val probe4 = ((start + 4) % 5);
    val result = (((at(buckets, probe0) == -1) || (at(buckets, probe0) == key)) ? probe0 : (((at(buckets, probe1) == -1) || (at(buckets, probe1) == key)) ? probe1 : (((at(buckets, probe2) == -1) || (at(buckets, probe2) == key)) ? probe2 : (((at(buckets, probe3) == -1) || (at(buckets, probe3) == key)) ? probe3 : (((at(buckets, probe4) == -1) || (at(buckets, probe4) == key)) ? probe4 : -1)))));
    val found = ((result >= 0) ? (at(buckets, result) == key) : false);
    val probes = ((result == -1) ? 5 : ((((result - start) + 5) % 5) + 1));

    action insert "Insert" when ((result >= 0) && (!found))
    {
        buckets = (buckets).map((entry, position) => ((position == result) ? key : entry));
    }

    action resetTrace "Reset"
    {
        reset buckets;
        reset key;
    }

    column
    {
        column
        {
            gap = 20;

            row
            {
                gap = 12;

                metric hashValue
                {
                    title = "h(key)";
                    code = concat(start);
                    width = 128;
                }

                metric probeCount
                {
                    title = "Probes";
                    code = concat(probes);
                    width = 128;
                }

                metric resultIndex
                {
                    title = "Index";
                    code = concat(((result == -1) ? "—" : result));
                    width = 128;
                }
            }

            node lookupStatus
            {
                title = (found ? "Key found" : ((result == -1) ? "Table full" : "Free slot found"));
                tone = (found ? "success" : ((result == -1) ? "error" : "owner"));
                width = 340;
            }

            row
            {
                gap = 10;

                node bucket0
                {
                    title = ((at(buckets, 0) == -1) ? "—" : concat(at(buckets, 0)));
                    width = 118;
                    height = 86;
                    text = concat("[", 0, "] ", (((((0 - start) + 5) % 5) < probes) ? concat("#", ((((0 - start) + 5) % 5) + 1)) : " "));
                    tone = ((result == 0) ? (found ? "success" : "owner") : (((((0 - start) + 5) % 5) < probes) ? "write" : "neutral"));
                }

                node bucket1
                {
                    title = ((at(buckets, 1) == -1) ? "—" : concat(at(buckets, 1)));
                    width = 118;
                    height = 86;
                    text = concat("[", 1, "] ", (((((1 - start) + 5) % 5) < probes) ? concat("#", ((((1 - start) + 5) % 5) + 1)) : " "));
                    tone = ((result == 1) ? (found ? "success" : "owner") : (((((1 - start) + 5) % 5) < probes) ? "write" : "neutral"));
                }

                node bucket2
                {
                    title = ((at(buckets, 2) == -1) ? "—" : concat(at(buckets, 2)));
                    width = 118;
                    height = 86;
                    text = concat("[", 2, "] ", (((((2 - start) + 5) % 5) < probes) ? concat("#", ((((2 - start) + 5) % 5) + 1)) : " "));
                    tone = ((result == 2) ? (found ? "success" : "owner") : (((((2 - start) + 5) % 5) < probes) ? "write" : "neutral"));
                }

                node bucket3
                {
                    title = ((at(buckets, 3) == -1) ? "—" : concat(at(buckets, 3)));
                    width = 118;
                    height = 86;
                    text = concat("[", 3, "] ", (((((3 - start) + 5) % 5) < probes) ? concat("#", ((((3 - start) + 5) % 5) + 1)) : " "));
                    tone = ((result == 3) ? (found ? "success" : "owner") : (((((3 - start) + 5) % 5) < probes) ? "write" : "neutral"));
                }

                node bucket4
                {
                    title = ((at(buckets, 4) == -1) ? "—" : concat(at(buckets, 4)));
                    width = 118;
                    height = 86;
                    text = concat("[", 4, "] ", (((((4 - start) + 5) % 5) < probes) ? concat("#", ((((4 - start) + 5) % 5) + 1)) : " "));
                    tone = ((result == 4) ? (found ? "success" : "owner") : (((((4 - start) + 5) % 5) < probes) ? "write" : "neutral"));
                }
            }
        }

        text "h(k) = k mod 5. #1, #2, … mark probes in their actual order, including wraparound. A found key is never inserted twice. No deletion or resizing in this model.";
    }
}
```

## Call stack

Step through nested calls and returns. The same frame keeps its ID while suspended; the newest frame is shown at the top.

```diagram cvis
diagram "Call stack · conceptual frames"
{
    control stage "Step": steps
    {
        options = [{ label = "Enter Main"; value = 0; }, { label = "Call Process"; value = 1; }, { label = "Call Read"; value = 2; }, { label = "Return from Read"; value = 3; }, { label = "Return from Process"; value = 4; }];
        default = 0;
        playback = { interval = 1100; };
    }

    column
    {
        column
        {
            gap = 22;

            row
            {
                gap = 12;

                metric depth
                {
                    title = "Depth";
                    code = concat((stage == 0 ? 1 : (stage == 1 ? 2 : (stage == 2 ? 3 : (stage == 3 ? 2 : 1)))));
                    width = 128;
                }

                metric activeFrame
                {
                    title = "Active";
                    code = concat((stage == 0 ? "Main" : (stage == 1 ? "Process" : (stage == 2 ? "Read" : (stage == 3 ? "Process" : "Main")))));
                    width = 128;
                }
            }

            group callStackFrame
            {
                title = "Top → bottom";
                gap = 10;
                children = (stage == 0 ? [{ kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "entry point"; tone = "owner"; }] : (stage == 1 ? [{ kind = "node"; id = "process"; title = "Process()"; width = 330; height = 66; text = "local: count = 3"; tone = "owner"; }, { kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "entry point"; tone = "neutral"; }] : (stage == 2 ? [{ kind = "node"; id = "read"; title = "Read()"; width = 330; height = 66; text = "local: byte = 42"; tone = "owner"; }, { kind = "node"; id = "process"; title = "Process()"; width = 330; height = 66; text = "local: count = 3"; tone = "neutral"; }, { kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "entry point"; tone = "neutral"; }] : (stage == 3 ? [{ kind = "node"; id = "process"; title = "Process()"; width = 330; height = 66; text = "local: count = 3"; tone = "owner"; }, { kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "entry point"; tone = "neutral"; }] : [{ kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "entry point"; tone = "owner"; }]))));
            }
        }

        text "Calls push frames and returns pop them. Frame contents and depth are conceptual, not a Cvolo ABI or an exact physical stack layout.";
    }
}
```

## Breadth-first search

This directed graph has two paths to F. The queue follows FIFO order; discoveries are marked before enqueue, so a second path cannot enqueue F again. Flow markers show newly discovered connections.

```diagram cvis
diagram "Graph traversal · breadth-first search"
{
    control stage "Step": steps
    {
        options = [{ label = "Start"; value = 0; }, { label = "Visit A"; value = 1; }, { label = "Visit B"; value = 2; }, { label = "Visit C"; value = 3; }, { label = "Visit D"; value = 4; }, { label = "Visit E"; value = 5; }, { label = "Visit F"; value = 6; }];
        default = 0;
        playback = { interval = 1100; };
    }

    motion = (stage == 0 ? [] : (stage == 1 ? [{ kind = "flow"; from = "vertexA"; to = "vertexB"; }, { kind = "flow"; from = "vertexA"; to = "vertexC"; }] : (stage == 2 ? [{ kind = "flow"; from = "vertexB"; to = "vertexD"; }] : (stage == 3 ? [{ kind = "flow"; from = "vertexC"; to = "vertexE"; }] : (stage == 4 ? [{ kind = "flow"; from = "vertexD"; to = "vertexF"; }] : (stage == 5 ? [] : []))))));

    vertexA.bottom -> vertexB.top
    {
        tone = "neutral";
    }

    vertexA.bottom -> vertexC.top
    {
        tone = "neutral";
    }

    vertexB.bottom -> vertexD.top
    {
        tone = "neutral";
    }

    vertexC.bottom -> vertexE.top
    {
        tone = "neutral";
    }

    vertexD.bottom -> vertexF.top
    {
        tone = "neutral";
    }

    vertexE.bottom -> vertexF.top
    {
        tone = "neutral";
    }

    column
    {
        column
        {
            gap = 20;

            group
            {
                title = "Directed graph";
                gap = 50;

                row
                {
                    gap = 12;

                    node vertexA
                    {
                        title = "A";
                        width = 96;
                        height = 58;
                        tone = (stage == 0 ? "owner" : (stage == 1 ? "success" : (stage == 2 ? "success" : (stage == 3 ? "success" : (stage == 4 ? "success" : (stage == 5 ? "success" : "success"))))));
                        style = { fillOpacity = 0.15; };
                    }
                }

                row
                {
                    gap = 100;

                    node vertexB
                    {
                        title = "B";
                        width = 96;
                        height = 58;
                        tone = (stage == 0 ? "neutral" : (stage == 1 ? "owner" : (stage == 2 ? "success" : (stage == 3 ? "success" : (stage == 4 ? "success" : (stage == 5 ? "success" : "success"))))));
                        style = { fillOpacity = 0.15; };
                    }

                    node vertexC
                    {
                        title = "C";
                        width = 96;
                        height = 58;
                        tone = (stage == 0 ? "neutral" : (stage == 1 ? "owner" : (stage == 2 ? "owner" : (stage == 3 ? "success" : (stage == 4 ? "success" : (stage == 5 ? "success" : "success"))))));
                        style = { fillOpacity = 0.15; };
                    }
                }

                row
                {
                    gap = 100;

                    node vertexD
                    {
                        title = "D";
                        width = 96;
                        height = 58;
                        tone = (stage == 0 ? "neutral" : (stage == 1 ? "neutral" : (stage == 2 ? "owner" : (stage == 3 ? "owner" : (stage == 4 ? "success" : (stage == 5 ? "success" : "success"))))));
                        style = { fillOpacity = 0.15; };
                    }

                    node vertexE
                    {
                        title = "E";
                        width = 96;
                        height = 58;
                        tone = (stage == 0 ? "neutral" : (stage == 1 ? "neutral" : (stage == 2 ? "neutral" : (stage == 3 ? "owner" : (stage == 4 ? "owner" : (stage == 5 ? "success" : "success"))))));
                        style = { fillOpacity = 0.15; };
                    }
                }

                row
                {
                    gap = 12;

                    node vertexF
                    {
                        title = "F";
                        width = 96;
                        height = 58;
                        tone = (stage == 0 ? "neutral" : (stage == 1 ? "neutral" : (stage == 2 ? "neutral" : (stage == 3 ? "neutral" : (stage == 4 ? "owner" : (stage == 5 ? "owner" : "success"))))));
                        style = { fillOpacity = 0.15; };
                    }
                }
            }

            row
            {
                gap = 16;

                node frontier
                {
                    title = "Queue";
                    code = (stage == 0 ? "A" : (stage == 1 ? "B C" : (stage == 2 ? "C D" : (stage == 3 ? "D E" : (stage == 4 ? "E F" : (stage == 5 ? "F" : "—"))))));
                    width = 230;
                    tone = "owner";
                }

                node visited
                {
                    title = "Visited";
                    code = (stage == 0 ? "—" : (stage == 1 ? "A" : (stage == 2 ? "A B" : (stage == 3 ? "A B C" : (stage == 4 ? "A B C D" : (stage == 5 ? "A B C D E" : "A B C D E F"))))));
                    width = 280;
                    tone = "success";
                }
            }
        }

        text "A vertex is queued only once, when discovered. Blue: queued; green: processed. F has two incoming edges but is processed once. Each step is an explicit BFS snapshot.";
    }
}
```
