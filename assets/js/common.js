import './lib/cta.js';
import * as store from './lib/store.js';
import { createVocab } from './lib/vocab.js';
import { highlight } from './lib/highlight.js';
import { STATUS } from './lib/rules.js';
import { LAYERS } from './lib/validate.js';

export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const DATA = new URL('../../data/', import.meta.url);
// Buttons have nothing to act on until the page data is here, so they stay off while it loads.
let pending = 0, held = [];
export async function whileLoading(load) {
  if (!pending++) { held = $$('main :is(button, select, input[type="file"]):not(:disabled)'); for (const n of held) n.disabled = true; }
  try { return await load; } finally { if (!--pending) for (const n of held) n.disabled = false; }
}
export const loadJson = (name) => whileLoading(fetch(new URL(name, DATA)).then((r) => r.json()));
export const loadVocab = async () => createVocab(await loadJson('vocabulary.json'));

// Text is always set as text nodes, never parsed as HTML.
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k in node && k !== 'list') node[k] = v;
    else node.setAttribute(k, v);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}

export const option = (value, label = value, selected = false) => el('option', { value, selected }, label);
export const table = (head, rows, caption) => el('div', { className: 'scroll', tabIndex: 0 }, el('table', {}, el('caption', { textContent: caption }),
  el('thead', {}, el('tr', {}, head.map((h) => el('th', { scope: 'col' }, h)))), el('tbody', {}, rows.map((r) => el('tr', {}, r.map((c) => el('td', {}, c)))))));

export function announce(message, isError = false) {
  const box = $('#status');
  box.textContent = message;
  box.className = message ? (isError ? 'notice error' : 'notice') : '';
}

export function download(name, content, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = el('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); announce('Copied.'); } catch { announce('Copy was blocked by the browser.', true); }
}

export async function readFile(input, max = 3_000_000) {
  const file = input.files?.[0];
  input.value = '';
  if (!file) return null;
  if (file.size > max) { announce('That file is larger than 3 MB.', true); return null; }
  return file.text();
}

// Accepts plain JSON or one or more application/ld+json script tags.
export async function jsonFromInput(text) {
  const t = text.trim();
  if (!t.startsWith('<')) return t;
  const { extract } = await import('./lib/extract.js');
  const blocks = extract(t).filter((b) => b.format === 'JSON-LD');
  if (!blocks.length) return t;
  const bad = blocks.find((b) => b.error);
  if (bad) return bad.raw;
  return JSON.stringify(blocks.length === 1 ? blocks[0].data : blocks.map((b) => b.data), null, 2);
}

export const handoff = {
  send(page, text) { try { sessionStorage.setItem('schema-handoff', text); } catch { /* too large or blocked */ } location.href = new URL(`../../pages/${page}.html`, import.meta.url).href; },
  take() { try { const v = sessionStorage.getItem('schema-handoff'); sessionStorage.removeItem('schema-handoff'); return v ?? ''; } catch { return ''; } },
};

export function showCode(target, text) {
  target.replaceChildren(...highlight(text).map(([cls, part]) => (cls ? el('span', { className: cls }, part) : part)));
}

export function findingsList(findings) {
  if (!findings.length) return el('p', { className: 'muted' }, 'No findings.');
  return el('ul', { className: 'findings' }, findings.map((f) => el('li', {},
    el('span', { className: `level ${f.level}` }, f.level), el('code', {}, f.path), ` ${f.message}`,
    el('small', {}, `${LAYERS[f.layer]}. ${f.fix} `, el('a', { href: f.ref, rel: 'noopener' }, 'Reference')))));
}

export function eligibilityTable(eligibility) {
  if (!eligibility.length) return el('span');
  return table(['Type', 'Google feature', 'Status', 'Required properties'], eligibility.map((e) => [
    e.type, el('a', { href: e.url, rel: 'noopener' }, e.feature), STATUS[e.status] + (e.note ? `. ${e.note}` : ''),
    e.status === 'vocabulary' || e.status === 'retired' ? '-' : e.meetsRequired ? 'Present' : e.missing.length ? `Missing: ${e.missing.join(', ').replaceAll('|', ' or ')}` : 'Not eligible']),
    'Google eligibility. Present properties do not guarantee a rich result.');
}

export const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const summary = (r) => el('p', { className: `assessment ${r.errors ? 'failed' : 'passed'}` }, [count(r.errors, 'error'), count(r.warnings, 'warning'), count(r.notices, 'notice')].join(', '));

let loaded;
export function state() {
  if (!loaded) { loaded = store.load(); if (loaded.error) announce(loaded.error, true); }
  return loaded.state;
}
export function replaceState(next) { loaded = { state: next, error: '' }; persist(); }
export function persist() { const e = store.save(state()); if (e) announce(e, true); return !e; }

$('#theme')?.addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('schema-theme', root.dataset.theme); } catch { /* not saved */ }
});
$('#menu')?.addEventListener('click', (e) => e.currentTarget.setAttribute('aria-expanded', $('#nav').classList.toggle('open')));
