# 6. Structure of Arrays: Changing the Data Shape

> **Future concept (0.0.22).** This is a design scenario, not a working program. Syntax from design INCs and new educational combinations are prospective; figures model semantics rather than execute the compiler.

Particle simulations often store many values of one type. Separate coordinate arrays can be more convenient than an array of structures. This is a different data model, not a hidden optimization of Particle.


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

This educational use of elementwise ..N[] creates X, Y and Speed fields with ordinary array types if their formation and use are legal. Reflection may eventually replace the handwritten alias by selecting static descriptors, but filtering and ToPack APIs are candidates. No particular array ownership or allocator is assumed.


```diagram
{
  "title": "Two ways to organize particles",
  "width": 660,
  "controls": [
    {
      "kind": "tabs",
      "id": "scenario",
      "label": "Representation",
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
          "label": "Select i=1",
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
            "text": "Separate borrows or a value; not ref Particle",
            "tone": "neutral",
            "width": 540
          }
        ]
      }
    }
  }
}
```

A SoA library must maintain consistent lengths, indices, initialization and cleanup for each column. An ordinary ref Particle cannot refer to disjoint arrays. Growth can invalidate references; resource ownership and borrow checks remain ordinary. Type transformation does not convert values or guarantee SIMD, thread safety or speed. AoS-to-SoA transfer is a separate algorithm.

See [packs](../01-new-era/02-packs.md) and [reflection](../01-new-era/05-reflection.md).

**Related INCs:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).
