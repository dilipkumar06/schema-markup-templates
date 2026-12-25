// Generates the HTML pages, data files and sitemap. Run: npm run build
import { mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { templates, CATEGORIES } from './templates/index.mjs';
import PLATFORMS from './content/platforms.mjs';
import { FAQ, changelogHTML } from './content/text.mjs';
import { createVocab } from '../assets/js/lib/vocab.js';
import { validate, typesOf } from '../assets/js/lib/validate.js';
import { RULES, STATUS, RULES_VERSION } from '../assets/js/lib/rules.js';
import { PRESETS } from '../assets/js/lib/bulk.js';
import { esc } from '../assets/js/lib/report.js';
import * as brand from './content/branding.mjs';
import { scriptTag } from '../assets/js/lib/model.js';

// Change SITE_URL when you use a custom domain.
const SITE_URL = (process.env.SITE_URL || 'https://dilipkumar06.github.io/schema-markup-templates/').replace(/\/?$/, '/');
const REPO = 'https://github.com/dilipkumar06/schema-markup-templates';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const vocab = createVocab(JSON.parse(readFileSync(join(ROOT, 'data/vocabulary.json'), 'utf8')));
const out = (path, body) => { mkdirSync(dirname(join(ROOT, path)), { recursive: true }); writeFileSync(join(ROOT, path), body); };
const pages = [];
rmSync(join(ROOT, 'pages'), { recursive: true, force: true });

const NAV = [['pages/generator.html', 'Generator'], ['pages/validator.html', 'Validator'], ['pages/extractor.html', 'Extractor'], ['pages/graph.html', 'Graph'],
  ['pages/bulk.html', 'Bulk'], ['pages/compare.html', 'Compare'], ['pages/templates.html', 'Templates'], ['pages/projects.html', 'Projects'], ['pages/reports.html', 'Reports'], ['pages/docs.html', 'Docs']];
const FOOT = [['pages/platforms.html', 'Platform guides'], ['pages/faq.html', 'FAQ'], ['pages/changelog.html', 'Changelog'], ['pages/about.html', 'About'], ['pages/contribute.html', 'Contribute']];

function page(path, { title, description, body, script = 'common.js', jsonld, noindex }) {
  const notFound = path === '404.html';
  const up = '../'.repeat(path.split('/').length - 1);
  const url = SITE_URL + (path === 'index.html' ? '' : path);
  const links = (list) => list.map(([href, label]) => `<li><a href="${up}${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
  if (!noindex) pages.push(url);
  out(path, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
${notFound ? `<base href="${new URL(SITE_URL).pathname}">\n` : ''}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}assets/images/social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Schema Markup Toolkit, by Dilip Kumar">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}assets/css/app.css">
<script src="${up}assets/js/theme.js"></script>
<script type="module" src="${up}assets/js/${script}"></script>
${jsonld ? `${scriptTag(jsonld, true)}\n` : ''}</head>
<body>
<a class="skip" href="${notFound ? '404.html' : ''}#main">Skip to content</a>
<header>
<a class="logo" href="${up || './'}"><img src="${up}assets/icons/favicon.svg" alt="" width="20" height="20"> Schema Markup Toolkit</a>
<button id="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
<button id="theme" type="button">Theme</button>
<nav id="nav" aria-label="Main"><ul>${links(NAV)}${brand.headerItem(up, path)}</ul></nav>
</header>
<main id="main">
<div id="status" role="status" aria-live="polite"></div>
<noscript><p class="notice">The interactive tools need JavaScript. The template documentation is readable without it.</p></noscript>
${body}
</main>
<footer>
${brand.footer({ up, app: 'Schema Markup Toolkit', about: 'Free JSON-LD generator, validator and templates.', repo: REPO, docs: 'pages/docs.html' })}
<nav aria-label="Footer"><ul>${links(FOOT)}</ul></nav>
<p>Free and open source under the MIT licence. Not affiliated with Google or Schema.org.</p>
</footer>
</body>
</html>
`);
}

const opts = (list) => list.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
const field = (label, control) => `<label>${label}${control}</label>`;
const code = (text) => `<pre tabindex="0"><code>${esc(text)}</code></pre>`;
const grid = (head, rows, caption) => `<div class="scroll" tabindex="0"><table><caption>${caption}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const actions = (ids) => `<div class="row">${ids.map(([id, label]) => `<button type="button" id="${id}">${label}</button>`).join('')}</div>`;
const fileInput = (id, label, accept) => field(label, `<input type="file" id="${id}" accept="${accept}">`);
const editor = (id, label, rows = 16) => field(label, `<textarea id="${id}" rows="${rows}" spellcheck="false" class="code"></textarea>`);

// ---- templates and data ----
const list = templates();
const docs = list.map((t) => {
  const result = validate(t.example, vocab);
  const google = result.eligibility.find((e) => e.path === '$') ?? result.eligibility[0];
  const rules = RULES.filter((r) => r.name === google?.feature);
  const props = [], entities = new Set();
  const walk = (node, prefix) => {
    const types = typesOf(node);
    for (const [key, raw] of Object.entries(node)) {
      if (key.startsWith('@')) continue;
      const def = vocab.data.props[key.replace(/-(input|output)$/, '')];
      const path = prefix + key;
      const level = rules[0]?.required.some((r) => r.split('|').includes(path)) ? 'Required by Google' : rules[0]?.recommended.some((r) => r.split('|').includes(path)) ? 'Recommended by Google' : 'Optional';
      props.push({ path, on: types.join(', '), expects: def?.r ?? [], description: def?.c ?? '', level });
      const first = [].concat(raw)[0];
      if (first && typeof first === 'object') { entities.add(`${path}: ${typesOf(first).join(', ')}`); walk(first, `${path}.`); }
    }
  };
  walk(t.example, '');
  return {
    slug: t.slug, type: t.type, title: t.title, category: t.category, categoryName: t.categoryName, description: t.description, use: t.use,
    status: google?.status ?? 'vocabulary', feature: google?.feature ?? 'None known', googleDoc: google && google.status !== 'vocabulary' ? google.url : '',
    note: google?.note ?? '', schemaDoc: `https://schema.org/${t.type}`, reviewed: RULES_VERSION, properties: props, nested: [...entities], example: t.example,
  };
});
out('data/templates.json', JSON.stringify(docs.map(({ properties, ...d }) => d)));
out('data/properties.json', JSON.stringify(Object.fromEntries(docs.map((d) => [d.slug, d.properties])), null, 1));
out('data/google-rules.json', JSON.stringify({ version: RULES_VERSION, statuses: STATUS, rules: RULES }, null, 2));
for (const t of list) out(`examples/${t.category}/${t.slug}.json`, `${JSON.stringify(t.example, null, 2)}\n`);

