// Trims the official Schema.org vocabulary to what the toolkit needs.
// Usage: node scripts/vocab.mjs path/to/schemaorg-current-https.jsonld
import { readFileSync, writeFileSync } from 'node:fs';

const graph = JSON.parse(readFileSync(process.argv[2], 'utf8'))['@graph'];
const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const short = (v) => String(v?.['@id'] ?? v).replace(/^schema:/, '');
// First sentence of a description as plain text: no HTML, Markdown or wiki markup.
const text = (c) => {
  const s = String(c?.['@value'] ?? c ?? '')
    .replace(/\\n/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\[\[|\]\]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\x60|\*\*|__/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const first = s.split(/(?<!\b(?:e\.g|i\.e|etc|vs)\.)(?<=\.)\s+(?=[A-Z])/)[0];
  return first.length > 240 ? first.slice(0, 237).replace(/\s+\S*$/, '') + '…' : first;
};

const out = { classes: {}, props: {}, members: {}, datatypes: ['Text', 'Number', 'Boolean', 'Date', 'DateTime', 'Time', 'DataType'] };
for (const n of graph) {
  const id = short(n['@id']);
  const types = list(n['@type']);
  if (!n['@id'].startsWith('schema:')) continue;
  const successor = n['schema:supersededBy'] ? short(list(n['schema:supersededBy'])[0]) : undefined;
  if (types.includes('rdfs:Class')) {
    out.classes[id] = { p: list(n['rdfs:subClassOf']).map(short).filter((x) => !x.includes(':')), c: text(n['rdfs:comment']), s: successor };
    if (types.includes('schema:DataType') && !out.datatypes.includes(id)) out.datatypes.push(id);
  } else if (types.includes('rdf:Property')) {
    out.props[id] = { d: list(n['schema:domainIncludes']).map(short), r: list(n['schema:rangeIncludes']).map(short), c: text(n['rdfs:comment']), s: successor };
  } else {
    out.members[id] = types.map((t) => t.replace(/^schema:/, ''));
  }
}
for (const [name, c] of Object.entries(out.classes)) if (c.p.some((p) => out.datatypes.includes(p)) && !out.datatypes.includes(name)) out.datatypes.push(name);
writeFileSync(new URL('../data/vocabulary.json', import.meta.url), JSON.stringify(out));
console.log(Object.keys(out.classes).length, 'types', Object.keys(out.props).length, 'properties', Object.keys(out.members).length, 'members');
