import { $, el, option, table, announce, copy, download, jsonFromInput, showCode, findingsList, summary, handoff, loadJson, loadVocab } from '../common.js';
import * as graph from '../lib/graph.js';
import { validate, typesOf, parseJson } from '../lib/validate.js';
import { clone } from '../lib/model.js';

const [templates, vocab] = await Promise.all([loadJson('templates.json'), loadVocab()]);
const KEY = 'schema-graph';
let list = [];
try { list = graph.entities(JSON.parse(localStorage.getItem(KEY) ?? '[]')); } catch { /* start empty */ }
$('#template').replaceChildren(...templates.map((t) => option(t.slug, t.title, t.slug === 'organization')));

const title = (e) => `${typesOf(e).join(', ')}: ${e.name ?? e.headline ?? e['@id']}`;
const data = () => graph.toGraph(list);

function draw() {
  try { localStorage.setItem(KEY, JSON.stringify(data())); } catch { announce('The graph could not be saved in this browser.', true); }
  $('#entities').replaceChildren(...(list.length ? list.map((entity, i) => {
    const box = el('textarea', { rows: 8, className: 'code', value: JSON.stringify(entity, null, 2), 'aria-label': `JSON of ${title(entity)}` });
    return el('details', { className: 'panel' }, el('summary', {}, title(entity)), box, el('div', { className: 'row' },
      el('button', { type: 'button', onclick: () => { const p = parseJson(box.value); if (p.error) return announce(p.error, true); list[i] = p.data; draw(); announce('Entity updated.'); } }, 'Apply changes'),
      el('button', { type: 'button', onclick: () => { list = entity['@id'] ? graph.remove(list, entity['@id']) : list.filter((_, j) => j !== i); draw(); } }, 'Remove')));
  }) : [el('p', { className: 'muted' }, 'No entities yet. Start with your organisation, then the website.')]));
  const ids = list.filter((e) => e['@id']).map((e) => option(e['@id'], title(e)));
  const [from, to] = [$('#from').value, $('#to').value];
  $('#from').replaceChildren(...ids); $('#to').replaceChildren(...ids.map((o) => o.cloneNode(true)));
  if (from) $('#from').value = from; if (to) $('#to').value = to;
  properties();
  const edges = graph.edges(list);
  $('#edges').replaceChildren(edges.length ? table(['From', 'Property', 'To', 'State'], edges.map((e) => [e.from ?? '-', e.property, e.to, e.resolved ? 'Resolved' : 'Unresolved']), 'Connections') : el('p', { className: 'muted' }, 'No connections yet.'));
  showCode($('#code'), JSON.stringify(data(), null, 2));
  if (!list.length) return $('#findings').replaceChildren();
  const result = validate(data(), vocab);
  $('#findings').replaceChildren(summary(result), findingsList(result.findings));
}

// Only properties that can point from the source type to the target type.
function properties() {
  const a = list.find((e) => e['@id'] === $('#from').value), b = list.find((e) => e['@id'] === $('#to').value);
  const fits = a && b ? vocab.propertiesFor(typesOf(a)).filter((p) => vocab.data.props[p].r.some((r) => typesOf(b).some((t) => vocab.isA(t, r)))) : [];
  const preferred = ['publisher', 'author', 'isPartOf', 'about', 'mainEntity', 'breadcrumb', 'offers', 'worksFor', 'provider', 'brand'];
  fits.sort((x, y) => (preferred.indexOf(x) + 1 || 99) - (preferred.indexOf(y) + 1 || 99));
  $('#property').replaceChildren(...fits.map((p) => option(p)));
}

$('#add').addEventListener('submit', (e) => {
  e.preventDefault();
  const t = templates.find((x) => x.slug === $('#template').value);
  const entity = clone(t.example);
  delete entity['@context'];
  list.push({ '@type': entity['@type'], '@id': graph.newId(list, $('#base').value, t.type), ...entity });
  draw();
  announce('Added with example values. Open the entity and replace them.');
});
$('#from').addEventListener('change', properties);
$('#to').addEventListener('change', properties);
$('#connect').addEventListener('submit', (e) => {
  e.preventDefault();
  if (graph.connect(list, $('#from').value, $('#property').value, $('#to').value)) { draw(); announce('Connected.'); }
  else announce('Nothing to connect, or that connection already exists.', true);
});
function load(text) {
  const p = parseJson(text);
  if (p.error) return announce(p.error, true);
  list = graph.entities(p.data).map((x) => (x['@id'] ? x : { ...x, '@id': '' }));
  list.forEach((x, i) => { if (!x['@id']) x['@id'] = graph.newId(list, $('#base').value, typesOf(x)[0] ?? `entity${i}`); });
  draw();
}
$('#apply').addEventListener('click', async () => load(await jsonFromInput($('#import').value)));
$('#copy').addEventListener('click', () => copy(JSON.stringify(data(), null, 2)));
$('#copy-tag').addEventListener('click', async () => { const { scriptTag } = await import('../lib/model.js'); copy(scriptTag(data())); });
$('#download').addEventListener('click', () => download('graph.json', JSON.stringify(data(), null, 2)));
$('#clear').addEventListener('click', () => { if (confirm('Remove all entities?')) { list = []; draw(); } });
const incoming = handoff.take();
if (incoming) load(incoming); else draw();
