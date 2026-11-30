// Pack icon: a black sloop with a Jolly Roger at the masthead, sailing over a
// sunset sea. Drawn at 32x32 and scaled up.
import { PNG } from 'pngjs';
import { hex, mix } from './texture.mjs';
import { FLAG_DESIGNS } from '../vessels.mjs';

export function packIcon(scale = 8) {
  const N = 32;
  const px = Array.from({ length: N }, () => new Array(N));
  const sky = [hex('#1a2a5a'), hex('#c8506a'), hex('#f0a050')];
  for (let y = 0; y < N; y++) {
    const t = y / 22;
    const c = t < 0.6 ? mix(sky[0], sky[1], t / 0.6) : mix(sky[1], sky[2], Math.min(1, (t - 0.6) / 0.4));
    for (let x = 0; x < N; x++) px[y][x] = c;
  }
  const set = (x, y, c) => { if (y >= 0 && y < N && x >= 0 && x < N) px[y][x] = typeof c === 'string' ? hex(c) : c; };
  // The setting sun on the horizon.
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - 24, y - 22) < 5 && y < 23) set(x, y, mix(hex('#ffe090'), hex('#ff9a40'), (y - 17) / 6));
  // The sea, with glints.
  for (let y = 23; y < N; y++) for (let x = 0; x < N; x++) {
    const c = mix(hex('#1e4a7a'), hex('#0e2240'), (y - 23) / 9);
    set(x, y, (x * 5 + y * 3) % 11 === 0 ? mix(c, hex('#f0c080'), 0.5) : c);
  }
  // The hull.
  for (let y = 20; y <= 25; y++) {
    const inset = Math.max(0, y - 22);
    for (let x = 4 + inset; x <= 25 - inset; x++) set(x, y, y === 21 ? '#b8262a' : '#2a1a10');
  }
  set(26, 20, '#2a1a10'); set(27, 19, '#2a1a10'); set(28, 18, '#2a1a10');
  // Two masts with black sails.
  for (let y = 3; y < 20; y++) { set(11, y, '#4a2e18'); set(19, y, '#4a2e18'); }
  for (const [mx, top, w] of [[11, 6, 4], [19, 4, 5]]) {
    for (let y = top; y < 18; y++) {
      const half = Math.min(w, 2 + Math.floor((y - top) / 2));
      for (let x = mx - half; x <= mx + half; x++) if (x !== mx) set(x, y, (x + y) % 5 === 0 ? '#2a2624' : '#141414');
    }
  }
  // The Jolly Roger at the main masthead.
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
    const X = ((x + 0.5) / 8) * 24, Y = ((y + 0.5) / 5) * 16;
    set(20 + x, y + Math.round(Math.sin(x / 2) * 0.5), FLAG_DESIGNS.jolly_roger(X, Y));
  }

  const png = new PNG({ width: N * scale, height: N * scale });
  for (let y = 0; y < N * scale; y++) for (let x = 0; x < N * scale; x++) {
    png.data.set(px[Math.floor(y / scale)][Math.floor(x / scale)], (y * N * scale + x) * 4);
  }
  return PNG.sync.write(png);
}