page('index.html', {
  title: 'Schema Markup Toolkit: free JSON-LD generator and validator',
  description: 'Free, open-source structured data toolkit: generate, validate, extract, compare and export JSON-LD with Schema.org and Google checks.',
  jsonld: { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Schema Markup Toolkit', url: SITE_URL, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, author: brand.person },
  body: `<h1>Write and check structured data</h1>
<p class="lead">Generate JSON-LD from ${docs.length} templates, validate what you already have and keep it organised by website. No account; your data stays in this browser.</p>
<p class="row"><a class="button" href="pages/generator.html">Open the generator</a> <a href="pages/validator.html">Validate existing markup</a></p>
<h2>Tools</h2>
<dl class="tools">${[['generator', 'Generator', 'Fill a form, get JSON-LD. Empty fields are left out.'], ['validator', 'Validator', 'Syntax, structure, vocabulary, value types and Google rules, reported separately.'], ['extractor', 'Extractor', 'Read JSON-LD, Microdata and RDFa from page source.'], ['graph', 'Graph builder', 'Connect entities with @id into one @graph.'], ['bulk', 'Bulk generator', 'Turn a CSV or JSON list into markup.'], ['compare', 'Comparison', 'See what changed between two versions.'], ['projects', 'Saved projects', 'Keep schemas by website and page.'], ['reports', 'Reports', 'PDF, CSV, JSON, Markdown, HTML or print.']].map(([h, t, d]) => `<dt><a href="pages/${h}.html">${t}</a></dt><dd>${d}</dd>`).join('')}</dl>
<p>Valid markup does not guarantee a rich result. Only describe what is true and visible on the page.</p>
${brand.assistance(REPO, 'Missing or broken structured data is a good place to start.')}
${brand.explore('schema')}`,
});

page('pages/generator.html', {
  title: 'JSON-LD schema generator', script: 'pages/generator.js',
  description: 'Generate JSON-LD structured data from a form with required and recommended property hints, live validation and copy or download.',
  body: `<h1>Generator</h1>
<div class="row">${field('Find a template', '<input type="search" id="find">')}${field('Template', '<select id="template"></select>')}<a id="doc" href="templates.html">Template documentation</a></div>
<div class="split">
<section aria-labelledby="form-h"><h2 id="form-h">Properties</h2>
${actions([['fill', 'Fill with example'], ['clear', 'Clear'], ['reset', 'Reset to template']])}
<div id="form"></div></section>
<section aria-labelledby="out-h"><h2 id="out-h">JSON-LD</h2>
<div class="row"><label class="inline"><input type="checkbox" id="minify"> Minified</label></div>
<pre class="code-view" tabindex="0"><code id="code"></code></pre>
${actions([['copy', 'Copy JSON'], ['copy-tag', 'Copy script tag'], ['download', 'Download .json'], ['download-html', 'Download .html'], ['to-report', 'Make report']])}
<div id="findings" aria-live="polite"></div>
<div id="preview"></div>
<details class="panel"><summary>Import or edit JSON-LD</summary>${editor('import', 'JSON-LD or a script tag', 10)}<div class="row">${fileInput('import-file', 'Or choose a file', '.json,.jsonld,.html,.htm')}<button type="button" id="apply">Load into form</button></div></details>
<details class="panel"><summary>Save to a project</summary><div class="row">${field('Project', '<select id="project"></select>')}${field('New project name', '<input id="project-name" maxlength="80">')}${field('Schema name', '<input id="item-name" maxlength="120">')}${field('Page URL', '<input id="item-page" type="url" maxlength="500">')}<button type="button" id="save">Save</button></div></details>
</section></div>
${brand.contextual('#findings', 'Need help implementing structured data?', 'Get professional assistance with schema markup implementation and validation')}`,
});

page('pages/validator.html', {
  title: 'JSON-LD and schema validator', script: 'pages/validator.js',
  description: 'Validate JSON-LD for syntax, structure, Schema.org vocabulary, value types and Google rich result requirements.',
  body: `<h1>Validator</h1>
<p>Checks run in your browser. They are not Google's Rich Results Test.</p>
<form id="input">${editor('source', 'JSON-LD or a script tag')}
<div class="row">${fileInput('file', 'Or choose a file', '.json,.jsonld,.html,.htm')}<label class="inline"><input type="checkbox" id="google" checked> Include Google rules</label><button type="submit">Validate</button><button type="button" id="to-report">Make report</button></div></form>
<div id="result" tabindex="-1" aria-live="polite"></div>
${brand.contextual('#result', 'Need help implementing structured data?', 'Get professional assistance with schema markup implementation and validation')}`,
});

page('pages/extractor.html', {
  title: 'Structured data extractor (JSON-LD, Microdata, RDFa)', script: 'pages/extractor.js',
  description: 'Paste or upload HTML to extract JSON-LD, Microdata and RDFa, see entities and validation findings, and export them.',
  body: `<h1>Extractor</h1>
<p>Open the page, view its source, and paste it here. Scripts in the pasted HTML are never run. Fetching by address is not offered because it needs a server.</p>
<form id="input">${editor('source', 'HTML source', 12)}<div class="row">${fileInput('file', 'Or choose an HTML file', '.html,.htm,.txt')}<button type="submit">Extract</button></div></form>
<div id="result" tabindex="-1" aria-live="polite"></div>
${brand.contextual('#result', 'Need help implementing structured data?', 'Get professional assistance with schema markup implementation and validation')}`,
});

page('pages/graph.html', {
  title: 'Schema graph builder for connected entities', script: 'pages/graph.js',
  description: 'Build a JSON-LD @graph with stable @id values and connect organisation, website, page, author, product and breadcrumb entities.',
  body: `<h1>Graph builder</h1>
<form id="add" class="row">${field('Site URL', '<input id="base" type="url" value="https://www.example.com/">')}${field('Template', '<select id="template"></select>')}<button type="submit">Add entity</button></form>
<div class="split"><section aria-labelledby="ent-h"><h2 id="ent-h">Entities</h2><div id="entities"></div>
<h2>Connect</h2><form id="connect" class="row">${field('From', '<select id="from"></select>')}${field('Property', '<select id="property"></select>')}${field('To', '<select id="to"></select>')}<button type="submit">Connect</button></form>
<div id="edges"></div></section>
<section aria-labelledby="out-h"><h2 id="out-h">JSON-LD @graph</h2><pre class="code-view" tabindex="0"><code id="code"></code></pre>
${actions([['copy', 'Copy JSON'], ['copy-tag', 'Copy script tag'], ['download', 'Download'], ['clear', 'Remove all']])}<div id="findings" aria-live="polite"></div>
<details class="panel"><summary>Import a graph</summary>${editor('import', 'JSON-LD', 8)}<button type="button" id="apply">Load</button></details></section></div>`,
});

page('pages/bulk.html', {
  title: 'Bulk JSON-LD generator from CSV', script: 'pages/bulk.js',
  description: 'Import CSV or JSON, map columns, check every row and download JSON-LD individually, combined or as a ZIP.',
  body: `<h1>Bulk generator</h1>
<p>Only the values in your file are used. Up to 500 rows.</p>
<div class="row">${field('Use case', `<select id="preset">${opts(Object.entries(PRESETS).map(([k, v]) => [k, v.label]))}</select>`)}<button type="button" id="sample">Download sample CSV</button></div>
<form id="input">${editor('source', 'CSV or a JSON list', 8)}<div class="row">${fileInput('file', 'Or choose a file', '.csv,.json,.txt')}<button type="submit">Read columns</button></div></form>
<div id="mapping"></div>
<div id="result" aria-live="polite"></div>
<div class="row" id="exports" hidden><button type="button" id="combined">Combined JSON</button><button type="button" id="zip">ZIP of files</button><button type="button" id="errors">Error report CSV</button></div>
${brand.contextual('#result', 'Need help implementing structured data?', 'Get professional assistance with schema markup implementation and validation')}`,
});

page('pages/compare.html', {
  title: 'Compare structured data versions', script: 'pages/compare.js',
  description: 'Compare old and new JSON-LD side by side: added, removed and changed properties, entities and validation differences.',
  body: `<h1>Compare</h1>
<form id="input"><div class="split">${editor('before', 'Before', 14)}${editor('after', 'After', 14)}</div><button type="submit">Compare</button></form>
<div id="result" tabindex="-1" aria-live="polite"></div>
<div class="row" id="exports" hidden><button type="button" id="copy">Copy report</button><button type="button" id="export">Download CSV</button></div>
${brand.contextual('#result', 'Need help implementing structured data?', 'Get professional assistance with schema markup implementation and validation')}`,
});

page('pages/templates.html', {
  title: `${docs.length} JSON-LD schema templates`, script: 'pages/templates.js',
  description: 'Library of JSON-LD templates for organisations, local businesses, products, articles, events, jobs, travel, software and media.',
  body: `<h1>Template library</h1>
<form id="filters" class="row">${field('Search', '<input type="search" id="q">')}${field('Category', `<select id="category"><option value="">All</option>${opts(CATEGORIES.map(([k, n]) => [k, n]))}</select>`)}${field('Google status', `<select id="support"><option value="">Any</option>${opts(Object.entries(STATUS))}</select>`)}</form>
<p id="count" role="status"></p>
${CATEGORIES.map(([key, name]) => `<section class="category" data-category="${key}"><h2>${name}</h2><ul class="library">${docs.filter((d) => d.category === key).map((d) => `<li data-status="${d.status}"><a href="templates/${d.slug}.html">${esc(d.title)}</a> <code>${esc(d.type)}</code><small>${esc(d.description)}</small></li>`).join('')}</ul></section>`).join('\n')}`,
});

for (const d of docs) {
  page(`pages/templates/${d.slug}.html`, {
    title: `${d.title} schema template (JSON-LD)`, description: `${d.title}: ${d.description} Example JSON-LD, properties and Google support status.`,
    body: `<p><a href="../templates.html">Template library</a></p><h1>${esc(d.title)}</h1><p class="lead">${esc(d.description)}</p>
<dl><dt>Schema type</dt><dd>${esc(d.type)}</dd><dt>Category</dt><dd>${d.categoryName}</dd><dt>Use it for</dt><dd>${esc(d.use)}</dd>
<dt>Google status</dt><dd>${STATUS[d.status]}${d.status === 'vocabulary' ? '' : `: ${esc(d.feature)}`}${d.note ? `. ${esc(d.note)}` : ''}</dd><dt>Last reviewed</dt><dd>${d.reviewed}</dd></dl>
<p><a class="button" href="../generator.html?t=${d.slug}">Open in generator</a></p>
<h2>Example</h2>${code(scriptTag(d.example))}
${grid(['Property', 'On type', 'Expected', 'Google', 'Meaning'], d.properties.map((p) => [`<code>${esc(p.path)}</code>`, esc(p.on), p.expects.map(esc).join(', '), p.level, esc(p.description)]), 'Properties used in this template')}
<h2>Nested entities</h2>${d.nested.length ? `<ul>${d.nested.map((n) => `<li><code>${esc(n)}</code></li>`).join('')}</ul>` : '<p>None.</p>'}
<h2>How to implement</h2><ol><li>Replace every example value with real information shown on the page. Delete what you cannot fill.</li><li>Add the script element to that page only, in the head or body.</li><li>Check it in the <a href="../validator.html">validator</a> and with Google's Rich Results Test where the feature is supported.</li></ol>
<h2>References</h2><ul><li><a href="${d.schemaDoc}" rel="noopener">Schema.org: ${esc(d.type)}</a></li>${d.googleDoc ? `<li><a href="${d.googleDoc}" rel="noopener">Google Search Central</a></li>` : ''}</ul>`,
  });
}

page('pages/projects.html', {
  title: 'Saved schema projects', script: 'pages/projects.js', description: 'Organise saved structured data by website and page, then search, duplicate, export and import.',
  body: `<h1>Saved projects</h1><p>Stored only in this browser.</p>
<form id="new" class="row">${field('Website name', '<input id="name" maxlength="80" required>')}${field('Website URL', '<input id="site" type="url" maxlength="500">')}<button type="submit">Create project</button></form>
<div class="row">${field('Search', '<input type="search" id="q">')}<button type="button" id="export">Export all</button>${fileInput('file', 'Import', '.json')}</div>
<div id="list"></div>`,
});

page('pages/reports.html', {
  title: 'Structured data reports', script: 'pages/reports.js', description: 'Create JSON, HTML, CSV, Markdown, PDF or printable reports of structured data validation and eligibility.',
  body: `<h1>Reports</h1>
<form id="report">${editor('source', 'JSON-LD', 10)}
<div class="row">${field('Website or page URL', '<input id="url" type="url">')}${field('Prepared by (optional)', '<input id="brand" maxlength="80">')}</div>
<label class="inline"><input type="checkbox" id="credit" name="credit" checked> Add toolkit attribution and a help link</label>
<div class="row">${[['pdf', 'PDF'], ['csv', 'CSV'], ['json', 'JSON'], ['md', 'Markdown'], ['html', 'HTML'], ['print', 'Print']].map(([f, l]) => `<button type="button" data-format="${f}">${l}</button>`).join('')}</div></form>
<h2>Preview</h2><div id="preview" class="report"></div>
${brand.contextual('#preview', 'Need help implementing structured data?', 'Get professional assistance with schema markup implementation and validation')}`,
});

page('pages/platforms.html', {
  title: 'Add JSON-LD on your platform', description: 'Where and how to add structured data on WordPress, WooCommerce, Shopify, Magento, Wix, Webflow, Squarespace, Next.js, React, Vue, Angular, HTML and PHP.',
  body: `<h1>Platform guides</h1><dl class="tools">${PLATFORMS.map((p) => `<dt><a href="platforms/${p.id}.html">${p.name}</a></dt><dd>${esc(p.where)}</dd>`).join('')}</dl>`,
});
for (const p of PLATFORMS) {
  page(`pages/platforms/${p.id}.html`, {
    title: `${p.name}: how to add JSON-LD`, description: `Structured data on ${p.name}: where to insert it, avoiding duplicates, dynamic values, products and testing.`,
    body: `<p><a href="../platforms.html">Platform guides</a></p><h1>${p.name}</h1>
<h2>Where to insert it</h2><p>${esc(p.where)}</p>${p.example ? code(p.example) : ''}
<h2>Avoid duplicate markup and check existing plugins</h2><p>${esc(p.duplicates)}</p>
<h2>Dynamic data</h2><p>${esc(p.dynamic)}</p><h2>Products and variants</h2><p>${esc(p.products)}</p>
<h2>Testing</h2><ol><li>View the rendered page source and search for application/ld+json.</li><li>Paste the source into the <a href="../extractor.html">extractor</a> to see every block and duplicates.</li><li>Run Google's Rich Results Test on the live URL where the type has a search feature.</li><li>Watch the Search Console enhancement reports.</li></ol>
<h2>Common mistake</h2><p>${esc(p.mistake)}</p><p>Documentation: <a href="${p.docs}" rel="noopener">${p.docs.replace('https://', '')}</a></p>`,
  });
}

page('pages/docs.html', {
  title: 'Schema Markup Toolkit documentation', description: 'Validation method, Google eligibility rules, command line tool, library and extension documentation.',
  body: `<h1>Documentation</h1>
<h2 id="validation">How validation works</h2>
<p>Six layers are checked and reported separately. An error means the data is wrong or a required Google property is missing. A warning means it is probably not what you meant. A notice is advice.</p>
<ol><li>JSON syntax.</li><li>JSON-LD structure: context, type, identifiers and references.</li><li>Schema.org vocabulary: unknown and superseded terms.</li><li>Property compatibility with the type and its parents.</li><li>Value types: URLs, dates, numbers, durations, enumeration values and nested types.</li><li>Google rules for supported features.</li></ol>
<p>Not checked: whether values are true, match the visible page, or meet content policies. JSON-LD features such as custom contexts, <code>@type</code> aliases and expansion are not processed.</p>
<h2 id="google">Google eligibility rules (${RULES_VERSION})</h2>
${grid(['Feature', 'Status', 'Required', 'Recommended', 'Notes'], RULES.map((r) => [`<a href="${r.url}" rel="noopener">${esc(r.name)}</a>`, STATUS[r.status], r.required.map(esc).join(', ').replaceAll('|', ' or ') || '-', r.recommended.map(esc).join(', ').replaceAll('|', ' or ') || '-', esc(r.note)]), 'Recorded rules')}
<h2 id="dev">Command line and library</h2>
${code('git clone https://github.com/dilipkumar06/schema-markup-templates.git\ncd schema-markup-templates\nnode bin/schema-validate.mjs path/to/page.html')}
${code("import { createVocab } from './assets/js/lib/vocab.js';\nimport { validate } from './assets/js/lib/validate.js';\nimport data from './data/vocabulary.json' with { type: 'json' };\n\nconst result = validate(jsonText, createVocab(data));\nconsole.log(result.errors, result.findings);")}
<h2 id="more">Extension, WordPress module and CI</h2>
<ul><li><a href="${REPO}/tree/main/extension">Browser extension</a></li><li><a href="${REPO}/tree/main/integrations/wordpress">WordPress module</a></li><li><a href="${REPO}/tree/main/integrations/github-actions">GitHub Actions example</a></li></ul>
<p>The vocabulary is derived from Schema.org, licensed <a href="https://schema.org/docs/terms.html">CC BY-SA</a>.</p>`,
});
page('pages/faq.html', { title: 'Schema Markup Toolkit FAQ', description: 'Questions about rich results, validation, storage and extraction.', body: `<h1>Questions</h1>${FAQ.map(([q, a]) => `<h2>${esc(q)}</h2><p>${esc(a)}</p>`).join('')}` });
page('pages/changelog.html', { title: 'Changelog: Schema Markup Toolkit', description: 'Release history of the Schema Markup Toolkit.', body: `<h1>Changelog</h1>${changelogHTML}` });
page('pages/about.html', {
  title: 'About the Schema Markup Toolkit', description: 'Who the toolkit is for and what it does not do.',
  body: `<h1>About</h1><p>A free toolkit for SEO professionals, developers, agencies, shops and site owners who write structured data. It began as five copy-and-paste templates and is maintained by <a href="https://github.com/dilipkumar06">Dilip Kumar</a>.</p>
<h2>What it does not do</h2><ul><li>It does not promise rich results or rankings.</li><li>It does not invent ratings, prices or business details.</li><li>It does not collect anything about you.</li></ul>
${brand.authorSection()}`,
  jsonld: { '@context': 'https://schema.org', ...brand.person },
});
page('pages/contribute.html', {
  title: 'Contribute to the Schema Markup Toolkit', description: 'Report a problem, suggest a template or send a pull request.',
  body: `<h1>Contribute</h1><p>Template corrections, rule updates with a source, and bug reports are welcome.</p><ul><li><a href="${REPO}/issues">Open an issue</a></li><li><a href="${REPO}/blob/main/CONTRIBUTING.md">Contribution guide</a></li><li><a href="${REPO}/blob/main/SECURITY.md">Report a security problem</a></li></ul>`,
});
page('pages/privacy.html', {
  title: 'Privacy: Schema Markup Toolkit', description: 'What the toolkit stores and what it sends.',
  body: `<h1>Privacy</h1><ul><li>No accounts, cookies, analytics or third-party advertising. The pages mention the author's paid services; nothing tracks whether you click.</li><li>The project enquiry page stores and sends nothing. It writes a message for you to copy.</li><li>Markup, HTML and projects you enter are processed in your browser and are not sent anywhere.</li><li>Projects are kept in local storage.</li><li>The site is hosted on GitHub Pages, which logs requests under GitHub's privacy statement.</li></ul><p>Clear this site's data in your browser to delete everything.</p>`,
});
page('pages/services.html', {
  title: 'Professional SEO services by Dilip Kumar', description: 'Technical SEO, WordPress, speed, structured data, audit and migration services from the maintainer of the Schema Markup Toolkit.',
  body: brand.servicesBody(),
});
page('pages/enquiry.html', {
  title: 'Project enquiry: Schema Markup Toolkit', description: 'Prepare a project enquiry for SEO or website optimization work and send it on LinkedIn.', script: 'pages/enquiry.js',
  body: brand.enquiryBody(),
});
page('404.html', { title: 'Page not found', description: 'The page you asked for does not exist.', noindex: true, body: '<h1>Page not found</h1><p><a href="./">Home</a> or <a href="pages/templates.html">template library</a>.</p>' });

out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);
out('.nojekyll', '');
// The extension cannot import files outside its own folder.
for (const f of ['vocab.js', 'validate.js', 'rules.js', 'extract.js']) copyFileSync(join(ROOT, 'assets/js/lib', f), join((mkdirSync(join(ROOT, 'extension/lib'), { recursive: true }), ROOT), 'extension/lib', f));
copyFileSync(join(ROOT, 'data/vocabulary.json'), join(ROOT, 'extension/lib/vocabulary.json'));
console.log(`Built ${pages.length + 1} pages from ${docs.length} templates.`);
