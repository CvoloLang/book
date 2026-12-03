# 4.9 Стек и куча

Для хранения значений во время выполнения программы необходима память. В системном программировании важно учитывать не только тип и содержимое данных, но и способ выделения памяти для них.

В Cvolo с локальными значениями обычно работают через стек, а для явного динамического выделения памяти используют кучу и ключевое слово `heap`.

## Стек

**Стек** (stack) - область памяти, связанная с вызовами функций. При вызове функции в стеке может выделяться место для её локальных данных, а при завершении вызова эта память становится доступна для последующих вызовов.

Например, для расчёта видимой области игрового мира достаточно временно хранить координаты двух точек:

```cvolo
using System;

struct Point
{
    int X;
    int Y;
}

int main()
{
    var min = Point
    {
        X = 10,
        Y = 20
    };

    var max = Point
    {
        X = 810,
        Y = 620
    };

    val width = max.X - min.X;
    val height = max.Y - min.Y;

    Console.WriteLine($"{width} x {height}");
    return 0;
}
```

```output
800 x 600
```

Размер структуры `Point` известен компилятору. Для таких локальных значений не требуется динамически выделять память в куче. На практике компилятор также может размещать отдельные значения в регистрах процессора или устранять ненужные обращения к памяти при оптимизации.

Обычные массивы фиксированного размера, с которыми мы познакомились в [разделе 2.8 «Массивы»](../02-basics/2-8-arrays.md), также можно создавать без `heap`:

```cvolo
var int[4] damageEvents = { 15, 20, 10, 5 };
```

Количество элементов входит в тип такого массива и известно во время компиляции. Размер стека ограничен, поэтому большие временные буферы не всегда целесообразно размещать в нём. В текущей версии Cvolo компилятор выдаёт ошибку, если расчётный размер одного локального массива превышает 1 МиБ (1 048 576 байт). Это проверка размера отдельного массива, а не гарантия того, что весь стек не будет переполнен.

## Куча

**Куча** (heap) - область памяти, из которой программа может выделять блоки необходимого размера во время выполнения. В отличие от обычных локальных значений, выделенная таким образом память не является частью стека текущей функции.

Куча полезна, когда объём данных заранее неизвестен или когда размер размещаемых данных слишком велик для стека.

### Динамическое выделение памяти для элементов

Например, игровая система может обрабатывать список видимых объектов. Количество объектов известно только во время выполнения, поэтому размер рабочего буфера нельзя выразить типом фиксированного массива.

Создадим функцию, которая формирует временный буфер идентификаторов для обработки заданного числа объектов. Чтобы пример не зависел от игровой библиотеки, заполним буфер последовательными идентификаторами:

```cvolo
using System;

void ProcessVisibleObjects(int visibleCount)
{
    if (visibleCount <= 0)
    {
        return;
    }

    var int[] objectIds = heap int[visibleCount];

    for (var i = 0; i < visibleCount; i += 1)
    {
        objectIds[i] = i + 1;
    }

    Console.WriteLine($"Количество объектов: {objectIds.Length}");
    Console.WriteLine($"Последний ID: {objectIds[visibleCount - 1]}");
}

int main()
{
    ProcessVisibleObjects(3);
    ProcessVisibleObjects(5);
    return 0;
}
```

```output
Количество объектов: 3
Последний ID: 3
Количество объектов: 5
Последний ID: 5
```

Выражение `heap int[visibleCount]` выделяет в куче память для `visibleCount` элементов типа `int`. При каждом вызове функции количество элементов может быть разным. В этом примере количество должно быть положительным, поэтому функция проверяет его перед выделением памяти. Не следует полагаться на автоматическую проверку отрицательного размера или обработку ошибки выделения памяти в текущей версии компилятора.

Переменная `objectIds` имеет тип `int[]` - срез, через который доступны выделенные элементы. Срез содержит адрес области данных и количество элементов, а не сами элементы. Свойство `Length` возвращает их количество. Элементы читаются и изменяются через индексы так же, как элементы обычного массива.

Сравним фиксированный массив `damageEvents` из раздела о стеке с буфером `objectIds` после заполнения при вызове `ProcessVisibleObjects(3)`. На схеме эти два независимых примера показаны рядом для сравнения:

