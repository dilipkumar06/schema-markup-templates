import { RULES } from './rules.js';

const DOC = { jsonld: 'https://www.w3.org/TR/json-ld11/', schema: 'https://schema.org/', docs: 'https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data' };
export const LAYERS = { syntax: 'JSON syntax', structure: 'JSON-LD structure', vocabulary: 'Schema.org vocabulary', property: 'Property compatibility', value: 'Value types', google: 'Google rules' };

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
export const typesOf = (node) => list(node?.['@type']).map((t) => String(t).replace(/^(https?:\/\/schema\.org\/|schema:)/, ''));
const bare = (s) => String(s).replace(/^(https?:\/\/schema\.org\/|schema:)/, '');

export function parseJson(text) {
  try { return { data: JSON.parse(text) }; } catch (e) {
    const at = Number(e.message.match(/position (\d+)/)?.[1]);
    const before = Number.isFinite(at) ? text.slice(0, at).split('\n') : null;
    const where = before ? ` (line ${before.length}, column ${before.at(-1).length + 1})` : '';
    return { error: `${e.message}${where}` };
  }
}

const isUrl = (s) => { try { const u = new URL(s); return ['http:', 'https:', 'mailto:', 'tel:', 'urn:'].includes(u.protocol) && !/\s/.test(s); } catch { return false; } };
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const DATETIME = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]([01]\d|2[0-3]):?[0-5]\d)?$/;
const TIME = /^([01]\d|2[0-4]):[0-5]\d(:[0-5]\d)?(Z|[+-]\d{2}:?\d{2})?$/;
const realDate = (s) => { const d = new Date(`${s.slice(0, 10)}T00:00:00Z`); return !Number.isNaN(+d) && d.toISOString().startsWith(s.slice(0, 10)); };
const DURATION = /^P(?=.)(\d+Y)?(\d+M)?(\d+W)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+(\.\d+)?S)?)?$/;
const NUMBER = /^-?\d+(\.\d+)?$/;

const stringFits = (value, range) => {
  if (range === 'URL') return isUrl(value);
  if (range === 'Date') return DATE.test(value) && realDate(value);
  if (range === 'DateTime') return DATETIME.test(value) && realDate(value);
  if (range === 'Time') return TIME.test(value);
  if (range === 'Number' || range === 'Float' || range === 'Integer') return NUMBER.test(value);
  if (range === 'Boolean') return /^(true|false|https?:\/\/schema\.org\/(True|False))$/i.test(value);
  if (range === 'Duration') return DURATION.test(value);
  return true;
};

function suggest(name, candidates) {
  const low = name.toLowerCase();
  return candidates.find((c) => c.toLowerCase() === low) ?? candidates.find((c) => c.toLowerCase() === `${low}s` || `${c.toLowerCase()}s` === low);
}

