import { createHighlighter, type HighlighterCore } from 'shiki';
import type { CodeTokens } from '../../../packages/visuals/src/index.ts';
import { inferLanguage, highlightTokens } from './highlight-tokens.ts';
import cvoloGrammar from '../grammars/cvolo.tmLanguage.json' with { type: 'json' };
import layoutGrammar from '../grammars/cvolo-layout.tmLanguage.json' with { type: 'json' };
import projectGrammar from '../grammars/cvolo-project.tmLanguage.json' with { type: 'json' };

let highlighterPromise: Promise<HighlighterCore> | undefined;

function getHighlighter() {
  highlighterPromise ??= createHighlighter({
    themes: ['github-light', 'github-dark'],
    langs: [
      { ...cvoloGrammar, name: 'cvolo', aliases: ['cvo'] } as any,
      { ...layoutGrammar, name: 'cvolo-layout', aliases: ['layout'] } as any,
      { ...projectGrammar, name: 'cvolo-project', aliases: ['cvolo-project', 'cvproj'] } as any,
      'json',
      'toml',
      'xml',
      'c',
      'llvm',
      'markdown',
      'bash',
      'javascript',
      'typescript',
      'diff'
    ]
  });
  return highlighterPromise;
}

export async function highlightCode(code: string, requestedLanguage?: string) {
  const language = inferLanguage(code, requestedLanguage);
  if (language === 'text') {
    return {
      language: requestedLanguage || 'text',
      html: `<pre class="shiki plain-code" tabindex="0"><code>${escapeHtml(code)}</code></pre>`
    };
  }

  const highlighter = await getHighlighter();
  try {
    return {
      language,
      html: highlighter.codeToHtml(code, {
        lang: language,
        themes: {
          light: 'github-light',
          dark: 'github-dark'
        },
        defaultColor: 'light'
      })
    };
  } catch {
    return {
      language: requestedLanguage || 'text',
      html: `<pre class="shiki plain-code" tabindex="0"><code>${escapeHtml(code)}</code></pre>`
    };
  }
}

/** Convert two Shiki token streams to portable dual-theme color spans. */
export async function highlightDiagramCode(code: string, requestedLanguage: string): Promise<CodeTokens | undefined> {
  if (inferLanguage(code, requestedLanguage) === 'text') return undefined;
  return highlightTokens(await getHighlighter(), code, requestedLanguage);
}

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
