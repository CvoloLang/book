# 4. safe, unbound и границы Shared

> **Будущая концепция (0.0.23, REVIEW v5.2).** Это целевая семантика, не существующее поведение компилятора. Shared не активируется в INC 11 или New Era 0.0.22. Примеры перспективные; схемы — учебные модели, не исполнение Cvolo.

## Три исключения, а не выключение безопасности

В REVIEW v5.2 unbound — ограниченный режим построения и изменения связей. Он не отменяет ownership, lifetime, bounds, initialization-at-use, visibility, effects и thread authorization.

| Привилегия | Что меняется |
| --- | --- |
| U1 | Подавление опциональной проектной Exclusive/XOR диагностики |
| U2 | Структурная перенастройка ref/refvar-полей за пределами safe singleton policy, с обязательной проверкой всех возможных целей |
| U3 | Временно отложенная инициализация обязательного reference-поля для построения циклов |

Обычная запись в уже initialized reference-поле с доказанной единственной целью и корректным lifetime должна быть допустима в safe. Для U2 сохраняется анализ всех may-targets; unbound не делает неопределённые эффекты известными. U3 допускает только временное внутреннее состояние, которое нельзя прочитать, вернуть или показать opaque callback до законной инициализации.


```diagram cvis
diagram "Отложенная инициализация"
{
    control scenario "Путь": tabs
    {
        default = "0";
        options = [{ label = "Обе ветви"; value = "0"; }, { label = "Только if"; value = "1"; }, { label = "Option.None"; value = "2"; }];
    }

    edges = (scenario == "0" ? [{ from = "start"; to = "yes"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "start"; to = "no"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "yes"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "no"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "join"; to = "publish"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "start"; to = "yes"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "start"; to = "no"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "yes"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "no"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "join"; to = "publish"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "start"; to = "join"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "join"; to = "publish"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 22;
        children = (scenario == "0" ? [{ kind = "node"; id = "start"; title = "unbound"; text = "Обязательная ссылка не инициализирована"; tone = "neutral"; width = 330; }, { kind = "row"; gap = 64; children = [{ kind = "node"; id = "yes"; title = "if"; text = "InitRef"; tone = "write"; width = 190; }, { kind = "node"; id = "no"; title = "else"; text = "InitRef"; tone = "write"; width = 190; }]; }, { kind = "node"; id = "join"; title = "Join"; text = "InitRef"; tone = "success"; width = 220; }, { kind = "node"; id = "publish"; title = "Чтение / публикация"; text = "Остальные обязательные доказательства сохраняются"; tone = "success"; width = 450; }] :
        scenario == "1" ? [{ kind = "node"; id = "start"; title = "unbound"; text = "Обязательная ссылка не инициализирована"; tone = "neutral"; width = 330; }, { kind = "row"; gap = 64; children = [{ kind = "node"; id = "yes"; title = "if"; text = "InitRef"; tone = "write"; width = 190; }, { kind = "node"; id = "no"; title = "else"; text = "UninitRef"; tone = "error"; width = 190; }]; }, { kind = "node"; id = "join"; title = "Join"; text = "MaybeInitRef"; tone = "error"; width = 220; }, { kind = "node"; id = "publish"; title = "Чтение / публикация запрещены"; text = "На одном достижимом пути нет инициализации"; tone = "error"; width = 450; }] :
        [{ kind = "node"; id = "start"; title = "Option<ref Node>"; text = "None"; tone = "read"; width = 330; }, { kind = "node"; id = "join"; title = "Инициализированное optional-значение"; text = "Live"; tone = "success"; width = 330; }, { kind = "node"; id = "publish"; title = "Обычное допустимое отсутствие"; text = "Не неинициализированный nonnullable ref"; tone = "success"; width = 450; }]);
    }
}
```


Внутренний sentinel не является законным пользовательским null для nonnullable ref. Даже мёртвый незавершённый временный объект можно отбросить только при доказанной cleanup-последовательности, которая не читает незаданные поля. Ошибка lifetime не исправляется переносом кода в unbound. Unsafe — отдельная доверенная граница, не синоним unbound.

## Политика проекта после release gate

```xml
<Project Sdk="Cvolo.Sdk">
  <PropertyGroup>
    <RefvarAliasing>Exclusive</RefvarAliasing>
  </PropertyGroup>
</Project>
```

После B8 предлагается Shared по умолчанию и opt-in Exclusive с **ошибками**, не предупреждениями. До B8 прежнее поведение сохраняется. Exclusive не является обещанием noalias, не меняет ABI и не даёт новых прав доступа. CVL1012 планируется сузить до структурной политики; CVL1008 нельзя отключить без доказанной модели lifetime и передачи owning root. При действительной ошибке безопасности подсказка «используйте unbound» неуместна.

## Потоки не следуют из Shared

Обычные последовательные overlapping borrows не дают права на конкурентные чтение/запись. Непроверенный spawn или native callback с borrow отвергается в safe/unbound. Возможны только явно проверенные ограниченные API передачи owning ресурса или scoped worker с гарантированным join на всех выходах и исключением конфликтов. Пока такие API не реализованы, поддерживаемое подмножество может быть пустым. Mutex не защищает от самостоятельного writer в обход guard; atomic требует отдельной проверенной семантики. Публичная модель потоков отложена.

## Когда это станет доступно

v5.2 содержит стадии B0–B8. Разрешение scalar overlap — экспериментальный этап, не разрешение всех графов. До широкого Shared необходимо проверить per-owner cleanup, retention на CFG, arrays/views, backing epochs, effects, .cvlib, реальные native boundaries, диагностику и оптимизации. Положительные/отрицательные исполняемые примеры и сравнение -O0/-O3 — release evidence. Поддержка объявляется только для проверенного подмножества.

Shared остаётся REVIEW, не FROZEN. Эта глава сохраняет пользовательскую концепцию для последующего INC, не свидетельствует о текущей soundness компилятора.

[Исходный INC v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md).
