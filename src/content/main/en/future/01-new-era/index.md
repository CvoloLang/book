# What's New in 0.0.22 — New Era

> **Future concept (0.0.22).** Examples illustrate intended behavior, not current compiler support. Candidate syntax and unresolved decisions are identified separately. Interactive figures are teaching models, not Cvolo execution.

We want Cvolo to describe not only concrete types but also rules for constructing types and checking contracts. A physics library could require coordinates, a game could compose entities from components, and network code could select fields into a separate concrete DTO. Ordinary layout, ownership, lifetime and ABI must remain intact.

This chapter groups future ideas by user tasks, not compiler implementation order.

- [1. Behavioral and Data Contracts](01-contracts.md)
- [2. Generic Type Packs](02-packs.md)
- [3. Type Composition and Construction](03-composition.md)
- [4. Unions and Enums](04-results.md)
- [5. Reflection and Type Generation](05-reflection.md)
- [6. Guarantees and Static Evaluation](06-guarantees.md)
- [7. Custom Collections and Ownership](07-collections.md)
- [8. Inspecting the Effective Type](08-tooling.md)

## Status and boundaries

0.0.21 provides the architecture; 0.0.22 is the New Era design; 0.0.23 develops Shared refvar separately. Some directions are agreed, others survive only as reconstructions, while reflection API, static evaluation and public storage contracts remain candidates. Full original Generic Interfaces and Variadic Generics documents have not been recovered. Examples are not release promises or passing tests. File dates cannot replace explicit author decisions: a later short reconstruction may lose older detail.

Tuple, readonly, runtime ECS, full concurrency, arbitrary dynamic invocation and runtime type generation are outside this group. Fixing existing union payload reads is an independent regression, not a feature.

Sources: [New Era context](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Design-Context-RU.md) and [original specification index](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.22/Specifications/README.md). Each article links its own INCs; technical details remain in those sources. Figures are bounded models for understanding intent and recovering user requirements, not proof of compiler behavior.

## Practice

[Practical New Era examples](../02-practical-new-era/index.md) — combining mechanisms in application scenarios.

## Next stage: 0.0.23

[Shared refvar](../03-shared-refvar/index.md) — a separate future borrowing concept, not activated as part of New Era.
