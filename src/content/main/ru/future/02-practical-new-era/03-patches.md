# 3. Частичные обновления и вложенный Option

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

В настройках есть необязательный Timeout. При обновлении нужно различать «не менять настройку» и «снять установленное значение». Один Option недостаточен для обоих смыслов.


```cvolo
struct Partial<..N>
{
    public ..N?;
}

alias ..SettingsFields =
{
    int Volume;
    int? Timeout;
};

alias SettingsPatch = Partial<..SettingsFields>;
```

Это учебная комбинация именованного pack и поэлементного образования Option из INC. Volume получает int?, Timeout — вложенный Option над int?. Обёртка не должна автоматически схлопываться. Здесь отсутствует предполагаемый универсальный Apply: способ применения обновления остаётся прикладным кодом.


```diagram cvis
diagram "Три состояния Timeout"
{
    control update "Обновление": tabs
    {
        default = "keep";
        options = [{ label = "Сохранить"; value = "keep"; }, { label = "Очистить"; value = "clear"; }, { label = "Установить"; value = "set"; }];
    }

    control timeout "Timeout": number
    {
        min = 0;
        max = 120;
        default = 60;
    }

    control present "Старое значение есть": toggle
    {
        default = true;
    }

    control replacement "Новое значение": number
    {
        min = 0;
        max = 120;
        default = 30;
        visibleWhen = update == "set";
    }

    action applyPatch "Применить"
    {
        timeout = update == "set" ? replacement : timeout;
        present = update == "keep" ? present : update == "set";
    }

    action resetPatch "Сброс"
    {
        reset timeout;
        reset present;
        reset update;
        reset replacement;
    }

    column
    {
        gap = 14;

        row
        {
            gap = 16;
            children = [
                { kind = "node"; id = "current"; title = "Settings.Timeout"; text = present ? concat("Some(", timeout, ")") : "None"; width = 240; tone = "owner"; },
                { kind = "node"; id = "outer"; title = "Outer Option"; text = update == "keep" ? "None" : "Some"; width = 240; tone = "read"; }
            ];
        }

        node inner
        {
            title = "Inner Option";
            text = update == "keep" ? "Отсутствует" : update == "clear" ? "None" : concat("Some(", replacement, ")");
            tone = update == "keep" ? "neutral" : "read";
            width = 240;
        }

        node result
        {
            title = "Результат применения";
            text = update == "keep" ? (present ? concat("Some(", timeout, ")") : "None") : update == "clear" ? "None" : concat("Some(", replacement, ")");
            width = 300;
            tone = "success";
        }
    }

    outer.bottom -> inner.top;
    inner.bottom -> result.top;
    current.bottom -> result.left;

}
```

Some/None в схеме — семантическая запись, не новое утверждение о синтаксисе вложенного initializer. Применение конкретных обновлений, последовательность ошибок, проверка invariant и ownership определяются отдельно. Например, нельзя автоматически сконструировать тип с RequireConstructor через проекцию, а ресурс нельзя дублировать при обновлении. Это показывает, почему преобразование типов и преобразование значений — разные операции.

См. [пакеты](../01-new-era/02-packs.md).

**Связанные INC:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [RequireConstructor Attribute](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20RequireConstructor%20Attribute.md).
