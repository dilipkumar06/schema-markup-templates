#!/usr/bin/env node
// Usage: schema-validate [--no-google] [--json] [--strict] file.json|page.html ...
import { readFileSync, statSync } from 'node:fs';
import { createVocab } from '../assets/js/lib/vocab.js';
import { validate } from '../assets/js/lib/validate.js';
import { extract } from '../assets/js/lib/extract.js';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const files = args.filter((a) => !a.startsWith('--'));
if (!files.length || flags.has('--help')) {
  console.log('Usage: schema-validate [--no-google] [--json] [--strict] file.json|page.html ...\n  --strict  fail on warnings too');
  process.exit(files.length ? 0 : 2);
}

const vocab = createVocab(JSON.parse(readFileSync(new URL('../data/vocabulary.json', import.meta.url))));
const results = [];
let failed = false;
for (const file of files) {
  let text;
  try {
    if (statSync(file).size > 5_000_000) throw new Error('larger than 5 MB');
    text = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  } catch (e) { console.error(`${file}: cannot read (${e.message})`); process.exitCode = 2; continue; }
  const blocks = /\.html?$/i.test(file) ? extract(text).map((b) => ({ at: `${b.format} line ${b.line}`, input: b.data ?? b.raw })) : [{ at: '', input: text }];
  if (!blocks.length) { console.error(`${file}: no structured data found`); failed = true; }
  for (const b of blocks) {
    const r = validate(b.input, vocab, { google: !flags.has('--no-google') });
    failed ||= r.errors > 0 || (flags.has('--strict') && r.warnings > 0);
    results.push({ file, block: b.at, errors: r.errors, warnings: r.warnings, findings: r.findings, eligibility: r.eligibility });
  }
}
if (flags.has('--json')) console.log(JSON.stringify(results, null, 2));
else for (const r of results) {
  console.log(`${r.file}${r.block ? ` (${r.block})` : ''}: ${r.errors} errors, ${r.warnings} warnings`);
  for (const f of r.findings.filter((x) => x.level !== 'info')) console.log(`  ${f.level.padEnd(7)} ${f.path}  ${f.message}`);
}
if (failed) process.exitCode = 1;
