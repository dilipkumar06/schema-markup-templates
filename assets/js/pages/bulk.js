import { $, el, option, table, announce, readFile, download, loadVocab } from '../common.js';
import { PRESETS, sampleCsv, readRows, defaultMapping, build } from '../lib/bulk.js';
import { validate } from '../lib/validate.js';
import { scriptTag } from '../lib/model.js';
import { zip } from '../lib/zip.js';
import { csv } from '../lib/csv.js';

const vocab = await loadVocab();
let input, mapping = {}, results = [], include = false;
const preset = () => PRESETS[$('#preset').value];

function read() {
  try { input = readRows($('#source').value); } catch { return announce('That JSON could not be read.', true); }
  if (!input.rows.length) return announce('No data rows were found. The first line must hold column names.', true);
  announce(input.rows.length > 500 ? 'Only the first 500 rows are used.' : '');
  mapping = defaultMapping(input.headers, preset());
  const paths = preset().columns.map((c) => c[1]);
  $('#mapping').replaceChildren(el('h2', {}, 'Column mapping'), el('div', { className: 'row' }, input.headers.map((h) =>
    el('label', {}, h, el('select', { onchange: (e) => { mapping[h] = e.target.value; run(); } }, option('', 'Ignore', !mapping[h]), paths.map((p) => option(p, p, mapping[h] === p)))))));
  run();
}

function run() {
  results = build(input, mapping, preset(), (d) => validate(d, vocab));
  const good = results.filter((r) => !r.errors.length && !r.duplicate).length;
  const toggle = el('input', { type: 'checkbox', checked: include, onchange: (e) => { include = e.target.checked; } });
  $('#result').replaceChildren(el('h2', {}, 'Preview'), el('p', {}, `${results.length} rows: ${good} without errors, ${results.filter((r) => r.errors.length).length} with errors, ${results.filter((r) => r.duplicate).length} duplicates.`),
    el('label', { className: 'inline' }, toggle, 'Include rows with errors or duplicates in exports'),
    table(['Row', 'State', 'Problems', 'Markup'], results.slice(0, 100).map((r) => [r.row,
      r.errors.length ? `${r.errors.length} errors` : r.duplicate ? `Duplicate of row ${r.duplicate}` : 'Ready',
      [...r.errors, ...r.warnings].map((f) => el('small', {}, `${f.path} ${f.message}`)),
      el('details', {}, el('summary', {}, 'View'), el('pre', {}, JSON.stringify(r.data, null, 2)), el('button', { type: 'button', onclick: () => download(`row-${r.row}.json`, JSON.stringify(r.data, null, 2)) }, 'Download'))]), 'First 100 rows'));
  $('#exports').hidden = false;
}

const chosen = () => results.filter((r) => include || (!r.errors.length && !r.duplicate));
const exportable = (fn) => () => (chosen().length ? fn(chosen()) : announce('No rows qualify for export.', true));
$('#input').addEventListener('submit', (e) => { e.preventDefault(); read(); });
$('#file').addEventListener('change', async (e) => { const t = await readFile(e.target); if (t != null) { $('#source').value = t; read(); } });
$('#preset').addEventListener('change', () => { if (input) read(); });
$('#sample').addEventListener('click', () => download(`${$('#preset').value}-sample.csv`, sampleCsv(preset()), 'text/csv'));
$('#combined').addEventListener('click', exportable((rows) => download('schemas.json', JSON.stringify(rows.map((r) => r.data), null, 2))));
$('#zip').addEventListener('click', exportable((rows) => download('schemas.zip', zip(rows.flatMap((r) => [[`row-${r.row}.json`, JSON.stringify(r.data, null, 2)], [`row-${r.row}.html`, scriptTag(r.data)]])), 'application/zip')));
$('#errors').addEventListener('click', () => download('row-errors.csv', csv([['row', 'level', 'property', 'problem'], ...results.flatMap((r) => [...r.errors, ...r.warnings].map((f) => [r.row, f.level, f.path, f.message]))]), 'text/csv'));
