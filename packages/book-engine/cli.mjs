#!/usr/bin/env node
import { cp, mkdir, readdir, readFile, writeFile, rename, rm, lstat } from 'node:fs/promises';
import path from 'node:path';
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

async function main() {
  const [command, destination, ...rest] = process.argv.slice(2);
  if (!['init', 'prepare'].includes(command) || !destination || rest.length) {
    throw new Error('Usage: book <init|prepare> DESTINATION');
  }

  const target = path.resolve(destination);
  if (command === 'init') await init(target);
  else console.log(await prepare(target));
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
