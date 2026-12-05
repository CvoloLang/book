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

/** Resolve a note-relative or locale-root image; ambiguous basenames are not guessed. */
export function resolveImageAttachment(target: string, sourcePath: string, assets: Record<string, string>): string | undefined {
  if (!/\.(png|jpe?g|gif|webp|avif)$/i.test(target) || /[:\\]/.test(target) || target.startsWith('/')) return undefined;
  const parts = sourcePath.split('/').slice(0, -1);
  for (const part of target.split('/')) {
    if (part === '..') {
      if (!parts.length) return undefined;
      parts.pop();
    } else if (part && part !== '.') parts.push(part);
  }
  const relative = parts.join('/');
  if (Object.hasOwn(assets, relative)) return assets[relative];
  if (Object.hasOwn(assets, target)) return assets[target];
  if (target.includes('/')) return undefined;
  const matches = Object.keys(assets).filter(name => name.split('/').at(-1) === target);
  return matches.length === 1 ? assets[matches[0]] : undefined;
}

export function normalizeImageEmbeds(markdown: string, resolve: (target: string) => string | undefined): string {
  return markdown.replace(/(`+)[^\n]*?\1|\\!|!\[\[([^\]\n]+)\]\]/g, (whole, code, body) => {
    if (code || !body) return whole;
    const [target, alias] = body.split('|', 2);
    const url = resolve(target.trim());
    if (!url) return whole;
    const label = (alias && !/^\d+(?:x\d+)?$/.test(alias) ? alias : target).replace(/[\\[\]]/g, '\\$&');
    return '![' + label + '](' + url.replace(/[()]/g, char => char === '(' ? '%28' : '%29') + ')';
  });
}
