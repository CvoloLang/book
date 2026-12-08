# 3. Контейнеры, эффекты и идентичность

> **Будущая концепция (0.0.23, REVIEW v5.2).** Это целевая семантика, не существующее поведение компилятора. Shared не активируется в INC 11 или New Era 0.0.22. Примеры перспективные; схемы — учебные модели, не исполнение Cvolo.

## Owned array и borrowed view

Одинаковый вид T[] или физический pointer/length layout не доказывает одинаковое владение. Роль определяется тем, как получено значение.

| Значение | Обязанность |
| --- | --- |
| heap T[n], владеющий descriptor | Один owner allocation и владеющих элементов; move передаёт ответственность |
| Локальный T[n] | Владеет inline-элементами, не отдельной heap allocation |
| View/slice/subslice | Borrow backing и диапазона, не освобождает backing |
| Wrapper с owned array | Переносит реальную обязанность владельца |
| Wrapper с borrowed view | Сохраняет зависимость, не приобретает владение |
| Неизвестный FFI descriptor | Не угадывать роль; без контракта не обещать safe retention |

Это целевое различение ролей, а не введение нового синтаксиса массивов или обязательного runtime tag. При невозможности надёжно различить роли операция остаётся неподдерживаемой до отдельного API-контракта.

## Почему функция может быть вызвана при живом borrow

Важны достижимость и действительные эффекты, а не имя функции. ReadPosition может не затрагивать Health; UpdatePhysics может изменять Position/Velocity без инвалидирования Health. Reserve может уничтожить старый backing; callback может сохранить ссылку дольше вызова. При непрозрачной реализации и достижимой области анализ не вправе предполагать отсутствие эффекта. Если изолированный локальный объект доказанно недостижим для вызова, отсутствие summary само по себе не делает этот объект недействительным.


```diagram cvis
diagram "Что делает вызываемая функция"
{
    control scenario "Вызов": tabs
    {
        default = "0";
        options = [{ label = "UpdatePhysics"; value = "0"; }, { label = "Reserve"; value = "1"; }, { label = "Непрозрачный вызов"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "call"; to = "position"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "call"; to = "velocity"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "borrow"; to = "health"; fromSide = "top"; toSide = "bottom"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "call"; to = "old"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "call"; to = "new"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "borrow"; to = "old"; fromSide = "top"; toSide = "bottom"; mode = "rounded"; }] :
        [{ from = "call"; to = "reachable"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "borrow"; to = "reachable"; fromSide = "top"; toSide = "bottom"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "call"; title = "UpdatePhysics"; text = "Проверенные эффекты"; tone = "owner"; width = 260; }, { kind = "row"; gap = 20; children = [{ kind = "node"; id = "position"; title = "Position"; text = "Стабильная запись"; tone = "write"; width = 140; }, { kind = "node"; id = "velocity"; title = "Velocity"; text = "Стабильная запись"; tone = "write"; width = 140; }, { kind = "node"; id = "health"; title = "Health"; text = "Жив; сохранён"; tone = "success"; width = 140; }]; }, { kind = "node"; id = "borrow"; title = "hp"; text = "Позднее использование при остальных доказательствах"; tone = "success"; width = 460; }] :
        scenario == "1" ? [{ kind = "node"; id = "call"; title = "Reserve"; text = "Может перевыделить"; tone = "error"; width = 260; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "old"; title = "Backing S1"; text = "Может завершиться"; tone = "error"; width = 210; }, { kind = "node"; id = "new"; title = "Backing S2"; text = "Возможное новое хранение"; tone = "owner"; width = 210; }]; }, { kind = "node"; id = "borrow"; title = "element"; text = "Позднее использование запрещено без доказательства сохранности"; tone = "error"; width = 470; }] :
        [{ kind = "node"; id = "call"; title = "Неизвестные эффекты"; text = "Не пустой summary"; tone = "error"; width = 300; }, { kind = "row"; gap = 30; children = [{ kind = "node"; id = "reachable"; title = "Достижимое хранение"; text = "Нельзя считать сохранённым"; tone = "error"; width = 230; }, { kind = "node"; id = "isolated"; title = "Изолированная локальная"; text = "Доказанно недостижима"; tone = "success"; width = 230; }]; }, { kind = "node"; id = "borrow"; title = "Позднее использование"; text = "Отказ для достижимой зависимости без достаточных гарантий"; tone = "error"; width = 470; }]);
    }
}
```


