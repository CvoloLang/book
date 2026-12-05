import { bundledLanguages } from 'shiki';
import siteConfig from '../generated/site-config.json' with { type: 'json' };
import cvoloGrammar from '../grammars/cvolo.tmLanguage.json' with { type: 'json' };
import layoutGrammar from '../grammars/cvolo-layout.tmLanguage.json' with { type: 'json' };
import projectGrammar from '../grammars/cvolo-project.tmLanguage.json' with { type: 'json' };
import cvisGrammar from '@cvolo/cvis/grammar.json' with { type: 'json' };

const config = siteConfig.highlighting;
const custom = [
  { ...cvoloGrammar, name: 'cvolo', aliases: ['cvo', 'cvl'] },
  { ...layoutGrammar, name: 'cvolo-layout', aliases: ['layout'] },
  { ...projectGrammar, name: 'cvolo-project', aliases: ['cvproj'] },
  { ...cvisGrammar, name: 'cvis', aliases: [] }
];

const enabled = custom.filter(grammar => config.grammars.includes(grammar.name));
export const languages = [
  ...enabled,
  ...config.languages.filter(name => Object.hasOwn(bundledLanguages, name))
] as unknown as Parameters<typeof import('shiki').createHighlighter>[0]['langs'];

const aliases = config.aliases as Record<string, string>;
const extensions = config.extensions as Record<string, string>;

function resolve(name: string) {
  const language = Object.hasOwn(aliases, name) ? aliases[name] : name;
  return enabled.some(grammar => grammar.name === language || grammar.aliases.some(alias => alias === language)) || config.languages.includes(language) && Object.hasOwn(bundledLanguages, language) ? language : 'text';
}

export function inferLanguage(code: string, requested?: string) {
  const lang = requested?.trim().toLowerCase() ?? '';
  if (config.detectLayout && (!lang || ['text', 'txt', 'plain'].includes(lang)) &&
      (/^Target:\s+/m.test(code) || /Offset\s+Size\s+Align\s+Field\s+Type/.test(code))) return resolve('cvolo-layout');
  if (lang) return resolve(lang);
  if (/^\s*<\?xml|^\s*<[A-Za-z][^>]*>/m.test(code)) return resolve('xml');
  return resolve(config.defaultLanguage);
}

export function languageForPath(path: string) {
  const extension = /\.([^./]+)$/.exec(path.toLowerCase())?.[1] ?? '';
  return resolve(Object.hasOwn(extensions, extension) ? extensions[extension] : config.defaultLanguage);
}