export function validate(input, vocab, { google = true } = {}) {
  const findings = [];
  const add = (level, layer, path, message, fix = '', ref = DOC.schema) => findings.push({ level, layer, path: path || '$', message, fix, ref });
  let data = input;
  if (typeof input === 'string') {
    const parsed = parseJson(input);
    if (parsed.error) { add('error', 'syntax', '$', parsed.error, 'Check for missing commas, quotes and brackets, and remove trailing commas and comments.', 'https://www.json.org/'); return result(findings, [], null); }
    data = parsed.data;
  }

  const blocks = list(data);
  const roots = [];
  if (!blocks.length || !blocks.every(isObject)) add('error', 'structure', '$', 'The document must be a JSON object or a list of objects.', 'Wrap the data in { }.', DOC.jsonld);
  blocks.filter(isObject).forEach((block, i) => {
    const path = Array.isArray(data) ? `$[${i}]` : '$';
    const context = list(block['@context']);
    if (!context.length) add('error', 'structure', path, '@context is missing.', 'Add "@context": "https://schema.org".', DOC.jsonld);
    else if (!context.some((c) => /^https?:\/\/schema\.org\/?$/.test(isObject(c) ? c['@vocab'] : c))) add('warning', 'structure', `${path}.@context`, 'The context is not schema.org.', 'Use "https://schema.org".', DOC.jsonld);
    if (block['@graph'] !== undefined) list(block['@graph']).forEach((n, j) => isObject(n) && roots.push([n, `${path}.@graph[${j}]`]));
    else roots.push([block, path]);
  });

  const ids = new Map();
  const refs = [];
  const nodes = [];

  const walk = (node, path, root) => {
    const keys = Object.keys(node);
    if (keys.length === 1 && keys[0] === '@id') { refs.push([node['@id'], path]); return; }
    if ('@value' in node) return;
    const types = typesOf(node);
    const id = node['@id'];
    if (id !== undefined) {
      if (typeof id !== 'string' || !id) add('error', 'structure', `${path}.@id`, '@id must be a non-empty string.', 'Use a URL such as https://example.com/#organization.', DOC.jsonld);
      else {
        const seen = ids.get(id);
        if (!seen) ids.set(id, { node, path });
        else {
          const clash = keys.filter((k) => k !== '@id' && seen.node[k] !== undefined && JSON.stringify(seen.node[k]) !== JSON.stringify(node[k]));
          if (clash.length) add('error', 'structure', `${path}.@id`, `"${id}" is also defined at ${seen.path} with different ${clash.join(', ')}.`, 'Define the entity once and reference it by @id.', DOC.jsonld);
          else add('info', 'structure', `${path}.@id`, `"${id}" is defined more than once.`, 'One definition is enough.', DOC.jsonld);
        }
      }
    }
    if (!types.length) {
      if (root) add('error', 'structure', path, '@type is missing.', 'Add "@type" with a Schema.org type.', DOC.jsonld);
      else add('warning', 'structure', path, 'Nested object has no @type.', 'Add the type of this object.', DOC.jsonld);
    }
    const known = [];
    for (const t of types) {
      const cls = vocab.data.classes[t];
      if (!cls) {
        const near = suggest(t, Object.keys(vocab.data.classes));
        add('error', 'vocabulary', `${path}.@type`, `Unknown type "${t}".`, near ? `Did you mean "${near}"? Names are case sensitive.` : 'Check the name on schema.org.');
      } else {
        known.push(t);
        if (cls.s) add('warning', 'vocabulary', `${path}.@type`, `"${t}" is superseded by "${cls.s}".`, `Use "${cls.s}".`, `${DOC.schema}${t}`);
      }
    }
    if (known.length) nodes.push({ node, path, types: known, root });

    for (const [key, raw] of Object.entries(node)) {
      if (key.startsWith('@')) continue;
      const here = `${path}.${key}`;
      const plain = key.replace(/-(input|output)$/, '');
      const prop = vocab.data.props[plain];
      if (raw === null || raw === '' || (Array.isArray(raw) && !raw.length) || (isObject(raw) && !Object.keys(raw).length)) {
        add('warning', 'value', here, 'Empty value.', 'Remove the property or give it a real value.');
        continue;
      }
      if (!prop) {
        const near = suggest(plain, Object.keys(vocab.data.props));
        add('error', 'vocabulary', here, `Unknown property "${key}".`, near ? `Did you mean "${near}"?` : 'Check the name on schema.org.');
      } else {
        if (prop.s) add('warning', 'vocabulary', here, `"${plain}" is superseded by "${prop.s}".`, `Use "${prop.s}".`, `${DOC.schema}${plain}`);
        if (plain === key && known.length && !vocab.allows(plain, known)) add('warning', 'property', here, `"${plain}" is not listed for ${known.join(', ')}.`, `It belongs to ${prop.d.slice(0, 5).join(', ')}.`, `${DOC.schema}${plain}`);
      }
      list(raw).forEach((value, i) => {
        const at = Array.isArray(raw) ? `${here}[${i}]` : here;
        if (isObject(value)) {
          if (prop && !key.endsWith('-input')) {
            const vt = typesOf(value).filter((t) => vocab.data.classes[t]);
            const ok = !vt.length || vt.some((t) => prop.r.some((r) => vocab.isA(t, r)) || vocab.isA(t, 'Role'));
            if (!ok) add('warning', 'value', at, `${vt.join(', ')} is not an expected type for "${plain}".`, `Expected ${prop.r.join(' or ')}.`, `${DOC.schema}${plain}`);
          }
          walk(value, at, false);
          return;
        }
        if (!prop || key.endsWith('-input') || value === null) return;
        const ranges = prop.r;
        const fix = `Expected ${ranges.join(' or ')}.`;
        const ref = `${DOC.schema}${plain}`;
        const has = (name) => ranges.includes(name);
        if (typeof value === 'boolean') { if (!has('Boolean')) add('warning', 'value', at, `"${plain}" does not expect true or false.`, fix, ref); return; }
        if (typeof value === 'number') { if (!ranges.some((r) => ['Number', 'Integer', 'Float', 'Text'].includes(r) || vocab.isA(r, 'Quantity'))) add('warning', 'value', at, `"${plain}" does not expect a number.`, fix, ref); return; }
        const enums = ranges.filter((r) => vocab.isEnum(r));
        const member = vocab.data.members[bare(value)];
        if (member && enums.some((e) => member.some((t) => vocab.isA(t, e)))) return;
        if (/^https?:\/\/schema\.org\/[A-Za-z]+$/.test(value) && enums.length && !member) { add('error', 'value', at, `"${bare(value)}" is not a Schema.org value.`, fix, ref); return; }
        if (has('Text') || has('URL') && isUrl(value)) return;
        const data = ranges.filter((r) => vocab.isDatatype(r) || r === 'Duration');
        if (data.length && data.some((r) => stringFits(value, r))) return;
        if (data.length) add('error', 'value', at, `"${value.slice(0, 60)}" is not a valid ${data.join(' or ')}.`, has('Date') || has('DateTime') ? 'Use ISO 8601, for example 2026-01-31 or 2026-01-31T09:00:00+00:00.' : has('URL') ? 'Use a full address starting with https://.' : fix, ref);
        else if (enums.length) add('warning', 'value', at, `"${value.slice(0, 60)}" is not one of the listed values.`, `Use a ${enums.join(' or ')} value such as ${vocab.enumValues(enums[0]).slice(0, 3).join(', ')}.`, ref);
        else add('info', 'value', at, `Text used where ${ranges.join(' or ')} is expected.`, 'Schema.org accepts text, but a nested object says more.', ref);
      });
    }
  };
  roots.forEach(([node, path]) => walk(node, path, true));

  for (const [id, path] of refs) {
    if (ids.has(id)) continue;
    add(id.startsWith('#') || id.startsWith('_:') ? 'error' : 'warning', 'structure', path, `Reference "${id}" has no definition in this data.`, 'Add the entity with the same @id, or include its details here.', DOC.jsonld);
  }

  const eligibility = google ? checkGoogle(nodes, vocab, ids, add) : [];
  return result(findings, eligibility, data);
}

