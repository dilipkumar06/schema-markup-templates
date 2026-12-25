import { csv } from './csv.js';
import { STATUS } from './rules.js';
import { typesOf } from './validate.js';
import { entities } from './graph.js';

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const LIMITATIONS = [
  'These checks are not Google\'s Rich Results Test and may differ from it.',
  'Passing validation does not guarantee a rich result or any ranking change.',
  'Only the markup was checked, not whether it matches the visible page.',
];

export function build({ result, url = '', brand = '', date = new Date().toISOString() }) {
  const types = [...new Set(entities(result.data).flatMap(typesOf))];
  const rows = (level) => result.findings.filter((f) => f.level === level).map((f) => [f.path, f.message, f.fix, f.ref]);
  const head = ['Property', 'Finding', 'Suggested fix', 'Reference'];
  return {
    title: 'Structured data report',
    brand: { name: brand, note: '' },
    meta: [['Page URL', url || '-'], ['Analysis date', date], ['Schema types', types.join(', ') || '-'], ['Errors', String(result.errors)], ['Warnings', String(result.warnings)]],
    sections: [
      { title: 'Errors', head, rows: rows('error') }, { title: 'Warnings', head, rows: rows('warning') }, { title: 'Recommended improvements', head, rows: rows('info') },
      { title: 'Google eligibility assessment', head: ['Type', 'Feature', 'Status', 'Required properties missing'], rows: result.eligibility.map((e) => [e.type, e.feature, STATUS[e.status], e.status === 'vocabulary' || e.status === 'retired' ? '-' : e.missing.join(', ') || 'None']) },
    ],
    markup: result.data ? JSON.stringify(result.data, null, 2) : '',
    notes: LIMITATIONS,
  };
}

export const toJSON = (r) => JSON.stringify(r, null, 2);
export const toCSV = (r) => csv([...(r.brand.name ? [['Prepared by', r.brand.name]] : []), ...r.meta, [], ...r.sections.flatMap((s) => [[s.title], s.head, ...s.rows, []]), ['Markup'], [r.markup], [], ['Limitations'], ...r.notes.map((n) => [n]), ...(r.credit ? [[], [r.credit.text, r.credit.url]] : [])]);
const md = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').replace(/</g, '&lt;');
export const toMarkdown = (r) => [`# ${r.title}`, ...(r.brand.name ? ['', `Prepared by ${md(r.brand.name)}`] : []), '', ...r.meta.map(([k, v]) => `- ${k}: ${md(v)}`), '',
  ...r.sections.flatMap((s) => [`## ${s.title}`, '', ...(s.rows.length ? [`| ${s.head.join(' | ')} |`, `|${s.head.map(() => '---').join('|')}|`, ...s.rows.map((row) => `| ${row.map(md).join(' | ')} |`)] : ['None.']), '']),
  '## Markup', '', '````json', r.markup, '````', '', '## Limitations', '', ...r.notes.map((n) => `- ${n}`), '', ...(r.credit ? [`${r.credit.text} [Professional assistance](${r.credit.url})`, ''] : [])].join('\n');
export const bodyHTML = (r) => `<h1>${esc(r.title)}</h1>${r.brand.name ? `<p><strong>Prepared by ${esc(r.brand.name)}</strong></p>` : ''}
<dl>${r.meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
${r.sections.map((s) => `<h2>${esc(s.title)}</h2>${s.rows.length ? `<div class="scroll"><table><thead><tr>${s.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.rows.map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p>None.</p>'}`).join('')}
<h2>Markup</h2><pre><code>${esc(r.markup)}</code></pre>
<h2>Limitations</h2><ul>${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
${r.credit ? `<p class="credit">${esc(r.credit.text)} <a href="${esc(r.credit.url)}">Professional assistance</a></p>` : ''}`;
export const toHTML = (r) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(r.title)}</title>
<style>body{font:14px/1.5 system-ui,sans-serif;max-width:900px;margin:32px auto;padding:0 16px;color:#111}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top;overflow-wrap:anywhere}pre{white-space:pre-wrap;background:#f6f7f9;padding:10px}dt{font-weight:600}dd{margin:0 0 6px}</style></head><body>${bodyHTML(r)}</body></html>`;
// The PDF lists findings; markup is left to the other formats because of its width.
export const forPdf = (r) => ({ ...r, sections: [...r.sections, { title: 'Markup', head: [], rows: r.markup ? r.markup.split('\n').slice(0, 300).map((l) => [l.replace(/ /g, '\u00A0')]) : [] }] });
