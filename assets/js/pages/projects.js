import { $, el, table, announce, download, readFile, copy, state, replaceState, persist, handoff } from '../common.js';
import { addProject, duplicateItem, sanitize, search } from '../lib/store.js';

function draw() {
  const q = $('#q').value;
  const hits = new Set(search(state(), q).map((h) => h.item.id));
  const projects = state().projects.filter((p) => !q || p.items.some((i) => hits.has(i.id)) || `${p.name} ${p.site}`.toLowerCase().includes(q.toLowerCase()));
  $('#list').replaceChildren(...(projects.length ? projects.map((p) => {
    const items = p.items.filter((i) => !q || hits.has(i.id)).sort((a, b) => a.page.localeCompare(b.page));
    return el('section', { className: 'panel' }, el('h2', {}, p.name), p.site ? el('p', { className: 'muted' }, p.site) : '',
      items.length ? table(['Schema', 'Page URL', 'Updated', 'Actions'], items.map((i) => [i.name, i.page || '-', i.updated ? new Date(i.updated).toLocaleString() : '-', el('div', { className: 'row' },
        el('a', { href: `generator.html?project=${encodeURIComponent(p.id)}&item=${encodeURIComponent(i.id)}` }, 'Edit'),
        el('button', { type: 'button', className: 'link', onclick: () => copy(i.json) }, 'Copy'),
        el('button', { type: 'button', className: 'link', onclick: () => handoff.send('validator', i.json) }, 'Validate'),
        el('button', { type: 'button', className: 'link', onclick: () => { duplicateItem(p, i.id); persist(); draw(); } }, 'Duplicate'),
        el('button', { type: 'button', className: 'link', onclick: () => { if (!confirm(`Delete "${i.name}"?`)) return; p.items = p.items.filter((x) => x.id !== i.id); persist(); draw(); } }, 'Delete'))]), `${items.length} saved`) : el('p', { className: 'muted' }, 'No schemas yet. Save one from the generator.'),
      el('button', { type: 'button', onclick: () => { if (!confirm(`Delete the project "${p.name}" and its schemas?`)) return; state().projects = state().projects.filter((x) => x.id !== p.id); persist(); draw(); } }, 'Delete project'));
  }) : [el('p', { className: 'muted' }, q ? 'Nothing matches.' : 'No projects yet.')]));
}
$('#new').addEventListener('submit', (e) => { e.preventDefault(); addProject(state(), $('#name').value, $('#site').value); persist(); e.target.reset(); draw(); });
$('#q').addEventListener('input', draw);
$('#export').addEventListener('click', () => download('schema-projects.json', JSON.stringify(state(), null, 2)));
$('#file').addEventListener('change', async (e) => {
  const text = await readFile(e.target);
  if (text == null) return;
  try {
    const next = sanitize(JSON.parse(text));
    if (!confirm('Replace all saved projects with this file?')) return;
    replaceState(next); draw(); announce('Projects imported.');
  } catch (err) { announce(err instanceof SyntaxError ? 'That file is not valid JSON.' : err.message, true); }
});
draw();
