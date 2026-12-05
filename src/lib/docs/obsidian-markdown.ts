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
