# 3.9 Интерактивность визуализаций

## Связь с исходным кодом


```cvolo visual-id=entry lines
struct Entry
{
    byte Kind;
    int Value;
}
```

```diagram cvis
diagram "Исследование структуры"
{
    column
    {
        gap = 18;

        memoryLayout memory
        {
            segments = [
                {
                    id = "kind";
                    name = "Kind";
                    bytes = 1;
                    tone = "read";
                    link = "kind";
                    description = "Поле структуры";
                    inspector = {
                        source = { block = "entry"; from = 3; };
                        properties = [
                            { label = "Type"; value = "byte"; },
                            { label = "Offset"; value = "0 B"; },
                            { label = "Size"; value = "1 B"; },
                            {
                                label = "Тип и выравнивание";
                                children = [
                                    { label = "Alignment"; value = "1 B"; }
                                ];
                            }
                        ];
                    };
                },
                {
                    name = "Padding";
                    bytes = 3;
                    padding = true;
                    inspector = {
                        properties = [
                            { label = "Offset"; value = "1 B"; },
                            { label = "Size"; value = "3 B"; }
                        ];
                    };
                },
                {
                    id = "value";
                    name = "Value";
                    bytes = 4;
                    tone = "success";
                    link = "value";
                    description = "Поле структуры";
                    inspector = {
                        source = { block = "entry"; from = 4; };
                        properties = [
                            { label = "Type"; value = "int"; },
                            { label = "Offset"; value = "4 B"; },
                            { label = "Size"; value = "4 B"; },
                            {
                                label = "Тип и выравнивание";
                                children = [
                                    { label = "Alignment"; value = "4 B"; }
                                ];
                            }
                        ];
                    };
                }
            ];
        }

        legend
        {
            items = [
                { label = "Поля"; tone = "read"; },
                { label = "Padding"; tone = "neutral"; }
            ];
        }
    }
}
```

Свойство `inspector` поддерживает `properties`, `links` и `source`. Свойства содержат `label`, скалярное `value` и необязательные вложенные `children`. Ссылки содержат `label` и `href` (HTTP(S) либо локальный якорь). `source` указывает `block`, `from` и необязательное `to` (номера строк от 1 после нормализации блока). Блок Markdown объявляет `visual-id=entry`; ID должен быть уникальным в статье. Выбор строки выделяет связанный элемент, а выбор элемента подсвечивает строки. При наведении и фокусе подсветка временная. SVG не содержит интерактивных обработчиков. В автономном документе, не содержащем соответствующего блока Markdown, связь не разрешается, но инспектор работает.

## Воспроизведение шагов