Эффекты включают чтение, запись, инвалидирование, перенос owner, сохранение/возврат borrow, escape, callbacks и thread effects. Для Some/None и обычных/ошибочных выходов нужны отдельные условия. Если ссылка может указывать на x или y, разрушительная замена потенциально затрагивает оба места; нельзя доказать сохранность x, выбрав удобный y. Обычная скалярная запись через такой путь не обязана уничтожать ни один ресурс. При импорте .cvlib проверенная сводка должна соответствовать реальному implementation/ABI, а не просто существовать в файле; иначе она непрозрачна. Unsafe/native обещание остаётся доверенной границей.

## Идентичность игровой сущности

В ECS полезно отличать корректность памяти от того, какая сущность сейчас хранится в слоте.


```diagram cvis
diagram "Swap-remove и идентичность"
{
    control scenario "Сценарий": tabs
    {
        default = "0";
        options = [{ label = "Хранение инвалидировано"; value = "0"; }, { label = "Слот жив"; value = "1"; }, { label = "Handle поколения"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "before"; to = "old"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "old"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "before"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "original"; to = "slot"; fromSide = "right"; toSide = "left"; mode = "rounded"; }, { from = "slot"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "handle"; to = "slot"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "slot"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "before"; title = "refvar"; text = "S1 · epoch 1"; tone = "read"; width = 250; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "old"; title = "Slot S1"; text = "Entity 42 · Invalid"; tone = "error"; width = 210; }, { kind = "node"; id = "new"; title = "Slot S2"; text = "Entity 77 · Live"; tone = "owner"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Отказ"; text = "Старая эпоха хранения истекла"; tone = "error"; width = 420; }] :
        scenario == "1" ? [{ kind = "node"; id = "before"; title = "refvar"; text = "S1 · epoch 1"; tone = "read"; width = 250; }, { kind = "row"; gap = 40; children = [{ kind = "node"; id = "original"; title = "Before"; text = "Entity 42"; tone = "neutral"; width = 210; }, { kind = "node"; id = "slot"; title = "After"; text = "Entity 77 · S1"; tone = "owner"; width = 210; }]; }, { kind = "node"; id = "result"; title = "Другая сущность"; text = "Только если ресурс и эпоха borrow остаются допустимыми"; tone = "success"; width = 480; }] :
        [{ kind = "node"; id = "handle"; title = "Handle"; text = "Index 0 · generation 1"; tone = "read"; width = 280; }, { kind = "node"; id = "slot"; title = "Slot 0"; text = "Entity 77 · generation 2"; tone = "owner"; width = 280; }, { kind = "node"; id = "result"; title = "None / Error"; text = "Проверка идентичности библиотеки не проходит"; tone = "error"; width = 420; }]);
    }
}
```


Не каждый сменившийся EntityId является UAF; контейнер может отдельно инвалидировать borrow epoch. Generational handles — контракт библиотеки, не скрытая обёртка каждой refvar. Runtime ECS не вводится этой главой.

## Замена ресурса

v5.2 задаёт целевую наблюдаемую последовательность: место и RHS вычисляются по одному разу в существующем порядке, новый payload подготавливается, затем начинается уничтожение старого ресурса, после чего новый владелец устанавливается в место. Ошибка при вычислении RHS до начала destructive replacement не должна уничтожать старый destination только из-за попытки присваивания. Во время Replacing callback не получает право читать старый payload без отдельного доказанного контракта. Аномальный выход из destructor требует отдельно определённой recovery policy; до неё такие safe/unbound replacements не поддерживаются. Swap — другая операция, без уничтожения обоих значений при обмене.

Это target, который требуется сверить с реальным lowering и политикой catch/defer/abort до активации. Не предполагается автоматическое unwind.

[Исходный INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
