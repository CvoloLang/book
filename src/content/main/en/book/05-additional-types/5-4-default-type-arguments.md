# 5.4 Default Type Arguments

A generic type may have several parameters, but not every parameter needs to be specified on every use. For example, a structure for storing measurements may support different value and timestamp types. If timestamps are usually represented as integers, that type can be made the default argument while preserving the option of explicitly selecting another.

Cvolo uses the `where default` clause for this purpose. It specifies the concrete type to use when the corresponding type argument is omitted.

## Declaring a default type argument

Describe a `Sample<TValue, TTime>` structure that stores a measurement and the time it was obtained. `TValue` determines the measured value's type and `TTime` determines the timestamp type.

```cvolo
struct Sample<TValue, TTime>
    where default TTime : int
{
    TValue Value;
    TTime Timestamp;
}
```

In this declaration:

- `TValue` is a required type parameter;
- `TTime` is a type parameter with a default argument;
- `where default TTime : int` instructs the compiler to substitute `int` when the argument for `TTime` is absent.

Unlike the constraint `where T : Contract`, this specifies the type selected when an argument is missing, rather than a requirement for the type's capabilities.

Create a measurement in which the value is stored as `double` and the timestamp as `int`:

```cvolo tab="Default type argument"
val sample = Sample<double>
{
    Value = 23.5,
    Timestamp = 120
};
```

```cvolo tab="Explicit type arguments"
val sample = Sample<double, int>
{
    Value = 23.5,
    Timestamp = 120
};
```

Both forms create an instance of the same concrete type: `Sample<double, int>`. In the first tab, the compiler substitutes `int` for the omitted second argument.

The instance fields have ordinary concrete types:

```cvolo
double temperature = sample.Value;
int timestamp = sample.Timestamp;
```

## Overriding a default argument

A default argument does not restrict type selection. If a wider timestamp type is needed, specify `long` explicitly:

```cvolo
val sample = Sample<double, long>
{
    Value = 23.5,
    Timestamp = 120
};
```

In this case, `Timestamp` has type `long`. The compiler does not substitute `int` because the second argument has already been supplied.

| Form | Concrete type | Type of `Timestamp` |
| --- | --- | --- |
| `Sample<double>` | `Sample<double, int>` | `int` |
| `Sample<double, int>` | `Sample<double, int>` | `int` |
| `Sample<double, long>` | `Sample<double, long>` | `long` |

`Sample<double>` and `Sample<double, int>` denote the same type, whereas `Sample<double, long>` is another specialization of the same structure. A default argument does not create a distinct user-defined type or require a conversion between the short and full forms.

```diagram
{
  "title": "Default type substitution",
  "width": 720,
  "caption": "Omitting TTime selects int. An explicit long overrides the default.",
  "controls": [
    {
      "kind": "tabs",
      "id": "step",
      "label": "Type spelling",
      "options": [
        {
          "label": "Sample<double>",
          "value": 0
        },
        {
          "label": "Sample<double, int>",
          "value": 1
        },
        {
          "label": "Sample<double, long>",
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
            "id": "syntax",
            "title": "Spelling",
            "width": 400,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "Sample<double>",
                "1": "Sample<double, int>",
                "2": "Sample<double, long>"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "read",
                "1": "read",
                "2": "read"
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
            "id": "value",
            "title": "TValue",
            "width": 180,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "double",
                "1": "double",
                "2": "double"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "read",
                "1": "read",
                "2": "read"
              }
            }
          },
          {
            "kind": "node",
            "id": "time",
            "title": "TTime",
            "width": 180,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "int",
                "1": "int",
                "2": "long"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "read",
                "1": "read",
                "2": "read"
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
            "id": "result",
            "title": "Concrete type",
            "width": 400,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "Sample<double, int>",
                "1": "Sample<double, int>",
                "2": "Sample<double, long>"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "success",
                "1": "success",
                "2": "success"
              }
            }
          }
        ]
      }
    ]
  }
}
```

## Which arguments can be omitted?

Type arguments correspond to parameters in declaration order. If only the first argument is supplied, the compiler uses it for the first parameter and attempts to find declared defaults for the remaining parameters.

For example, both parameters of `Entry` are required:

```cvolo
struct Entry<TValue, TKey>
{
    TValue Value;
    TKey Key;
}
```

The following form is valid:

```cvolo
val entry = Entry<double, int>
{
    Value = 23.5,
    Key = 1
};
```

The following causes an error:

```cvolo
val entry = Entry<double>
{
    Value = 23.5,
    Key = 1
};
```

`TKey` has no default argument. The initializer value `Key = 1` does not supply the missing type argument in the explicitly written `Entry<double>`.

In practice, it is convenient to place parameters with defaults after required parameters. The abbreviated form then preserves argument order without needing a special notation for omitted positions.

## Default type arguments and field values

The `where default` clause selects a **type**, not a field value of that type. For example:

```cvolo
struct Sample<TValue, TTime>
    where default TTime : int
{
    TValue Value;
    TTime Timestamp;
}
```

