import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createVocab } from '../assets/js/lib/vocab.js';
import { validate } from '../assets/js/lib/validate.js';
import { RULES, STATUS } from '../assets/js/lib/rules.js';
import { extract } from '../assets/js/lib/extract.js';
import { skeleton, prune, output, scriptTag, coerce, inputKind } from '../assets/js/lib/model.js';
import * as graph from '../assets/js/lib/graph.js';
import { parseCsv, csv } from '../assets/js/lib/csv.js';
import * as bulk from '../assets/js/lib/bulk.js';
import { zip, crc32 } from '../assets/js/lib/zip.js';
import { compare } from '../assets/js/lib/compare.js';
import { highlight } from '../assets/js/lib/highlight.js';
import * as store from '../assets/js/lib/store.js';
import * as report from '../assets/js/lib/report.js';
import { toPDF } from '../assets/js/lib/pdf.js';
import { templates } from '../scripts/templates/index.mjs';

const vocab = createVocab(JSON.parse(readFileSync(new URL('../data/vocabulary.json', import.meta.url))));
const check = (d, o) => validate(d, vocab, o);
const has = (r, level, re) => r.findings.some((f) => f.level === level && re.test(f.message));
const all = templates();
const ld = (o) => ({ '@context': 'https://schema.org', ...o });

test('at least 100 unique templates, all valid with no errors', () => {
  assert.ok(all.length >= 100);
  assert.equal(new Set(all.map((t) => t.slug)).size, all.length);
  for (const t of all) {
    const r = check(t.example);
    assert.deepEqual(r.findings.filter((f) => f.level === 'error'), [], t.slug);
    assert.ok(r.warnings === 0 || t.slug === 'online-event', t.slug);
  }
});

test('the original example files still validate', () => {
  for (const f of ['article', 'breadcrumb', 'local-business', 'organization', 'product']) assert.equal(check(readFileSync(new URL(`../${f}.json`, import.meta.url), 'utf8')).errors, 0, f);
});

test('syntax and structure problems are reported', () => {
  assert.ok(has(check('{"a":1,}'), 'error', /line 1/) || has(check('{"a":1,}'), 'error', /JSON/));
  assert.ok(has(check({ name: 'x' }), 'error', /@context/));
  assert.ok(has(check(ld({ name: 'x' })), 'error', /@type is missing/));
  assert.ok(has(check('[]'), 'error', /object/));
});

test('vocabulary, property and value problems are reported', () => {
  assert.ok(has(check(ld({ '@type': 'Prodcut' })), 'error', /Unknown type/));
  assert.ok(check(ld({ '@type': 'product' })).findings.some((f) => /Did you mean "Product"/.test(f.fix)));
  const r = check(ld({ '@type': 'Article', nmae: 'x', datePublished: '2026-02-30', image: 'not a url', price: '1', headline: '' }));
  assert.ok(has(r, 'error', /Unknown property "nmae"/));
  assert.ok(has(r, 'error', /not a valid/));
  assert.ok(has(r, 'warning', /"price" is not listed/));
  assert.ok(has(r, 'warning', /Empty value/));
  assert.ok(has(check(ld({ '@type': 'Offer', availability: 'https://schema.org/Instock' })), 'error', /not a Schema.org value/));
  assert.ok(has(check(ld({ '@type': 'Menu', name: 'x', menu: 'y' })), 'warning', /superseded/));
});

test('identifiers and references', () => {
  const g = (items) => ({ '@context': 'https://schema.org', '@graph': items });
  assert.ok(has(check(g([{ '@type': 'Organization', '@id': '#o', name: 'A' }, { '@type': 'Organization', '@id': '#o', name: 'B' }])), 'error', /also defined/));
  assert.ok(has(check(g([{ '@type': 'WebSite', publisher: { '@id': '#none' } }])), 'error', /no definition/));
  const ok = check(g([{ '@type': 'Organization', '@id': '#o', name: 'A' }, { '@type': 'Article', author: { '@id': '#o' } }]));
  assert.ok(!has(ok, 'error', /./) && ok.findings.some((f) => /author\.url/.test(f.path)));
});

