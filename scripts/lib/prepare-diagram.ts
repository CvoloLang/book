import { normalizeDiagramDocument, type DiagramSourceFormat } from './diagram-formats.ts';
import { resolveDiagramStyleLibrary } from './visual-styles.mjs';
import { prepareCodeHighlights } from '@cvolo/visuals';

/** Single server-side preparation pipeline for Book and both CLI exporters.
 * The browser receives only canonical JSON, including resolved styles and tokens. */
export async function prepareDiagram(source: string, format: DiagramSourceFormat = 'json'): Promise<string> {
  if (source.length > 64000) throw new Error('Diagram: source exceeds 64,000 characters');
  const normalized = format === 'cvis'
    ? normalizeDiagramDocument(JSON.stringify((await import('@cvolo/cvis')).compileVisuals(source)))
    : normalizeDiagramDocument(source, format);
  const resolved = await resolveDiagramStyleLibrary(normalized);
  return prepareCodeHighlights(resolved, async (code, language) => {
    const { highlightDiagramCode } = await import('../../src/lib/docs/highlighter.server.ts');
    return highlightDiagramCode(code, language);
  });
}
