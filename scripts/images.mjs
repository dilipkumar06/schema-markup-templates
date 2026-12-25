// Draws the social preview image and extension icons without any dependency.
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';

function png(width, height, pixel) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) raw.set(pixel(x / width, y / height), y * (width * 3 + 1) + 1 + x * 3);
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
// Two braces drawn as blocks on a 32-unit grid, the same idea as the favicon.
const blocks = [[10, 7, 4, 2], [9, 9, 2, 5], [6, 15, 3, 2], [9, 18, 2, 5], [10, 23, 4, 2], [18, 7, 4, 2], [21, 9, 2, 5], [23, 15, 3, 2], [21, 18, 2, 5], [18, 23, 4, 2]];
const draw = (width, height) => (x, y) => {
  const side = Math.min(width, height);
  const gx = ((x - 0.5) * width / side + 0.5) * 32, gy = ((y - 0.5) * height / side + 0.5) * 32;
  return blocks.some(([l, t, w, h]) => gx >= l && gx < l + w && gy >= t && gy < t + h) ? [255, 255, 255] : [22, 24, 29];
};
mkdirSync('extension/icons', { recursive: true });
writeFileSync('assets/images/social.png', png(1200, 630, draw(1200, 630)));
for (const size of [16, 48, 128]) writeFileSync(`extension/icons/${size}.png`, png(size, size, draw(size, size)));
