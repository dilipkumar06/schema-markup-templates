// Splits formatted JSON into [class, text] pieces; the caller creates the elements.
export function highlight(json) {
  const out = [];
  let last = 0;
  for (const m of json.matchAll(/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(\.\d+)?([eE][+-]?\d+)?/g)) {
    if (m.index > last) out.push(['', json.slice(last, m.index)]);
    if (m[1]) { out.push([m[2] ? 'key' : 'str', m[1]]); if (m[2]) out.push(['', m[2]]); }
    else out.push([m[3] ? 'lit' : 'num', m[0]]);
    last = m.index + m[0].length;
  }
  out.push(['', json.slice(last)]);
  return out;
}
