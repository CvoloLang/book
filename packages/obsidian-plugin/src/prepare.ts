import { diagramFenceFormat, normalizeDiagramDocument, parseDiagramDocument, type DiagramFormat } from '../../../scripts/lib/diagram-formats.ts';
import { mergeStyleLibrary, styleName } from '../../visuals/src/styles.ts';

export type StyleLibraries = Record<string, string>;

/** Prefer the authored fence format; Live Preview may not expose section metadata. */
export function resolveFormat(source: string, openingLine?: string): DiagramFormat {
  const info = openingLine?.match(/^[\s>]*(?:`{3,}|~{3,})\s*(.*?)\s*$/)?.[1];
  if (info && /^diagram(?:\s|$)/i.test(info)) {
    if (info.trim().toLowerCase() !== 'diagram') return diagramFenceFormat(info)!;
    if (source.trimStart().startsWith('{')) return 'json';
    // Some Obsidian views omit the fence arguments from section information.
    return 'toml';
  }
  return source.trimStart().startsWith('{') ? 'json' : 'toml';
}

/** Resolve only bundled, declarative libraries; never load scripts or remote files. */
export function prepareDiagram(source: string, format: DiagramFormat, libraries: StyleLibraries): string {
  const normalized = normalizeDiagramDocument(source, format);
  const document = JSON.parse(normalized);
  if (document.styleLibrary === undefined) return normalized;
  if (typeof document.styleLibrary !== 'string') throw new Error('Diagram: invalid style library name');
  const match = /^(.*)\.(json|toml)$/.exec(document.styleLibrary);
  const name = styleName(match ? match[1] : document.styleLibrary, 'styleLibrary');
  const formats = match ? [match[2]] : ['toml', 'json'];
  for (const extension of formats) {
    const key = name + '.' + extension;
    if (!Object.hasOwn(libraries, key)) continue;
    const input = libraries[key];
    if (input.length > 32000) throw new Error('Diagram: style library exceeds 32,000 characters');
    const library = parseDiagramDocument(input, extension === 'json' ? 'json' : 'toml');
    if (Object.keys(library).length !== 1 || !Object.hasOwn(library, 'styles')) {
      throw new Error('Diagram: style library requires a styles table');
    }
    return mergeStyleLibrary(normalized, library.styles);
  }
  throw new Error('Diagram: missing style library ' + document.styleLibrary);
}
