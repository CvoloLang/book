# 4.3 Unions

Unions (`union`) let you create types whose instances can contain **one of several variants of data**. Unlike a structure, which has all its declared fields at the same time, a union has only one active variant at any given moment.

Imagine a program that works with a table. One cell might contain a number, another might contain text, and a third might be empty. We need a type for the **contents of a cell** that can hold any of these values while keeping track of which kind of value it currently contains. A `union` is a good fit for this.

## Declaring a Union

To declare a union, use the `union` keyword. Follow it with the new type's name and list its variants inside curly braces:

```cvolo
union CellValue
{
    int Number;
    string Text;
    void Empty;
}
```

`CellValue` is the name of the declared type. It has three variants:

- `Number` - stores an integer of type `int`;
- `Text` - stores a value of type `string`;
- `Empty` - represents an empty cell and carries no data.

Each variant is declared **in the format `Type Name;`**, like a structure field. However, there is an important difference: all fields of a `struct` exist simultaneously, whereas a `union` instance contains the data of only its active variant.

For a variant that does not need to carry a value, use the type `void`. In this example, that variant is `Empty`. **Its name is not a special keyword**, and a variant without data is optional: a union may consist entirely of variants that carry data.

## Creating a Union Instance

Let's create a `CellValue` instance containing a number:

```cvolo tab="Inferred type"
var cell = CellValue
{
    Number = 42
};
```

```cvolo tab="Explicit type"
var CellValue cell = CellValue
{
    Number = 42
};
```

In both cases, `cell` has type `CellValue`, and its active variant is `Number`. The expression `Number = 42` sets that variant's contents. The `var` modifier allows the variable to be assigned a new value later.

To store a different kind of data, choose a different variant:

```cvolo
CellValue text = CellValue
{
    Text = "Hello"
};

CellValue empty = CellValue
{
    Empty = void
};
```

In `Empty = void`, the expression `void` indicates that the selected variant carries no data.

> **Important:** When creating a `union` instance using curly braces, you must specify **exactly one variant**. You cannot select several variants at once or leave all of them unspecified.

As with structure initialization, you can use `:` instead of `=`:

```cvolo
CellValue cell = CellValue
{
    Number: 42
};
```

> **Recommendation:** Both forms are valid, but we prefer `=` inside curly braces for consistency.

### Contextual Initialization

When the union type is already known from the variable declaration, its name need not be repeated:

```cvolo tab="Short form"
CellValue cell = (Number: 42);
```

```cvolo tab="Full form"
CellValue cell = CellValue { Number = 42 };
```

The short form uses parentheses and `:` to select exactly one variant. For a variant without data, use a form such as `(Empty: void)`. Without a known expected type, `val cell = (Number: 42);` is invalid: a variant name alone does not identify a union type.

Contextual initialization can also be used for fields of composite types, covered in the next article.

```diagram
{
  "title": "Active CellValue variant",
  "width": 720,
  "caption": "One active variant; this is a logical model, not physical ABI layout.",
  "controls": [
    {
      "kind": "tabs",
      "id": "step",
      "label": "Variant",
      "options": [
        {
          "label": "Number",
          "value": 0
        },
        {
          "label": "Text",
          "value": 1
        },
        {
          "label": "Empty",
          "value": 2
        }
      ],
      "default": 0
    }
  ],
  "body": {
    "kind": "column",
    "gap": 18,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "node",
            "id": "type",
            "title": "CellValue",
            "width": 300,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "Number",
                "1": "Text",
                "2": "Empty"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "owner",
                "1": "owner",
                "2": "owner"
              }
            }
          }
        ]
      },
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "node",
            "id": "number",
            "title": "Number",
            "width": 180,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "42",
                "1": "—",
                "2": "—"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "read",
                "1": "neutral",
                "2": "neutral"
              }
            }
          },
          {
            "kind": "node",
            "id": "text",
            "title": "Text",
            "width": 180,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "—",
                "1": "\"hello\"",
                "2": "—"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "read",
                "2": "neutral"
              }
            }
          },
          {
            "kind": "node",
            "id": "empty",
            "title": "Empty",
            "width": 180,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "—",
                "1": "—",
                "2": "void"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "neutral",
                "2": "read"
              }
            }
          }
        ]
      }
    ]
  }
}
```

