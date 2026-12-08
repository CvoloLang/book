# 2. Владение, lifetime и графы объектов

> **Будущая концепция (0.0.23, REVIEW v5.2).** Это целевая семантика, не существующее поведение компилятора. Shared не активируется в INC 11 или New Era 0.0.22. Примеры перспективные; схемы — учебные модели, не исполнение Cvolo.

## Ссылка не владеет ресурсом

Один живой move-only ресурс имеет одну ответственность за уничтожение. Скопированный ref, поле структуры, Option или union не получает эту ответственность только потому, что содержит адрес. У каждого сохранённого borrow остаются ограничения происхождения и времени жизни.

Рассмотрим временную шкалу из v5.2: владелец x живёт от t0 до t9; r создаётся в t1; копия r записана в holder.edge в t2; последнее использование локального r происходит в t3, но holder.edge ещё используется до t7. Владелец не может закончить жизнь раньше последнего допустимого использования сохранённого borrow.


```diagram cvis
diagram "Последнее использование относится к значению"
{
    control dropAt "Момент уничтожения владельца": tabs
    {
        default = 9;
        options = [{ label = "t9"; value = 9; }, { label = "t4"; value = 4; }];
    }

    canvas(width: 560, height: 250)
    {
        text(x: 8, y: 5)
        {
            text = "Время →";
        }

        node ownerStart "x"(x: 20, y: 40, width: 70, height: 44)
        {
            text = "t0";
            tone = "owner";
        }

        node ownerEnd "Drop"(x: dropAt == 9 ? 460 : 215, y: 40, width: 85, height: 44)
        {
            text = concat("t", dropAt);
            tone = dropAt == 9 ? "success" : "error";
        }

        node localStart "r"(x: 70, y: 110, width: 70, height: 44)
        {
            text = "t1";
            tone = "read";
        }

        node localEnd "Last r"(x: 165, y: 110, width: 85, height: 44)
        {
            text = "t3";
            tone = "read";
        }

        node retainedStart "holder.edge"(x: 120, y: 185, width: 120, height: 44)
        {
            text = "t2";
            tone = "read";
        }

        node retainedEnd "Last edge"(x: 365, y: 185, width: 105, height: 44)
        {
            text = "t7";
            tone = dropAt == 9 ? "success" : "error";
        }
    }

    ownerStart.right -> ownerEnd.left { mode = "straight"; tone = "owner"; }
    localStart.right -> localEnd.left { mode = "straight"; tone = "read"; }
    retainedStart.right -> retainedEnd.left { mode = "straight"; tone = dropAt == 9 ? "read" : "error"; }
    localStart.bottom -> retainedStart.top { mode = "straight"; tone = "read"; }
}
```


Зависимость сохраняется через generic wrappers, Option, union, captures, callbacks и возврат. Функция может вернуть borrow от действительного входного или более долгоживущего backing при доказанном origin и lifetime. Возврат ссылки на локальный stack или локально владеющую heap allocation сам по себе не переносит владение.

## Циклические ссылки и единственный владелец

В исходном INC показан RingOwner, владеющий пулом узлов. Next/Prev — невладеющие связи; цикл не означает цикл владения.


