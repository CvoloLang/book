# 8. Как увидеть итоговый тип

> **Будущая концепция (0.0.22).** Примеры показывают предполагаемое поведение, а не возможности текущего компилятора. Кандидатные формы синтаксиса и открытые решения отмечены отдельно. Интерактивные схемы — учебные модели, не выполнение Cvolo.

Когда структура получается из пакета, нескольких embed или reflection-фильтра, исходное объявление становится компактным, но разработчику всё равно нужно понимать, что реально создано. Предлагается Type Expansion View — просмотр эффективного объявления, а не генерация текста в исходном файле.

## От объявления к полям

```cvolo
struct PlayerState
{
    public ..Fields;
}
```

Для конкретного пакета с Id, X, Health редактор может показать виртуальные строки с типами полей, их происхождением и реальным layout на целевой платформе. В открытом generic показываются только известные гарантии; неизвестный offset не выдумывается.


```diagram cvis
diagram "Type Expansion View"
{
    control scenario "Уровень детализации": tabs
    {
        options = [{ label = "Исходник"; value = "0"; }, { label = "Раскрытие"; value = "1"; }, { label = "Layout"; value = "2"; }];
        default = "0";
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; id = "slot-0"; title = "PlayerState"; text = "public ..Fields;"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Исходный файл"; text = "Не изменяется"; tone = "success"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; id = "slot-0"; title = "Fields"; text = "Id: uint · X: float · Health: int"; tone = "read"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "PlayerState"; text = "uint Id; float X; int Health;"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-2"; title = "Происхождение"; text = "Каждое поле имеет исходное описание"; tone = "success"; width = 540; }
            ] :
            [
                { kind = "node"; id = "slot-0"; title = "Конкретная специализация"; text = "Размер, align, offsets — факты выбранной платформы"; tone = "owner"; width = 540; },
                { kind = "node"; id = "slot-1"; title = "Open generic"; text = "Неизвестный layout остаётся неизвестным"; tone = "neutral"; width = 540; }
            ]
        );
    }
}
```

Схема намеренно не задаёт точные байты. IDE должна брать их из действительного layout, учитывать padding, origin и объединённые слоты. Для union показываются активная альтернатива, общий payload и discriminator, а для enum — числа и интегральное хранение, не набор физических полей. Метаданные runtime reflection показываются отдельно.

## Почему это важно

При диагностике несовместимого поля можно перейти к его происхождению, при фильтрации увидеть исключённый доступный кандидат, при OR-ограничении — только общие гарантии. Нельзя раскрывать недоступные private данные пакета. Hover, inlay hints, виртуальный документ и отдельная панель — варианты реализации; редакторы с ограниченными возможностями должны иметь читаемый fallback. Это проект IDE, не дополнительное runtime API.

## Предпочтительный вид: виртуальные поля в редакторе

Первый вариант из INC — раскрываемая виртуальная область непосредственно после исходного объявления:

```text
// Generated fields: 3 | size 12B | align 4B
struct PlayerState
{
    public ..Fields;
    | Generated from Player · [Replicated]
    | Player.Id     offset 0B  size 4B
    | public uint Id;
    | Player.X      offset 4B  size 4B
    | public float X;
    | Player.Health offset 8B  size 4B
    | public int Health;
}
```

Это пример визуального представления для трёх четырёхбайтовых полей, не обещание layout любого target. Служебные сведения приглушены, декларации полей выделены; ни одной строки не добавляется в исходник. Объединённый слот виден один раз со всеми допустимыми origins. Для bodyless объявления применяется hover или отдельный виртуальный вид, а не искусственные скобки и фиктивные source ranges.


```diagram cvis
diagram "Эффективное представление"
{
    control scenario "Категория": tabs
    {
        default = "0";
        options = [{ label = "Struct"; value = "0"; }, { label = "Merged embed"; value = "1"; }, { label = "Union"; value = "2"; }, { label = "Enum"; value = "3"; }, { label = "Open generic"; value = "4"; }];
    }

    column
    {
        gap = 12;
        children = (
            scenario == "0" ? [
                { kind = "node"; title = "PlayerState"; text = "Id · X · Health"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Layout"; text = "Size / alignment / offsets из компилятора"; tone = "read"; width = 540; }
            ] :
            scenario == "1" ? [
                { kind = "node"; title = "Current"; text = "Один физический слот"; tone = "owner"; width = 540; },
                { kind = "node"; title = "Origins"; text = "Health.Current · Energy.Current"; tone = "read"; width = 540; }
            ] :
            scenario == "2" ? [
                { kind = "node"; title = "Discriminator"; text = "Активная альтернатива"; tone = "read"; width = 540; },
                { kind = "node"; title = "Payload"; text = "Перекрывающееся хранение вариантов"; tone = "owner"; width = 540; }
            ] :
            scenario == "3" ? [
                { kind = "node"; title = "Constants"; text = "Имена и числа"; tone = "read"; width = 540; },
                { kind = "node"; title = "Storage"; text = "Одно интегральное значение"; tone = "owner"; width = 540; }
            ] :
            [
                { kind = "node"; title = "Known"; text = "Объявленные требования"; tone = "read"; width = 540; },
                { kind = "node"; title = "Layout"; text = "Неизвестные размеры и offsets не показываются"; tone = "neutral"; width = 540; }
            ]
        );
    }
}
```


