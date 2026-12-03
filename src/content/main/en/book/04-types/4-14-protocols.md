# 4.14 Protocols

In the preceding article, we used interfaces to describe common operations on different types. For a type to conform to an interface, its extension block must explicitly declare that conformance.

A **protocol** also describes behavioral requirements, but uses structural conformance. The compiler checks whether a concrete type provides the necessary operations. A separate declaration of protocol conformance for each type is unnecessary.

This approach lets one algorithm work with types that may originally have been developed independently.

## Declaring a protocol

Different entities in game code may provide state information for a debug log. For a player, health may be important; for a door, it may be whether the door is open. The logging subsystem need not know the internal structure of each entity.

Declare a `DebugPrintable` protocol:

```cvolo
protocol DebugPrintable
{
    void Print();
}
```

A protocol is declared using the `protocol` keyword. Its body lists the required methods. As with an interface, `void Print();` specifies the operation's signature, not its implementation.

Describe two different types. For this self-contained example, retain only the health field in `PlayerState`. Implement `Print` in their extension blocks:

```cvolo
struct PlayerState
{
    int Health;
}

extension PlayerState
{
    void Print()
    {
        Console.WriteLine($"Player health: {Health}");
    }
}

struct DoorState
{
    bool Open;
}

extension DoorState
{
    void Print()
    {
        if (Open)
        {
            Console.WriteLine("Door is open");
        }
        else
        {
            Console.WriteLine("Door is closed");
        }
    }
}
```

Notice that the extension blocks are declared normally, without `: DebugPrintable`. Both types have a method with the required signature and can satisfy the protocol.

## Using a protocol

A protocol can be used as a function parameter type:

```cvolo
void LogState(ref DebugPrintable state)
{
    state.Print();
}
```

The function accepts a reference to a value that satisfies the protocol. It can use `Print`, but should not access the `Health` or `Open` fields, since they are not part of the contract.

For the declarations above, use the following `main` function (import `System` at the beginning of the file):

```cvolo
int main()
{
    PlayerState player(Health: 70);
    DoorState door(Open: false);

    LogState(ref player);
    LogState(ref door);
    return 0;
}
```

```output
Player health: 70
Door is closed
```

The compiler checks protocol conformance at the point of use and resolves the appropriate implementations for concrete arguments. As with interfaces in the preceding article, this does not require representing the argument as a universal object with hidden heap allocation.

### Checking conformance

Structural conformance does not mean that the compiler accepts arbitrary types. For example, the following type does not provide the required method:

```cvolo
struct LightState
{
    int Intensity;
}

extension LightState
{
    void Describe()
    {
        Console.WriteLine(Intensity);
    }
}
```

```cvolo lines highlight="2"
LightState light(Intensity: 50);
LogState(ref light); // Error: required Print() is missing.
```

`Describe` performs a similar task but does not have the required operation's name. The compiler does not infer semantic similarity between methods. It checks contract requirements, including method signatures and additional protocol constraints.

## Default implementations

A protocol can provide ready-made implementations of some of its operations through an extension block of the protocol itself.

Suppose the debug log should separate each object's state entry. Add a `PrintHeader` method to `DebugPrintable`:

```cvolo
protocol DebugPrintable
{
    void Print();
    void PrintHeader();
}

extension DebugPrintable
{
    void PrintHeader()
    {
        Console.WriteLine("--- Object state ---");
    }
}
```

`PrintHeader` has a default implementation, while the concrete type must still provide `Print`. Update the logging function:

```cvolo
void LogState(ref DebugPrintable state)
{
    state.PrintHeader();
    state.Print();
}
```

Neither `PlayerState` nor its extension block needs to change. When the type is used through the protocol, the compiler can apply the default `PrintHeader` implementation.

If a door requires special formatting, its extension block can contain its own method with that signature:

```cvolo
extension DoorState
{
    void PrintHeader()
    {
        Console.WriteLine("--- Door state ---");
    }

    void Print()
    {
        if (Open)
        {
            Console.WriteLine("Door is open");
        }
        else
        {
            Console.WriteLine("Door is closed");
        }
    }
}
```

This block replaces the previous `extension DoorState`. With the same calls to `LogState`, the output becomes:

```output
--- Object state ---
Player health: 70
--- Door state ---
Door is closed
```

A suitable method on the concrete type takes precedence over the default implementation. This mechanism allows common behavior to be defined in one place while preserving specialization for particular types.

## The `Self` type

