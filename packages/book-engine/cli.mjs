#!/usr/bin/env node
import { cp, mkdir, readdir, readFile, writeFile, rename, rm, lstat, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const host = fileURLToPath(new URL('./host/', import.meta.url));
const engine = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8'));

async function exists(file) {
  try {
    await lstat(file);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function init(target) {
  await mkdir(target, { recursive: true });
  if ((await readdir(target)).length) throw new Error('Destination must be empty.');
  for (const entry of await readdir(host)) {
    await cp(path.join(host, entry), path.join(target, entry), { recursive: true, errorOnExist: true, force: false });
  }
  console.log('Book project initialized at ' + target);
}

/** Initialize only project-owned files; the installed engine owns the web host. */
async function initManaged(target) {
  await mkdir(target, { recursive: true });
  if ((await readdir(target)).length) throw new Error('Destination must be empty.');
  await mkdir(path.join(target, 'src'), { recursive: true });
  for (const entry of ['src/content', 'config']) {
    await cp(path.join(host, entry), path.join(target, entry), { recursive: true, errorOnExist: true, force: false });
  }
  await mkdir(path.join(target, 'static'));
  await writeFile(path.join(target, '.gitignore'), 'node_modules/\n/.book-engine/\n', { flag: 'wx' });
  const manifest = {
    name: 'book-project',
    private: true,
    version: '0.1.0',
    scripts: { dev: 'book dev .', build: 'book build .', preview: 'book preview .' }
  };
  await writeFile(path.join(target, 'package.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  console.log('Managed Book project initialized at ' + target);
  console.log('Install the Book engine package in that project before running npm scripts.');
}

/** Copy only project-owned data into a new managed project; keep the source intact. */
async function migrate(source, target) {
  const relative = path.relative(source, target);
  if (!relative || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative))) {
    throw new Error('Migration destination must be outside the source project.');
  }
  for (const entry of ['src/content', 'config']) {
    if (!(await lstat(path.join(source, entry))).isDirectory()) throw new Error('Missing project directory: ' + entry);
  }
  await mkdir(target, { recursive: true });
  if ((await readdir(target)).length) throw new Error('Destination must be empty.');
  await initManaged(target);
  for (const entry of ['src/content', 'config', 'static']) {
    const input = path.join(source, entry);
    if (!(await exists(input))) continue;
    await rm(path.join(target, entry), { recursive: true, force: true });
    await cp(input, path.join(target, entry), {
      recursive: true,
      filter: async file => {
        if ((await lstat(file)).isSymbolicLink()) return false;
        const relative = path.relative(input, file).split(path.sep);
        return entry !== 'static' || !['book-assets', 'search-index.json'].includes(relative[0]);
      }
    });
  }
  console.log('Migrated project data to ' + target + '; source left unchanged.');
}

/** Materialize a private host beside the project data without editing the data. */
async function prepare(project) {
  const content = path.join(project, 'src/content');
  const config = path.join(project, 'config');
  for (const directory of [content, config]) {
    if (!(await lstat(directory)).isDirectory()) throw new Error('Missing project directory: ' + directory);
  }

  const cache = path.join(project, '.book-engine');
  await mkdir(cache, { recursive: true });
  if (!(await lstat(cache)).isDirectory()) throw new Error('Engine cache must be a real directory.');
  const target = path.join(cache, engine.version);
  if (await exists(target)) {
    if (!(await lstat(target)).isDirectory()) throw new Error('Invalid engine host directory.');
    const marker = await readFile(path.join(target, '.book-managed'), 'utf8');
    if (marker.trim() !== engine.version) throw new Error('Invalid engine host marker.');
    return target;
  }

  const stage = path.join(cache, engine.version + '-' + process.pid);
  await mkdir(stage);
  try {
    for (const entry of await readdir(host)) {
      await cp(path.join(host, entry), path.join(stage, entry), { recursive: true, errorOnExist: true, force: false });
    }
    // A managed host must not accidentally include the starter's notes or config.
    await rm(path.join(stage, 'src/content'), { recursive: true, force: true });
    await rm(path.join(stage, 'config'), { recursive: true, force: true });
    await writeFile(path.join(stage, '.book-managed'), engine.version + '\n');
    await rename(stage, target);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
  return target;
}

/** Publish project assets without following links or replacing generated content. */
async function publishStatic(project, target) {
  const source = path.join(project, 'static');
  if (!(await exists(source))) return;
  if (!(await lstat(source)).isDirectory()) throw new Error('Project static must be a real directory.');

  const destination = path.join(target, 'static');
  const reserved = new Set(['book-assets', 'search-index.json']);
  // Recreate the managed static tree from the packaged baseline on each run.
  await rm(destination, { recursive: true, force: true });
  await mkdir(destination, { recursive: true });
  const baseline = path.join(host, 'static');
  if (await exists(baseline)) await cp(baseline, destination, { recursive: true });

  async function visit(directory, output, top = false) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || (top && reserved.has(entry.name))) continue;
      const input = path.join(directory, entry.name);
      const file = path.join(output, entry.name);
      if (entry.isDirectory()) {
        await mkdir(file, { recursive: true });
        await visit(input, file);
      } else if (entry.isFile()) {
        await copyFile(input, file);
      }
    }
  }
  await visit(source, destination, true);
}

/** Execute the versioned host using the original project as its content root. */
async function runHost(project, command) {
  const target = await prepare(project);
  const env = { ...process.env, BOOK_PROJECT_ROOT: project };
  if (command === 'preview' && !(await exists(path.join(target, 'build', 'index.html')))) {
    throw new Error('Build the project before starting preview: book build PROJECT');
  }
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const run = args => {
    const result = spawnSync(npm, args, { cwd: target, env, stdio: 'inherit', shell: process.platform === 'win32' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error('Book host command failed: ' + args.join(' '));
  };
  if (!(await exists(path.join(target, 'node_modules', '.bin', process.platform === 'win32' ? 'vite.cmd' : 'vite')))) {
    run(['ci', '--no-audit', '--no-fund']);
  }
  if (command !== 'preview') await publishStatic(project, target);
  run(['run', command]);
  if (command === 'build') {
    console.log('Built site: ' + path.join(target, 'build'));
  }
}

async function main() {
  const [command, destination, ...rest] = process.argv.slice(2);
  if (command === 'output' && destination && !rest.length) {
    console.log(path.join(path.resolve(destination), '.book-engine', engine.version, 'build'));
    return;
  }
  if (command === 'migrate' && destination && rest.length === 1) {
    await migrate(path.resolve(destination), path.resolve(rest[0]));
    return;
  }
  if (!['init', 'init-managed', 'prepare', 'build', 'dev', 'preview'].includes(command) || !destination || rest.length) {
    throw new Error('Usage: book <init|init-managed|prepare|build|dev|preview|output> DESTINATION; or book migrate SOURCE DESTINATION');
  }

  const target = path.resolve(destination);
  if (command === 'init') await init(target);
  else if (command === 'init-managed') await initManaged(target);
  else if (command === 'prepare') console.log(await prepare(target));
  else await runHost(target, command);
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