<figure style="margin:1.35rem 0">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 520" width="720" height="520" role="img" aria-labelledby="array-slice-title array-slice-desc" style="display:block;width:100%;max-width:720px;height:auto;margin:0 auto;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:inherit">
<title id="array-slice-title">Фиксированный массив и динамический срез</title>
<desc id="array-slice-desc">На стеке damageEvents содержит четыре элемента. Срез objectIds содержит адрес и длину 3. Адрес указывает на три целых числа в куче: 1, 2, 3.</desc>
<defs><marker id="array-slice-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#8b5cf6"/></marker></defs>
<rect x="1" y="1" width="718" height="518" rx="14" fill="#71717a" fill-opacity="0.025" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="22" y="34" font-size="21" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Массив и срез</text>
<text x="22" y="58" font-size="14" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Два способа хранения элементов</text>
<rect x="20" y="78" width="680" height="242" rx="10" fill="#71717a" fill-opacity="0.035" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="36" y="102" font-size="15" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">СТЕК  /  локальные переменные</text>
<rect x="38" y="117" width="310" height="184" rx="10" fill="#71717a" fill-opacity="0.035" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<rect x="372" y="117" width="310" height="184" rx="10" fill="#71717a" fill-opacity="0.035" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="52" y="142" font-size="16" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Фиксированный массив</text>
<text x="52" y="165" font-size="14" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">int[4] damageEvents</text>
<text x="89.5" y="190" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[0]</text>
<rect x="55" y="199" width="69" height="47" rx="0" fill="#71717a" fill-opacity="0.11" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="89.5" y="229" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">15</text>
<text x="158.5" y="190" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[1]</text>
<rect x="124" y="199" width="69" height="47" rx="0" fill="#71717a" fill-opacity="0.11" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="158.5" y="229" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">20</text>
<text x="227.5" y="190" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[2]</text>
<rect x="193" y="199" width="69" height="47" rx="0" fill="#71717a" fill-opacity="0.11" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="227.5" y="229" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">10</text>
<text x="296.5" y="190" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[3]</text>
<rect x="262" y="199" width="69" height="47" rx="0" fill="#71717a" fill-opacity="0.11" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="296.5" y="229" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">5</text>
<text x="52" y="271" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="1">4 элемента внутри значения</text>
<text x="52" y="289" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Длина входит в тип int[4]</text>
<text x="386" y="142" font-size="16" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Срез с данными в куче</text>
<text x="386" y="165" font-size="14" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">int[] objectIds</text>
<rect x="389" y="192" width="145" height="55" rx="5" fill="#8b5cf6" fill-opacity="0.1" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<rect x="534" y="192" width="130" height="55" rx="5" fill="#71717a" fill-opacity="0.08" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="461" y="213" font-size="14" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1">Адрес</text>
<text x="461" y="233" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="1">данных</text>
<text x="599" y="214" font-size="14" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">Length</text>
<text x="599" y="235" font-size="17" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">3</text>
<text x="386" y="273" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="1">В срезе — адрес и длина</text>
<text x="386" y="291" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Элементы находятся отдельно</text>
<rect x="20" y="344" width="680" height="153" rx="10" fill="#8b5cf6" fill-opacity="0.035" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="36" y="369" font-size="15" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">КУЧА  /  выделенный буфер</text>
<text x="36" y="391" font-size="13" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">heap int[visibleCount]</text>
<text x="36" y="439" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">visibleCount = 3</text>
<text x="36" y="462" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.75">Элементы записаны циклом.</text>
<text x="434.5" y="411" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[0]</text>
<rect x="389" y="420" width="91" height="47" rx="0" fill="#8b5cf6" fill-opacity="0.11" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<text x="434.5" y="450" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">1</text>
<text x="525.5" y="411" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[1]</text>
<rect x="480" y="420" width="91" height="47" rx="0" fill="#8b5cf6" fill-opacity="0.11" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<text x="525.5" y="450" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">2</text>
<text x="616.5" y="411" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">[2]</text>
<rect x="571" y="420" width="91" height="47" rx="0" fill="#8b5cf6" fill-opacity="0.11" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<text x="616.5" y="450" font-size="20" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">3</text>
<path d="M461 247 V258 H360 V442 H388" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#array-slice-arrow)"/>
<text x="22" y="510" font-size="12" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Адреса и расположение блоков показаны условно.</text>
</svg>
<figcaption style="font-size:.85em;opacity:.8;text-align:center;margin-top:.5rem">Срез содержит адрес области данных и количество элементов, а не сами элементы.</figcaption>
</figure>

Количество элементов фиксированного массива входит в его тип. У среза длина хранится вместе с адресом и может определяться во время выполнения. Сам по себе тип `int[]` не означает владение памятью: в этом примере переменная `objectIds` владеет буфером, полученным через `heap`.

Память, выделенная через `heap int[count]`, не заполняется нулями автоматически. Перед чтением элементов необходимо записать в них значения. Именно это делает цикл в `ProcessVisibleObjects`.

> **Важно:** Динамически выбранный размер не означает, что буфер автоматически расширяется. После выделения памяти в этом примере количество элементов остаётся заданным при создании.

### Выделение памяти для экземпляра структуры

`heap` можно использовать не только для последовательности элементов, но и для отдельного экземпляра структуры. Например, при создании состояния объекта:

```cvolo tab="Обычная инициализация"
var point = Point
{
    X = 10,
    Y = 20
};
```

