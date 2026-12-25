import { $, el, announce, readFile, jsonFromInput, findingsList, eligibilityTable, summary, handoff, loadVocab } from '../common.js';
import { validate } from '../lib/validate.js';

const vocab = await loadVocab();
async function run() {
  if (!$('#source').value.trim()) return announce('Paste some JSON-LD first.', true);
  announce('');
  const result = validate(await jsonFromInput($('#source').value), vocab, { google: $('#google').checked });
  $('#result').replaceChildren(el('h2', {}, 'Result'), summary(result), findingsList(result.findings), eligibilityTable(result.eligibility));
  $('#result').focus();
}
$('#input').addEventListener('submit', (e) => { e.preventDefault(); run(); });
$('#file').addEventListener('change', async (e) => { const t = await readFile(e.target); if (t != null) { $('#source').value = t; run(); } });
$('#to-report').addEventListener('click', async () => ($('#source').value.trim() ? handoff.send('reports', await jsonFromInput($('#source').value)) : announce('Paste some JSON-LD first.', true)));
const incoming = handoff.take();
if (incoming) { $('#source').value = incoming; run(); }
