import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildContent as buildProjectContent } from '../packages/book-core/build-content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function buildContent() {
  return buildProjectContent({
    root: path.resolve(process.env.BOOK_PROJECT_ROOT || root),
    generatedDir: path.join(root, 'src/lib/generated'),
    staticDir: path.join(root, 'static')
  });
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const s=await buildContent();
  console.log(`Generated ${s.topics} topic pages from ${s.documents} Markdown documents across ${s.contexts.length} locale/version contexts.`);
}
