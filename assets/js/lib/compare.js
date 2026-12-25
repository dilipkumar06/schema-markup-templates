import { isObject } from './model.js';
import { entities } from './graph.js';
import { typesOf } from './validate.js';

function flatten(value, path, out) {
  if (Array.isArray(value)) value.forEach((v, i) => flatten(v, `${path}[${i}]`, out));
  else if (isObject(value)) Object.entries(value).forEach(([k, v]) => flatten(v, path ? `${path}.${k}` : k, out));
  else out[path] = value;
  return out;
}

// Entities are matched by @id, otherwise by type and order.
function keyed(data) {
  const count = {};
  return new Map(entities(data).map((e) => {
    const type = typesOf(e).join(',') || 'Unknown';
    count[type] = (count[type] ?? 0) + 1;
    return [e['@id'] ?? `${type} ${count[type]}`, e];
  }));
}

export function compare(before, after, check) {
  const a = keyed(before), b = keyed(after);
  const changes = [];
  for (const [key, entity] of b) if (!a.has(key)) changes.push({ kind: 'New entity', entity: key, path: typesOf(entity).join(','), before: '', after: '' });
  for (const [key, entity] of a) if (!b.has(key)) changes.push({ kind: 'Removed entity', entity: key, path: typesOf(entity).join(','), before: '', after: '' });
  for (const [key, entity] of a) {
    if (!b.has(key)) continue;
    const x = flatten(entity, '', {}), y = flatten(b.get(key), '', {});
    for (const path of new Set([...Object.keys(x), ...Object.keys(y)])) {
      if (!(path in x)) changes.push({ kind: 'Added', entity: key, path, before: '', after: y[path] });
      else if (!(path in y)) changes.push({ kind: 'Removed', entity: key, path, before: x[path], after: '' });
      else if (x[path] !== y[path]) changes.push({ kind: 'Changed', entity: key, path, before: x[path], after: y[path] });
    }
  }
  const one = check(before), two = check(after);
  const id = (f) => `${f.level} ${f.path} ${f.message}`;
  const had = new Set(one.findings.map(id)), has = new Set(two.findings.map(id));
  const references = (d) => JSON.stringify(d).match(/\{"@id":/g)?.length ?? 0;
  return {
    changes,
    fixed: one.findings.filter((f) => f.level !== 'info' && !has.has(id(f))),
    introduced: two.findings.filter((f) => f.level !== 'info' && !had.has(id(f))),
    missingRequired: two.eligibility.flatMap((e) => e.missing.map((m) => `${e.feature}: ${m}`)),
    summary: { before: [one.errors, one.warnings], after: [two.errors, two.warnings], references: [references(before), references(after)] },
  };
}