test('Google rules are separate from vocabulary validity', () => {
  const r = check(ld({ '@type': 'Product', name: 'x' }));
  assert.ok(has(r, 'error', /offers or review or aggregateRating/));
  assert.equal(check(ld({ '@type': 'Product', name: 'x' }), { google: false }).errors, 0);
  const faq = check(ld({ '@type': 'FAQPage' }));
  assert.equal(faq.eligibility[0].status, 'retired');
  assert.equal(faq.eligibility[0].meetsRequired, false);
  assert.equal(check(ld({ '@type': 'Sculpture' })).eligibility[0].status, 'vocabulary');
  assert.ok(RULES.every((x) => STATUS[x.status] && x.url.startsWith('https://developers.google.com/') && x.verified));
});

test('generator model never emits empty or example values', () => {
  const t = all.find((x) => x.slug === 'product');
  const model = skeleton(t.example);
  assert.deepEqual(output(model), {});
  model.name = ' Mug '; model.offers.price = coerce('12.5', 'number'); model.offers.priceCurrency = 'USD';
  assert.deepEqual(output(model), ld({ '@type': 'Product', name: 'Mug', offers: { '@type': 'Offer', price: 12.5, priceCurrency: 'USD' } }));
  assert.equal(coerce('19.00', 'number'), '19.00');
  assert.equal(coerce('007', 'number'), '007');
  assert.equal(prune(['']), undefined);
  assert.doesNotMatch(scriptTag({ name: '</script><script>alert(1)</script>' }).slice(35, -9), /<\/script/);
  assert.equal(inputKind('availability', ['ItemAvailability'], vocab), 'enum');
});

test('extracts JSON-LD, Microdata and RDFa without running anything', () => {
  const html = `<html><head><script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"A"}</script>
<script type="application/ld+json">{bad}</script><script>throw new Error('never run')</script></head><body>
<!-- <div itemscope itemtype="https://schema.org/Person"></div> -->
<div itemscope itemtype="https://schema.org/Product"><span itemprop="name">Mug &amp; co</span><img itemprop="image" src="/m.jpg">
<div itemprop="offers" itemscope itemtype="https://schema.org/Offer"><meta itemprop="price" content="4.00"></div></div>
<p vocab="https://schema.org/" typeof="Person"><a property="url" href="/j">x</a><span property="name">Jane</span></p></body></html>`;
  const blocks = extract(html);
  assert.deepEqual(blocks.map((b) => b.format), ['JSON-LD', 'JSON-LD', 'Microdata', 'RDFa']);
  assert.ok(blocks[1].error);
  assert.equal(blocks[2].data.name, 'Mug & co');
  assert.equal(blocks[2].data.offers.price, '4.00');
  assert.equal(blocks[3].data.url, '/j');
  assert.equal(blocks[0].line, 1);
  assert.equal(extract('<div itemscope><p>unclosed').length, 1);
  assert.deepEqual(extract(''), []);
});

test('graph connects and removes entities', () => {
  let list = [{ '@type': 'Organization', '@id': 'a' }, { '@type': 'WebSite', '@id': 'b' }];
  assert.ok(graph.connect(list, 'b', 'publisher', 'a'));
  assert.ok(!graph.connect(list, 'b', 'publisher', 'a'));
  assert.equal(graph.edges(list)[0].resolved, true);
  list = graph.remove(list, 'a');
  assert.deepEqual(list, [{ '@type': 'WebSite', '@id': 'b' }]);
  assert.equal(graph.newId([{ '@id': 'https://x.com/#person' }], 'https://x.com/', 'Person'), 'https://x.com/#person-2');
});

