# 3.8 Visual components

These components complement the existing primitives rather than replacing them. The queue uses an ordinary list and declarative actions; the tree generates links between nodes automatically.

## Queue

```diagram cvis
diagram "FIFO queue"
{
    control queue "Queue": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Value": number
    {
        min = -100;
        max = 100;
        default = 40;
    }

    val count = length(queue);

    action enqueue "Enqueue" when count < 6
    {
        append queue(value);
    }

    action dequeue "Dequeue" when count > 0
    {
        remove queue(0);
    }

    action resetQueue "Reset"
    {
        reset queue;
        reset value;
    }

    column
    {
        width = 730;
        gap = 16;

        text "Front → back";

        row
        {
            gap = 5;
            children = count > 0 ? queue.map((entry, index) => {
                kind = "node";
                id = concat("item-", index);
                title = formatNumber(entry);
                text = index == 0 ? "Front" : concat("[", index, "]");
                width = 92;
                tone = index == 0 ? "owner" : "read";
            }) : [{ kind = "node"; title = "Empty queue"; width = 250; }];
        }

        legend
        {
            columns = 2;
            items = [
                { label = "Front item"; tone = "owner"; },
                { label = "Waiting items"; tone = "read"; }
            ];
        }
    }
}
```

## Dependent controls and constraints

`visibleWhen` and `enabledWhen` are optional boolean expressions on any control. Hidden or disabled controls retain their values but do not accept user input. Explicit actions may still update them. In shared state the conditions belong to the individual view, not the shared value. The numeric control uses `min`, `max`, `step` and stepper buttons.

```diagram cvis
diagram "Constraint evaluation"
{
    control advanced "Advanced parameters": toggle
    {
        default = false;
    }

    control custom "Edit limit": toggle
    {
        default = true;
        visibleWhen = advanced;
    }

    control size "Size": number
    {
        min = 1;
        max = 64;
        default = 16;
    }

    control limit "Limit": number
    {
        min = 1;
        max = 64;
        default = 32;
        visibleWhen = advanced;
        enabledWhen = custom;
    }

    val effectiveLimit = advanced ? limit : 32;
    val valid = size <= effectiveLimit;

    column
    {
        width = 700;
        gap = 16;

        code
        {
            language = "cvolo";
            code = "// Illustrative size constraint\nsize <= limit";
            highlightLines = [2];
            width = 420;
        }

        row
        {
            gap = 10;

            icon(width: 42, height: 42)
            {
                icon = valid ? "check" : "cross";
                tone = valid ? "success" : "error";
            }

            node
            {
                title = valid ? "Constraint satisfied" : "Constraint violated";
                text = concat(size, " / ", effectiveLimit);
                tone = valid ? "success" : "error";
                width = 360;
            }
        }

        legend
        {
            items = [
                { label = "Valid"; icon = "check"; tone = "success"; },
                { label = "Invalid"; icon = "cross"; tone = "error"; }
            ];
        }
    }
}
```

`icon` accepts a fixed name: `check`, `cross`, `warning`, `info`, `lock`, `unlock`, `box`, `square`, `circle`, `arrow-right`. Use the ordinary `tone`, `width`, `height`, `style.color` properties. Arbitrary SVG is not accepted. `legend` takes `items` (1–12), each with `label` and optional `tone`, hex `color` and `icon`. `columns` is 1–4, and `gap` separates columns.

## Code and trees

```diagram cvis
diagram "Abstract syntax tree"
{
    control expression "Expression": tabs
    {
        options = [
            { label = "a + b * c"; value = "multiply"; },
            { label = "(a + b) * c"; value = "group"; }
        ];
        default = "multiply";
    }

    column
    {
        gap = 16;

        code source
        {
            language = "cvolo";
            code = expression == "multiply" ? "a + b * c" : "(a + b) * c";
            width = 520;
        }

        tree
        {
            levelGap = 64;
            siblingGap = 18;
            root = expression == "multiply" ? {
                node = { kind = "node"; id = "add"; title = "Add (+)"; tone = "owner"; width = 125; };
                children = [
                    {
                        node = { kind = "node"; id = "a"; title = "Name: a"; tone = "read"; width = 125; };
                    },
                    {
                        node = { kind = "node"; id = "multiply"; title = "Multiply (*)"; tone = "owner"; width = 125; };
                        children = [
                            {
                                node = { kind = "node"; id = "b"; title = "Name: b"; tone = "read"; width = 125; };
                            },
                            {
                                node = { kind = "node"; id = "c"; title = "Name: c"; tone = "read"; width = 125; };
                            }
                        ];
                    }
                ];
            } : {
                node = { kind = "node"; id = "multiply"; title = "Multiply (*)"; tone = "owner"; width = 125; };
                children = [
                    {
                        node = { kind = "node"; id = "add"; title = "Add (+)"; tone = "owner"; width = 125; };
                        children = [
                            {
                                node = { kind = "node"; id = "a"; title = "Name: a"; tone = "read"; width = 125; };
                            },
                            {
                                node = { kind = "node"; id = "b"; title = "Name: b"; tone = "read"; width = 125; };
                            }
                        ];
                    },
                    {
                        node = { kind = "node"; id = "c"; title = "Name: c"; tone = "read"; width = 125; };
                    }
                ];
            };
        }

        legend
        {
            items = [
                { label = "Operator"; tone = "owner"; },
                { label = "Name"; tone = "read"; }
            ];
        }

        text "Author-defined expression tree, not a compiler result.";
    }
}
```

`code` is a visual primitive: `code` holds text, `language` identifies the language, `lineNumbers` defaults to true, and `highlightLines` contains one-based line numbers. Tabs render as four spaces. Book and CLI share the Shiki adapter for literal blocks; dynamically computed code uses plain monospace text. Generated tokens are not included in the authored Markdown.

`tree` accepts a `root` branch containing a `node` (an ordinary node with a required `id`) and optional `children` (nested branches). `levelGap` and `siblingGap` set spacing. Trees are limited to 18 nodes and five levels; the usual SVG limits also apply. Edges are generated automatically and extra `edges` can be declared normally. Nodes retain their IDs between states. This is a tree layout, not a general graph editor.
