import { $, el, table, announce, readFile, download, findingsList, summary, handoff, loadVocab } from '../common.js';
import { extract } from '../lib/extract.js';
import { validate, typesOf } from '../lib/validate.js';
import { entities } from '../lib/graph.js';

const vocab = await loadVocab();
function run() {
  const blocks = extract($('#source').value);
  const box = $('#result');
  if (!blocks.length) { box.replaceChildren(el('p', { className: 'notice' }, 'No JSON-LD, Microdata or RDFa was found. Markup added by scripts is only visible in the rendered source.')); return; }
  announce('');
  const found = blocks.flatMap((b) => (b.data ? entities(b.data).map((e) => ({ e, b })) : []));
  const seen = new Map();
  for (const { e, b } of found) {
    const key = `${typesOf(e).join(',')}|${e['@id'] ?? e.name ?? e.url ?? ''}`;
    (seen.get(key) ?? seen.set(key, []).get(key)).push(`${b.format} line ${b.line}`);
  }
  const duplicates = [...seen].filter(([, at]) => at.length > 1);
  const all = blocks.filter((b) => b.data).map((b) => b.data);
  box.replaceChildren(
    el('h2', {}, 'Extracted data'),
    el('p', {}, `${blocks.length} blocks, ${found.length} top-level entities. Types: ${[...new Set(found.flatMap(({ e }) => typesOf(e)))].join(', ') || 'none'}.`),
    duplicates.length ? table(['Entity', 'Defined at'], duplicates.map(([k, at]) => [k.replace('|', ' '), at.join('; ')]), 'Possible duplicate definitions') : '',
    el('div', { className: 'row' }, el('button', { type: 'button', onclick: () => download('extracted.json', JSON.stringify(all, null, 2)) }, 'Export all as JSON')),
    ...blocks.map((b, i) => {
      const result = b.data ? validate(b.data, vocab) : validate(b.raw, vocab);
      const json = b.data ? JSON.stringify(b.data, null, 2) : b.raw;
      return el('section', { className: 'panel' }, el('h3', {}, `${i + 1}. ${b.format}, line ${b.line}: ${b.data ? entities(b.data).flatMap(typesOf).join(', ') : 'invalid JSON'}`),
        summary(result), el('details', {}, el('summary', {}, 'Data'), el('pre', { tabIndex: 0 }, el('code', {}, json))),
        el('details', {}, el('summary', {}, 'Findings'), findingsList(result.findings)),
        el('div', { className: 'row' }, el('button', { type: 'button', onclick: () => handoff.send('generator', json) }, 'Edit'), el('button', { type: 'button', onclick: () => handoff.send('validator', json) }, 'Open in validator')));
    }));
  box.focus();
}
$('#input').addEventListener('submit', (e) => { e.preventDefault(); run(); });
$('#file').addEventListener('change', async (e) => { const t = await readFile(e.target); if (t != null) { $('#source').value = t; run(); } });