Отдельная расширенная панель с этапами фильтра, причинами исключения, результирующим pack и layout — второй вариант, полезный, но не обязательный для MVP. Источник сведений — реальные символы компилятора и target layout, не независимое вычисление в редакторе. Навигация ведёт к существующим декларациям и происхождению, не выдуманным позициям. Поддержка разных клиентов LSP требует fallback; Q45 разрешает полные метаданные доступного типа, включая private-поля; недоступные типы по ссылкам не раскрываются.

[История выбора интерфейса](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Rationale-RU/19%20-%20Type%20Expansion%20View.md).

### Отбрасывание устаревших результатов

То же правило действует при смене target или версии пакета. Инспекция не инициирует регистрацию runtime reflection.

```diagram cvis
diagram "Снимок компилятора и ответ IDE"
{
    control scenario "Событие": steps
    {
        default = "0";
        options = [{ label = "Запрос"; value = "0"; }, { label = "Правка"; value = "1"; }, { label = "Старый ответ"; value = "2"; }, { label = "Актуальный ответ"; value = "3"; }];
    }

    edges = (scenario == "0" ? [{ from = "compiler"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ide"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "response"; to = "view"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "1" ? [{ from = "compiler"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ide"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "response"; to = "view"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        scenario == "2" ? [{ from = "compiler"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ide"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "response"; to = "view"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }] :
        [{ from = "compiler"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "ide"; to = "response"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }, { from = "response"; to = "view"; fromSide = "bottom"; toSide = "top"; mode = "rounded"; }]);

    column
    {
        gap = 20;
        children = (scenario == "0" ? [{ kind = "row"; gap = 60; children = [{ kind = "node"; id = "compiler"; title = "Compiler"; text = "S1 · T1 · P1"; tone = "owner"; width = 220; }, { kind = "node"; id = "ide"; title = "IDE"; text = "S1"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "response"; title = "Ответ"; text = "—"; tone = "neutral"; width = 330; }, { kind = "node"; id = "view"; title = "Type Expansion View"; text = "Ожидание"; tone = "neutral"; width = 440; }] :
        scenario == "1" ? [{ kind = "row"; gap = 60; children = [{ kind = "node"; id = "compiler"; title = "Compiler"; text = "S2 · T1 · P1"; tone = "owner"; width = 220; }, { kind = "node"; id = "ide"; title = "IDE"; text = "S2"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "response"; title = "Ответ"; text = "—"; tone = "neutral"; width = 330; }, { kind = "node"; id = "view"; title = "Type Expansion View"; text = "Ожидание"; tone = "neutral"; width = 440; }] :
        scenario == "2" ? [{ kind = "row"; gap = 60; children = [{ kind = "node"; id = "compiler"; title = "Compiler"; text = "S2 · T1 · P1"; tone = "owner"; width = 220; }, { kind = "node"; id = "ide"; title = "IDE"; text = "S2"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "response"; title = "Ответ"; text = "S1 · T1 · P1"; tone = "error"; width = 330; }, { kind = "node"; id = "view"; title = "Type Expansion View"; text = "Устаревшие данные отброшены"; tone = "error"; width = 440; }] :
        [{ kind = "row"; gap = 60; children = [{ kind = "node"; id = "compiler"; title = "Compiler"; text = "S2 · T1 · P1"; tone = "owner"; width = 220; }, { kind = "node"; id = "ide"; title = "IDE"; text = "S2"; tone = "read"; width = 220; }]; }, { kind = "node"; id = "response"; title = "Ответ"; text = "S2 · T1 · P1"; tone = "success"; width = 330; }, { kind = "node"; id = "view"; title = "Type Expansion View"; text = "Фактические поля и известный layout"; tone = "success"; width = 440; }]);
    }
}
```

## Что дальше

Эти главы описывают пользовательскую задумку. Они не заменяют INC и не утверждают, что 0.0.22 уже доступна. Следующий шаг — сверить примеры и ограничения с полными источниками, восстановить отдельные требования и согласовать открытые формы синтаксиса. [К началу New Era](index.md).

**Источники проекта:** [Type Expansion View](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Type%20Expansion%20View.md).

[Реестр авторских решений Q81–Q108](https://github.com/IgorShaposhnikov/Cvolo002123/blob/598979c1f6a52e1385f5fd57bac23fcb4b1f3b07/0.0.22/Detailed-Review/AUTHOR-AGREED-Q81-Q108-RU.md).
