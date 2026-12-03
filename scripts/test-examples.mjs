import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { marked } from 'marked';

const compiler = process.argv[2];
if (!compiler) {
  console.error('Usage: npm run docs:examples -- /path/to/Cvolo');
  process.exit(1);
}

const compilerPath = path.resolve(compiler);
const root = new URL('../src/content/main/', import.meta.url);
const version = '0.0.21-alpha';
const normalize = text => text.replace(/\r\n/g, '\n').replace(/\n$/, '');

const actualVersion = execFileSync(compilerPath, ['--version'], { encoding: 'utf8', timeout: 30000 }).trim();
if (actualVersion !== 'Cvolo ' + version) {
  throw new Error('Expected Cvolo ' + version + ', got ' + actualVersion);
}

async function* markdownFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) yield* markdownFiles(url);
    else if (entry.name.endsWith('.md')) yield url;
  }
}

let count = 0;
const failures = [];

for (const locale of ['ru', 'en']) {
  let localeCount = 0;
  for await (const file of markdownFiles(new URL(locale + '/book/', root))) {
    const tokens = marked.lexer(await readFile(file, 'utf8')).filter(token => token.type !== 'space');
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token.type !== 'code') continue;
      const [language, ...flags] = (token.lang ?? '').split(/\s+/);
      if (language !== 'cvolo' || !flags.includes('smoke')) continue;

      const label = file.pathname.split('/src/content/main/').at(-1) + ' (example ' + (i + 1) + ')';
      const expected = tokens[i + 1];
      if (expected?.type !== 'code' || expected.lang !== 'output') {
        failures.push(label + ': smoke example must be followed by an output fence');
        continue;
      }

      const directory = await mkdtemp(path.join(tmpdir(), 'cvolo-doc-example-'));
      try {
        const source = path.join(directory, 'Main.cvl');
        await writeFile(source, token.text + '\n', 'utf8');
        execFileSync(compilerPath, ['build', source, '--configuration', 'Release'], {
          cwd: directory, encoding: 'utf8', timeout: 120000, stdio: ['ignore', 'pipe', 'pipe']
        });
        const executable = path.join(directory, 'bin', 'Release', process.platform === 'win32' ? 'Main.exe' : 'Main');
        const actual = execFileSync(executable, [], {
          cwd: directory, encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'pipe']
        });
        if (normalize(actual) !== normalize(expected.text)) {
          throw new Error('Expected output: ' + JSON.stringify(normalize(expected.text)) +
            '\nActual output: ' + JSON.stringify(normalize(actual)));
        }
        console.log('Passed: ' + label);
        count++;
        localeCount++;
      } catch (error) {
        failures.push(label + ': ' + error.message + '\n' + (error.stdout ?? '') + '\n' + (error.stderr ?? ''));
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    }
  }
  if (!localeCount) failures.push(locale + ': no smoke examples passed');
}

console.log('Passed ' + count + ' documentation examples.');
if (failures.length) {
  console.error(failures.join('\n\n'));
  process.exit(1);
}
