# 2.15 Visual styles

Named styles remove repeated visual configuration. `styles` defines local entries, `styleRef` selects one entry, and `style` overrides its properties. `styleLibrary` loads one named file in `config/visuals`, without the extension. Resolution happens before the document enters the engine; SVG and standalone HTML need no TOML file at viewing time.

```toml
[styles.value]
fillOpacity = 0.12
strokeWidth = 1.5
radius = 5

[styles.padding]
fill = "#71717A20"
stroke = "#71717A"
dashed = true
radius = 3
```

```diagram
{
  "title": "Reusable styles",
  "styleLibrary": "memory",
  "styles": {
    "value": {
      "radius": 10
    }
  },
  "body": {
    "kind": "column",
    "gap": 14,
    "children": [
      {
        "kind": "row",
        "gap": 12,
        "children": [
          {
            "kind": "node",
            "title": "Value",
            "tone": "read",
            "styleRef": "value",
            "width": 160
          },
          {
            "kind": "node",
            "title": "Value",
            "tone": "success",
            "styleRef": "value",
            "style": {
              "strokeWidth": 3
            },
            "width": 160
          }
        ]
      },
      {
        "kind": "memory-layout",
        "segments": [
          {
            "name": "Kind",
            "bytes": 1,
            "tone": "read",
            "styleRef": "value"
          },
          {
            "name": "Padding",
            "bytes": 3,
            "styleRef": "padding"
          },
          {
            "name": "Value",
            "bytes": 4,
            "tone": "success",
            "styleRef": "value"
          }
        ]
      }
    ]
  }
}
```

Precedence is engine defaults, TOML, an inline JSON definition with the same name, then element-level overrides. Style references are resolved on the root, elements, memory segments and edges. Tree nodes also support references. This is not CSS: no inheritance, selectors or arbitrary properties. Libraries use Book's simple TOML subset: `[styles.name]` tables, double-quoted strings, numbers and booleans. Duplicate definitions are rejected.

For ordinary layout containers, `style.padding` sets inner spacing from 0 to 80. `width`, `height`, `gap` and `align` remain layout properties. Semantic `tone` follows the active theme; explicit HEX colors remain the same in both themes. Opacity and stroke are separate properties.

The JSON Schema is at `packages/visuals/diagram.schema.json`. For a standalone JSON file, use `$schema` with a relative path or configure file associations in your editor. The schema describes the authoring format; dynamic expressions, references, computation bounds and resulting SVG geometry are additionally checked by the runtime. Nested element errors include a path such as `body.children[0]`, while style errors name the property. Book also reports the source file and fence line.
