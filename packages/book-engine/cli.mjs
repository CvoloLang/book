#!/usr/bin/env node
import { cp, mkdir, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const host = fileURLToPath(new URL('./host/', import.meta.url));

async function main() {
  const [command, destination, ...rest] = process.argv.slice(2);
  if (command !== 'init' || !destination || rest.length) {
    throw new Error('Usage: book init DESTINATION');
  }

  const target = path.resolve(destination);
  await mkdir(target, { recursive: true });
  if ((await readdir(target)).length) throw new Error('Destination must be empty.');
  await readFile(path.join(host, 'package.json'));
  for (const entry of await readdir(host)) {
    await cp(path.join(host, entry), path.join(target, entry), { recursive: true, errorOnExist: true, force: false });
  }
  console.log('Book project initialized at ' + target);
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
