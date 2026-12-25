// The generator's data model is plain JSON-LD with empty strings for unfilled fields.
export const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const clone = (v) => JSON.parse(JSON.stringify(v));

// Same shape as the template, without any of its example values.
export function skeleton(example) {
  if (Array.isArray(example)) return [skeleton(example[0])];
  if (!isObject(example)) return '';
  return Object.fromEntries(Object.entries(example).map(([k, v]) => [k, k === '@type' || k === '@context' ? v : skeleton(v)]));
}

// Removes everything the user left empty, including objects that only have a type.
export function prune(value) {
  if (Array.isArray(value)) {
    const list = value.map(prune).filter((v) => v !== undefined);
    return list.length === 0 ? undefined : list.length === 1 ? list[0] : list;
  }
  if (isObject(value)) {
    const entries = Object.entries(value).map(([k, v]) => [k, k === '@type' || k === '@context' ? v : prune(v)]).filter(([, v]) => v !== undefined);
    if (!entries.some(([k]) => !['@type', '@context', '@language'].includes(k))) return undefined;
    return Object.fromEntries(entries);
  }
  if (typeof value === 'string') return value.trim() === '' ? undefined : value.trim();
  return value ?? undefined;
}

export function output(model) {
  const data = prune(model);
  if (data === undefined) return {};
  return Array.isArray(data) ? data : { '@context': 'https://schema.org', ...data };
}

export const serialize = (data, minify = false) => (minify ? JSON.stringify(data) : JSON.stringify(data, null, 2));
// "<" is escaped so that no value can close the script element early.
export const scriptTag = (data, minify = false) => `<script type="application/ld+json">${minify ? '' : '\n'}${serialize(data, minify).replace(/</g, '\\u003c')}${minify ? '' : '\n'}</script>`;

export function inputKind(prop, ranges = [], vocab) {
  if (prop === 'email') return 'email';
  if (prop === 'telephone' || prop === 'faxNumber') return 'tel';
  if (prop === 'priceCurrency' || prop === 'currency') return 'currency';
  if (ranges.some((r) => vocab.isEnum(r))) return 'enum';
  if (ranges[0] === 'Boolean') return 'boolean';
  if (ranges.includes('DateTime')) return 'datetime';
  if (ranges.includes('Date')) return 'date';
  if (ranges.length && ranges.every((r) => ['Number', 'Integer'].includes(r))) return 'number';
  if (ranges[0] === 'URL' || (ranges.includes('URL') && !ranges.includes('Text'))) return 'url';
  if (['description', 'text', 'articleBody', 'reviewBody'].includes(prop)) return 'textarea';
  return 'text';
}

export function coerce(text, kind, ranges = []) {
  if (text === '') return '';
  if (kind === 'boolean') return text === 'true';
  const numeric = kind === 'number' || (ranges.some((r) => ['Number', 'Integer'].includes(r)) && !ranges.includes('DateTime'));
  return numeric && /^-?(0|[1-9]\d*)(\.\d+)?$/.test(text) && !/\.\d*0$/.test(text) ? Number(text) : text;
}
