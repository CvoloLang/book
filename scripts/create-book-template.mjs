import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

/** Copy the complete web host, but not the Cvolo documentation or its tests. */
export async function createTemplate(destination) {
  const target = path.resolve(destination);
  if (target === path.resolve(root) || target.startsWith(path.resolve(root) + path.sep)) {
    throw new Error('Choose a destination outside the Book source tree.');
  }
  await mkdir(target, { recursive: true });
  if ((await readdir(target)).length) throw new Error('Template destination must be empty.');

  const excluded = new Set([
    'src/content', 'src/lib/generated', 'static/search-index.json', 'static/book-assets', 'static/brand',
    'scripts/tests', 'scripts/create-book-template.mjs', 'scripts/package-book-engine.mjs',
    'scripts/benchmark-visuals.mjs', 'scripts/export-diagrams.mjs', 'scripts/export-diagram-html.mjs',
    'config/go-to-definition.html', 'config/book.toml', 'config/versions.toml'
  ]);
  const copy = async (name) => {
    await cp(path.join(root, name), path.join(target, name), {
      recursive: true,
      filter: source => !excluded.has(path.relative(root, source).split(path.sep).join('/'))
    });
  };

  for (const name of ['src', 'static', 'scripts', 'config', 'packages/book-core', 'package.json', 'package-lock.json', 'svelte.config.js', 'vite.config.ts', 'tsconfig.json', '.gitignore']) {
    await copy(name);
  }

  const pkg = JSON.parse(await readFile(path.join(target, 'package.json'), 'utf8'));
  pkg.name = 'book-project';
  pkg.version = '0.1.0';
  pkg.scripts = {
    'docs:build': pkg.scripts['docs:build'],
    'docs:verify': pkg.scripts['docs:verify'],
    prepare: pkg.scripts.prepare,
    predev: pkg.scripts.predev,
    dev: pkg.scripts.dev,
    check: 'npm run docs:build && npm run docs:verify && svelte-kit sync && svelte-check --tsconfig ./tsconfig.json',
    build: 'npm run docs:build && npm run docs:verify && svelte-kit sync && vite build',
    preview: pkg.scripts.preview
  };
  const lock = JSON.parse(await readFile(path.join(target, 'package-lock.json'), 'utf8'));
  lock.name = pkg.name;
  lock.version = pkg.version;
  lock.packages[''].name = pkg.name;
  lock.packages[''].version = pkg.version;
  await writeFile(path.join(target, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
  await writeFile(path.join(target, 'package-lock.json'), JSON.stringify(lock, null, 2) + '\n');
  await writeFile(path.join(target, 'config/book.toml'), 'title = "My Book"\nsite_name = "My Book"\ndefault_language = "en"\n\n[[languages]]\nid = "en"\nlabel = "English"\n\n[[sections]]\nid = "guide"\ntitle_en = "Guide"\n');
  await writeFile(path.join(target, 'config/versions.toml'), 'default = "main"\n\n[[versions]]\nid = "main"\nlabel = "Main"\n');
  const content = path.join(target, 'src/content/main/en/guide');
  await mkdir(content, { recursive: true });
  await writeFile(path.join(content, 'welcome.md'), '# Welcome\n\nEdit this Markdown file to start your documentation.\n\n## Interactive diagrams\n\n```diagram cvis\ndiagram "Example"\n{\n    node\n    {\n        title = "Hello";\n    }\n}\n```\n');
  await writeFile(path.join(content, 'compatibility.md'), [
    '# Markdown compatibility', '',
    '[[welcome|Return to the welcome page]]', '',
    '> [!tip]+ Shared notes',
    '> This callout is initially expanded in Book and Obsidian.', '',
    '![[sample.png|Sample image]]', '',
    '```diagram json',
    '{"body":{"kind":"node","title":"Shared diagram"}}',
    '```', ''
  ].join('\n'));
  await writeFile(path.join(content, 'sample.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6WQAAAAASUVORK5CYII=', 'base64'));
  await writeFile(path.join(target, 'README.md'), '# My Book\n\nRequires Node.js 22.12+. Run npm ci, then npm run dev. Build with npm run build; deploy the build directory. Edit config/book.toml and src/content to customize your documentation.\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node scripts/create-book-template.mjs DESTINATION');
    await createTemplate(process.argv[2]);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
