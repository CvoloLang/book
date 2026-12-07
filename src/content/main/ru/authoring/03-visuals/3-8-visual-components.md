# 3.8 Визуальные компоненты

Компоненты этого раздела дополняют существующие примитивы, а не заменяют их. Очередь использует обычный список и декларативные действия; дерево автоматически формирует связи между узлами.

## Очередь

```diagram cvis
diagram "Очередь FIFO"
{
    control queue "Очередь": list
    {
        itemType = "number";
        maxLength = 6;
        default = [10, 20, 30];
    }

    control value "Значение": number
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

    action resetQueue "Сбросить"
    {
        reset queue;
        reset value;
    }

    column
    {
        width = 730;
        gap = 16;

        text "Начало → конец";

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
            }) : [{ kind = "node"; title = "Пустая очередь"; width = 250; }];
        }

        legend
        {
            columns = 2;
            items = [
                { label = "Первый элемент"; tone = "owner"; },
                { label = "Ожидающие элементы"; tone = "read"; }
            ];
        }
    }
}
```

## Зависимые контролы и ограничения

`visibleWhen` и `enabledWhen` — необязательные булевы выражения для любого контрола. Скрытый или недоступный контрол не принимает пользовательский ввод, но сохраняет значение. Явное действие может его изменить. При общих состояниях условия относятся к конкретной схеме, а не к разделяемому значению. Числовой контрол использует `min`, `max`, `step` и кнопки изменения значения.

```diagram cvis
diagram "Проверка ограничений"
{
    control advanced "Дополнительные параметры": toggle
    {
        default = false;
    }

    control custom "Изменять предел": toggle
    {
        default = true;
        visibleWhen = advanced;
    }

    control size "Размер": number
    {
        min = 1;
        max = 64;
        default = 16;
    }

    control limit "Предел": number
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
                title = valid ? "Ограничение выполнено" : "Ограничение нарушено";
                text = concat(size, " / ", effectiveLimit);
                tone = valid ? "success" : "error";
                width = 360;
            }
        }

        legend
        {
            items = [
                { label = "Допустимо"; icon = "check"; tone = "success"; },
                { label = "Недопустимо"; icon = "cross"; tone = "error"; }
            ];
        }
    }
}
```

`icon` принимает имя из фиксированного набора: `check`, `cross`, `warning`, `info`, `lock`, `unlock`, `box`, `square`, `circle`, `arrow-right`. Используйте обычные `tone`, `width`, `height`, `style.color`. Произвольный SVG не принимается. `legend` принимает `items` (1–12), где каждый элемент имеет `label`, необязательные `tone`, HEX `color` и `icon`. `columns` — от 1 до 4, `gap` — промежуток между колонками.

## Код и деревья

```diagram cvis
diagram "Синтаксическое дерево"
{
    control expression "Выражение": tabs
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
                { label = "Операция"; tone = "owner"; },
                { label = "Имя"; tone = "read"; }
            ];
        }

        text "Демонстрационное дерево выражения, заданное автором; это не результат компилятора.";
    }
}
```

`code` — отдельный визуальный примитив: `code` содержит текст, `language` задаёт язык, `lineNumbers` по умолчанию включены, `highlightLines` содержит номера строк от 1. Табуляция отображается как четыре пробела. Book и CLI используют общий адаптер Shiki для литеральных блоков; динамически вычисленный код отображается как моноширинный текст без подсветки. Исходный Markdown не содержит генерируемые токены.

`tree` принимает `root` — ветвь с `node` (обычный узел с обязательным `id`) и необязательными `children` (вложенными ветвями). `levelGap` и `siblingGap` определяют расстояния. Дерево ограничено 18 узлами и пятью уровнями, общие ограничения SVG остаются в силе. Связи создаются автоматически, а дополнительные `edges` можно объявлять обычным способом. Узлы сохраняют ID при изменении состояния. Это компоновка дерева, а не универсальный редактор графов.
