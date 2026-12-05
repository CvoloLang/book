#!/usr/bin/env node
import path from 'node:path';
import { parseArgs } from 'node:util';
import { buildContent } from './build-content.mjs';

const usage = 'Usage: book-core build [--root DIR] [--content DIR] [--generated DIR] [--static DIR]';

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      root: { type: 'string' },
      content: { type: 'string' },
      generated: { type: 'string' },
      static: { type: 'string' }
    }
  });

  if (values.help) {
    console.log(usage);
  } else {
    if (positionals.length !== 1 || positionals[0] !== 'build') throw new Error(usage);

    const root = path.resolve(values.root ?? process.cwd());
    const options = { root };
    for (const [flag, key] of [['content', 'contentDir'], ['generated', 'generatedDir'], ['static', 'staticDir']]) {
      if (values[flag] !== undefined) options[key] = path.resolve(root, values[flag]);
    }

    const stats = await buildContent(options);
    console.log('Generated ' + stats.topics + ' topics from ' + stats.documents + ' documents.');
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
