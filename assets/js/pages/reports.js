import { CREDIT } from '../lib/author.js';
import { $, el, announce, download, jsonFromInput, handoff, state, persist, loadVocab } from '../common.js';
import * as report from '../lib/report.js';
import { validate } from '../lib/validate.js';
import { toPDF } from '../lib/pdf.js';

const vocab = await loadVocab();
async function current() {
  if (!$('#source').value.trim()) return null;
  return { ...report.build({ result: validate(await jsonFromInput($('#source').value), vocab), url: $('#url').value.trim(), brand: $('#brand').value.trim() }), credit: $('#credit').checked ? { text: CREDIT, url: 'https://dilipkumar06.github.io/schema-markup-templates/pages/services.html' } : null };
}
async function preview() {
  const r = await current();
  // bodyHTML escapes every value it receives.
  if (r) $('#preview').innerHTML = report.bodyHTML(r).replace('<h1>', '<h2>').replace('</h1>', '</h2>'); else $('#preview').replaceChildren(el('p', { className: 'muted' }, 'Paste JSON-LD to see the report.'));
}
const FORMATS = { pdf: [(r) => toPDF(report.forPdf(r)), 'application/pdf'], csv: [report.toCSV, 'text/csv'], json: [report.toJSON, 'application/json'], md: [report.toMarkdown, 'text/markdown'], html: [report.toHTML, 'text/html'] };
$('#report').addEventListener('input', () => { state().brand = $('#brand').value; state().credit = $('#credit').checked; persist(); preview(); });
$('#report').addEventListener('submit', (e) => e.preventDefault());
$('#report').addEventListener('click', async (e) => {
  const format = e.target.dataset.format;
  if (!format) return;
  const r = await current();
  if (!r) return announce('Paste JSON-LD first.', true);
  if (format === 'print') return print();
  const [make, type] = FORMATS[format];
  download(`structured-data-report.${format}`, make(r), type);
  announce(`${format.toUpperCase()} report created.`);
});
$('#brand').value ||= state().brand;
$('#credit').checked = state().credit !== false;
$('#source').value ||= handoff.take(); // Keeps anything typed while the page was loading.
preview();
