# Chapter 1. Getting started

Cvolo is a compiled systems language. Start with the smallest hosted executable, see how `System` is imported, and learn what the entry point returns to the host environment.

This chapter intentionally contains only the first program while the public book is being built out.

## Compiler version

The `main` documentation describes the language under development. Where differences have been identified, the baseline tutorial examples target the published [0.0.21-alpha release](https://github.com/IgorShaposhnikov/Cvolo/releases/tag/v0.0.21-alpha). Features verified only against the [develop/0.0.21 development branch (243d157)](https://github.com/IgorShaposhnikov/Cvolo/tree/243d157dba063c4354f509276d6bfab6f7bea242) are marked separately where differences have been identified. In particular, namespace aliases, automatic struct layout, the `[SequentialLayout]` attribute, project-level native library mappings, and debug information differ between these revisions.

The version number alone does not identify a development-branch build. Pin the compiler tag or commit when checking behavior. Compilation of every tutorial example against both revisions has not yet been automated.
