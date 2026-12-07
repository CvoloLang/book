# 3.14 Буферы, хеш-таблицы и трассировки алгоритмов

Примеры используют обычные элементы компоновки, выражения и действия. Кольцевой буфер и хеш-таблица выполняют ограниченные операции над состоянием; стек вызовов и BFS — явно заданные учебные трассировки. Они не являются реализациями стандартной библиотеки или компилятора Cvolo.

## Кольцевой буфер

Заполните буфер через Enqueue, затем выполните Dequeue и снова Enqueue. Физические позиции неподвижны; меняются Head, Tail и содержимое ячеек. Значения ограничены диапазоном 0–99, поэтому −1 служит внутренним признаком пустой ячейки.

```diagram cvis
diagram "Кольцевой буфер · фиксированная ёмкость"
{
    control value "Значение": number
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

    action resetTrace "Сброс"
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
                    title = "Ёмкость";
                    code = concat(6);
                    width = 128;
                }
            }

            group
            {
                title = "Физические ячейки · по часовой стрелке";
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

        text "H — следующее чтение, T — следующая запись. Совпадение индексов означает пустой или полный буфер; различие задаёт Count. Пустая ячейка обозначена —.";
    }
}
```

## Хеш-таблица

Ключи 0 и 5 конфликтуют. При вставке 10 проверяются первые две ячейки и используется третья. Попробуйте уже существующий ключ, затем заполните таблицу. Поиск останавливается на первой пустой ячейке или совпадении, либо после пяти проб. Удаление намеренно отсутствует, поэтому специальные маркеры удалённых записей не нужны.

```diagram cvis
diagram "Хеш-таблица · линейное пробирование"
{
    control key "Ключ": number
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

    action resetTrace "Сброс"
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
                    title = "Проверки";
                    code = concat(probes);
                    width = 128;
                }

                metric resultIndex
                {
                    title = "Индекс";
                    code = concat(((result == -1) ? "—" : result));
                    width = 128;
                }
            }

            node lookupStatus
            {
                title = (found ? "Ключ найден" : ((result == -1) ? "Таблица заполнена" : "Свободная ячейка найдена"));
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

        text "h(k) = k mod 5. #1, #2, … обозначают порядок проб, включая переход через конец. Найденный ключ повторно не вставляется. Удаление и расширение в этой модели отсутствуют.";
    }
}
```

## Стек вызовов

Проследите вложенные вызовы и возвраты. При приостановке кадр сохраняет ID; последний добавленный кадр находится сверху.

```diagram cvis
diagram "Стек вызовов · условные кадры"
{
    control stage "Шаг": steps
    {
        options = [{ label = "Вход в Main"; value = 0; }, { label = "Вызов Process"; value = 1; }, { label = "Вызов Read"; value = 2; }, { label = "Возврат из Read"; value = 3; }, { label = "Возврат из Process"; value = 4; }];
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
                    title = "Глубина";
                    code = concat((stage == 0 ? 1 : (stage == 1 ? 2 : (stage == 2 ? 3 : (stage == 3 ? 2 : 1)))));
                    width = 128;
                }

                metric activeFrame
                {
                    title = "Активный";
                    code = concat((stage == 0 ? "Main" : (stage == 1 ? "Process" : (stage == 2 ? "Read" : (stage == 3 ? "Process" : "Main")))));
                    width = 128;
                }
            }

            group callStackFrame
            {
                title = "Вершина → основание";
                gap = 10;
                children = (stage == 0 ? [{ kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "точка входа"; tone = "owner"; }] : (stage == 1 ? [{ kind = "node"; id = "process"; title = "Process()"; width = 330; height = 66; text = "локальная: count = 3"; tone = "owner"; }, { kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "точка входа"; tone = "neutral"; }] : (stage == 2 ? [{ kind = "node"; id = "read"; title = "Read()"; width = 330; height = 66; text = "локальная: byte = 42"; tone = "owner"; }, { kind = "node"; id = "process"; title = "Process()"; width = 330; height = 66; text = "локальная: count = 3"; tone = "neutral"; }, { kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "точка входа"; tone = "neutral"; }] : (stage == 3 ? [{ kind = "node"; id = "process"; title = "Process()"; width = 330; height = 66; text = "локальная: count = 3"; tone = "owner"; }, { kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "точка входа"; tone = "neutral"; }] : [{ kind = "node"; id = "main"; title = "Main()"; width = 330; height = 66; text = "точка входа"; tone = "owner"; }]))));
            }
        }

        text "Вызовы добавляют кадры, возвраты снимают их. Содержимое и глубина условны: это не ABI Cvolo и не точная физическая раскладка стека.";
    }
}
```

## Поиск в ширину

В этом ориентированном графе к F ведут два пути. Очередь следует порядку FIFO; вершина отмечается при обнаружении до постановки в очередь, поэтому второй путь не добавляет F повторно. Маркеры потока показывают связи, по которым обнаружены новые вершины.

```diagram cvis
diagram "Обход графа · поиск в ширину"
{
    control stage "Шаг": steps
    {
        options = [{ label = "Начало"; value = 0; }, { label = "Посетить A"; value = 1; }, { label = "Посетить B"; value = 2; }, { label = "Посетить C"; value = 3; }, { label = "Посетить D"; value = 4; }, { label = "Посетить E"; value = 5; }, { label = "Посетить F"; value = 6; }];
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
                title = "Ориентированный граф";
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
                    title = "Очередь";
                    code = (stage == 0 ? "A" : (stage == 1 ? "B C" : (stage == 2 ? "C D" : (stage == 3 ? "D E" : (stage == 4 ? "E F" : (stage == 5 ? "F" : "—"))))));
                    width = 230;
                    tone = "owner";
                }

                node visited
                {
                    title = "Посещены";
                    code = (stage == 0 ? "—" : (stage == 1 ? "A" : (stage == 2 ? "A B" : (stage == 3 ? "A B C" : (stage == 4 ? "A B C D" : (stage == 5 ? "A B C D E" : "A B C D E F"))))));
                    width = 280;
                    tone = "success";
                }
            }
        }

        text "Вершина помещается в очередь один раз при обнаружении. Синий — в очереди, зелёный — обработана. У F две входящие связи, но она обрабатывается один раз. Каждый шаг — явно заданное состояние BFS.";
    }
}
```