// Follows a dotted path, resolving @id references; true when every branch has a value.
function has(node, path, ids) {
  const [head, ...rest] = path.split('.');
  const values = list(node[head]).filter((v) => v !== null && v !== '');
  if (!values.length) return false;
  if (!rest.length) return true;
  return values.every((v) => {
    if (!isObject(v)) return false;
    const full = v['@id'] && Object.keys(v).length === 1 ? ids.get(v['@id'])?.node ?? v : v;
    return has(full, rest.join('.'), ids);
  });
}

// A more specific rule replaces the general one.
const OVERRIDDEN = { organization: ['local'], article: ['forum'], product: ['variants'], review: ['factcheck'], rating: ['employer-rating'] };

function checkGoogle(nodes, vocab, ids, add) {
  const out = [];
  const nestedToo = ['rating', 'speakable'];
  for (const { node, path, types, root } of nodes) {
    let matches = RULES.filter((r) => types.some((t) => r.types.some((rt) => vocab.isA(t, rt))));
    if (!root) matches = matches.filter((r) => nestedToo.includes(r.id));
    // A more specific rule wins over the general one.
    const found = new Set(matches.map((m) => m.id));
    matches = matches.filter((r) => !OVERRIDDEN[r.id]?.some((id) => found.has(id)));
    // Subtypes of ItemList such as BreadcrumbList are not carousels.
    if (!types.includes('ItemList')) matches = matches.filter((r) => r.id !== 'carousel');
    const online = String(node.eventAttendanceMode).endsWith('OnlineEventAttendanceMode');
    for (const r of matches) {
      const need = (entry) => entry.split('|').some((p) => has(node, p, ids));
      // Ratings and reviews nested in their subject do not repeat itemReviewed.
      const required = r.required.filter((e) => !(e === 'itemReviewed' && !root));
      const skip = r.status === 'retired' || (r.id === 'event' && online);
      const missing = skip ? [] : required.filter((e) => !need(e));
      const optional = skip ? [] : r.recommended.filter((e) => !need(e));
      if (r.id === 'event' && online) add('warning', 'google', path, 'Event: online-only events do not qualify for Google event results.', 'The markup is still valid Schema.org.', r.url);
      for (const e of missing) add('error', 'google', `${path}.${e}`, `${r.name}: required ${e.replaceAll('|', ' or ')} is missing.`, 'Add it only if it is true and visible on the page.', r.url);
      for (const e of optional) add('info', 'google', `${path}.${e}`, `${r.name}: recommended ${e.replaceAll('|', ' or ')} is missing.`, 'Add it if you have this information.', r.url);
      if (r.id === 'breadcrumb' && list(node.itemListElement).length < 2) add('error', 'google', `${path}.itemListElement`, 'Breadcrumb: at least two items are needed.', 'Include the whole path to the page.', r.url);
      if (r.status === 'retired') add('info', 'google', path, `${r.name}: ${r.note}`, 'Keep the markup only if it serves another purpose.', r.url);
      out.push({ path, type: types[0], feature: r.name, status: r.status, url: r.url, note: r.note, verified: r.verified, missing, recommended: optional, meetsRequired: !skip && !missing.length });
    }
    if (root && !matches.length) out.push({ path, type: types[0], feature: 'None known', status: 'vocabulary', url: DOC.docs, note: 'No Google feature is recorded for this type.', verified: '', missing: [], recommended: [], meetsRequired: false });
  }
  return out;
}

function result(findings, eligibility, data) {
  const count = (level) => findings.filter((f) => f.level === level).length;
  const order = { error: 0, warning: 1, info: 2 };
  findings.sort((a, b) => order[a.level] - order[b.level]);
  return { findings, eligibility, data, errors: count('error'), warnings: count('warning'), notices: count('info') };
}
