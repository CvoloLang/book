# Future Concepts 0.0.23 — Shared refvar

> **Future concept (0.0.23, REVIEW v5.2).** This is target semantics, not existing compiler behavior. Shared is not activated in INC 11 or New Era 0.0.22. Examples are prospective; figures are teaching models, not Cvolo execution.

The next era aims to allow several sequential borrows of one place without abandoning strict ownership and lifetime. Shared is an aliasing policy, not GC, ARC or concurrency. The 0.0.21 foundation and final 0.0.22 storage contracts are separate prerequisites.

- [1. Shared refvar: Multiple Borrows of One Place](01-shared-borrows.md)
- [2. Ownership, Lifetime and Object Graphs](02-ownership.md)
- [3. Containers, Effects and Identity](03-storage-and-effects.md)
- [4. safe, unbound and Shared Boundaries](04-safety-policies.md)

Sources: [Shared refvar v5.2](https://github.com/IgorShaposhnikov/Cvolo002123/blob/dc2d04b6b69362791c61c4035f76a4ea5430d6e3/0.0.23/Inc%20-%20Shared%20Refvar.md), [0.0.22 storage contracts](../01-new-era/07-collections.md). The source INC remains the technical authority; this book does not approve new rules.