```cvolo tab="Выделение в куче"
var point = heap Point
{
    X = 10,
    Y = 20
};
```

В первой вкладке создаётся обычное локальное значение. Во второй компилятор выделяет память для `Point` в куче и инициализирует экземпляр в этой памяти. Через переменную `point` можно обращаться к координатам обычным способом:

```cvolo
point.X += 5;
Console.WriteLine(point.X); // 15
```

В обоих вариантах тип переменной `point` - `Point`. При обычной инициализации поля хранятся внутри локального значения. При использовании `heap` компилятор хранит служебный адрес выделенного экземпляра и отслеживает владение памятью. Для доступа к полям не требуется явно разыменовывать указатель.

<figure style="margin:1.35rem 0">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 521" width="720" height="521" role="img" aria-labelledby="point-storage-title point-storage-desc" style="display:block;width:100%;max-width:720px;height:auto;margin:0 auto;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:inherit">
<title id="point-storage-title">Обычное значение Point и значение Point в куче</title>
<desc id="point-storage-desc">Слева локальный Point содержит поля X и Y. Справа локальная переменная хранит служебный адрес выделенного экземпляра Point в куче. В обоих случаях тип переменной Point, доступ к полям одинаковый.</desc>
<defs><marker id="point-storage-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#8b5cf6"/></marker></defs>
<rect x="1" y="1" width="718" height="519" rx="14" fill="#71717a" fill-opacity="0.025" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="22" y="34" font-size="21" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Два способа хранения Point</text>
<text x="22" y="58" font-size="14" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.72">Одинаковый тип, разное размещение данных</text>
<rect x="20" y="76" width="330" height="421" rx="10" fill="#71717a" fill-opacity="0.025" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<rect x="370" y="76" width="330" height="421" rx="10" fill="#71717a" fill-opacity="0.025" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<text x="36" y="102" font-size="16" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Обычное значение</text>
<text x="386" y="102" font-size="16" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">Значение в куче</text>
<text x="36" y="126" font-size="13" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">var Point point =</text>
<text x="36" y="145" font-size="13" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">    Point { X = 10, Y = 20 };</text>
<text x="386" y="126" font-size="13" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">var Point point =</text>
<text x="386" y="145" font-size="12.5" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">    heap Point { X = 10, Y = 20 };</text>
<rect x="36" y="160" width="298" height="150" rx="10" fill="#71717a" fill-opacity="0.045" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<rect x="386" y="160" width="298" height="150" rx="10" fill="#71717a" fill-opacity="0.045" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="50" y="184" font-size="13" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">СТЕК  /  локальное значение</text>
<text x="400" y="184" font-size="13" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">СТЕК  /  локальная переменная</text>
<text x="50" y="207" font-size="14" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">point : Point</text>
<text x="400" y="207" font-size="14" font-weight="500" text-anchor="start" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">point : Point</text>
<rect x="51" y="218" width="268" height="52" rx="5" fill="#71717a" fill-opacity="0.1" stroke="#71717a" stroke-opacity=".8" stroke-width="1.2"/>
<path d="M185 218 V270" fill="none" stroke="#71717a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
<text x="118" y="250" font-size="16" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">X = 10</text>
<text x="252" y="250" font-size="16" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">Y = 20</text>
<text x="50" y="291" font-size="12.5" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.8">Поля размещены внутри значения</text>
<rect x="401" y="218" width="268" height="52" rx="5" fill="#8b5cf6" fill-opacity="0.1" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<text x="535" y="240" font-size="15" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1">Адрес экземпляра</text>
<text x="535" y="258" font-size="12" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.75">служебное хранение</text>
<text x="400" y="291" font-size="12.5" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.8">Тип переменной остаётся Point</text>
<rect x="36" y="342" width="298" height="131" rx="10" fill="#8b5cf6" fill-opacity="0.025" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<rect x="386" y="342" width="298" height="131" rx="10" fill="#8b5cf6" fill-opacity="0.055" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="50" y="367" font-size="13" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">КУЧА</text>
<text x="400" y="367" font-size="13" font-weight="650" text-anchor="start" fill="currentColor" opacity="1">КУЧА</text>
<text x="185" y="410" font-size="15" font-weight="500" text-anchor="middle" fill="currentColor" opacity="0.75">Не используется</text>
<text x="185" y="432" font-size="13" font-weight="400" text-anchor="middle" fill="currentColor" opacity="0.72">для этого значения</text>
<text x="400" y="390" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="1">Выделенная память для Point</text>
<rect x="401" y="401" width="268" height="46" rx="5" fill="#8b5cf6" fill-opacity="0.12" stroke="#8b5cf6" stroke-opacity=".8" stroke-width="1.2"/>
<path d="M535 401 V447" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
<text x="468" y="430" font-size="16" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">X = 10</text>
<text x="602" y="430" font-size="16" font-weight="600" text-anchor="middle" fill="currentColor" opacity="1" font-family="ui-monospace, SFMono-Regular, Consolas, Liberation Mono, monospace">Y = 20</text>
<path d="M535 270 V280 H675 V424 H669" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#point-storage-arrow)"/>
<text x="400" y="465" font-size="12" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.82">Поля инициализируются на месте</text>
<text x="22" y="511" font-size="13" font-weight="400" text-anchor="start" fill="currentColor" opacity="0.8">В обоих вариантах доступ к полям: point.X и point.Y.</text>
</svg>
<figcaption style="font-size:.85em;opacity:.8;text-align:center;margin-top:.5rem">Упрощённая модель хранения без учёта оптимизаций.</figcaption>
</figure>

