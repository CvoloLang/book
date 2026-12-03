# 5.3 Generic Constraints

In [Section 4.5, "Generic Types"](../04-types/4-5-generics.md), we used type parameters in place of concrete data types. This made it possible to store different values in the same generic structure or process them using one function.

However, not every type is suitable for every task. For example, a metrics subsystem can work with different data sources, but each source must provide an operation to read a metric. The way the data is obtained may vary.

**Generic constraints** specify requirements for type arguments directly in the declaration of a generic structure, union, or function. Cvolo uses `where` for this purpose.

## Interface constraints

[Section 4.13, "Interfaces"](../04-types/4-13-interfaces.md) introduces explicit type contracts. Use an interface to describe a source of integer readings:

```cvolo
interface IReading
{
    int Get();
}
```

For example, in a monitoring system, one source stores the current temperature and another stores the number of processed events. Both can provide readings in integer form.

Declare a structure that contains a data source, and implement the interface for a temperature sensor:

```cvolo
struct TemperatureSensor
{
    int Temperature;
}

extension TemperatureSensor : IReading
{
    int Get()
    {
        return Temperature;
    }
}

struct ReadingSlot<T> where T : IReading
{
    T Source;
}
```

The clause `where T : IReading` means that the type argument for `T` must be a type that conforms to the `IReading` interface.

Its parts are:

- `where` begins the constraint;
- `T` is the type parameter to which the requirement applies;
- `IReading` is the interface against which a concrete type argument is checked.

The `Source` field itself has type `T`, not `IReading`. For example, in `ReadingSlot<TemperatureSensor>` it contains a `TemperatureSensor` instance.

```cvolo
val slot = ReadingSlot<TemperatureSensor>
{
    Source = (Temperature: 24)
};
```

This is a valid type argument because `TemperatureSensor` explicitly implements `IReading` in its extension block.

Now suppose there is another type with a numeric field but no interface implementation:

```cvolo
struct Counter
{
    int Value;
}
```

```cvolo
val slot = ReadingSlot<Counter>
{
    Source = (Value: 24)
};
```

The compiler rejects this example: `Counter` does not satisfy `T : IReading`. Merely containing an integer field says nothing about fulfilling the contract.

This requirement is checked when the concrete generic type is formed, even if the program has not yet called any interface method at that point.

## Constraints on generic functions

Constraints can also be used in function signatures. For example, we need to obtain the current reading from any source that conforms to `IReading`:

```cvolo
int Read<T>(T source) where T : IReading
{
    return source.Get();
}
```

When the function is called, the concrete type argument must satisfy the same contract:

```cvolo
val sensor = TemperatureSensor
{
    Temperature = 24
};

int temperature = Read<TemperatureSensor>(sensor);
```

`temperature` receives the value `24`. The same function can be used with another data source provided its type also conforms to `IReading`.

The constraint is part of the function declaration and is checked by the compiler; it is not an `if` condition evaluated after the call. If the type is unsuitable, the program will not compile.

> **Important:** A `where` constraint does not replace the type parameter `T` with an interface or turn the value into an interface object. It specifies a requirement for a concrete type argument. The Cvolo compiler specializes generic code for the types that are used.

Even an unconstrained generic function is checked when it is specialized. An operation on values of type `T` might be valid for one type but not another. `where` allows this requirement to be expressed in advance as part of the generic code's contract, rather than relying solely on errors in its body.

## Protocol constraints

Interfaces are useful when a type must explicitly implement a particular contract. In some cases, however, we need to use existing types whose authors did not provide that interface.

For these tasks, Cvolo provides protocols, introduced in [Section 4.14, "Protocols"](../04-types/4-14-protocols.md). A protocol describes required operations. Conformance does not require the protocol's name to appear explicitly in an extension block.

For example, a statistics subsystem needs to obtain element counts from different sources. Some sources belong to the application, while others come from external libraries.

```cvolo
protocol Countable
{
    int Count();
}

struct PacketQueue
{
    int Pending;
}

extension PacketQueue
{
    int Count()
    {
        return Pending;
    }
}

struct RenderBatch
{
    int Objects;
}

extension RenderBatch
{
    int Count()
    {
        return Objects;
    }
}
```

Both types have a `Count()` method that satisfies the protocol's requirement. The declarations of `PacketQueue` and `RenderBatch` do not mention `Countable`.

Use the protocol as a constraint for a function that determines whether there is work to do:

```cvolo
bool HasWork<T>(T source) where T : Countable
{
    return source.Count() > 0;
}
```

```cvolo
val queue = PacketQueue
{
    Pending = 0
};

val batch = RenderBatch
{
    Objects = 12
};

bool hasPackets = HasWork<PacketQueue>(queue);
bool hasObjects = HasWork<RenderBatch>(batch);
```

`hasPackets` is `false`, while `hasObjects` is `true`. The function uses a common contract without requiring these two types to share an explicit interface implementation.

When designing such a contract, consider not only the method name but also its parameters and return type. For example, a `Count` method that returns a string does not meet the intended meaning of the protocol above.

