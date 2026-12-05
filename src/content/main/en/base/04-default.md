# 4. Default Values (`default`)

The `default` operator forms the initial value of a type as defined by the language. It is not a Base method, but its behavior depends on certain canonical SDK types, especially `Option<T>`.

For numbers the default value is zero, for `bool` it is `false`, and for an optional value it is `None`. Not every type has a valid initial state. The compiler checks whether `default` can be formed, rather than merely determining how much memory to fill with zero bytes.

## Syntax

The type can be specified explicitly or obtained from context:

```cvolo tab="From context"
int count = default;
bool enabled = default;
```

```cvolo tab="Explicit type"
val count = default(int);
val enabled = default(bool);
```

In both cases `count` contains `0` and `enabled` contains `false`. The contextual form requires a known expected type. For example, `val count = default;` does not provide enough information for type inference.

Do not confuse `default` with the `default` branch of `switch`, a default function argument, or `where default`. These use the same keyword but belong to different language mechanisms.

## Eligible Types

Defaultability is determined recursively, independently of the value's copy classification.

| Type | Condition or result |
| --- | --- |
| Integer and floating-point types, `char` | Zero value. |
| `bool` | `false`. |
| `enum` | Zero representation of the underlying storage type. |
| Canonical `Option<T>` | `None`. |
| Fixed-size array | Every element must admit `default` in that context. |
| `struct` | No destructor; all fields admit the corresponding initialization. |
| `[Error]` union | Special rule for eligible error variants. |
| Raw pointer | Allowed in `unsafe` or in the designated embedded struct field context. |
| Native delegate | Allowed in `unsafe`. |

Having a default value does not mean that it satisfies application requirements. For example, the zero code of an enum need not correspond to a declared named variant if the enum explicitly uses nonzero codes.

## Structural Initialization

Consider network connection statistics. Initially no packets have been received or sent, and the connection is not established:

```cvolo
struct ConnectionStats
{
    int Received;
    int Sent;
    bool Connected;
}

int main()
{
    ConnectionStats stats = default;

    if (stats.Received != 0 || stats.Sent != 0)
    {
        return 1;
    }

    return stats.Connected ? 2 : 0;
}
```

The compiler creates the structure by forming the default value for each field. All fields in this example admit such initialization.

Contextual `default` can also be used for individual fields:

```cvolo
ConnectionStats stats = ConnectionStats
{
    Received = default,
    Sent = default,
    Connected = true
};
```

This does not mean that arbitrary remaining fields may be omitted. Every field here has a value, either explicitly or through `default`.

### Nested Values

For a composite value, the rule applies recursively to its fields. For example, a structure containing two points with integer coordinates will have four zero coordinates.

For an array of three integers:

```cvolo
int[3] samples = default(int[3]);
```

All three elements have value `0`. The same expression may be invalid for an array of resource objects.

Object size and defaultability are independent properties. A large structure with numeric fields can be defaultable, while a small structure with a mandatory non-null reference may not be.

## `default` and Constructors

`default` does not invoke a user-defined constructor. If a type establishes its initial state through a constructor, the two creation forms can yield different values:

```cvolo
struct RetryPolicy
{
    int Attempts;
}

extension RetryPolicy
{
    RetryPolicy(int attempts)
    {
        Attempts = attempts;
    }
}

int main()
{
    val configured = RetryPolicy(3);
    val zero = default(RetryPolicy);

    if (configured.Attempts != 3)
    {
        return 1;
    }

    return zero.Attempts == 0 ? 0 : 2;
}
```

The second value is formed directly from the fields. A private constructor or private fields do not by themselves prevent structural `default` if those fields admit it. Consequently, application-level value invariants cannot be enforced solely by a private constructor.

## Optional Values

The special contract of `Option<T>` is that the empty variant does not require constructing `T`:

```cvolo
string? label = default;
Option<int> number = default;
```

Both containers have the active variant `None`. Although an individual `string` has no valid `default`, an optional string admits an empty state.

This rule applies to canonical `Option<T>`. An arbitrary union with similar variants does not automatically acquire the contract:

```cvolo
union Selection
{
    void None;
    int Index;
}

Selection selected = default(Selection); // Error: user-defined union without a special contract.
```

For `Selection`, select a variant explicitly. Likewise, ordinary `Result<T, E>` does not acquire a default value merely from its shape.

## The Special Case of `[Error]`

Unions marked `[Error]` have a special rule for forming a zero initial representation: every variant carrying data must admit the corresponding initialization. This makes it possible to form the initial state used by error handling.

```cvolo
[Error]
union Failure
{
    int Code;
    int Detail;
}

Failure initial = default(Failure);
```

This is a special facility, not a general rule for all unions. Ordinary non-null references, resource types, and ineligible nested values do not become eligible because of `[Error]`. A raw pointer directly inside a union variant does not receive the permission reserved for struct fields.

For an application API, explicitly selecting the desired error variant is preferable so that the meaning of the initial state is clear.

## Types Without a Valid Default Value

The following types have no valid default value:

```cvolo
val title = default(string); // Error: no safe initial value is defined.
```

```cvolo
ref int reference = default(ref int); // Error: a reference must refer to an existing value.
```

`default` is also disallowed for `void`, ordinary slices, safe delegates, raw unions, and structures with destructors.

Types imported from packages are a separate case. The compiler uses verified information about the eligibility of their initial state. Without the corresponding proof, field descriptions alone do not establish defaultability.

### Raw Pointers

In a general safe context, `default(void*)` is forbidden. However, the compiler permits forming a zero raw pointer directly in its corresponding struct field:

```cvolo
struct NativeSlot
{
    void* Address;
    int Tag;
}

NativeSlot slot = NativeSlot
{
    Address = default,
    Tag = 0
};
```

This is valid formation of an address field, not permission to dereference it in safe code. Working with a raw address still requires `unsafe` and checking the suitability of the memory.

Do not extend the embedded-field rule to arbitrary local pointer declarations, function parameters, or return values.

## Generic Code

```cvolo
T MakeInitial<T>()
{
    return default(T);
}
```

Whether the value can be created is determined by the concrete type argument after substitution. For example, `MakeInitial<int>()` can form zero, whereas `MakeInitial<string>()` must be rejected.

`TrivialCopy` is not proof of defaultability. Copying an existing valid value and forming a new initial value are different operations.

See [5.2, Default Values](../book/05-additional-types/5-2-default-values.md) and [4.8, Constructors and Destructors](../book/04-types/4-8-constructors-and-destructors.md).