`heap` влияет на способ хранения и управления памятью. Он не нужен для каждого экземпляра структуры: в данном примере `Point` небольшой, поэтому обычного локального значения, как правило, достаточно.

### Выделение памяти с вызовом конструктора

Если у структуры есть конструктор, его можно вызвать при выделении памяти в куче. Например, воспользуемся типом `PlayerState` и его конструктором из предыдущей статьи:

```cvolo
var player = heap PlayerState(10, 20, 100);
```

Сначала выделяется память для экземпляра, затем конструктор инициализирует его непосредственно в этой памяти. Обращение к `player.Health` при этом не отличается от обращения к полю обычного локального экземпляра.

## Освобождение памяти

Динамически выделенную память необходимо освобождать, когда она больше не нужна. В безопасном коде Cvolo компилятор управляет освобождением памяти для локальных значений, созданных через `heap`, с учётом их владения. В приведённых примерах программисту не нужно вручную вызывать функцию освобождения.

Например, буфер `objectIds` из функции `ProcessVisibleObjects` перестаёт быть нужен при завершении этой функции. Если владение буфером не было передано другому значению, выделенная память освобождается при выходе из функции.

Для отдельного экземпляра структуры, созданного через `heap`, компилятор вызывает его деструктор (если он объявлен) перед освобождением памяти. Это продолжение механизма, рассмотренного в [разделе 4.8 «Конструкторы и деструкторы»](4-8-constructors-and-destructors.md). В текущей реализации не следует распространять эту гарантию на автоматическое уничтожение каждого элемента динамического буфера структур с деструкторами. В показанном примере буфер содержит обычные значения `int`, которым деструктор не требуется.

При этом выделение в куче не делает значение бессрочным: его время жизни определяется правилами владения, а не самим фактом использования `heap`.

Следующая симуляция показывает принцип выделения и освобождения блоков памяти. Это абстрактный пул блоков фиксированного размера, а не модель реального аллокатора Cvolo или его правил владения.

```diagram
{
  "title": "Аллокатор фиксированных блоков",
  "width": 740,
  "caption": "Учебная модель. Выделяется первый свободный блок; можно освободить конкретный занятый блок.",
  "controls": [
    {
      "kind": "blocks",
      "id": "heap",
      "label": "Блоки по 16 байт",
      "count": 8,
      "blockBytes": 16,
      "default": 37
    }
  ],
  "body": {
    "kind": "column",
    "gap": 15,
    "children": [
      {
        "$mask": "heap",
        "pick": "layout"
      },
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "metric",
            "title": "Capacity",
            "code": {
              "$format": "bytes",
              "value": {
                "$mask": "heap",
                "pick": "capacity"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 24
            }
          },
          {
            "kind": "metric",
            "title": "Used",
            "code": {
              "$format": "bytes",
              "value": {
                "$mask": "heap",
                "pick": "used"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 24
            }
          },
          {
            "kind": "metric",
            "title": "Free",
            "code": {
              "$format": "bytes",
              "value": {
                "$mask": "heap",
                "pick": "free"
              }
            },
            "width": 180,
            "style": {
              "valueSize": 24
            }
          }
        ]
      }
    ]
  }
}
```

## Когда использовать стек и кучу?

| Особенность | Стек | Куча |
| --- | --- | --- |
| Типичный случай | Небольшие локальные значения и массивы фиксированного размера | Динамические или большие объёмы данных |
| Размер данных | Обычно известен во время компиляции | Может определяться во время выполнения |
| Выделение памяти | В рамках выполнения функции | Явно через `heap` |
| Освобождение памяти | При завершении соответствующего времени жизни | Автоматически при прекращении владения выделенной памятью |

Выбирайте обычные локальные значения, когда динамическое выделение не требуется. Используйте `heap`, когда этого требует объём или способ использования данных.

## Что дальше

В следующей статье, [4.10 «Владение, копирование и перемещение»](4-10-ownership.md), рассмотрим, как Cvolo определяет, кто отвечает за значение и его ресурсы при присваиваниях и вызовах функций.