test('CSV and bulk generation with row errors and duplicates', () => {
  assert.deepEqual(parseCsv('a,b\r\n"x, ""y""",2\n\n'), [['a', 'b'], ['x, "y"', '2']]);
  assert.match(csv([['=1+1']]), /"'=1\+1"/);
  for (const [name, preset] of Object.entries(bulk.PRESETS)) {
    const rows = bulk.readRows(bulk.sampleCsv(preset));
    const [row] = bulk.build(rows, bulk.defaultMapping(rows.headers, preset), preset, check);
    assert.deepEqual(row.errors.map((e) => e.message), [], name);
  }
  const p = bulk.PRESETS.product;
  const rows = bulk.readRows('[{"name":"A","sku":"1","price":"2"},{"name":"A","sku":"1"}]');
  const out = bulk.build(rows, bulk.defaultMapping(rows.headers, p), p, check);
  assert.equal(out[1].duplicate, 2);
  assert.ok(out[1].errors.length && !('offers' in out[1].data));
});

test('ZIP structure', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const z = zip([['a.json', '{}'], ['b.json', '[]']]);
  const view = new DataView(z.buffer);
  assert.equal(view.getUint32(0, true), 0x04034b50);
  assert.equal(view.getUint16(z.length - 12, true), 2);
});

test('comparison, highlighting', () => {
  const r = compare(ld({ '@type': 'Product', name: 'x' }), ld({ '@type': 'Product', name: 'y', offers: { '@type': 'Offer', price: '1' } }), check);
  assert.ok(r.changes.some((c) => c.kind === 'Changed' && c.path === 'name'));
  assert.ok(r.changes.some((c) => c.kind === 'Added' && c.path === 'offers.price'));
  assert.equal(r.fixed.length, 1);
  const json = JSON.stringify({ a: '<b>', n: -1.5, t: true }, null, 2);
  assert.equal(highlight(json).map((p) => p[1]).join(''), json);
});

test('projects persist, migrate and reject bad imports', () => {
  const state = store.blank();
  const p = store.addProject(state, 'Site', 'https://x.com');
  const item = store.saveItem(p, { name: 'Home', json: '{}' });
  store.duplicateItem(p, item.id);
  assert.equal(store.search(state, 'copy').length, 1);
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  store.save(state, storage);
  assert.equal(store.load(storage).state.projects[0].items.length, 2);
  assert.equal(store.sanitize([{ name: 'old' }]).projects[0].items[0].name, 'old');
  assert.throws(() => store.sanitize({ version: 5, projects: [] }), /newer/);
  assert.throws(() => store.sanitize('x'), /not a toolkit/);
  assert.match(store.save(state, { setItem() { throw new Error(); } }), /storage/);
});

test('reports escape content in every format', () => {
  const r = report.build({ result: check(ld({ '@type': 'Product', name: '<img src=x>' })), url: '=cmd', brand: 'A' });
  assert.doesNotMatch(report.toHTML(r), /<img/);
  assert.match(report.toCSV(r), /"'=cmd"/);
  assert.match(report.toMarkdown(r), /## Errors/);
  assert.equal(JSON.parse(report.toJSON(r)).meta[2][1], 'Product');
  assert.ok(Buffer.from(toPDF(report.forPdf(r))).toString('latin1').endsWith('%%EOF'));
});

test('command line tool reports failures through its exit code', async () => {
  const { spawnSync } = await import('node:child_process');
  const run = (...a) => spawnSync(process.execPath, ['bin/schema-validate.mjs', ...a], { encoding: 'utf8', cwd: new URL('..', import.meta.url) });
  assert.equal(run('article.json').status, 0);
  assert.equal(run('nope.json').status, 2);
  assert.equal(run('package.json').status, 1);
  assert.match(run('--json', 'product.json').stdout, /"eligibility"/);
});

test('the enquiry form cannot be submitted before its script runs', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  assert.match(read('pages/enquiry.html'), /<button type="submit" disabled>/);
  assert.match(read('assets/js/pages/enquiry.js'), /disabled = false/);
});