When constructing `Sample<double>`, the type of `Timestamp` is already determined as `int`, but a value must still be supplied. If timestamps should start at zero, use the `default` expression from [Section 5.2, "Default Values"](5-2-default-values.md):

```cvolo
val sample = Sample<double>
{
    Value = 23.5,
    Timestamp = default
};
```

Two different mechanisms are at work:

- `where default TTime : int` determines the omitted type argument;
- `Timestamp = default` creates a default value of the already determined type `int`.

As a result, `sample.Timestamp` is `0`. Replacing `Timestamp = default` with `Timestamp = 120` preserves the type but changes the field value to `120`.

## Combining defaults with constraints

A default argument can be specified together with a constraint on a type parameter. This is especially useful for types that allow selection of an implementation of an operation but have a suitable implementation for ordinary use.

For example, a game may calculate points using different rules. Define an interface for a scoring rule:

```cvolo
interface IScoreRule
{
    int Calculate(int points);
}

struct StandardRule
{
    int Bonus;
}

extension StandardRule : IScoreRule
{
    int Calculate(int points)
    {
        return points + Bonus;
    }
}

struct DoubleRule
{
    int Bonus;
}

extension DoubleRule : IScoreRule
{
    int Calculate(int points)
    {
        return points * 2 + Bonus;
    }
}
```

Declare a generic type that stores a player's score and the applicable rule. The second type parameter specifies the concrete rule type:

```cvolo
struct Score<TValue, TRule>
    where TRule : IScoreRule
    where default TRule : StandardRule
{
    TValue Value;
    TRule Rule;
}
```

Here `TRule` must conform to `IScoreRule`, and `StandardRule` is used if the second argument is absent. The default type must also satisfy the declared constraint.

Add a function that calculates an integer result for an applicable rule:

```cvolo
int CalculateScore<TRule>(Score<int, TRule> score)
    where TRule : IScoreRule
{
    return score.Rule.Calculate(score.Value);
}
```

Create two instances with different rules:

```cvolo
val normal = Score<int>
{
    Value = 100,
    Rule = (Bonus: 10)
};

val special = Score<int, DoubleRule>
{
    Value = 100,
    Rule = (Bonus: 10)
};

int normalScore = CalculateScore<StandardRule>(normal);
int specialScore = CalculateScore<DoubleRule>(special);
```

`normalScore` is `110`, and `specialScore` is `210`. For ordinary use, `Score<int>` is sufficient, while a different scoring mechanic can explicitly select another implementation.

Notice that `Score` stores a `Rule` field of the concrete type `TRule`. The `where default` clause does not create that instance or invoke its constructor. In both examples, `Rule` is initialized separately.

This makes it possible to design generic types with a convenient default use case without changing their declarations for every new implementation. The same approach can be used for data-processing strategies and allocator selection in collections.

## Restrictions on default arguments

In the current version of Cvolo, default arguments for generic structures, unions, and extension blocks have additional requirements:

- the specified type must exist;
- it must satisfy the corresponding parameter's constraints;
- its copy classification must be `TrivialCopy`.

For example, a type with a destructor cannot be used as a structure parameter's default argument:

```cvolo
struct Resource
{
    int Handle;
}

extension Resource
{
    ~Resource()
    {
    }
}

struct Holder<T, TResource>
    where default TResource : Resource
{
    T Value;
    TResource Data;
}
```

The compiler rejects this declaration with diagnostic `CVL1040`: `Resource` is not classified as `TrivialCopy`. The empty destructor body in this example is deliberately used to demonstrate the classification rule rather than release an actual resource.

These requirements apply specifically to the **default argument**. They do not imply that every explicitly supplied generic type argument must be classified as `TrivialCopy`. Whether an explicit argument is valid depends on the rules of the generic type and the operations performed on it.

[Section 4.10, "Ownership, Copying, and Moving"](../04-types/4-10-ownership.md) explains copy classification in more detail.

## Default type arguments in functions

The same clause is available in generic functions. For example, a function can select one of two values using an index (we will pass `0` or `1`), whose default type is `int`:

```cvolo
T Select<T, TIndex>(T first, T second, TIndex index)
    where default TIndex : int
{
    if (index == 0)
    {
        return first;
    }

    return second;
}
```

Call it with one explicitly specified type argument:

```cvolo tab="Default type argument"
int value = Select<int>(10, 20, 0);
```

```cvolo tab="Explicit type arguments"
int value = Select<int, int>(10, 20, 0);
```

Both tabs return the first supplied value, so `value` is `10`. The compiler uses a single concrete function specialization with type arguments `int, int` rather than two implementations merely because the calls are written differently.

A **type** argument is omitted here, not an ordinary function argument. All three values inside the parentheses are still explicitly passed. Ordinary parameter defaults written with `=` in a function signature are a separate mechanism.

## What's next

The next chapter covers slices, dynamic arrays, and element iteration. Default type arguments will be useful later when designing generic collections with replaceable implementations of individual operations.
