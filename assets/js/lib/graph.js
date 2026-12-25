import { isObject, clone } from './model.js';

// Takes any JSON-LD document and returns its top-level entities.
export function entities(data) {
  return [].concat(data ?? []).flatMap((d) => (isObject(d) ? d['@graph'] ?? [d] : [])).filter(isObject).map((e) => { const copy = clone(e); delete copy['@context']; return copy; });
}

export function toGraph(list) {
  return { '@context': 'https://schema.org', '@graph': clone(list) };
}

export function newId(list, base, type) {
  const root = `${base.replace(/#.*$/, '') || 'https://www.example.com/'}#${String(type).toLowerCase()}`;
  let id = root;
  for (let i = 2; list.some((e) => e['@id'] === id); i++) id = `${root}-${i}`;
  return id;
}

export function connect(list, fromId, property, toId) {
  const from = list.find((e) => e['@id'] === fromId);
  if (!from || !list.some((e) => e['@id'] === toId) || !property) return false;
  const current = [].concat(from[property] ?? []);
  if (current.some((v) => v['@id'] === toId)) return false;
  current.push({ '@id': toId });
  from[property] = current.length === 1 ? current[0] : current;
  return true;
}

export function edges(list) {
  const out = [];
  const known = new Set(list.map((e) => e['@id']));
  const walk = (node, from, path) => {
    for (const [k, v] of Object.entries(node)) {
      for (const item of [].concat(v)) {
        if (!isObject(item)) continue;
        const p = path ? `${path}.${k}` : k;
        if (item['@id'] && Object.keys(item).length === 1) out.push({ from, property: p, to: item['@id'], resolved: known.has(item['@id']) });
        else walk(item, from, p);
      }
    }
  };
  list.forEach((e) => walk(e, e['@id'], ''));
  return out;
}

export function remove(list, id) {
  const strip = (v) => {
    if (Array.isArray(v)) { const a = v.map(strip).filter((x) => x !== undefined); return a.length > 1 ? a : a[0]; }
    if (!isObject(v)) return v;
    if (v['@id'] === id && Object.keys(v).length === 1) return undefined;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, strip(x)]).filter(([, x]) => x !== undefined));
  };
  return list.filter((e) => e['@id'] !== id).map(strip);
}