```diagram cvis
diagram "Пошаговая сортировка"
{
    control stage "Шаг": steps
    {
        playback = { interval = 950; };
        options = [
            { label = "Состояние 1"; value = 0; },
            { label = "Состояние 2"; value = 1; },
            { label = "Состояние 3"; value = 2; },
            { label = "Состояние 4"; value = 3; },
            { label = "Состояние 5"; value = 4; },
            { label = "Состояние 6"; value = 5; }
        ];
        default = 0;
    }

    motion = stage == 0 ? [] : stage == 1 ? [
        { kind = "swap"; from = "item-4"; to = "item-2"; }
    ] : stage == 2 ? [
        { kind = "swap"; from = "item-4"; to = "item-3"; }
    ] : stage == 3 ? [
        { kind = "swap"; from = "item-4"; to = "item-1"; }
    ] : stage == 4 ? [
        { kind = "swap"; from = "item-3"; to = "item-1"; }
    ] : [
        { kind = "swap"; from = "item-2"; to = "item-1"; }
    ];

    column
    {
        row
        {
            gap = 12;
            align = "end";
            style = { padding = 80; };
            children = stage == 0 ? [
                {
                    kind = "node";
                    id = "item-4";
                    title = "4";
                    width = 100;
                    height = 148;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-2";
                    title = "2";
                    width = 100;
                    height = 98;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-3";
                    title = "3";
                    width = 100;
                    height = 123;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-1";
                    title = "1";
                    width = 100;
                    height = 73;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                }
            ] : stage == 1 ? [
                {
                    kind = "node";
                    id = "item-2";
                    title = "2";
                    width = 100;
                    height = 98;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-4";
                    title = "4";
                    width = 100;
                    height = 148;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-3";
                    title = "3";
                    width = 100;
                    height = 123;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-1";
                    title = "1";
                    width = 100;
                    height = 73;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                }
            ] : stage == 2 ? [
                {
                    kind = "node";
                    id = "item-2";
                    title = "2";
                    width = 100;
                    height = 98;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-3";
                    title = "3";
                    width = 100;
                    height = 123;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-4";
                    title = "4";
                    width = 100;
                    height = 148;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-1";
                    title = "1";
                    width = 100;
                    height = 73;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                }
            ] : stage == 3 ? [
                {
                    kind = "node";
                    id = "item-2";
                    title = "2";
                    width = 100;
                    height = 98;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-3";
                    title = "3";
                    width = 100;
                    height = 123;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-1";
                    title = "1";
                    width = 100;
                    height = 73;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-4";
                    title = "4";
                    width = 100;
                    height = 148;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                }
            ] : stage == 4 ? [
                {
                    kind = "node";
                    id = "item-2";
                    title = "2";
                    width = 100;
                    height = 98;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-1";
                    title = "1";
                    width = 100;
                    height = 73;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-3";
                    title = "3";
                    width = 100;
                    height = 123;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-4";
                    title = "4";
                    width = 100;
                    height = 148;
                    tone = "owner";
                    style = { fillOpacity = 0.15; };
                }
            ] : [
                {
                    kind = "node";
                    id = "item-1";
                    title = "1";
                    width = 100;
                    height = 73;
                    tone = "success";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-2";
                    title = "2";
                    width = 100;
                    height = 98;
                    tone = "success";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-3";
                    title = "3";
                    width = 100;
                    height = 123;
                    tone = "success";
                    style = { fillOpacity = 0.15; };
                },
                {
                    kind = "node";
                    id = "item-4";
                    title = "4";
                    width = 100;
                    height = 148;
                    tone = "success";
                    style = { fillOpacity = 0.15; };
                }
            ];
        }

        text "Авторская последовательность соседних перестановок; это не исполнение программы.";
    }
}
```

`steps.playback` принимает `true` (1000 мс) или объект с `interval` от 400 до 10000 мс. Воспроизведение не начинается автоматически, заканчивается на последнем шаге и останавливается при ручном переходе, скрытии контрола или страницы. Скорость 0.5×, 1× или 2× относится только к интерфейсу; экспорт сохраняет выбранный шаг. Совместимые маршруты стрелок интерполируются, несовместимые заменяются плавным переходом прозрачности. Анимации учитывают системную настройку уменьшения движения.

## Раскрытие вложенных элементов

```diagram cvis
diagram "Раскрытие дерева"
{
    control expanded "Показать вложенное выражение": toggle
    {
        default = true;
    }

    motion = (expanded ? [{ kind = "reveal"; from = "multiply"; to = "b"; }, { kind = "reveal"; from = "multiply"; to = "c"; }] : []);

    tree
    {
        levelGap = 64;
        root = { node = { kind = "node"; id = "root"; title = "Add (+)"; width = 130; tone = "owner"; }; children = [{ node = { kind = "node"; id = "a"; title = "Name: a"; width = 130; tone = "read"; }; }, (expanded ? { node = { kind = "node"; id = "multiply"; title = "Multiply (*)"; width = 130; tone = "owner"; }; children = [{ node = { kind = "node"; id = "b"; title = "Name: b"; width = 130; tone = "read"; }; }, { node = { kind = "node"; id = "c"; title = "Name: c"; width = 130; tone = "read"; }; }]; } : { node = { kind = "node"; id = "multiply"; title = "Multiply (…)"; width = 130; tone = "read"; }; })]; };
    }
}
```

Вложенные элементы раскрываются через обычный `toggle` и `$if`. В этом случае состояние влияет на компоновку и экспорт, а стабильные ID сохраняют идентичность узлов. Вложенные свойства инспектора раскрываются независимо от схемы.

## Семантические переходы

Обычное перемещение по стабильному `id` не объясняет появление нового объекта с другим идентификатором. Необязательный массив `motion` задаёт дополнительные эффекты для входа в выбранное состояние. Эффекты можно вычислять через `$switch` и `$if`.

