# Chapter 7. Optional Values and Error Handling

Not every operation can return the expected value. A search may fail to find an object, and validation may discover invalid input. In Cvolo, these situations are represented by unions from the language's Base library rather than by runtime exceptions.

This chapter covers `Option<T>`, `Result<T, E>`, ways to handle their variants, and constructs that run final actions when execution leaves a block.