> **Current-version limitation:** For a non-generic protocol in a `where` constraint, the compiler checks that methods with the required names exist, but does not fully validate their signatures. Checking the specialized function body may detect an incompatible operation, but does not substitute for checking the complete contract. For generic protocols with concrete type arguments, signature conformance is checked.

### Interface or protocol?

| Constraint | What the compiler checks |
| --- | --- |
| `where T : IReading` | Explicit conformance to the `IReading` interface |
| `where T : Countable` | Presence of required methods, subject to the current-version limitation described above |

A protocol expresses a contract from the perspective of the code consuming it, without requiring the declarations of all suitable types to change first. An interface is suitable when explicitly implementing the contract is part of the type itself.

## Constraints involving generic interfaces

The contract used in a constraint may itself have type parameters. For instance, a data source may return not only integers but also instances of other types:

```cvolo
interface ISource<T>
{
    T Get();
}

struct ValueSource<T>
{
    T Value;
}

extension ValueSource<T> : ISource<T>
{
    T Get()
    {
        return Value;
    }
}
```

Describe a structure that stores a source and its most recently obtained value:

```cvolo
struct Reading<T, TSource> where TSource : ISource<T>
{
    TSource Source;
    T LastValue;
}
```

The first parameter, `T`, specifies the result type, while `TSource` specifies the concrete source type. The constraint connects them: the source must conform to `ISource<T>` specifically.

```cvolo
val reading = Reading<int, ValueSource<int>>
{
    Source = (Value: 24),
    LastValue = 0
};
```

For `Reading<int, ValueSource<int>>`, the compiler checks that `ValueSource<int>` conforms to `ISource<int>`.

In the next example, the arguments are incompatible:

```cvolo
val reading = Reading<int, ValueSource<double>>
{
    Source = (Value: 24.5),
    LastValue = 0
};
```

`ValueSource<double>` implements `ISource<double>`, but the constraint requires `ISource<int>`. Although both interfaces originate from `ISource<T>`, they are different concrete contracts. The compiler rejects this type.

Generic protocols can also be used in constraints. Their type arguments are substituted according to the particular specialization when checking conformance. For example, a protocol for reading a value may be declared as follows:

```cvolo
protocol Readable<T>
{
    T Get();
}

struct ReadingBuffer<T, TSource> where TSource : Readable<T>
{
    TSource Source;
    T LastValue;
}
```

Unlike the interface `ISource<T>`, `Readable<T>` does not require an explicit implementation declaration. When checking `Readable<int>`, the compiler looks for a suitable `Get()` method with return type `int`. The constraint considers parameter and return types, not only the method name. In the current implementation, ordinary method parameter names are not part of the compared signature.

## Concrete type constraints

The current version also permits a concrete type as a constraint:

```cvolo
struct SensorSlot<T> where T : TemperatureSensor
{
    T Sensor;
}
```

`TemperatureSensor` itself is accepted here. Unlike a protocol, matching fields or methods on an unrelated structure is insufficient. The compiler checks type identity and, for structures, also accounts for the embedding chain through `embed`. The details of embedding are not needed for this example.

For interchangeable implementations, an interface or protocol is usually more appropriate: these describe required behavior without tying a generic declaration to one concrete type.

## Multiple constraints

A declaration can have multiple requirements. For example, a source whose readings can be reset must support both reading and resetting:

```cvolo
interface IResettable
{
    void Reset();
}

struct ResettableReading<T>
    where T : IReading
    where T : IResettable
{
    T Source;
}
```

Both constraints must be satisfied simultaneously. Conforming only to `IReading` is insufficient, as is conforming only to `IResettable`.

The same technique can be used to constrain different type parameters, for example `where TSource : IReading` and `where TPolicy : IResettable`.

In the current version of Cvolo, use original contract names in constraints. Type aliases, covered in [Section 5.1, "Type Aliases"](5-1-type-aliases.md), do not replace contract names in constraints on structures, unions, and extension blocks.

## Constraints on extension blocks

A constraint may apply only to a particular extension block rather than the entire generic type.

For example, an ordinary `Box<T>` structure can store values of different types. However, reading a metric makes sense only if the contained value conforms to `IReading`:

```cvolo
struct Box<T>
{
    T Value;
}

extension Box<T> where T : IReading
{
    int Read()
    {
        return Value.Get();
    }
}
```

The `Read()` method is available for `Box<TemperatureSensor>` because its type argument conforms to `IReading`:

```cvolo
val box = Box<TemperatureSensor>
{
    Value = (Temperature: 24)
};

int temperature = box.Read();
```

At the same time, `Box<int>` is itself a valid type:

```cvolo
val number = Box<int>
{
    Value = 42
};
```

However, the `Read()` method from the constrained extension block is unavailable for it. The block constraint does not prohibit constructing `Box<int>`; it determines which specializations can use the methods declared in that block.

This is useful when a base type can be used independently of a particular operation, but only some type arguments need additional capabilities.

## What's next

The next article, [5.4, "Default Type Arguments"](5-4-default-type-arguments.md), introduces types the compiler substitutes when the corresponding arguments are omitted.
