import { $, $$ } from '../common.js';
function filter() {
  const words = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const section of $$('.category')) {
    let any = false;
    for (const li of $$('li', section)) {
      const ok = (!$('#category').value || section.dataset.category === $('#category').value) && (!$('#support').value || li.dataset.status === $('#support').value) && words.every((w) => li.textContent.toLowerCase().includes(w));
      li.hidden = !ok; any ||= ok; shown += ok;
    }
    section.hidden = !any;
  }
  $('#count').textContent = shown ? `${shown} templates` : 'No templates match.';
}
$('#filters').addEventListener('input', filter);
$('#filters').addEventListener('submit', (e) => e.preventDefault());
filter();
