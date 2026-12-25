import { $, el, table, announce, copy, download, jsonFromInput, findingsList, handoff, loadVocab } from '../common.js';
import { compare } from '../lib/compare.js';
import { validate, parseJson } from '../lib/validate.js';
import { csv } from '../lib/csv.js';

const vocab = await loadVocab();
let report;
const rows = () => report.changes.map((c) => [c.kind, c.entity, c.path, c.before, c.after]);

$('#input').addEventListener('submit', async (e) => {
  e.preventDefault();
  const [a, b] = await Promise.all(['#before', '#after'].map(async (s) => parseJson(await jsonFromInput($(s).value))));
  if (a.error || b.error) return announce(`${a.error ? 'Before' : 'After'}: ${a.error ?? b.error}`, true);
  announce('');
  report = compare(a.data, b.data, (d) => validate(d, vocab));
  const s = report.summary;
  $('#result').replaceChildren(el('h2', {}, 'Differences'),
    el('p', {}, `Errors ${s.before[0]} to ${s.after[0]}. Warnings ${s.before[1]} to ${s.after[1]}. @id references ${s.references[0]} to ${s.references[1]}.`),
    report.changes.length ? table(['Change', 'Entity', 'Property', 'Before', 'After'], rows().map((r) => r.map(String)), `${report.changes.length} changes`) : el('p', {}, 'No differences.'),
    el('h3', {}, 'Problems fixed'), findingsList(report.fixed), el('h3', {}, 'Problems introduced'), findingsList(report.introduced),
    el('h3', {}, 'Required properties still missing'), report.missingRequired.length ? el('ul', {}, report.missingRequired.map((m) => el('li', {}, m.replaceAll('|', ' or ')))) : el('p', { className: 'muted' }, 'None.'));
  $('#exports').hidden = false;
  $('#result').focus();
});
$('#copy').addEventListener('click', () => copy(rows().map((r) => `${r[0]}: ${r[1]} ${r[2]} ${r[3]} -> ${r[4]}`).join('\n')));
$('#export').addEventListener('click', () => download('comparison.csv', csv([['change', 'entity', 'property', 'before', 'after'], ...rows()]), 'text/csv'));
const incoming = handoff.take();
if (incoming) $('#before').value = incoming;
