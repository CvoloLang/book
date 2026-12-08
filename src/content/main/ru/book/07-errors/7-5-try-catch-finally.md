# 7.5 Конструкция `try`, `catch` и `finally`

Когда несколько операций должны завершиться успешно, отдельная проверка каждого `Result` усложняет чтение кода. Например, при применении настроек игры нужно проверить громкость и яркость до того, как они будут использованы. Если одна настройка недопустима, дальнейшую обработку следует прекратить.

В Cvolo конструкция `try` объединяет такие операции в одном блоке, а блоки `catch` определяют действия при ошибке. В отличие от механизма исключений в C#, здесь обрабатываются значения результата, а компилятор преобразует конструкцию в обычные проверки и переходы управления.

## Проверка нескольких операций

Воспользуемся типом `SettingError` и функцией `ValidatePercent` из [раздела 7.3 «Результат операции»](7-3-result.md). Обе настройки используют один допустимый диапазон от `0` до `100`:

```cvolo
void ApplySettings(int savedVolume, int savedBrightness)
{
    try
    {
        int volume = ValidatePercent(savedVolume);
        int brightness = ValidatePercent(savedBrightness);

        Console.WriteLine($"Громкость: {volume}");
        Console.WriteLine($"Яркость: {brightness}");
    }
    catch (SettingError.BelowMinimum)
    {
        Console.WriteLine("Настройка ниже минимума");
    }
    catch (SettingError.AboveMaximum)
    {
        Console.WriteLine("Настройка выше максимума");
    }
}
```

```cvolo
int main()
{
    ApplySettings(70, 80);
    ApplySettings(120, 80);
    ApplySettings(70, -5);
    return 0;
}
```

```output
Громкость: 70
Яркость: 80
Настройка выше максимума
Настройка ниже минимума
```

Внутри `try` вызовы функций, возвращающих результат, обрабатываются последовательно. Переменные `volume` и `brightness` имеют тип `int`: при успехе компилятор извлекает данные из `Ok`. Если операция возвращает `Err`, выполнение оставшейся части `try` прекращается и управление передаётся подходящему обработчику.

При втором вызове `ApplySettings` проверка яркости не выполняется, поскольку проверка громкости уже вернула ошибку. При третьем вызове громкость проверена, но ошибка яркости не позволяет выполнить последующие инструкции вывода.

> **Важно:** `try` не отменяет действия, которые уже выполнены до ошибки. Если необходимо изменить несколько настроек только после успешной проверки всех данных, выполняйте изменения после проверок, как в данном примере. Не следует воспринимать `try` как транзакцию.

## Формы блоков `catch`

Cvolo позволяет выбирать обработчик по типу ошибки или по конкретному варианту перечисления:

```cvolo
catch (SettingError.AboveMaximum)
{
    Console.WriteLine("Значение слишком велико");
}
```

Если одинаковое действие требуется для всех ошибок данного типа, можно получить значение ошибки:

```cvolo
catch (SettingError error)
{
    if (error == SettingError.BelowMinimum)
    {
        Console.WriteLine("Значение слишком мало");
    }
    else
    {
        Console.WriteLine("Значение слишком велико");
    }
}
```

Допускается также `catch (SettingError)` без имени переменной и общий `catch` без параметров. Обработчики проверяются в порядке объявления, выполняется первый подходящий. Поэтому конкретные варианты нужно размещать перед обработчиком всего типа, а общий `catch` - последним. Повторяющиеся и недостижимые обработчики компилятор отклоняет.

Типы в явных шаблонах `catch` должны быть отмечены `[Error]`. Для структурных и union-ошибок используют обработчик типа, а не шаблон отдельного варианта перечисления.

Компилятор требует, чтобы каждый тип ошибки, который может возникнуть в обрабатываемых операциях `try`, имел подходящий обработчик. При этом в текущей версии проверка покрытия типа не означает проверку всех его вариантов: если обработан только один вариант перечисления, другая ошибка этого типа может завершить `try` без выполнения обработчика. Не оставляйте такие случаи намеренно: добавьте обработчик всего типа или общий `catch`. Необработанная ошибка не передаётся автоматически внешнему `try`.

## Блок `finally`

Иногда после применения настроек нужно завершить операцию независимо от результата: например, записать в журнал факт окончания проверки. Для этого после обработчиков добавляют `finally`.

