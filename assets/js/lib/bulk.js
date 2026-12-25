import { parseCsv } from './csv.js';
import { isObject, output, coerce } from './model.js';

const U = 'https://www.example.com';
// columns: [column name, property path, example value]. types: nested object types by path.
export const PRESETS = {
  product: { label: 'Product catalogue', type: 'Product', key: 'sku', types: { brand: 'Brand', offers: 'Offer' }, columns: [['name', 'name', 'Example Product'], ['sku', 'sku', 'EX-001'], ['description', 'description', 'Short description'], ['image', 'image', `${U}/p.jpg`], ['brand', 'brand.name', 'Example Brand'], ['price', 'offers.price', '19.00'], ['currency', 'offers.priceCurrency', 'USD'], ['availability', 'offers.availability', 'https://schema.org/InStock'], ['url', 'offers.url', `${U}/p`]] },
  location: { label: 'Business locations', type: 'LocalBusiness', key: 'url', types: { address: 'PostalAddress' }, columns: [['name', 'name', 'Example Bakery'], ['url', 'url', `${U}/springfield/`], ['telephone', 'telephone', '+1-217-555-0100'], ['street', 'address.streetAddress', '1 Example Street'], ['city', 'address.addressLocality', 'Springfield'], ['postcode', 'address.postalCode', '62701'], ['country', 'address.addressCountry', 'US']] },
  article: { label: 'Articles', type: 'Article', key: 'url', types: { author: 'Person' }, columns: [['headline', 'headline', 'Example headline'], ['url', 'mainEntityOfPage', `${U}/a/`], ['image', 'image', `${U}/a.jpg`], ['published', 'datePublished', '2026-01-15'], ['modified', 'dateModified', '2026-01-20'], ['author', 'author.name', 'Jane Example'], ['author_url', 'author.url', `${U}/jane/`]] },
  job: { label: 'Job listings', type: 'JobPosting', key: 'identifier', types: { hiringOrganization: 'Organization', jobLocation: 'Place', 'jobLocation.address': 'PostalAddress' }, columns: [['title', 'title', 'Example Job'], ['id', 'identifier', 'J-1'], ['description', 'description', 'Duties and requirements'], ['posted', 'datePosted', '2026-12-01'], ['valid_through', 'validThrough', '2027-01-31'], ['company', 'hiringOrganization.name', 'Example Company'], ['city', 'jobLocation.address.addressLocality', 'Springfield'], ['country', 'jobLocation.address.addressCountry', 'US']] },
  event: { label: 'Events', type: 'Event', key: 'url', types: { location: 'Place', 'location.address': 'PostalAddress' }, columns: [['name', 'name', 'Example Event'], ['url', 'url', `${U}/e/`], ['start', 'startDate', '2027-03-15T18:00:00+00:00'], ['end', 'endDate', '2027-03-15T21:00:00+00:00'], ['venue', 'location.name', 'Example Hall'], ['city', 'location.address.addressLocality', 'Springfield'], ['country', 'location.address.addressCountry', 'US']] },
  service: { label: 'Service pages', type: 'Service', key: 'url', types: { provider: 'Organization' }, columns: [['name', 'name', 'Example Service'], ['url', 'url', `${U}/s/`], ['description', 'description', 'What is included'], ['provider', 'provider.name', 'Example Company'], ['area', 'areaServed', 'United States']] },
};

export const sampleCsv = (preset) => [preset.columns.map((c) => c[0]).join(','), preset.columns.map((c) => (c[2].includes(',') ? `"${c[2]}"` : c[2])).join(',')].join('\n');

export function readRows(text) {
  const trimmed = String(text).trim();
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const data = [].concat(JSON.parse(trimmed)).filter(isObject);
    const headers = [...new Set(data.flatMap((d) => Object.keys(d)))];
    return { headers, rows: data.map((d) => headers.map((h) => (isObject(d[h]) || Array.isArray(d[h]) ? '' : String(d[h] ?? '')))) };
  }
  const [headers = [], ...rows] = parseCsv(trimmed);
  return { headers: headers.map((h) => h.trim()), rows };
}

export const defaultMapping = (headers, preset) => Object.fromEntries(headers.map((h) => [h, preset.columns.find((c) => c[0].toLowerCase() === h.toLowerCase() || c[1] === h)?.[1] ?? '']));

function setPath(target, path, value, types) {
  const parts = path.split('.');
  let node = target;
  for (let i = 0; i < parts.length - 1; i++) {
    const at = parts.slice(0, i + 1).join('.');
    node = node[parts[i]] ??= types[at] ? { '@type': types[at] } : {};
  }
  node[parts.at(-1)] = value;
}

export function build({ headers, rows }, mapping, preset, check) {
  const seen = new Map();
  return rows.slice(0, 500).map((row, i) => {
    const model = { '@type': preset.type };
    headers.forEach((h, c) => {
      const path = mapping[h];
      if (!path || !(row[c] ?? '').trim()) return;
      const prop = path.split('.').at(-1);
      setPath(model, path, ['price', 'latitude', 'longitude', 'ratingValue'].includes(prop) && prop !== 'price' ? coerce(row[c].trim(), 'number') : row[c].trim(), preset.types);
    });
    const data = output(model);
    const report = check(data);
    const keyColumn = headers.findIndex((h) => mapping[h] === (preset.columns.find((c) => c[0] === preset.key)?.[1] ?? preset.key));
    const key = keyColumn >= 0 && row[keyColumn]?.trim() ? row[keyColumn].trim().toLowerCase() : JSON.stringify(data);
    const duplicate = seen.get(key);
    if (duplicate === undefined) seen.set(key, i + 2);
    return { row: i + 2, data, duplicate: duplicate ?? null, errors: report.findings.filter((f) => f.level === 'error'), warnings: report.findings.filter((f) => f.level === 'warning') };
  });
}
