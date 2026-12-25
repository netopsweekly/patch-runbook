#!/usr/bin/env node
// Brand check: the public brand must be present, and source, tests, build output and the deploy folder must not leak local machine paths.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const REQUIRED = [
  { file: 'index.html', text: '@netopsweekly' },
  { file: 'README.md', text: 'netopsweekly' },
  { file: 'README.md', text: 'The Patch Pitfalls Report' },
];
const FORBIDDEN = [
  new RegExp('/' + 'work' + 'space\\b', 'i'),
  new RegExp('/' + 'ho' + 'me/', 'i'),
  new RegExp('one' + 'drive', 'i'),
  new RegExp('[a-z]:\\\\+' + 'us' + 'ers\\\\+', 'i'),
];
const ROOTS = ['src', 'tests', 'scripts', 'index.html', 'README.md', 'dist', 'cf-pages-deploy', 'package.json', 'vite.config.ts'];

function walk(p) {
  if (!existsSync(p)) return [];
  if (statSync(p).isDirectory()) return readdirSync(p).flatMap((n) => walk(join(p, n)));
  return [p];
}

let hits = 0;
let scanned = 0;
for (const { file, text } of REQUIRED) {
  if (!existsSync(file) || !readFileSync(file, 'utf8').includes(text)) {
    hits++;
    console.error(`MISSING brand "${text}" in ${file}`);
  }
}
for (const r of ROOTS) {
  for (const f of walk(resolve(r))) {
    if (/\.(png|jpg|zip|pdf)$/i.test(f)) continue;
    scanned++;
    const text = readFileSync(f, 'utf8');
    for (const re of FORBIDDEN) {
      const m = text.match(re);
      if (m) { hits++; console.error(`FORBIDDEN [${re}] in ${f}: ${m[0]}`); }
    }
  }
}
console.log(`Brand check scanned ${scanned} file(s)`);
if (hits) { console.error(`FAIL: ${hits} problem(s)`); process.exit(1); }
console.log('PASS: public brand present, 0 local path leaks');
