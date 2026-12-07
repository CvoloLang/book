# 3.22 Галерея математических формул

Набор визуальных тестов настоящего элемента `math` библиотеки Visuals, а не скриншоты или отдельный LaTeX-рендерер. Примеры охватывают диапазон от арифметики до вложенных дробей, дифференциальных уравнений и тензорных индексов. Через меню схемы можно посмотреть исходник, экспортировать SVG в обеих темах или открыть схему в Playground. Меняйте тему сайта и ширину браузера для проверки отображения.

Факт успешного рендеринга не гарантирует правильную математическую типографику. В частности, текущая ограниченная реализация TeX размещает пределы рядом с большими операторами и не масштабирует скобки `\\left`/`\\right` по высоте содержимого. Последние группы специально выявляют эти ограничения.

## Арифметика и элементарная алгебра

```diagram cvis
diagram "Арифметика и элементарная алгебра"
{
    column
    {
        width = 620;
        gap = 12;

        text "Сложение"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "2+3=5"
        {
            id = "math-sum";
            title = "Сложение";
            style = { fontSize = 24; padding = 6; };
        }

        text "Приоритет операций"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "(a+b)\\times(c-d)=ac-ad+bc-bd"
        {
            id = "math-precedence";
            title = "Приоритет операций";
            style = { fontSize = 24; padding = 6; };
        }

        text "Теорема Пифагора"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "a^2+b^2=c^2"
        {
            id = "math-pythagoras";
            title = "Теорема Пифагора";
            style = { fontSize = 24; padding = 6; };
        }

        text "Тождество Эйлера"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "e^{i\\pi}+1=0"
        {
            id = "math-euler";
            title = "Тождество Эйлера";
            style = { fontSize = 24; padding = 6; };
        }

        text "Неравенства и знаки"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "-1\\leq\\sin(\\theta)\\leq1"
        {
            id = "math-inequality";
            title = "Неравенства и знаки";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Индексы, степени и греческие буквы

```diagram cvis
diagram "Индексы, степени и греческие буквы"
{
    column
    {
        width = 620;
        gap = 12;

        text "Парные индексы"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x_i^2+y_j^2=r^2"
        {
            id = "math-indexed";
            title = "Парные индексы";
            style = { fontSize = 24; padding = 6; };
        }

        text "Вложенные степени"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "a^{b^{c^d}}"
        {
            id = "math-exponent";
            title = "Вложенные степени";
            style = { fontSize = 24; padding = 6; };
        }

        text "Вложенные индексы"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x_{i_{j_k}}"
        {
            id = "math-subscript";
            title = "Вложенные индексы";
            style = { fontSize = 24; padding = 6; };
        }

        text "Греческие буквы"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\alpha+\\beta+\\gamma+\\delta+\\epsilon+\\theta+\\lambda+\\mu+\\pi+\\rho+\\sigma+\\tau+\\phi+\\omega"
        {
            id = "math-greek";
            title = "Греческие буквы";
            style = { fontSize = 24; padding = 6; };
        }

        text "Тензорные индексы"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "T^{\\mu\\nu}_{\\alpha\\beta}=g^{\\mu\\rho}g^{\\nu\\sigma}T_{\\rho\\sigma\\alpha\\beta}"
        {
            id = "math-tensor";
            title = "Тензорные индексы";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Дроби и цепные дроби

```diagram cvis
diagram "Дроби и цепные дроби"
{
    column
    {
        width = 620;
        gap = 12;

        text "Простая дробь"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{1}{2}+\\frac{1}{3}=\\frac{5}{6}"
        {
            id = "math-fraction";
            title = "Простая дробь";
            style = { fontSize = 24; padding = 6; };
        }

        text "Рациональная функция"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "f(x)=\\frac{x^3-2x+1}{x^2+1}"
        {
            id = "math-rational";
            title = "Рациональная функция";
            style = { fontSize = 24; padding = 6; };
        }

        text "Разностное отношение"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{f(x+h)-f(x)}{h}"
        {
            id = "math-difference";
            title = "Разностное отношение";
            style = { fontSize = 24; padding = 6; };
        }

        text "Вложенные числитель и знаменатель"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{\\frac{a+b}{c-d}}{\\frac{e+f}{g-h}}"
        {
            id = "math-nested";
            title = "Вложенные числитель и знаменатель";
            style = { fontSize = 24; padding = 6; };
        }

        text "Цепная дробь"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x=1+\\frac{1}{2+\\frac{1}{2+\\frac{1}{2+\\frac{1}{2}}}}"
        {
            id = "math-continued";
            title = "Цепная дробь";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Корни и комбинированные выражения

```diagram cvis
diagram "Корни и комбинированные выражения"
{
    column
    {
        width = 620;
        gap = 12;

        text "Квадратный корень"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\sqrt{a^2+b^2}"
        {
            id = "math-root";
            title = "Квадратный корень";
            style = { fontSize = 24; padding = 6; };
        }

        text "Формула корней квадратного уравнения"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}"
        {
            id = "math-quadratic";
            title = "Формула корней квадратного уравнения";
            style = { fontSize = 24; padding = 6; };
        }

        text "Период маятника"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "T\\approx 2\\pi\\sqrt{\\frac{L}{g}}"
        {
            id = "math-pendulum";
            title = "Период маятника";
            style = { fontSize = 24; padding = 6; };
        }

        text "Комбинированная неопределённость"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "u_d=\\sqrt{u_A^2+u_B^2}"
        {
            id = "math-measurement";
            title = "Комбинированная неопределённость";
            style = { fontSize = 24; padding = 6; };
        }

        text "Вложенные корни"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\sqrt{1+\\sqrt{2+\\sqrt{3+\\sqrt{4}}}}"
        {
            id = "math-nested-root";
            title = "Вложенные корни";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Математический анализ и бесконечные ряды

```diagram cvis
diagram "Математический анализ и бесконечные ряды"
{
    column
    {
        width = 620;
        gap = 12;

        text "Производная"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{d}{dx}\\sin(x)=\\cos(x)"
        {
            id = "math-derivative";
            title = "Производная";
            style = { fontSize = 24; padding = 6; };
        }

        text "Вторая частная производная"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{\\partial^2 u}{\\partial t^2}=c^2\\frac{\\partial^2 u}{\\partial x^2}"
        {
            id = "math-partial";
            title = "Вторая частная производная";
            style = { fontSize = 24; padding = 6; };
        }

        text "Определённый интеграл"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\int_0^1 x^2\\,dx=\\frac{1}{3}"
        {
            id = "math-integral";
            title = "Определённый интеграл";
            style = { fontSize = 24; padding = 6; };
        }

        text "Геометрический ряд"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\sum_{n=0}^{\\infty}r^n=\\frac{1}{1-r},\\;|r|<1"
        {
            id = "math-series";
            title = "Геометрический ряд";
            style = { fontSize = 24; padding = 6; };
        }

        text "Конечное произведение"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "n!=\\prod_{k=1}^n k"
        {
            id = "math-product";
            title = "Конечное произведение";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Физика и вероятность

```diagram cvis
diagram "Физика и вероятность"
{
    column
    {
        width = 620;
        gap = 12;

        text "Эквивалентность массы и энергии"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "E=mc^2"
        {
            id = "math-energy";
            title = "Эквивалентность массы и энергии";
            style = { fontSize = 24; padding = 6; };
        }

        text "Гравитация"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "F=G\\frac{m_1m_2}{r^2}"
        {
            id = "math-gravity";
            title = "Гравитация";
            style = { fontSize = 24; padding = 6; };
        }

        text "Фактор Лоренца"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\gamma=\\frac{1}{\\sqrt{1-\\frac{v^2}{c^2}}}"
        {
            id = "math-lorentz";
            title = "Фактор Лоренца";
            style = { fontSize = 24; padding = 6; };
        }

        text "Плотность нормального распределения"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "p(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\exp\\left(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right)"
        {
            id = "math-gaussian";
            title = "Плотность нормального распределения";
            style = { fontSize = 24; padding = 6; };
        }

        text "Волновое уравнение"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\nabla^2\\phi-\\frac{1}{c^2}\\frac{\\partial^2\\phi}{\\partial t^2}=0"
        {
            id = "math-wave";
            title = "Волновое уравнение";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Сложные уравнения

```diagram cvis
diagram "Сложные уравнения"
{
    column
    {
        width = 620;
        gap = 12;

        text "Коэффициенты Фурье"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "c_n=\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi}f(x)e^{-inx}\\,dx"
        {
            id = "math-fourier";
            title = "Коэффициенты Фурье";
            style = { fontSize = 24; padding = 6; };
        }

        text "Уравнение теплопроводности в трёх измерениях"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{\\partial u}{\\partial t}=\\alpha\\left(\\frac{\\partial^2 u}{\\partial x^2}+\\frac{\\partial^2 u}{\\partial y^2}+\\frac{\\partial^2 u}{\\partial z^2}\\right)"
        {
            id = "math-heat";
            title = "Уравнение теплопроводности в трёх измерениях";
            style = { fontSize = 24; padding = 6; };
        }

        text "Уравнение Эйнштейна"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "R_{\\mu\\nu}-\\frac{1}{2}Rg_{\\mu\\nu}+\\Lambda g_{\\mu\\nu}=\\frac{8\\pi G}{c^4}T_{\\mu\\nu}"
        {
            id = "math-einstein";
            title = "Уравнение Эйнштейна";
            style = { fontSize = 24; padding = 6; };
        }

        text "Нестационарное уравнение Шрёдингера"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "iℏ\\frac{\\partial\\psi}{\\partial t}=-\\frac{ℏ^2}{2m}\\nabla^2\\psi+V\\psi"
        {
            id = "math-schrodinger";
            title = "Нестационарное уравнение Шрёдингера";
            style = { fontSize = 24; padding = 6; };
        }

        text "Повторный интеграл"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\int_0^1\\int_0^x\\frac{y^2}{\\sqrt{1+x^2+y^2}}\\,dy\\,dx"
        {
            id = "math-double-integral";
            title = "Повторный интеграл";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Стресс-тесты математической вёрстки

```diagram cvis
diagram "Стресс-тесты математической вёрстки"
{
    column
    {
        width = 620;
        gap = 12;

        text "Высокие дроби внутри корней"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\sqrt{\\frac{1+\\frac{a^2}{b^2}}{1+\\frac{c^2}{d^2}}}"
        {
            id = "math-tall";
            title = "Высокие дроби внутри корней";
            style = { fontSize = 24; padding = 6; };
        }

        text "Скобки вокруг высоких выражений"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\left(\\frac{\\frac{a}{b}}{\\frac{c}{d}}\\right)^2"
        {
            id = "math-delimiters";
            title = "Скобки вокруг высоких выражений";
            style = { fontSize = 24; padding = 6; };
        }

        text "Дроби в индексах и степенях"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x_{\\frac{a}{b}}^{\\frac{c+d}{e-f}}"
        {
            id = "math-script-fraction";
            title = "Дроби в индексах и степенях";
            style = { fontSize = 24; padding = 6; };
        }

        text "Смешанные вложенные дроби и корни"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{\\sqrt{1+\\frac{x^2}{1+x^2}}}{\\sqrt{1-\\frac{y^2}{1+y^2}}}"
        {
            id = "math-repeated";
            title = "Смешанные вложенные дроби и корни";
            style = { fontSize = 24; padding = 6; };
        }

        text "Составное выражение для стресс-теста"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "F_{\\alpha\\beta}^{\\mu\\nu}=\\frac{\\sum_{k=1}^{n}\\frac{x_k^2}{1+\\sqrt{1+x_k^2}}}{\\sqrt{\\frac{1}{n}\\sum_{j=1}^{n}(y_j-\\mu)^2}}"
        {
            id = "math-compound";
            title = "Составное выражение для стресс-теста";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Размер и выравнивание

Изменяйте размер шрифта и горизонтальное выравнивание. Обе формулы используют одно состояние; размеры должны перестраиваться без обрезки.

```diagram cvis
diagram "Размер и выравнивание"
{
    control size "Размер шрифта": slider
    {
        min = 10;
        max = 32;
        default = 24;
    }

    control alignment "Выравнивание": select
    {
        default = "center";
        options = [{ value = "start"; label = "Слева"; }, { value = "center"; label = "По центру"; }, { value = "end"; label = "Справа"; }];
    }

    column
    {
        width = 620;
        gap = 10;

        math mathSize
        {
            latex = "T=\\frac{2\\pi}{\\sqrt{\\frac{g}{L}}}";
            width = 500;
            style = { fontSize = size; textAlign = alignment; padding = 10; };
        }

        math mathSize2
        {
            latex = "\\sum_{i=1}^{n}\\frac{a_i^2}{b_i^2}";
            width = 500;
            style = { fontSize = size; textAlign = alignment; padding = 10; };
        }
    }
}
```

## Живой тест LaTeX

Вставьте любую формулу в поле ввода. Здесь используется настоящий runtime, Monaco не требуется. Некорректный синтаксис показывает диагностику и сохраняет последний корректный SVG; экспорт недоступен до исправления. Поле ввода ограничено 256 символами (сам элемент math принимает до 512).

```diagram cvis
diagram "Живой тест LaTeX"
{
    control latex "Исходник LaTeX": text
    {
        maxLength = 256;
        default = "u_d=\\sqrt{u_A^2+u_B^2}";
    }

    control size "Размер шрифта": slider
    {
        min = 10;
        max = 32;
        default = 24;
    }

    action resetMath "Сбросить"
    {
        reset latex;
        reset size;
    }

    math mathLive
    {
        width = 620;
        latex = latex;
        style = { fontSize = size; padding = 12; };
    }
}
```

## Неподдерживаемый TeX: негативные тесты

Эти корректные LaTeX-выражения пока не поддерживаются текущим ограниченным рендерером. Скопируйте любое в поле живого теста выше, чтобы проверить понятную ошибку вместо сломанной схемы. Они намеренно не оформлены как исполняемые diagram-блоки, чтобы не ломать сборку документации.

**Матрица**

```latex
\begin{pmatrix}a&b\\c&d\end{pmatrix}
```

**Выровненные уравнения**

```latex
\begin{aligned}x+y&=3\\x-y&=1\end{aligned}
```

**Кусочная функция**

```latex
f(x)=\begin{cases}x^2&x\geq0\\-x&x<0\end{cases}
```

**Корень произвольной степени**

```latex
\sqrt[3]{x}
```

**Пределы**

```latex
\lim_{x\to0}\frac{\sin(x)}{x}=1
```

**Векторное обозначение**

```latex
\vec{F}=m\vec{a}
```

**Биномиальный коэффициент**

```latex
\binom{n}{k}=\frac{n!}{k!(n-k)!}
```

**Двойные штрихи**

```latex
\mathbb{R}
```

## Чек-лист визуальной проверки

- Дробная черта должна покрывать числитель и знаменатель, не касаясь их.
- Крюк и черта корня должны соединяться; черта покрывает всё подкоренное выражение.
- Вложенные индексы не должны пересекаться с основанием и друг с другом.
- Между операторами нужны читаемые интервалы; длинные выражения должны помещаться в SVG.
- Сравните SVG-экспорт в светлой и тёмной темах, размеры шрифта 10 и 32, узкое и широкое окно браузера.
- Неподдерживаемые команды должны выдавать диагностику, а не исчезать без предупреждения.
