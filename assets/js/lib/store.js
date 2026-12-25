export const KEY = 'schema-toolkit';
export const VERSION = 1;
export const blank = () => ({ version: VERSION, projects: [], brand: '' });
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v, max) => String(v ?? '').slice(0, max);
const newId = () => Math.random().toString(36).slice(2, 10);

// Version 0 was a flat list of saved schemas; wrap it in one project.
export function migrate(data) {
  if (Array.isArray(data)) return { version: VERSION, projects: [{ name: 'Imported', site: '', items: data }], brand: '' };
  return data;
}

export function sanitize(input) {
  const data = migrate(input);
  if (!isObject(data) || !Array.isArray(data.projects)) throw new Error('This file is not a toolkit export.');
  if (data.version > VERSION) throw new Error('This file was made by a newer version of the toolkit.');
  return {
    version: VERSION,
    brand: text(data.brand, 80), credit: data.credit !== false,
    projects: data.projects.filter(isObject).slice(0, 200).map((p) => ({
      id: text(p.id, 20) || newId(), name: text(p.name, 80) || 'Website', site: text(p.site, 500),
      items: (Array.isArray(p.items) ? p.items : []).filter(isObject).slice(0, 500).map((i) => ({
        id: text(i.id, 20) || newId(), name: text(i.name, 120) || 'Schema', page: text(i.page, 500), json: text(i.json, 200000), updated: text(i.updated, 40),
      })),
    })),
  };
}

export function load(storage = globalThis.localStorage) {
  try { const raw = storage.getItem(KEY); return { state: raw ? sanitize(JSON.parse(raw)) : blank(), error: '' }; }
  catch { return { state: blank(), error: 'Saved data could not be read. Changes may not be kept.' }; }
}

export function save(state, storage = globalThis.localStorage) {
  try { storage.setItem(KEY, JSON.stringify(state)); return ''; }
  catch { return 'This browser blocked or ran out of storage. Export your projects to keep them.'; }
}

export function addProject(state, name, site = '') {
  const project = { id: newId(), name: text(name, 80) || 'Website', site: text(site, 500), items: [] };
  state.projects.push(project);
  return project;
}

export function saveItem(project, { id, name, page, json }, now = new Date().toISOString()) {
  const old = project.items.find((i) => i.id === id);
  const item = { id: old?.id ?? newId(), name: text(name, 120) || 'Schema', page: text(page, 500), json: text(json, 200000), updated: now };
  if (old) Object.assign(old, item); else project.items.push(item);
  return item;
}

export const duplicateItem = (project, id) => { const i = project.items.find((x) => x.id === id); return i && saveItem(project, { ...i, id: undefined, name: `${i.name} (copy)` }); };

export function search(state, query) {
  const q = query.toLowerCase().trim();
  return state.projects.flatMap((p) => p.items.map((item) => ({ project: p, item })))
    .filter(({ project, item }) => !q || `${project.name} ${project.site} ${item.name} ${item.page} ${item.json}`.toLowerCase().includes(q));
}
