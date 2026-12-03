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


```diagram
{
  "title": "Два способа организации частиц",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Представление",
      "default": "0",
      "options": [
        {
          "label": "AoS",
          "value": "0"
        },
        {
          "label": "SoA",
          "value": "1"
        },
        {
          "label": "Выбор i=1",
          "value": "2"
        }
      ]
    }
  ],
  "body": {
    "kind": "column",
    "gap": 12,
    "children": {
      "$switch": "scenario",
      "cases": {
        "0": [
          {
            "kind": "node",
            "title": "Particle[0]",
            "text": "X=1 · Y=4 · Speed=2",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Particle[1]",
            "text": "X=2 · Y=5 · Speed=3",
            "tone": "owner",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Particle[2]",
            "text": "X=3 · Y=6 · Speed=4",
            "tone": "owner",
            "width": 540
          }
        ],
        "1": [
          {
            "kind": "node",
            "title": "X",
            "text": "1 · 2 · 3",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Y",
            "text": "4 · 5 · 6",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Speed",
            "text": "2 · 3 · 4",
            "tone": "read",
            "width": 540
          }
        ],
        "2": [
          {
            "kind": "node",
            "title": "X[1]",
            "text": "2",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Y[1]",
            "text": "5",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Speed[1]",
            "text": "3",
            "tone": "read",
            "width": 540
          },
          {
            "kind": "node",
            "title": "Particle",
            "text": "Нужны отдельные заимствования или значение; не ref Particle",
            "tone": "neutral",
            "width": 540
          }
        ]
      }
    }
  }
}
```

Для SoA библиотеке нужно поддерживать согласованные длины, индексы, инициализацию и cleanup каждой колонки. Нельзя создать обычную ссылку ref Particle на несмежные массивы. Рост может инвалидировать ссылки; владение ресурсами и borrow-проверки остаются обычными. Типовое преобразование не конвертирует значения, не гарантирует SIMD, потокобезопасность или ускорение. Перенос AoS → SoA — отдельный алгоритм.

См. [пакеты](../01-new-era/02-packs.md) и [рефлексию](../01-new-era/05-reflection.md).

**Связанные INC:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).