```diagram cvis
diagram "Владеющий корень графа"
{
    control scenario "Действие": tabs
    {
        default = "0";
        options = [{ label = "Живой граф"; value = "0"; }, { label = "Move корня"; value = "1"; }, { label = "Возврат ref"; value = "2"; }, { label = "Drop при borrow"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "root"; to = "pool"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "n1"; to = "n2"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n2"; to = "n3"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n3"; to = "n1"; fromSide = "bottom"; toSide = "bottom"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "root"; to = "pool"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "n1"; to = "n2"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n2"; to = "n3"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n3"; to = "n1"; fromSide = "bottom"; toSide = "bottom"; mode = "rounded"; }, { from = "previous"; to = "root"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "root"; to = "pool"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "n1"; to = "n2"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n2"; to = "n3"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n3"; to = "n1"; fromSide = "bottom"; toSide = "bottom"; mode = "rounded"; }, { from = "n2"; to = "external"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "root"; to = "pool"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n1"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n2"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "pool"; to = "n3"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "n1"; to = "n2"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n2"; to = "n3"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "n3"; to = "n1"; fromSide = "bottom"; toSide = "bottom"; mode = "rounded"; }, { from = "n2"; to = "external"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "root"; title = "RingOwner"; text = "Владеет pool"; tone = "owner"; width = 270; }, { kind = "node"; id = "pool"; title = "Pool"; text = "Одно реальное хранение"; tone = "owner"; width = 230; }, { kind = "row"; gap = 36; children = [{ kind = "node"; id = "n1"; title = "Node 1"; text = "Next → 2"; tone = "read"; width = 125; }, { kind = "node"; id = "n2"; title = "Node 2"; text = "Next → 3"; tone = "read"; width = 125; }, { kind = "node"; id = "n3"; title = "Node 3"; text = "Next → 1"; tone = "read"; width = 125; }]; }, { kind = "node"; id = "result"; title = "Живой граф"; text = "Невладеющий цикл; один владелец"; tone = "success"; width = 480; }] :
        scenario == "1" ? [{ kind = "node"; id = "previous"; title = "Старый корень"; text = "Moved"; tone = "neutral"; width = 220; }, { kind = "node"; id = "root"; title = "Новый владелец"; text = "Передано владение; стабильное хранение"; tone = "owner"; width = 270; }, { kind = "node"; id = "pool"; title = "Pool"; text = "Одно реальное хранение"; tone = "owner"; width = 230; }, { kind = "row"; gap = 36; children = [{ kind = "node"; id = "n1"; title = "Node 1"; text = "Next → 2"; tone = "read"; width = 125; }, { kind = "node"; id = "n2"; title = "Node 2"; text = "Next → 3"; tone = "read"; width = 125; }, { kind = "node"; id = "n3"; title = "Node 3"; text = "Next → 1"; tone = "read"; width = 125; }]; }, { kind = "node"; id = "result"; title = "Условный move"; text = "Только если все зависимости сохраняются"; tone = "success"; width = 480; }] :
        scenario == "2" ? [{ kind = "node"; id = "root"; title = "RingOwner"; text = "Владеет pool"; tone = "owner"; width = 270; }, { kind = "node"; id = "pool"; title = "Pool"; text = "Одно реальное хранение"; tone = "owner"; width = 230; }, { kind = "row"; gap = 36; children = [{ kind = "node"; id = "n1"; title = "Node 1"; text = "Next → 2"; tone = "read"; width = 125; }, { kind = "node"; id = "n2"; title = "Node 2"; text = "Next → 3"; tone = "read"; width = 125; }, { kind = "node"; id = "n3"; title = "Node 3"; text = "Next → 1"; tone = "read"; width = 125; }]; }, { kind = "node"; id = "external"; title = "Option<ref Node>"; text = "Только borrow; владелец не передан"; tone = "error"; width = 320; }, { kind = "node"; id = "result"; title = "Возврат запрещён"; text = "Локальное хранение не может уйти как borrow"; tone = "error"; width = 480; }] :
        [{ kind = "node"; id = "root"; title = "RingOwner"; text = "Владеет pool"; tone = "owner"; width = 270; }, { kind = "node"; id = "pool"; title = "Pool"; text = "Одно реальное хранение"; tone = "owner"; width = 230; }, { kind = "row"; gap = 36; children = [{ kind = "node"; id = "n1"; title = "Node 1"; text = "Next → 2"; tone = "read"; width = 125; }, { kind = "node"; id = "n2"; title = "Node 2"; text = "Next → 3"; tone = "read"; width = 125; }, { kind = "node"; id = "n3"; title = "Node 3"; text = "Next → 1"; tone = "read"; width = 125; }]; }, { kind = "node"; id = "external"; title = "Внешний borrow"; text = "Позднее использование требует хранения"; tone = "error"; width = 320; }, { kind = "node"; id = "result"; title = "Drop запрещён"; text = "Внешняя зависимость ещё используется"; tone = "error"; width = 480; }]);
    }
}
```


Возврат owning root может переносить реальные обязанности и проверенные внутренние связи; возврат одного borrowed Node не может. При уничтожении графа все внешние зависимости должны закончиться, а внутренние связи могут завершаться совместно лишь при проверенной последовательности teardown. Это не GC. На ветке None или раннего return несвязанные локальные allocations уничтожаются по их собственным состояниям, а не освобождаются от cleanup из-за unbound или типа результата.

## Владелец перемещён — адрес обязательно изменился?

Нет. Перенос owning heap descriptor может оставить allocation на месте, если новый владелец покрывает lifetime всех сохранённых ссылок. Перенос inline-значения может инвалидировать старый адрес его дочернего поля. Замена вложенного ресурса может инвалидировать его borrows, даже если внешний слот сохранился. Освобождение и повторная allocation на том же адресе — новый storage epoch.

[Исходный INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
