# 3.16 Геометрия соединений

Свойство `mode` выбирает форму связи. По умолчанию используется `orthogonal` — автоматический ортогональный маршрут. `rounded` скругляет повороты этого маршрута, сохраняя обход препятствий. Если маршрут пересекает текстовую аннотацию, сохраняется исходная обрезанная линия.

`straight` соединяет порты прямым отрезком, а `bezier` — кубической кривой. Эти режимы не обходят препятствия: автор отвечает за размещение узлов. Свойства `fromSide` и `toSide` определяют порты. Остальные свойства связи, включая наконечник, зазор и стиль, сохраняются.

## Сравнение режимов

```diagram cvis
diagram "Геометрия соединений"
{
    control stage "Режим": steps
    {
        default = 0;
        options = [
            { value = 0; label = "Orthogonal"; },
            { value = 1; label = "Straight"; },
            { value = 2; label = "Rounded"; },
            { value = 3; label = "Bezier"; }
        ];
    }

    canvas(width: 430, height: 200)
    {
        node source "Источник"(x: 16, y: 16, width: 116, height: 52);
        node target "Приёмник"(x: 300, y: 120, width: 116, height: 52);
    }

    source.right -> target.left
    {
        mode = stage == 0 ? "orthogonal" : stage == 1 ? "straight" : stage == 2 ? "rounded" : "bezier";
        tone = "read";
    }
}
```

## Анимация и поток

Совместимые контуры без подписей интерполируют координаты. При изменении последовательности команд или наличии подписи применяется переход с затуханием. Повторное изменение состояния начинается с текущей геометрии. Эффект `flow` использует ограниченную выборку точек кривой для движения маркера, а не её контрольный многоугольник. Экспорт SVG сохраняет только итоговое состояние.

```diagram cvis
diagram "Поток по кривой"
{
    control stage "Состояние": steps
    {
        default = 0;
        options = [
            { value = 0; label = "Ожидание"; },
            { value = 1; label = "Передача"; }
        ];
    }

    canvas(width: 430, height: 230)
    {
        node from "Producer"(x: 12, y: 20, width: 122, height: 54);
        node to "Consumer"(x: 290, y: stage == 0 ? 70 : 155, width: 122, height: 54);
    }

    from.right -> to.left
    {
        mode = "bezier";
        tone = "owner";
    }

    motion = stage == 1 ? [{ kind = "flow"; from = "from"; to = "to"; }] : [];
}
```
