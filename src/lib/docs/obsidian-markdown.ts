/**
 * Translate ordinary Obsidian note links before Book resolves Markdown paths.
 * Inline code and escaped links remain literal; embeds are not note links.
 */
export function normalizeWikiLinks(markdown: string): string {
  return markdown.replace(/(`+)[^\n]*?\1|\\\[|!?\[\[([^\]\n]+)\]\]/g, (whole, code, body) => {
    if (code || !body || whole.startsWith('!') || whole.startsWith('\\')) return whole;

    const separator = body.indexOf('|');
    const target = (separator === -1 ? body : body.slice(0, separator)).trim();
    const label = (separator === -1 ? target : body.slice(separator + 1)).trim();
    if (!target || !label) return whole;

    const hash = target.indexOf('#');
    const file = hash === -1 ? target : target.slice(0, hash);
    const heading = hash === -1 ? '' : target.slice(hash + 1);
    if (!file || heading.startsWith('^') || /[:\\]/.test(file)) return whole;

    const filename = /\.md$/i.test(file) ? file : file + '.md';
    const href = filename.split('/').map(encodeURIComponent).join('/') +
      (heading ? '#' + encodeURIComponent(heading) : '');
    const safeLabel = label.replace(/[\\[\]]/g, '\\$&');
    return '[' + safeLabel + '](' + href + ')';
  });
}

const calloutKinds: Record<string, string> = {
  note: 'note', info: 'note', todo: 'note', abstract: 'note', summary: 'note', tldr: 'note',
  tip: 'tip', hint: 'tip', important: 'important', success: 'tip', check: 'tip', done: 'tip',
  question: 'note', help: 'note', faq: 'note', warning: 'warning', attention: 'warning',
  caution: 'caution', failure: 'caution', fail: 'caution', missing: 'caution',
  danger: 'caution', error: 'caution', bug: 'caution', example: 'note', quote: 'note', cite: 'note'
};

/** Parse the first line of a rendered Markdown callout. Unknown types remain ordinary quotes. */
export function parseCalloutHeader(line: string) {
  const match = /^\[!([a-z]+)\]([+-]?)(?:[ \t]+(.*))?$/i.exec(line.trim());
  if (!match) return null;
  const kind = match[1].toLowerCase();
  if (!Object.hasOwn(calloutKinds, kind)) return null;
  return { kind: calloutKinds[kind], title: match[3]?.trim() ?? '', folded: match[2] === '-', collapsible: match[2] !== '' };
}
