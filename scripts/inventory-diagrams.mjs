import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const totals = { articles: 0, json: 0, toml: 0, cvis: 0, other: 0 };
function scan(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) {
            scan(path);
            continue;
        }
        if (!entry.name.endsWith('.md')) continue;
        totals.articles++;
        const source = readFileSync(path, 'utf8');
        const counts = { json: 0, toml: 0, cvis: 0, other: 0 };
        let fence;
        for (const [index, line] of source.split(/\r?\n/).entries()) {
            const match = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
            if (!match) continue;
            const [, marker, info] = match;
            if (fence) {
                if (marker[0] === fence[0] && marker.length >= fence.length && !info.trim()) fence = undefined;
                continue;
            }
            fence = marker;
            const [language, format] = info.trim().split(/\s+/);
            if (language !== 'diagram') continue;
            const kind = !format || format === 'json' ? 'json' : format === 'cvis' || format === 'toml' ? format : 'other';
            counts[kind]++;
            totals[kind]++;
            if (kind === 'json') console.log(path + ':' + (index + 1));
        }
        if (counts.json || counts.toml || counts.cvis || counts.other) console.log(path, JSON.stringify(counts));
    }
}
scan('src/content');
console.log('TOTAL', JSON.stringify(totals));
