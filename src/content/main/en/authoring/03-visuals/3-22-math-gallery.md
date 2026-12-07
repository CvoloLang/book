# 3.22 Mathematical formula gallery

A visual test corpus for the actual Visuals `math` element, not screenshots or a separate LaTeX renderer. The examples below range from arithmetic to nested fractions, differential equations and tensor indices. Use the figure menu to inspect the original source, export SVG in both themes, or open a figure in Playground. Switch the site theme and resize the browser to inspect the same formulas under different conditions.

A rendered formula is not proof of correct mathematical typography. In particular, the current bounded TeX subset places limits beside large operators and does not scale `\\left`/`\\right` delimiters to tall content. The last groups intentionally expose these limitations.

## Arithmetic and elementary algebra

```diagram cvis
diagram "Arithmetic and elementary algebra"
{
    column
    {
        width = 620;
        gap = 12;

        text "Addition"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "2+3=5"
        {
            id = "math-sum";
            title = "Addition";
            style = { fontSize = 24; padding = 6; };
        }

        text "Operator precedence"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "(a+b)\\times(c-d)=ac-ad+bc-bd"
        {
            id = "math-precedence";
            title = "Operator precedence";
            style = { fontSize = 24; padding = 6; };
        }

        text "Pythagorean theorem"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "a^2+b^2=c^2"
        {
            id = "math-pythagoras";
            title = "Pythagorean theorem";
            style = { fontSize = 24; padding = 6; };
        }

        text "Euler identity"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "e^{i\\pi}+1=0"
        {
            id = "math-euler";
            title = "Euler identity";
            style = { fontSize = 24; padding = 6; };
        }

        text "Inequalities and signs"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "-1\\leq\\sin(\\theta)\\leq1"
        {
            id = "math-inequality";
            title = "Inequalities and signs";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Indices, powers and Greek letters

```diagram cvis
diagram "Indices, powers and Greek letters"
{
    column
    {
        width = 620;
        gap = 12;

        text "Paired scripts"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x_i^2+y_j^2=r^2"
        {
            id = "math-indexed";
            title = "Paired scripts";
            style = { fontSize = 24; padding = 6; };
        }

        text "Nested powers"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "a^{b^{c^d}}"
        {
            id = "math-exponent";
            title = "Nested powers";
            style = { fontSize = 24; padding = 6; };
        }

        text "Nested subscripts"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x_{i_{j_k}}"
        {
            id = "math-subscript";
            title = "Nested subscripts";
            style = { fontSize = 24; padding = 6; };
        }

        text "Greek alphabet"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\alpha+\\beta+\\gamma+\\delta+\\epsilon+\\theta+\\lambda+\\mu+\\pi+\\rho+\\sigma+\\tau+\\phi+\\omega"
        {
            id = "math-greek";
            title = "Greek alphabet";
            style = { fontSize = 24; padding = 6; };
        }

        text "Tensor indices"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "T^{\\mu\\nu}_{\\alpha\\beta}=g^{\\mu\\rho}g^{\\nu\\sigma}T_{\\rho\\sigma\\alpha\\beta}"
        {
            id = "math-tensor";
            title = "Tensor indices";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Fractions and continued fractions

```diagram cvis
diagram "Fractions and continued fractions"
{
    column
    {
        width = 620;
        gap = 12;

        text "Simple fraction"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{1}{2}+\\frac{1}{3}=\\frac{5}{6}"
        {
            id = "math-fraction";
            title = "Simple fraction";
            style = { fontSize = 24; padding = 6; };
        }

        text "Rational function"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "f(x)=\\frac{x^3-2x+1}{x^2+1}"
        {
            id = "math-rational";
            title = "Rational function";
            style = { fontSize = 24; padding = 6; };
        }

        text "Difference quotient"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{f(x+h)-f(x)}{h}"
        {
            id = "math-difference";
            title = "Difference quotient";
            style = { fontSize = 24; padding = 6; };
        }

        text "Nested numerator and denominator"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{\\frac{a+b}{c-d}}{\\frac{e+f}{g-h}}"
        {
            id = "math-nested";
            title = "Nested numerator and denominator";
            style = { fontSize = 24; padding = 6; };
        }

        text "Continued fraction"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x=1+\\frac{1}{2+\\frac{1}{2+\\frac{1}{2+\\frac{1}{2}}}}"
        {
            id = "math-continued";
            title = "Continued fraction";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Radicals and combinations

```diagram cvis
diagram "Radicals and combinations"
{
    column
    {
        width = 620;
        gap = 12;

        text "Square root"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\sqrt{a^2+b^2}"
        {
            id = "math-root";
            title = "Square root";
            style = { fontSize = 24; padding = 6; };
        }

        text "Quadratic formula"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}"
        {
            id = "math-quadratic";
            title = "Quadratic formula";
            style = { fontSize = 24; padding = 6; };
        }

        text "Pendulum period"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "T\\approx 2\\pi\\sqrt{\\frac{L}{g}}"
        {
            id = "math-pendulum";
            title = "Pendulum period";
            style = { fontSize = 24; padding = 6; };
        }

        text "Combined uncertainty"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "u_d=\\sqrt{u_A^2+u_B^2}"
        {
            id = "math-measurement";
            title = "Combined uncertainty";
            style = { fontSize = 24; padding = 6; };
        }

        text "Nested radicals"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\sqrt{1+\\sqrt{2+\\sqrt{3+\\sqrt{4}}}}"
        {
            id = "math-nested-root";
            title = "Nested radicals";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Calculus and infinite series

```diagram cvis
diagram "Calculus and infinite series"
{
    column
    {
        width = 620;
        gap = 12;

        text "Derivative"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{d}{dx}\\sin(x)=\\cos(x)"
        {
            id = "math-derivative";
            title = "Derivative";
            style = { fontSize = 24; padding = 6; };
        }

        text "Second partial derivative"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{\\partial^2 u}{\\partial t^2}=c^2\\frac{\\partial^2 u}{\\partial x^2}"
        {
            id = "math-partial";
            title = "Second partial derivative";
            style = { fontSize = 24; padding = 6; };
        }

        text "Definite integral"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\int_0^1 x^2\\,dx=\\frac{1}{3}"
        {
            id = "math-integral";
            title = "Definite integral";
            style = { fontSize = 24; padding = 6; };
        }

        text "Geometric series"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\sum_{n=0}^{\\infty}r^n=\\frac{1}{1-r},\\;|r|<1"
        {
            id = "math-series";
            title = "Geometric series";
            style = { fontSize = 24; padding = 6; };
        }

        text "Finite product"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "n!=\\prod_{k=1}^n k"
        {
            id = "math-product";
            title = "Finite product";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Physics and probability

```diagram cvis
diagram "Physics and probability"
{
    column
    {
        width = 620;
        gap = 12;

        text "Mass–energy equivalence"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "E=mc^2"
        {
            id = "math-energy";
            title = "Mass–energy equivalence";
            style = { fontSize = 24; padding = 6; };
        }

        text "Gravitation"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "F=G\\frac{m_1m_2}{r^2}"
        {
            id = "math-gravity";
            title = "Gravitation";
            style = { fontSize = 24; padding = 6; };
        }

        text "Lorentz factor"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\gamma=\\frac{1}{\\sqrt{1-\\frac{v^2}{c^2}}}"
        {
            id = "math-lorentz";
            title = "Lorentz factor";
            style = { fontSize = 24; padding = 6; };
        }

        text "Gaussian density"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "p(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\exp\\left(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right)"
        {
            id = "math-gaussian";
            title = "Gaussian density";
            style = { fontSize = 24; padding = 6; };
        }

        text "Wave equation"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\nabla^2\\phi-\\frac{1}{c^2}\\frac{\\partial^2\\phi}{\\partial t^2}=0"
        {
            id = "math-wave";
            title = "Wave equation";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Advanced equations

```diagram cvis
diagram "Advanced equations"
{
    column
    {
        width = 620;
        gap = 12;

        text "Fourier coefficients"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "c_n=\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi}f(x)e^{-inx}\\,dx"
        {
            id = "math-fourier";
            title = "Fourier coefficients";
            style = { fontSize = 24; padding = 6; };
        }

        text "Heat equation in three dimensions"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{\\partial u}{\\partial t}=\\alpha\\left(\\frac{\\partial^2 u}{\\partial x^2}+\\frac{\\partial^2 u}{\\partial y^2}+\\frac{\\partial^2 u}{\\partial z^2}\\right)"
        {
            id = "math-heat";
            title = "Heat equation in three dimensions";
            style = { fontSize = 24; padding = 6; };
        }

        text "Einstein field equation"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "R_{\\mu\\nu}-\\frac{1}{2}Rg_{\\mu\\nu}+\\Lambda g_{\\mu\\nu}=\\frac{8\\pi G}{c^4}T_{\\mu\\nu}"
        {
            id = "math-einstein";
            title = "Einstein field equation";
            style = { fontSize = 24; padding = 6; };
        }

        text "Time-dependent Schrödinger equation"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "iℏ\\frac{\\partial\\psi}{\\partial t}=-\\frac{ℏ^2}{2m}\\nabla^2\\psi+V\\psi"
        {
            id = "math-schrodinger";
            title = "Time-dependent Schrödinger equation";
            style = { fontSize = 24; padding = 6; };
        }

        text "Iterated integral"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\int_0^1\\int_0^x\\frac{y^2}{\\sqrt{1+x^2+y^2}}\\,dy\\,dx"
        {
            id = "math-double-integral";
            title = "Iterated integral";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Typography stress cases

```diagram cvis
diagram "Typography stress cases"
{
    column
    {
        width = 620;
        gap = 12;

        text "Tall fractions inside radicals"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\sqrt{\\frac{1+\\frac{a^2}{b^2}}{1+\\frac{c^2}{d^2}}}"
        {
            id = "math-tall";
            title = "Tall fractions inside radicals";
            style = { fontSize = 24; padding = 6; };
        }

        text "Delimiters around tall content"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\left(\\frac{\\frac{a}{b}}{\\frac{c}{d}}\\right)^2"
        {
            id = "math-delimiters";
            title = "Delimiters around tall content";
            style = { fontSize = 24; padding = 6; };
        }

        text "Fractions in indices and powers"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "x_{\\frac{a}{b}}^{\\frac{c+d}{e-f}}"
        {
            id = "math-script-fraction";
            title = "Fractions in indices and powers";
            style = { fontSize = 24; padding = 6; };
        }

        text "Mixed nested fractions and roots"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "\\frac{\\sqrt{1+\\frac{x^2}{1+x^2}}}{\\sqrt{1-\\frac{y^2}{1+y^2}}}"
        {
            id = "math-repeated";
            title = "Mixed nested fractions and roots";
            style = { fontSize = 24; padding = 6; };
        }

        text "Compound layout stress expression"
        {
            style = { fontSize = 12; padding = 0; };
        }

        math "F_{\\alpha\\beta}^{\\mu\\nu}=\\frac{\\sum_{k=1}^{n}\\frac{x_k^2}{1+\\sqrt{1+x_k^2}}}{\\sqrt{\\frac{1}{n}\\sum_{j=1}^{n}(y_j-\\mu)^2}}"
        {
            id = "math-compound";
            title = "Compound layout stress expression";
            style = { fontSize = 24; padding = 6; };
        }
    }
}
```

## Font size and alignment

Change font size and horizontal alignment. Both formulas use the same state; the measured layout should adapt without clipping.

```diagram cvis
diagram "Font size and alignment"
{
    control size "Font size": slider
    {
        min = 10;
        max = 32;
        default = 24;
    }

    control alignment "Alignment": select
    {
        default = "center";
        options = [{ value = "start"; label = "Left"; }, { value = "center"; label = "Center"; }, { value = "end"; label = "Right"; }];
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

## Live LaTeX test

Paste any formula into the input. This uses the real runtime and does not require Monaco. Invalid syntax shows a diagnostic and retains the last valid SVG; exports are disabled until the input is valid again. The input is limited to 256 characters (the math element itself accepts up to 512).

```diagram cvis
diagram "Live LaTeX test"
{
    control latex "LaTeX source": text
    {
        maxLength = 256;
        default = "u_d=\\sqrt{u_A^2+u_B^2}";
    }

    control size "Font size": slider
    {
        min = 10;
        max = 32;
        default = 24;
    }

    action resetMath "Reset"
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

## Unsupported TeX: negative test cases

These valid LaTeX expressions are not yet supported by the current bounded renderer. Copy one into the live input above to verify a clear error instead of broken output. They are deliberately not executable diagram fences so they cannot break the documentation build.

**Matrix**

```latex
\begin{pmatrix}a&b\\c&d\end{pmatrix}
```

**Aligned equations**

```latex
\begin{aligned}x+y&=3\\x-y&=1\end{aligned}
```

**Piecewise function**

```latex
f(x)=\begin{cases}x^2&x\geq0\\-x&x<0\end{cases}
```

**Indexed root**

```latex
\sqrt[3]{x}
```

**Limits**

```latex
\lim_{x\to0}\frac{\sin(x)}{x}=1
```

**Vector accent**

```latex
\vec{F}=m\vec{a}
```

**Binomial coefficient**

```latex
\binom{n}{k}=\frac{n!}{k!(n-k)!}
```

**Blackboard bold**

```latex
\mathbb{R}
```

## Visual acceptance checklist

- Fraction bars must cover the numerator and denominator without touching them.
- Radical hooks and overbars must connect; the bar must cover the whole radicand.
- Nested scripts must not overlap the base or each other.
- Adjacent operators need readable spacing; long expressions must remain inside their SVG viewport.
- Compare light and dark SVG exports, font sizes 10 and 32, and narrow and wide browser windows.
- Unsupported commands must produce diagnostics rather than disappear silently.
