# 1.1 Первая программа

Для консольного вывода hosted-программа подключает стандартную библиотеку `System`:

```cvolo
using System;

int main() {
    Console.WriteLine("Hello, Cvolo!");
    return 0;
}
```

## Что здесь происходит

- `using System;` подключает поверхность стандартной библиотеки `System` к текущему исходному файлу и позволяет использовать `Console` без полного префикса `System.Console`.
- `int main()` — точка входа executable-программы.
- `Console.WriteLine(...)` выводит строку в консоль.
- Именно в `main` выражение `return 0;` возвращает host-среде код завершения процесса `0`. В обычной функции `return` возвращает значение вызывающему коду.

```diagram
{
  "title": "Выполнение первой программы",
  "width": 720,
  "caption": "using System — директива для разрешения имён, а не выполняемая команда.",
  "controls": [
    {
      "kind": "steps",
      "id": "step",
      "label": "Шаг",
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
            "title": "Текущая инструкция",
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
            "title": "Консоль",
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
            "title": "Код завершения",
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

## Вывод программы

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
