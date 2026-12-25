// Reads JSON-LD, Microdata and RDFa Lite from HTML text. It only tokenises: nothing is executed or rendered.
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'param']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] !== '#') return ENTITIES[e.toLowerCase()] ?? m;
  const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  return code <= 0x10ffff ? String.fromCodePoint(code) : m;
});

export function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, children: [], line: 1 };
  const stack = [root];
  const token = /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\/([a-zA-Z][\w:-]*)[^>]*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?|\s|\/(?!>))*)(\/?)>/g;
  let last = 0, line = 1, counted = 0, m;
  const lineAt = (i) => { for (; counted < i; counted++) if (html[counted] === '\n') line++; return line; };
  const text = (end) => { if (end > last) stack.at(-1).children.push(decode(html.slice(last, end))); };
  while ((m = token.exec(html))) {
    text(m.index);
    last = token.lastIndex;
    if (m[1]) {
      const at = stack.findLastIndex((n) => n.tag === m[1].toLowerCase());
      if (at > 0) stack.length = at;
    } else if (m[2]) {
      const tag = m[2].toLowerCase();
      const attrs = {};
      for (const a of m[3].matchAll(/([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) attrs[a[1].toLowerCase()] ??= decode(a[2] ?? a[3] ?? a[4] ?? '');
      const node = { tag, attrs, children: [], line: lineAt(m.index) };
      stack.at(-1).children.push(node);
      if (RAW.has(tag)) {
        const close = new RegExp(`</${tag}[\\s>]`, 'ig');
        close.lastIndex = last;
        const end = close.exec(html)?.index ?? html.length;
        node.children.push(html.slice(last, end));
        const gt = html.indexOf('>', end);
        last = token.lastIndex = gt < 0 ? html.length : gt + 1;
      } else if (!VOID.has(tag) && !m[4] && stack.length < 500) stack.push(node);
    }
  }
  text(html.length);
  return root;
}

const textOf = (n) => (typeof n === 'string' ? n : ['script', 'style'].includes(n.tag) ? '' : n.children.map(textOf).join(''));
const clean = (s) => s.replace(/\s+/g, ' ').trim();
const URL_ATTR = { a: 'href', area: 'href', link: 'href', img: 'src', audio: 'src', video: 'src', source: 'src', iframe: 'src', embed: 'src', object: 'data' };
const valueOf = (n) => n.attrs.content ?? (URL_ATTR[n.tag] ? n.attrs[URL_ATTR[n.tag]] : n.tag === 'time' && n.attrs.datetime ? n.attrs.datetime : ['data', 'meter'].includes(n.tag) && n.attrs.value !== undefined ? n.attrs.value : clean(textOf(n))) ?? '';

const put = (obj, key, value) => { obj[key] = key in obj ? [].concat(obj[key], value) : value; };
const shortType = (s) => s.replace(/^(https?:\/\/schema\.org\/|schema:)/, '');
const typeValue = (s) => { const t = s.trim().split(/\s+/).map(shortType).filter(Boolean); return t.length > 1 ? t : t[0]; };

function microdataItem(el) {
  const item = {};
  if (el.attrs.itemtype) item['@type'] = typeValue(el.attrs.itemtype);
  if (el.attrs.itemid) item['@id'] = el.attrs.itemid;
  const visit = (node) => {
    for (const c of node.children) {
      if (typeof c === 'string') continue;
      const nested = 'itemscope' in c.attrs;
      if (c.attrs.itemprop) for (const name of c.attrs.itemprop.trim().split(/\s+/)) put(item, name, nested ? microdataItem(c) : valueOf(c));
      if (!nested) visit(c);
    }
  };
  visit(el);
  return item;
}

function rdfaItem(el) {
  const item = { '@type': typeValue(el.attrs.typeof ?? '') };
  if (el.attrs.resource) item['@id'] = el.attrs.resource;
  const visit = (node) => {
    for (const c of node.children) {
      if (typeof c === 'string') continue;
      const nested = 'typeof' in c.attrs;
      if (c.attrs.property && !c.attrs.property.startsWith('og:')) for (const name of c.attrs.property.trim().split(/\s+/)) put(item, shortType(name), nested ? rdfaItem(c) : valueOf(c));
      if (!nested) visit(c);
    }
  };
  visit(el);
  return item;
}

export function extract(html) {
  const blocks = [];
  const visit = (node, inMicro, inRdfa) => {
    if (typeof node === 'string') return;
    const { tag, attrs, line } = node;
    if (tag === 'script' && attrs.type?.split(';')[0].trim().toLowerCase() === 'application/ld+json') {
      const raw = node.children.join('').trim();
      try { blocks.push({ format: 'JSON-LD', line, raw, data: JSON.parse(raw) }); }
      catch (e) { blocks.push({ format: 'JSON-LD', line, raw, data: null, error: e.message }); }
    }
    const micro = 'itemscope' in attrs;
    if (micro && !attrs.itemprop) blocks.push({ format: 'Microdata', line, data: { '@context': 'https://schema.org', ...microdataItem(node) } });
    const rdfa = 'typeof' in attrs;
    if (rdfa && !(inRdfa && attrs.property)) blocks.push({ format: 'RDFa', line, data: { '@context': 'https://schema.org', ...rdfaItem(node) } });
    node.children.forEach((c) => visit(c, inMicro || micro, inRdfa || rdfa));
  };
  visit(parseHtml(String(html)), false, false);
  return blocks;
}
