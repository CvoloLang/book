import { bundledLanguages } from 'shiki';
import siteConfig from '$lib/generated/site-config.json';
import cvoloGrammar from '$lib/grammars/cvolo.tmLanguage.json';
import layoutGrammar from '$lib/grammars/cvolo-layout.tmLanguage.json';
import projectGrammar from '$lib/grammars/cvolo-project.tmLanguage.json';
import cvisGrammar from '@cvolo/cvis/grammar.json';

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
] as Parameters<typeof import('shiki').createHighlighter>[0]['langs'];

const aliases = config.aliases as Record<string, string>;
const extensions = config.extensions as Record<string, string>;

function resolve(name: string) {
  const language = aliases[name] ?? name;
  return enabled.some(grammar => grammar.name === language || grammar.aliases.includes(language)) || config.languages.includes(language) && Object.hasOwn(bundledLanguages, language) ? language : 'text';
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
  return resolve(extensions[extension] ?? config.defaultLanguage);
}
