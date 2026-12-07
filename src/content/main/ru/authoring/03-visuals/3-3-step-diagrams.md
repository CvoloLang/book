# 3.3 Пошаговые визуализации

Контрол `steps` позволяет показать последовательность состояний. Читатель переключает шаги стрелками или выбирает конкретный шаг в списке. В отличие от обычных вкладок, порядок шагов имеет значение.

## Передача владения

```diagram cvis
diagram "Передача владения"
{
    control phase "Шаг": steps
    {
        options = [{ label = "До перемещения"; value = "before"; }, { label = "Передача"; value = "transfer"; }, { label = "После перемещения"; value = "after"; }];
        default = "before";
    }

    edges = (phase == "before" ? [{ from = "first"; to = "resource"; fromSide = "bottom"; toSide = "top"; }] : (phase == "transfer" ? [{ from = "first"; to = "second"; fromSide = "right"; toSide = "left"; label = "Move"; }, { from = "first"; to = "resource"; fromSide = "bottom"; toSide = "top"; style = { dashed = true; }; }] : [{ from = "second"; to = "resource"; fromSide = "bottom"; toSide = "top"; }]));

    column
    {
        column
        {
            gap = 64;
            children = [
                { kind = "row"; gap = 100; children = [{ kind = "node"; id = "first"; code = "first"; text = (phase == "before" ? "Владелец" : (phase == "transfer" ? "Передаёт ресурс" : "Перемещено")); tone = (phase == "before" ? "owner" : (phase == "transfer" ? "owner" : "neutral")); moved = (phase == "before" ? false : (phase == "transfer" ? false : true)); width = 220; }, { kind = "node"; id = "second"; code = "second"; text = (phase == "before" ? "Не владеет" : (phase == "transfer" ? "Получает ресурс" : "Новый владелец")); tone = (phase == "before" ? "neutral" : (phase == "transfer" ? "owner" : "owner")); moved = false; width = 220; }]; },
                { kind = "node"; id = "resource"; title = "Ресурс"; tone = "owner"; width = 300; }
            ];
        }

        text { text = (phase == "before" ? "Ресурс принадлежит first." : (phase == "transfer" ? "Передача владения показана как отдельный учебный шаг, а не промежуточное состояние выполнения." : "Теперь ресурс принадлежит second. first больше не владеет ресурсом.")); }
    }
}
```

## Формат

`steps` использует те же `id`, `label`, `options` и `default`, что и `tabs`. Условные выражения и `edges` позволяют менять подписи, элементы, стили и связи на каждом шаге. Экспорт SVG сохраняет выбранный шаг, а `all` экспортирует все конечные варианты. Схема декларативна и не исполняет код Cvolo.
