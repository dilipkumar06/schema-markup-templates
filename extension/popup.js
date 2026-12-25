import { extract } from './lib/extract.js';
import { validate, typesOf } from './lib/validate.js';
import { createVocab } from './lib/vocab.js';

const $ = (id) => document.getElementById(id);
const el = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
let data = [];

$('run').addEventListener('click', async () => {
  let html;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => document.documentElement.outerHTML.slice(0, 5_000_000) });
    html = result;
  } catch { $('status').textContent = 'This page cannot be read. Browser pages and the extension store are blocked.'; return; }
  const vocab = createVocab(await (await fetch('lib/vocabulary.json')).json());
  const blocks = extract(html);
  data = blocks.filter((b) => b.data).map((b) => b.data);
  $('status').textContent = blocks.length ? `${blocks.length} blocks found.` : 'No structured data found.';
  $('result').replaceChildren(...blocks.map((b) => {
    const r = validate(b.data ?? b.raw, vocab);
    const section = document.createElement('section');
    const details = document.createElement('details');
    details.append(el('summary', `${r.errors} errors, ${r.warnings} warnings`), ...r.findings.filter((f) => f.level !== 'info').map((f) => el('p', `${f.path} ${f.message}`, f.level)), el('pre', b.data ? JSON.stringify(b.data, null, 2) : b.raw));
    section.append(el('strong', `${b.format}: ${b.data ? [].concat(b.data['@graph'] ?? b.data).flatMap(typesOf).join(', ') : 'invalid JSON'}`), details);
    return section;
  }));
  $('copy').disabled = $('save').disabled = !data.length;
});
$('copy').addEventListener('click', async () => { await navigator.clipboard.writeText(JSON.stringify(data, null, 2)); $('status').textContent = 'Copied.'; });
$('save').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = 'structured-data.json';
  a.click();
});
