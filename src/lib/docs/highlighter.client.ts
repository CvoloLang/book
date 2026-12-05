import { createHighlighter, type Highlighter } from 'shiki';
import { languages, languageForPath } from './highlighting.ts';

let highlighterPromise: Promise<Highlighter> | undefined;

function getHighlighter() {
  highlighterPromise ??= createHighlighter({
    themes: ['github-light', 'github-dark'],
    langs: languages
  });
  return highlighterPromise;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export async function highlightSource(code: string, path: string) {
  const language = languageForPath(path);
  try {
    const highlighter = await getHighlighter();
    return highlighter.codeToHtml(code, {
      lang: language,
      themes: {
        light: 'github-light',
        dark: 'github-dark'
      },
      defaultColor: 'light'
    });
  } catch {
    return `<pre class="shiki plain-code" tabindex="0"><code>${escapeHtml(code)}</code></pre>`;
  }
}
