# 1.1 Hello World

A hosted Cvolo program can use the standard library through `System`. The smallest console program is:

```cvolo
using System;

int main() {
    Console.WriteLine("Hello, Cvolo!");
    return 0;
}
```

## What happens here

- `using System;` connects the `System` standard-library surface to this source file and lets you use names such as `Console` without spelling the full `System.Console` prefix.
- `int main()` is the entry point of an executable target.
- `Console.WriteLine(...)` writes a line to the console.
- In `main`, `return 0;` returns process exit code `0` to the host environment. In an ordinary function, `return` simply returns a value to the caller.

```diagram
{
  "title": "Running the first program",
  "width": 720,
  "caption": "using System is a name-resolution directive, not a runtime instruction.",
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Step",
      "options": [
        {
          "label": "main()",
          "value": 0
        },
        {
          "label": "Console.WriteLine(...)",
          "value": 1
        },
        {
          "label": "return 0",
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
            "id": "instruction",
            "title": "Current instruction",
            "width": 450,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "main()",
                "1": "Console.WriteLine(...)",
                "2": "return 0"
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
            "id": "console",
            "title": "Console",
            "width": 300,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "—",
                "1": "Hello, Cvolo!",
                "2": "Hello, Cvolo!"
              }
            },
            "tone": {
              "$switch": "step",
              "cases": {
                "0": "neutral",
                "1": "read",
                "2": "read"
              }
            }
          },
          {
            "kind": "node",
            "id": "exit",
            "title": "Exit code",
            "width": 220,
            "code": {
              "$switch": "step",
              "cases": {
                "0": "—",
                "1": "—",
                "2": "0"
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

## Program output

```cvolo smoke
using System;

int main() {
    Console.WriteLine("Hello, Cvolo!");
    return 0;
}
```

```output
Hello, Cvolo!
```