```cvolo
void ApplySettings(int savedVolume, int savedBrightness)
{
    Console.WriteLine("Начало проверки");

    try
    {
        int volume = ValidatePercent(savedVolume);
        int brightness = ValidatePercent(savedBrightness);
        Console.WriteLine($"Настройки: {volume}, {brightness}");
    }
    catch (SettingError error)
    {
        Console.WriteLine("Некорректные настройки");
    }
    finally
    {
        Console.WriteLine("Проверка завершена");
    }
}
```

```cvolo
ApplySettings(70, 80);
ApplySettings(120, 80);
```

```output
Начало проверки
Настройки: 70, 80
Проверка завершена
Начало проверки
Некорректные настройки
Проверка завершена
```

`finally` выполняется после `try` и выбранного обработчика, если была ошибка. Он также выполняется при обычном выходе из `try` через `return`. При обращении к внешним переменным `finally` видит их актуальные значения, а не копии, сохранённые при входе в `try`.

Нельзя передавать управление за пределы самого `finally` через `return` или выходящий из него `break`/`continue`. В текущей версии внутри `finally` также нельзя объявлять `defer`.

```diagram cvis
diagram "Путь выполнения try / catch / finally"
{
    control scenario "Входные данные" : tabs
    {
        options = [{ label = "(70, 80)"; value = 0; }, { label = "(120, 80)"; value = 1; }, { label = "(70, -5)"; value = 2; }];
        default = 0;
    }

    edges = (scenario == 2 ? [{ from = "volume"; to = "brightness"; fromSide = "right"; toSide = "left"; arrow = true; gap = 2; tone = "success"; style = { strokeWidth = 2.5; }; }, { from = "brightness"; to = "handler"; fromSide = "bottom"; toSide = "top"; arrow = true; gap = 2; tone = "error"; style = { strokeWidth = 2.5; }; }, { from = "handler"; to = "cleanup"; fromSide = "bottom"; toSide = "top"; arrow = true; gap = 2; tone = "success"; style = { strokeWidth = 2.5; }; }] : [
        { from = "volume"; to = (scenario == 1 ? "handler" : "brightness"); fromSide = "right"; toSide = scenario == 1 ? "top" : "left"; arrow = true; gap = 2; tone = scenario == 1 ? "error" : "success"; style = { strokeWidth = 2.5; }; },
        { from = (scenario == 0 ? "brightness" : "handler"); to = "cleanup"; fromSide = "bottom"; toSide = "top"; arrow = true; gap = 2; tone = "success"; style = { strokeWidth = 2.5; }; }
    ]);

    column
    {
        width = 660;
        gap = 44;
        row
        {
            gap = 48;
            node volume "try: volume" { code = scenario == 1 ? "Err" : "70"; width = 150; height = 58; tone = scenario == 1 ? "error" : "success"; style = { padding = 6; }; }
            node brightness "try: brightness" { code = scenario == 1 ? "—" : (scenario == 2 ? "Err" : "80"); width = 150; height = 58; tone = scenario == 1 ? "neutral" : (scenario == 2 ? "error" : "success"); style = { padding = 6; }; }
        }
        node handler "catch" { code = scenario == 0 ? "—" : (scenario == 1 ? "AboveMaximum" : "BelowMinimum"); width = 180; height = 54; tone = scenario == 0 ? "neutral" : "error"; style = { padding = 6; }; }
        node cleanup "finally" { text = "Проверка завершена"; width = 240; height = 54; tone = "success"; style = { padding = 6; }; }
    }
}
```

## Что именно обрабатывает `try`?

Конструкция предназначена для поддерживаемых компилятором операций с типом результата, например прямых вызовов в инициализации переменной внутри `try`. Она не перехватывает произвольные ошибки процессора, нарушения доступа к памяти или завершение процесса. Это не механизм исключений и не автоматическая передача ошибок из одной функции в другую.

Для получения обычного `Result` без структурной обработки используйте вызов вне `try` и явно обработайте варианты. Оператор `catch` из предыдущей статьи подходит, когда требуется локальное восстановление после одной операции.

## Что дальше

В [разделе 7.6 «Отложенное выполнение (`defer`)»](7-6-defer.md) изучим завершающие действия, привязанные к области выполнения, а не к конкретной конструкции обработки ошибок.