Some operations must work not just with any value satisfying a protocol, but with the concrete type of the instance itself. Cvolo provides `Self` in protocol signatures for such requirements.

For example, comparing coordinates requires a method to accept another instance of the same type:

```cvolo
protocol Equatable
{
    bool Equals(Self other);
}
```

`Self` denotes the concrete type whose protocol conformance is being checked. For `Point`, the required signature corresponds to `bool Equals(Point other)`:

```cvolo
struct Point
{
    int X;
    int Y;
}

extension Point
{
    bool Equals(Point other)
    {
        return X == other.X && Y == other.Y;
    }
}
```

```cvolo
bool AreEqual(Equatable first, Equatable second)
{
    return first.Equals(second);
}
```

```cvolo
Point start(X: 10, Y: 20);
Point target(X: 10, Y: 20);

if (AreEqual(start, target))
{
    Console.WriteLine("Coordinates match");
}
```

`Self` is not the name of an arbitrary generic parameter. It denotes the concrete type satisfying the protocol. Both arguments in this call have type `Point`. Do not assume that any two different types can be compared merely because both satisfy `Equatable`: concrete argument types must meet the requirements imposed by `Self`.

## Generic protocols

Sometimes an operation's type is determined not by the instance itself but by a separate type parameter. For example, a single-value storage type must accept and return a value of a specified type:

```cvolo
protocol Storage<T>
{
    void Store(T value);
    T Get();
}

struct Slot<T>
{
    T Value;
}

extension Slot<T>
{
    void Store(T value)
    {
        Value = value;
    }

    T Get()
    {
        return Value;
    }
}
```

`Slot<int>` provides the methods required by `Storage<int>`. Similarly, `Slot<double>` can satisfy `Storage<double>`. No special declaration of conformance needs to be added to `extension Slot<T>`.

Write a function that updates an integer identifier in storage:

```cvolo
void UpdateId(refvar Storage<int> storage, int id)
{
    storage.Store(id);
}
```

```cvolo
var slot = Slot<int>
{
    Value = 10
};

UpdateId(refvar slot, 42);
Console.WriteLine(slot.Get());
```

```output
42
```

Here `T` specifies the stored value's type. Unlike `Self`, it need not match the type of `Slot<T>` itself. Modification is performed through `refvar`, so the original storage is updated.

> **Current-version limitation:** When passing an argument through a generic protocol, the compiler additionally checks the number of generic parameters of the concrete type. For example, `Slot<int>`, with one type parameter, is suitable for a `Storage<int>` parameter; a non-generic structure with identical methods is not necessarily accepted. Checking `where T : Storage<int>` uses a separate mechanism without this arity check. See [5.3, "Generic Constraints"](../05-additional-types/5-3-generic-constraints.md).

## Inheritance and additional requirements

Protocols can inherit requirements from other protocols. For example, if validating an object also requires logging it, declare a more specific contract:

```cvolo
protocol Inspectable : DebugPrintable
{
    bool IsValid();
}
```

A type must satisfy all requirements of `DebugPrintable` and provide `IsValid`. Default implementations declared in the base protocol can also participate in conformance checking.

The `for` clause imposes an additional requirement on the type itself. For example, if a sortable value in an object-processing system must also explicitly conform to `IIdentifiable`, express the contract as follows:

```cvolo
interface IIdentifiable
{
    int Id();
}

protocol Sortable for IIdentifiable
{
    void Sort();
}
```

Having `Sort` is insufficient here: the type must also satisfy `IIdentifiable`. Unlike inheritance through `:`, `for` establishes a dependency on another contract rather than adding that contract's methods to the declared protocol. Chapter 5 discusses generic constraints in more detail.

## Interfaces and protocols

| Property | Interface | Protocol |
| --- | --- | --- |
| Declaration | `interface` | `protocol` |
| Conformance | Explicitly declared in an extension block | Checked structurally |
| Main purpose | Establish that a type belongs to a contract | Use types that provide the required operations |
| Default implementations in an extension of the contract | Not used as an interface mechanism | Supported |
| Type parameters and contract inheritance | Supported | Supported |

An interface is useful when conformance should be intentionally declared by the developer. A protocol is useful when an algorithm depends on a set of type capabilities rather than the type's explicit registration with a particular contract.

Structural conformance does not remove the need to design clear contracts: matching signatures do not guarantee that an arbitrary implementation has the semantics required by an algorithm.

## What's next

[Section 4.15, "Attributes"](4-15-attributes.md) examines additional instructions to the compiler that can be applied to type and function declarations.