| Эффект | `from` | `to` |
| --- | --- | --- |
| `move` | Узел предыдущего состояния, отсутствующий в новом | Новый узел |
| `copy` | Узел, сохраняющийся в обоих состояниях | Новый узел |
| `swap` | Первый узел перестановки | Второй узел перестановки |
| `reveal` | Сохраняющийся родитель | Новый дочерний узел |
| `flow` | Начало существующей направленной связи | Конец этой связи |

Оба идентификатора обозначают элементы, а не произвольные координаты. До восьми эффектов на состояние. Они выполняются при появлении новой записи в `motion`, а не при каждой перерисовке, и не запускаются при первоначальной загрузке. Если фактические предыдущие узлы отсутствуют (например, при пропуске шага), используется обычный переход. `swap` использует отдельные траектории для узлов неизменного размера при наличии свободного места; добавь отступы для высоких блоков. `flow` по умолчанию проходит по рассчитанной траектории после геометрического перехода (400 мс). Необязательный `delay` — целое число от 0 до 400 мс; для неподвижных связей можно указать 0. Повторный запуск требует перехода через состояние без этой записи.

Перенос, копирование и раскрытие — визуальные пояснения, а не операции над состоянием. Состояния должны быть заданы отдельно. Экспорт SVG содержит только итоговую схему; при reduced motion эффекты отключаются.

### Перенос владения

```diagram cvis
diagram "Перенос владения"
{
    control stage "Шаг": steps
    {
        options = [{ label = "До переноса"; value = 0; }, { label = "После переноса"; value = 1; }];
        default = 0;
    }

    motion = (stage == 0 ? [{ kind = "move"; from = "destination"; to = "source"; }] : [{ kind = "move"; from = "source"; to = "destination"; }]);

    column
    {
        row
        {
            gap = 64;

            group
            {
                title = "Владелец A";
                width = 208;
                children = [(stage == 0 ? { kind = "node"; id = "source"; title = "Buffer"; width = 164; height = 56; tone = "owner"; } : { kind = "node"; title = "Перемещено"; width = 164; height = 56; moved = true; })];
            }

            group
            {
                title = "Владелец B";
                width = 208;
                children = [(stage == 0 ? { kind = "node"; title = "Нет значения"; width = 164; height = 56; } : { kind = "node"; id = "destination"; title = "Buffer"; width = 164; height = 56; tone = "success"; })];
            }
        }

        text "Учебная модель: объект покидает исходного владельца. Состояние после переноса задано автором.";
    }
}
```

### Копирование
```diagram cvis
diagram "Копирование значения"
{
    control stage "Шаг": steps
    {
        options = [{ label = "До копирования"; value = 0; }, { label = "После копирования"; value = 1; }];
        default = 0;
    }

    motion = (stage == 0 ? [] : [{ kind = "copy"; from = "original"; to = "copy"; }]);

    column
    {
        row
        {
            gap = 64;

            group
            {
                title = "Источник";
                width = 208;

                node original
                {
                    title = "42";
                    width = 164;
                    height = 56;
                    tone = "read";
                }
            }

            group
            {
                title = "Получатель";
                width = 208;
                children = [(stage == 0 ? { kind = "node"; title = "Нет значения"; width = 164; height = 56; } : { kind = "node"; id = "copy"; title = "42"; width = 164; height = 56; tone = "success"; })];
            }
        }

        text "Исходное значение остаётся на месте, получатель получает отдельное значение.";
    }
}
```

### Передача по связям
```diagram cvis
diagram "Передача данных"
{
    control stage "Шаг": steps
    {
        options = [{ label = "Готово"; value = 0; }, { label = "Разбор"; value = 1; }, { label = "Анализ"; value = 2; }];
        default = 0;
    }

    motion = (stage == 0 ? [] : (stage == 1 ? [{ kind = "flow"; from = "source"; to = "parser"; }] : [{ kind = "flow"; from = "parser"; to = "analysis"; }]));

    source.bottom -> parser.top
    {
        tone = "read";
    }

    parser.bottom -> analysis.top
    {
        tone = "success";
    }

    column
    {
        column
        {
            gap = 48;

            node source
            {
                title = "Исходный текст";
                width = 240;
                height = 56;
                tone = "read";
            }

            node parser
            {
                title = "Парсер";
                width = 240;
                height = 56;
                tone = "owner";
            }

            node analysis
            {
                title = "Анализ";
                width = 240;
                height = 56;
                tone = "success";
            }
        }

        text "Маркер показывает направление передачи по существующей связи, а не выполнение программы.";
    }
}
```
