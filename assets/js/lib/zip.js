// Minimal ZIP writer (stored, no compression) for downloading several files.
const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export const crc32 = (bytes) => { let c = 0xffffffff; for (const b of bytes) c = TABLE[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export function zip(files) {
  const enc = new TextEncoder();
  const chunks = [], central = [];
  let offset = 0;
  const record = (size, fields) => { const b = new DataView(new ArrayBuffer(size)); let at = 0; for (const [value, width] of fields) { width === 2 ? b.setUint16(at, value, true) : b.setUint32(at, value, true); at += width; } return new Uint8Array(b.buffer); };
  for (const [name, content] of files) {
    const n = enc.encode(name), data = enc.encode(content), crc = crc32(data);
    const local = record(30, [[0x04034b50, 4], [20, 2], [0x0800, 2], [0, 2], [0, 2], [0x21, 2], [crc, 4], [data.length, 4], [data.length, 4], [n.length, 2], [0, 2]]);
    chunks.push(local, n, data);
    central.push(record(46, [[0x02014b50, 4], [20, 2], [20, 2], [0x0800, 2], [0, 2], [0, 2], [0x21, 2], [crc, 4], [data.length, 4], [data.length, 4], [n.length, 2], [0, 2], [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]]), n);
    offset += local.length + n.length + data.length;
  }
  const size = central.reduce((s, c) => s + c.length, 0);
  const end = record(22, [[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [offset, 4], [0, 2]]);
  const all = [...chunks, ...central, end];
  const out = new Uint8Array(all.reduce((s, c) => s + c.length, 0));
  let at = 0;
  for (const c of all) { out.set(c, at); at += c.length; }
  return out;
}
