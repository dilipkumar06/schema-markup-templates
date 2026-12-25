import { $, el, option, announce, download, copy, readFile, jsonFromInput, showCode, findingsList, eligibilityTable, summary, handoff, state, persist, loadJson, loadVocab } from '../common.js';
import { skeleton, output, serialize, scriptTag, inputKind, coerce, clone, isObject } from '../lib/model.js';
import { validate, typesOf, parseJson } from '../lib/validate.js';
import { RULES } from '../lib/rules.js';
import { addProject, saveItem } from '../lib/store.js';
import { esc } from '../lib/report.js';

const [templates, vocab] = await Promise.all([loadJson('templates.json'), loadVocab()]);
const select = $('#template');
let template, model, serial = 0, editing = null;

function options(filter = '') {
  const q = filter.toLowerCase();
  const groups = {};
  for (const t of templates) if (!q || `${t.title} ${t.type} ${t.categoryName}`.toLowerCase().includes(q)) (groups[t.categoryName] ??= []).push(t);
  select.replaceChildren(...Object.entries(groups).map(([name, list]) => el('optgroup', { label: name }, list.map((t) => option(t.slug, t.title, t.slug === template?.slug)))));
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD', 'JPY', 'CNY', 'CHF', 'AED', 'SGD', 'ZAR', 'BRL'];
const label = (types) => types.join(', ') || 'Thing';

function marker(types, path) {
  const rules = RULES.filter((r) => r.status !== 'retired' && types.some((t) => r.types.includes(t)));
  if (rules.some((r) => r.required.some((e) => e.split('|').includes(path)))) return el('span', { className: 'req' }, ' required');
  if (rules.some((r) => r.recommended.some((e) => e.split('|').includes(path)))) return el('span', { className: 'rec' }, ' recommended');
  return '';
}

// One editable value: parent[key] is a string, number, boolean or nested object.
function control(parent, key, prop, types, example) {
  const value = parent[key];
  const def = vocab.data.props[prop];
  const ranges = def?.r ?? [];
  const id = `f${serial++}`;
  if (isObject(value) && !('@value' in value)) {
    const childTypes = typesOf(value);
    return el('fieldset', {}, el('legend', {}, `${prop} (${childTypes.join(', ') || '@id reference'})`, marker(types, prop)), form(value, isObject(example) ? example : {}));
  }
  const kind = inputKind(prop, ranges, vocab);
  const holder = isObject(value) ? value : parent;
  const slot = isObject(value) ? '@value' : key;
  const set = (v) => { holder[slot] = v; update(); };
  const current = String(holder[slot] ?? '');
  const placeholder = example === undefined || isObject(example) ? '' : String(example);
  let input;
  if (kind === 'enum') {
    const values = ranges.filter((r) => vocab.isEnum(r)).flatMap((r) => vocab.enumValues(r)).map((v) => `https://schema.org/${v}`);
    if (current && !values.includes(current)) values.unshift(current);
    input = el('select', { id, onchange: (e) => set(e.target.value) }, option('', 'Not set', !current), values.map((v) => option(v, v.replace('https://schema.org/', ''), v === current)));
  } else if (kind === 'boolean') {
    input = el('select', { id, onchange: (e) => set(coerce(e.target.value, kind)) }, option('', 'Not set', !current), option('true', 'true', current === 'true'), option('false', 'false', current === 'false'));
  } else {
    const type = { number: 'number', date: 'date', url: 'url', email: 'email', tel: 'tel' }[kind];
    input = el(kind === 'textarea' ? 'textarea' : 'input', { id, value: current, placeholder: kind === 'datetime' ? placeholder || '2026-01-31T09:00:00+00:00' : placeholder, oninput: (e) => set(coerce(e.target.value, kind, ranges)) });
    if (type) input.type = type;
    if (kind === 'number') input.step = 'any';
    if (kind === 'currency') input.setAttribute('list', 'currencies');
  }
  const language = isObject(value) ? el('input', { value: value['@language'] ?? '', placeholder: 'Language code, e.g. en', 'aria-label': `Language of ${prop}`, oninput: (e) => { value['@language'] = e.target.value; update(); } }) : '';
  return el('label', { htmlFor: id, title: def?.c ?? '' }, el('span', {}, prop, marker(types, prop)), input, language);
}

function blankFor(prop) {
  const ranges = vocab.data.props[prop]?.r ?? [];
  const object = ranges.find((r) => !vocab.isDatatype(r) && !vocab.isEnum(r));
  return ranges.some((r) => vocab.isDatatype(r) || vocab.isEnum(r)) || !object ? '' : { '@type': object };
}

function form(node, example) {
  const types = typesOf(node);
  const rows = [];
  if ('@id' in node) rows.push(el('div', { className: 'prop' }, el('label', {}, '@id', el('input', { value: node['@id'], oninput: (e) => { node['@id'] = e.target.value; update(); } }))));
  for (const [key, raw] of Object.entries(node)) {
    if (key.startsWith('@')) continue;
    const many = Array.isArray(raw);
    const items = many ? raw : [raw];
    items.forEach((item, i) => {
      const parent = many ? raw : node;
      const index = many ? i : key;
      const ex = [].concat(example?.[key] ?? [])[i] ?? [].concat(example?.[key] ?? [])[0];
      const ranges = vocab.data.props[key]?.r ?? [];
      const buttons = [
        el('button', { type: 'button', title: `Add another ${key}`, onclick: () => { const next = isObject(item) ? skeleton(item) : ''; node[key] = many ? [...raw, next] : [raw, next]; draw(); } }, '+ value'),
        el('button', { type: 'button', title: `Remove ${key}`, onclick: () => { if (many && raw.length > 1) raw.splice(i, 1); else delete node[key]; draw(); } }, 'Remove'),
      ];
      const objects = ranges.filter((r) => !vocab.isDatatype(r) && !vocab.isEnum(r));
      if (!isObject(item) && objects.length) buttons.unshift(el('button', { type: 'button', onclick: () => { parent[index] = { '@type': objects[0], name: item }; draw(); } }, 'Nest object'), el('button', { type: 'button', onclick: () => { parent[index] = { '@id': '' }; draw(); } }, '@id link'));
      if (!isObject(item) && ranges.includes('Text')) buttons.unshift(el('button', { type: 'button', onclick: () => { parent[index] = { '@value': item, '@language': '' }; draw(); } }, 'Language'));
      if (isObject(item) && item['@type']) {
        const choices = [...new Set(objects.flatMap((r) => vocab.subtypes(r)))];
        if (choices.length > 1) buttons.unshift(el('select', { 'aria-label': `Type of ${key}`, onchange: (e) => { item['@type'] = e.target.value; draw(); } }, choices.map((c) => option(c, c, c === typesOf(item)[0]))));
      }
      rows.push(el('div', { className: 'prop' }, control(parent, index, key, types, ex), buttons));
    });
  }
  const available = vocab.propertiesFor(types).filter((p) => !(p in node));
  if (available.length) {
    const id = `list${serial++}`;
    const name = el('input', { 'aria-label': `Add a property to ${label(types)}`, placeholder: `Add property to ${label(types)}` });
    name.setAttribute('list', id);
    // Filled on first use: every nested object has its own list of up to 100 properties.
    const list = el('datalist', { id });
    name.addEventListener('focus', () => list.append(...available.map((p) => option(p))), { once: true });
    const add = () => { const p = name.value.trim(); if (!available.includes(p)) return announce(`"${p}" is not a property of ${label(types)}.`, true); node[p] = blankFor(p); draw(); };
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    rows.push(el('div', { className: 'prop' }, name, list, el('button', { type: 'button', onclick: add }, 'Add property')));
  }
  return el('div', {}, rows);
}

function draw() {
  serial = 0;
  $('#form').replaceChildren(el('datalist', { id: 'currencies' }, CURRENCIES.map((c) => option(c))), form(model, template.example));
  update();
}

const data = () => output(model);
const empty = () => !Object.keys(data()).length;

function preview(d) {
  const type = typesOf(d)[0];
  const lines = {
    Product: [d.name, [d.offers?.price, d.offers?.priceCurrency].filter(Boolean).join(' '), d.aggregateRating && `Rating ${d.aggregateRating.ratingValue}`],
    Article: [d.headline, [].concat(d.author ?? [])[0]?.name, d.datePublished], NewsArticle: [d.headline, d.datePublished], BlogPosting: [d.headline, d.datePublished],
    BreadcrumbList: [[].concat(d.itemListElement ?? []).map((i) => i.name ?? i.item?.name).filter(Boolean).join(' > ')],
    Recipe: [d.name, d.totalTime, d.nutrition?.calories], Event: [d.name, d.startDate, d.location?.name], JobPosting: [d.title, d.hiringOrganization?.name, d.jobLocation?.address?.addressLocality],
  }[type]?.filter(Boolean);
  $('#preview').replaceChildren(...(lines?.length ? [el('div', { className: 'serp' }, el('small', {}, 'Illustrative simulation only. Not how Google will necessarily show the page.'), lines.map((l, i) => el(i ? 'p' : 'strong', {}, String(l))))] : []));
}

function update() {
  const d = data();
  showCode($('#code'), empty() ? '// Fill the form to create markup.' : serialize(d, $('#minify').checked));
  if (empty()) { $('#findings').replaceChildren(); $('#preview').replaceChildren(); return; }
  const result = validate(d, vocab);
  $('#findings').replaceChildren(summary(result), findingsList(result.findings), eligibilityTable(result.eligibility));
  preview(d);
}

function choose(slug) {
  template = templates.find((t) => t.slug === slug) ?? templates.find((t) => t.slug === 'organization');
  model = skeleton(template.example);
  editing = null;
  $('#doc').href = `templates/${template.slug}.html`;
  draw();
}

function load(text) {
  const parsed = parseJson(text);
  if (parsed.error) return announce(parsed.error, true);
  let d = parsed.data;
  if (Array.isArray(d)) d = d[0];
  if (!isObject(d)) return announce('That is not a JSON-LD object.', true);
  if (d['@graph']) return announce('This is a graph. Open it in the graph builder instead.', true);
  model = clone(d);
  draw();
  announce('Loaded into the form.');
}

$('#find').addEventListener('input', (e) => options(e.target.value));
select.addEventListener('change', () => choose(select.value));
$('#fill').addEventListener('click', () => { model = clone(template.example); draw(); announce('Example values filled. Replace them before publishing.'); });
$('#clear').addEventListener('click', () => { model = { '@type': model['@type'] }; draw(); });
$('#reset').addEventListener('click', () => { model = skeleton(template.example); draw(); });
$('#minify').addEventListener('change', update);
const need = (fn) => () => (empty() ? announce('There is no markup yet.', true) : fn());
$('#copy').addEventListener('click', need(() => copy(serialize(data(), $('#minify').checked))));
$('#copy-tag').addEventListener('click', need(() => copy(scriptTag(data(), $('#minify').checked))));
$('#download').addEventListener('click', need(() => download(`${template.slug}.json`, serialize(data(), $('#minify').checked))));
$('#download-html').addEventListener('click', need(() => download(`${template.slug}.html`, `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${esc(template.title)}</title>\n${scriptTag(data(), $('#minify').checked)}\n</head>\n<body></body>\n</html>\n`, 'text/html')));
$('#to-report').addEventListener('click', need(() => handoff.send('reports', serialize(data()))));
$('#apply').addEventListener('click', async () => load(await jsonFromInput($('#import').value)));
$('#import-file').addEventListener('change', async (e) => { const t = await readFile(e.target); if (t != null) { $('#import').value = t; load(await jsonFromInput(t)); } });

function projects(selected) {
  $('#project').replaceChildren(option('', 'New project'), ...state().projects.map((p) => option(p.id, p.name, p.id === selected)));
}
$('#save').addEventListener('click', need(() => {
  let project = state().projects.find((p) => p.id === $('#project').value);
  if (!project) project = addProject(state(), $('#project-name').value || 'My website');
  editing = saveItem(project, { id: editing, name: $('#item-name').value || template.title, page: $('#item-page').value, json: serialize(data()) }).id;
  if (persist()) announce(`Saved to ${project.name}.`);
  projects(project.id);
}));

const params = new URLSearchParams(location.search);
choose(params.get('t'));
options();
projects();
const saved = state().projects.find((p) => p.id === params.get('project'));
const item = saved?.items.find((i) => i.id === params.get('item'));
if (item) { load(item.json); editing = item.id; projects(saved.id); $('#item-name').value = item.name; $('#item-page').value = item.page; }
else { const incoming = handoff.take(); if (incoming) load(incoming); }