## Checking the Active Variant

To process a cell's contents, we first need to determine which variant is active. The `switch` construct is particularly well suited to this:

```cvolo
using System;

void PrintCell(CellValue cell)
{
    switch (cell)
    {
        case Number number:
            Console.WriteLine(number);

        case Text text:
            Console.WriteLine(text);

        case Empty:
            Console.WriteLine("The cell is empty");
    }
}
```

In this example:

- `case Number number:` selects the `Number` variant and makes its value available as `number`, of type `int`;
- `case Text text:` selects the `Text` variant and provides its string value as `text`;
- `case Empty:` handles the variant without data, so no additional variable is needed.

Thus, `switch` checks the active variant and makes its contents available. As with `enum`, there is **no automatic fallthrough to the next `case`** after the selected branch executes, so `break` is unnecessary.

### Do You Have to Check Every Variant?

**No, working with a union does not mean you must handle all its variants every time.** For example, if you are only interested in cells containing numbers, you can use `if` with an `is` pattern:

```cvolo
if (cell is Number number)
{
    Console.WriteLine(number);
}
```

The block executes only when `Number` is the active variant. Within the block, `number` contains its value. Other variants simply do not match the condition.

However, a **`switch` without a fallback branch** has an additional rule: the compiler requires every variant of the union to be covered. If you want to handle only some variants, you can add `default`:

```cvolo
switch (cell)
{
    case Number number:
        Console.WriteLine(number);

    default:
        Console.WriteLine("The cell does not contain a number");
}
```

We'll use `default` for all remaining variants throughout these examples because it makes the purpose of the fallback branch immediately clear.

For more about `switch`, see [Section 3.4, "The `switch` Statement"](../03-control-flow/3-4-switch.md).

## Accessing Variant Data Directly

Cvolo lets you access the active variant's data using a dot, as with a structure field. Unlike a structure field, however, a variant can be read only when the compiler can establish that it is active.

```cvolo
CellValue cell = CellValue
{
    Number = 42
};

int number = cell.Number;
```

Initialization selects `Number`, so the compiler permits reading `cell.Number`.

Reading a different variant is rejected:

```cvolo
CellValue cell = CellValue
{
    Text = "Hello"
};

int number = cell.Number; // CVL1607: Number is not the active variant.
```

The same error occurs when the compiler cannot establish which variant is active, for example when receiving a union as a function parameter. Use `is` or `switch` to establish the variant:

```cvolo
if (cell is Number)
{
    Console.WriteLine(cell.Number);
}
```

The `is` check establishes that `Number` is active inside this branch. The binding form `if (cell is Number number)` from the previous section remains valid as well.

### Changing the Active Variant

A plain assignment directly to a variant of a mutable union can select a new active variant:

```cvolo
var cell = CellValue
{
    Number = 42
};

cell.Text = "Hello";
Console.WriteLine(cell.Text);
```

After the assignment, `Text` is active instead of `Number`. Unlike reading an inactive variant, this assignment installs new data and the corresponding tag. A compound assignment such as `cell.Number += 1` reads the previous value first, so it requires proof that `Number` is already active.

> **Important:** Active-variant information applies to a particular point in the program. If different branches select different variants, or a function receives the union by mutable reference, the previous proof may be lost. Check the variant again before reading it. This rule also applies when taking a reference to variant data.

## Differences Between Structures, Enumerations, and Unions

We've now seen three ways to describe user-defined types:

| Construct | What an instance contains |
| --- | --- |
| `struct` | All declared fields at the same time. |
| `enum` | One named variant associated with an integer code. |
| `union` | One active variant, which may contain data of a particular type or no data at all. |

For example, a point's coordinates fit naturally into a `struct`. Task states (`Pending`, `Running`, `Completed`) suit an `enum`. The contents of a table cell, which might be a number, text, or empty, suit a `union`.

Union variants can contain not only built-in types (`int`, `string`, and others) but also user-defined structures and enumerations. This lets you combine different ways of organizing data.

## What's Next

We've explored structures, enums, and unions. In the next article, [4.4, "Type Composition"](4-4-composition.md), we'll see how to use these types together.

Later, we'll return to `union` through `Option<T>` and `Result<T, E>` from the language's `Base` foundation. These types represent the presence or absence of a value and a successful result or an error, respectively.
