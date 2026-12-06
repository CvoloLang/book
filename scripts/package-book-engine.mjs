import { cp, mkdtemp, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTemplate } from './create-book-template.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = process.argv[2];
if (!destination) throw new Error('Usage: node scripts/package-book-engine.mjs OUTPUT_DIRECTORY');
const output = path.resolve(destination);
const temp = await mkdtemp(path.join(tmpdir(), 'book-engine-'));

try {
  const packageDir = path.join(temp, 'package');
  await cp(path.join(root, 'packages/book-engine'), packageDir, { recursive: true });
  await createTemplate(path.join(packageDir, 'host'));
  await mkdir(output, { recursive: true });
  execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['pack', '--ignore-scripts', '--pack-destination', output], {
    cwd: packageDir,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
} finally {
  await rm(temp, { recursive: true, force: true });
}
