# 6. Structure of Arrays: изменение формы данных

> **Будущая концепция (0.0.22).** Это сценарий проектирования, не готовая программа. Синтаксис из проектных INC и новые учебные комбинации отмечены как перспективные; схемы моделируют смысл, а не запускают компилятор.

Моделирование частиц часто хранит множество однотипных значений. Иногда удобнее работать с отдельными массивами координат, чем с массивом структур. Это другая модель данных, а не скрытая оптимизация исходного Particle.


```cvolo
struct Particle
{
    public float X;
    public float Y;
    public float Speed;
}

alias ..ParticleFields =
{
    float X;
    float Y;
    float Speed;
};

struct Columns<..N>
{
    public ..N[];
}

alias ParticleColumns = Columns<..ParticleFields>;
```

Учебное применение поэлементного ..N[] создаёт поля X, Y и Speed с обычными массивными типами, если их образование и использование допустимо. Вместо ручного alias в будущем можно выбирать статические дескрипторы через reflection, но API фильтра и ToPack остаются кандидатами. Не утверждаем конкретный вид владения массивом или allocator.


```diagram cvis
diagram "Два способа организации частиц"
{
    control representation "Представление": tabs
    {
        default = "aos";
        options = [{ label = "AoS"; value = "aos"; }, { label = "SoA"; value = "soa"; }];
    }

    control selected "Индекс частицы": number
    {
        min = 0;
        max = 2;
        default = 1;
    }

    column
    {
        gap = 12;

        column
        {
            gap = 8;
            children = representation == "aos" ? [0, 1, 2].map(index => {
                kind = "row";
                gap = 8;
                children = [
                    { kind = "node"; id = concat("x-", index); title = concat("X=", index + 1); text = concat("Particle[", index, "]"); width = 150; tone = index == selected ? "owner" : "read"; },
                    { kind = "node"; id = concat("y-", index); title = concat("Y=", index + 4); width = 150; tone = index == selected ? "owner" : "read"; },
                    { kind = "node"; id = concat("s-", index); title = concat("Speed=", index + 2); width = 150; tone = index == selected ? "owner" : "read"; }
                ];
            }) : [
                { kind = "row"; gap = 8; children = [0, 1, 2].map(index => { kind = "node"; id = concat("x-", index); title = concat("X[", index, "]"); text = formatNumber(index + 1); width = 150; tone = index == selected ? "owner" : "read"; }); },
                { kind = "row"; gap = 8; children = [0, 1, 2].map(index => { kind = "node"; id = concat("y-", index); title = concat("Y[", index, "]"); text = formatNumber(index + 4); width = 150; tone = index == selected ? "owner" : "read"; }); },
                { kind = "row"; gap = 8; children = [0, 1, 2].map(index => { kind = "node"; id = concat("s-", index); title = concat("Speed[", index, "]"); text = formatNumber(index + 2); width = 150; tone = index == selected ? "owner" : "read"; }); }
            ];
        }

        node
        {
            title = concat("Particle[", selected, "]");
            text = concat("X=", selected + 1, " · Y=", selected + 4, " · Speed=", selected + 2);
            tone = "success";
            width = 500;
        }

        text
        {
            text = representation == "aos" ? "Одна реальная структура на элемент; действуют обычные правила ссылок." : "Три отдельных слота; ref Particle не может указывать на все три.";
        }
    }
}
```

Для SoA библиотеке нужно поддерживать согласованные длины, индексы, инициализацию и cleanup каждой колонки. Нельзя создать обычную ссылку ref Particle на несмежные массивы. Рост может инвалидировать ссылки; владение ресурсами и borrow-проверки остаются обычными. Типовое преобразование не конвертирует значения, не гарантирует SIMD, потокобезопасность или ускорение. Перенос AoS → SoA — отдельный алгоритм.

См. [пакеты](../01-new-era/02-packs.md) и [рефлексию](../01-new-era/05-reflection.md).

**Связанные INC:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).
