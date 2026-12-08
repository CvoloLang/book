# 1. Shared refvar: несколько ссылок на одно место

> **Будущая концепция (0.0.23, REVIEW v5.2).** Это целевая семантика, не существующее поведение компилятора. Shared не активируется в INC 11 или New Era 0.0.22. Примеры перспективные; схемы — учебные модели, не исполнение Cvolo.

В последовательной программе несколько частей алгоритма могут работать с одним объектом. Цель Shared — не отклонять такое обращение только из-за пересечения writable-ссылок, если доказаны все обязательные условия безопасности.


```cvolo
var health = 100;
refvar first = ref health;
refvar second = ref health;
ref reader = ref health;
first -= 20;
second += 5;
// ACCEPT: health == 85; reader observes latest value.
```

После двух операций health равен 85. reader наблюдает текущее значение, а не снимок: ref означает право только читать через этот путь, а не глобальную неизменяемость объекта.


```diagram cvis
diagram "Три ссылки, одно значение"
{
    control health "Health": number
    {
        default = 100;
        min = -1000;
        max = 1000;
        visibleWhen = false;
    }

    action firstWrite "first -= 20" when health >= -980
    {
        health -= 20;
    }

    action secondWrite "second += 5" when health <= 995
    {
        health += 5;
    }

    action resetValue "Сброс"
    {
        reset health;
    }

    column
    {
        gap = 36;

        row
        {
            gap = 12;
            children = [
                { kind = "node"; id = "first"; title = "first"; text = "refvar"; tone = "write"; width = 155; action = "firstWrite"; },
                { kind = "node"; id = "second"; title = "second"; text = "refvar"; tone = "write"; width = 155; action = "secondWrite"; },
                { kind = "node"; id = "reader"; title = "reader"; text = "ref"; tone = "read"; width = 155; }
            ];
        }

        node place
        {
            title = "health";
            code = formatNumber(health);
            text = "Одно живое место; одно значение";
            tone = "owner";
            width = 270;
        }

        metric
        {
            title = "Значение через reader";
            code = formatNumber(health);
            width = 270;
        }

        text "Оба изменяемых пути изменяют одно значение. Reader не может писать. Только последовательная модель.";
    }

    first.bottom -> place.top { tone = "write"; }
    second.bottom -> place.top { tone = "write"; }
    reader.bottom -> place.top { tone = "read"; }
}
```

Это обычное изменение значения, не перемещение владельца. Запись через reader по-прежнему запрещена. Shared не означает право освободить ресурс через произвольный borrow.


```cvolo
var int[] numbers = heap int[5];
refvar a = ref numbers[0];
refvar b = ref numbers[0];
a = 1;
b = 2;
// ACCEPT only while backing remains live, in bounds and properly owned.
```

Одинаковые индексы сами по себе не делают последовательные записи недопустимыми. Но оба обращения должны быть в bounds, ссылаться на живой initialized payload, иметь разрешённую capability и действительный backing. Неизвестное равенство индексов не является основанием считать их разными. 

## Совместный доступ не равен недействительной ссылке


```cvolo
refvar hp = ref world.Player.Health;
world.UpdatePhysics();      // ACCEPT if verified not to invalidate the dependent storage/resource.
hp -= 10;
```

Это разрешается только если действительная реализация UpdatePhysics проверена и не инвалидирует зависимый storage/resource. Изменение соседнего значения или стабильная запись сами по себе не уничтожают ссылку.


```cvolo
refvar enemy = ref world.Enemies[0];
world.RemoveAllEnemies();   // REJECT when this may invalidate enemy's backing.
enemy.Health -= 10;
```

Если RemoveAllEnemies может инвалидировать backing, а ссылка используется позже, код отклоняется. Даже совпадающий адрес после новой allocation не восстанавливает старую ссылку.


```diagram cvis
diagram "Изменение против инвалидирования"
{
    control scenario "Операция": tabs
    {
        default = "0";
        options = [{ label = "Стабильная запись"; value = "0"; }, { label = "Перевыделение"; value = "1"; }, { label = "После последнего использования"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "borrow"; to = "old"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "old"; to = "new"; fromSide = "right"; toSide = "left"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "borrow"; to = "old"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "old"; to = "result"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "old"; to = "new"; fromSide = "right"; toSide = "left"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "borrow"; title = "refvar hp"; text = "Storage S1 · epoch 1"; tone = "read"; width = 250; }, { kind = "row"; gap = 42; children = [{ kind = "node"; id = "old"; title = "S1 / epoch 1"; text = "Health: 90 · Live"; tone = "owner"; width = 230; }, { kind = "node"; id = "new"; title = "Следующее обращение"; text = "То же живое место"; tone = "success"; width = 230; }]; }] :
        scenario == "1" ? [{ kind = "node"; id = "borrow"; title = "refvar hp"; text = "Storage S1 · epoch 1"; tone = "read"; width = 250; }, { kind = "row"; gap = 42; children = [{ kind = "node"; id = "old"; title = "S1 / epoch 1"; text = "Недействителен"; tone = "error"; width = 230; }, { kind = "node"; id = "new"; title = "S2 / epoch 2"; text = "Новое хранение, не прежний origin"; tone = "owner"; width = 230; }]; }, { kind = "node"; id = "result"; title = "Отказ"; text = "Позднее обращение зависит от истёкшего S1"; tone = "error"; width = 420; }] :
        [{ kind = "node"; id = "borrow"; title = "refvar hp"; text = "Все сохранённые копии доказанно не используются"; tone = "neutral"; width = 380; }, { kind = "row"; gap = 42; children = [{ kind = "node"; id = "old"; title = "S1 / epoch 1"; text = "Перемещено"; tone = "neutral"; width = 230; }, { kind = "node"; id = "new"; title = "S2 / epoch 2"; text = "Новое хранение"; tone = "owner"; width = 230; }]; }, { kind = "node"; id = "result"; title = "Этот borrow не препятствует"; text = "Остальные проверки владения и lifetime сохраняются"; tone = "success"; width = 450; }]);
    }
}
```


Последовательный Shared не даёт права на параллельную запись. Он также не добавляет LLVM noalias, readonly или invariant.load на основании одного вида ссылки. Старый Exclusive сохраняется как проектная политика до release gate; отдельная глава объясняет её после активации Shared.

[Исходный INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
