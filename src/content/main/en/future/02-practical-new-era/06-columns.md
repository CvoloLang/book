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


```diagram cvis
diagram "Two ways to organize particles"
{
    control representation "Representation": tabs
    {
        default = "aos";
        options = [{ label = "AoS"; value = "aos"; }, { label = "SoA"; value = "soa"; }];
    }

    control selected "Particle index": number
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
            text = representation == "aos" ? "One actual struct per element; ordinary reference rules apply." : "Three separate slots; no ref Particle can point to all three.";
        }
    }
}
```

A SoA library must maintain consistent lengths, indices, initialization and cleanup for each column. An ordinary ref Particle cannot refer to disjoint arrays. Growth can invalidate references; resource ownership and borrow checks remain ordinary. Type transformation does not convert values or guarantee SIMD, thread safety or speed. AoS-to-SoA transfer is a separate algorithm.

See [packs](../01-new-era/02-packs.md) and [reflection](../01-new-era/05-reflection.md).

**Related INCs:** [Variadic Generics](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Variadic%20Generics.md) · [Reflection Pack Transformations](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Reflection%20Pack%20Transformations.md) · [Compile-time Evaluation and Static Iteration](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/Inc%20-%20Compile-time%20Evaluation%20and%20Static%20Iteration.md).
