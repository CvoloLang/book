import { createHighlighter, type HighlighterCore } from 'shiki';
import type { CodeTokens } from '@cvolo/visuals';
import { languages, inferLanguage } from './highlighting.ts';

let highlighterPromise: Promise<HighlighterCore> | undefined;

function getHighlighter() {
  highlighterPromise ??= createHighlighter({
    themes: ['github-light', 'github-dark'],
    langs: languages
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
  const language = inferLanguage(code, requestedLanguage);
  if (language === 'text') return undefined;
  const highlighter = await getHighlighter();
  try {
    const light = highlighter.codeToTokensBase(code, { lang: language, theme: 'github-light' });
    const dark = highlighter.codeToTokensBase(code, { lang: language, theme: 'github-dark' });
    function colors(tokens: { content: string; color?: string }[] | undefined, line: string) {
      const entries = tokens ?? [];
      if (entries.map(token => token.content).join('') !== line) return undefined;
      return entries.flatMap(token => Array.from({ length: token.content.length }, () =>
        token.color && /^#[a-f0-9]{6}$/i.test(token.color) ? token.color : undefined));
    }
    const result: CodeTokens = [];
    for (const [index, line] of code.split('\n').entries()) {
      const lightColors = colors(light[index], line);
      const darkColors = colors(dark[index], line);
      if (!lightColors || !darkColors) return undefined;
      const tokens: CodeTokens[number] = [];
      for (let position = 0; position < line.length; position++) {
        const lightColor = lightColors[position];
        const darkColor = darkColors[position];
        const previous = tokens[tokens.length - 1];
        if (previous && previous.light === lightColor && previous.dark === darkColor) previous.text += line[position];
        else tokens.push({ text: line[position], light: lightColor, dark: darkColor });
      }
      result.push(tokens);
    }
    return result;
  } catch {
    return undefined;
  }
}

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
