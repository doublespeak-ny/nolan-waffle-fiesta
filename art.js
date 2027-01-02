'use strict';
/* Original pixel art, drawn in code at 16-bit resolution. */
const rgb = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
const OUT = '#1c0f2a';
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c ? rgb(c) : 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  ell(cx, cy, rx, ry, c) { this.ball(cx, cy, rx, ry, [c, c, c]); }
  ball(cx, cy, rx, ry, p) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry; if (nx * nx + ny * ny > 1) continue;
      const v = -nx * .5 - ny * .8; this.set(x, y, v > .38 ? p[2] : v > -.35 ? p[1] : p[0]);
    }
  }
  limb(x1, y1, x2, y2, r1, r2, p) {
    if (typeof p === 'string') p = [p, p, p];
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) + 1;
    for (let k = 0; k < 3; k++) for (let i = 0; i <= n; i++) {
      const t = i / n, r = r1 + (r2 - r1) * t, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      if (k === 0) this.ell(x, y, r, r, p[0]); else if (k === 1) this.ell(x - .4, y - .4, r * .75, r * .75, p[1]); else if (r > 1.6) this.ell(x - .8, y - .8, r * .35, r * .35, p[2]);
    }
  }
  line(x1, y1, x2, y2, c) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) this.set(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c); }
  poly(pts, c) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      let s = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) s = !s;
      } if (s) this.set(x, y, c);
    }
  }
  outline(c = OUT) {
    const o = this.d.slice(), C = rgb(c), w = this.w;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (o[i]) continue;
      if ((x && o[i - 1]) || (x < w - 1 && o[i + 1]) || (y && o[i - w]) || (y < this.h - 1 && o[i + w])) this.d[i] = C;
    } return this;
  }
  canvas() { const c = mkc(this.w, this.h), g = c.getContext('2d'), m = g.createImageData(this.w, this.h); new Uint32Array(m.data.buffer).set(this.d); g.putImageData(m, 0, 0); return c; }
}
function mkc(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const spr = (w, h, f, o = true) => { const p = new Pix(w, h); f(p); if (o) p.outline(); return p.canvas(); };
const flip = c => { const o = mkc(c.width, c.height), g = o.getContext('2d'); g.scale(-1, 1); g.drawImage(c, -c.width, 0); return o; };
const white = c => { const o = mkc(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return o; };
const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

/* ---------- font ---------- */
const FONT = ('0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649552250 0005030000 001C224100 0041221C00 082A1C2A08 08083E0808 0050300000 0808080808 0060600000 2010080402 ' +
  '3E5149453E 00427F4000 4261514946 2141454B31 1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0036360000 0056360000 0814224100 1414141414 0041221408 0201510906 324979413E ' +
  '7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543').split(' ');
const LOWER = '2054545478 7F48444438 3844444420 384444487F 3854545418 087E090102 0C5252523E 7F08040478 00447D4000 2040443D00 7F10284400 00417F4000 7C04180478 7C08040478 3844444438 7C14141408 081414187C 7C08040408 4854545420 043F444020 3C4040207C 1C2040201C 3C4030403C 4428102844 0C5050503C 4464544C44'.split(' ');
const TAIL = { g: [0x38, 0x144, 0x144, 0x144, 0xfc], j: [0, 0x100, 0x100, 0xfd, 0], p: [0x1fc, 0x44, 0x44, 0x44, 0x38], q: [0x38, 0x44, 0x44, 0x44, 0x1fc], y: [0x3c, 0x140, 0x140, 0x140, 0xfc] }; // letters that hang below the line
const ACC = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ñ': 'N' };
const txtCache = new Map();
function textCanvas(s, col, sc, shadow) {
  const key = s + col + sc + shadow; let c = txtCache.get(key); if (c) return c;
  if (txtCache.size > 400) txtCache.clear();
  c = mkc(s.length * 6 * sc + 2 * sc, 11 * sc); const g = c.getContext('2d');
  const grad = col.includes(',') ? col.split(',') : null;
  const pass = (ox, oy, fill) => {
    [...s].forEach((ch, n) => {
      const a = ACC[ch], inv = ch === '¡', k = inv ? '!' : (a || ch), f = k >= 'a' && k <= 'z' ? LOWER[k.charCodeAt(0) - 97] : FONT[k.charCodeAt(0) - 32]; if (!f) return;
      for (let i = 0; i < 5; i++) { const tl = TAIL[k], b = tl ? tl[i] : parseInt(f.substr(i * 2, 2), 16); for (let j = 0; j < (tl ? 9 : 7); j++) if (b >> (inv ? 6 - j : j) & 1) { g.fillStyle = fill || (grad ? grad[Math.min(grad.length - 1, Math.floor(j / 7 * grad.length))] : col); g.fillRect((n * 6 + i) * sc + ox, (j + 2) * sc + oy, sc, sc); } }
      if (a) { g.fillStyle = fill || (grad ? grad[0] : col); if (ch === 'Ñ') g.fillRect((n * 6 + 1) * sc + ox, oy, 3 * sc, sc); else { g.fillRect((n * 6 + 2) * sc + ox, sc * .5 + oy, sc, sc); g.fillRect((n * 6 + 3) * sc + ox, oy, sc, sc); } }
    });
  };
  if (shadow) { const d = sc > 1 ? [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1], [0, sc + 1], [1, sc + 1], [-1, sc + 1]] : [[1, 1], [0, 1], [1, 0]]; g.translate(1, 1); for (const [x, y] of d) pass(x, y, shadow); }
  pass(0, 0, null); txtCache.set(key, c); return c;
}
function text(g, s, x, y, col = '#fff', sc = 1, al = 0, shadow = '#1c0f2a') {
  return textMix(g, String(s).toUpperCase(), x, y, col, sc, al, shadow);
}
function textMix(g, s, x, y, col = '#fff', sc = 1, al = 0, shadow = '#1c0f2a') { // keeps upper and lower case
  const w = s.length * 6 * sc - sc;
  g.drawImage(textCanvas(s, col, sc, shadow), Math.round(x - (al === 1 ? w / 2 : al === 2 ? w : 0)), Math.round(y - 2 * sc)); return w;
}
function wrap(s, n) { const o = []; let l = ''; for (const w of s.split(' ')) { if ((l + ' ' + w).trim().length > n) { o.push(l); l = w; } else l = (l + ' ' + w).trim(); } o.push(l); return o; }

/* ---------- palettes ---------- */
const SKIN = ['#d98a68', '#f7bd94', '#ffdcb8'], HAIR = ['#c9882c', '#f2c34e', '#ffec9c'], TEAL = ['#0f6a74', '#1fa39c', '#5fdcc4'],
  DENIM = ['#26306b', '#3c4fa0', '#6b86d6'], RED = ['#8e1830', '#d8343c', '#ff7a5c'], BONE = ['#a893b8', '#e6dcd8', '#fffdf0'],
  WOOD = ['#8a4418', '#cc7a2c', '#f2b254'], LAB = ['#7c2f10', '#b4541e', '#dc8440'], GREEN = ['#12402c', '#2a6b48', '#46946a'], GOLD = ['#b86a10', '#f7b52c', '#fff0a0'],
  PURP = ['#3c1a5c', '#6e348e', '#a860c0'], PINK = ['#9c1c60', '#e8408c', '#ff94b8'];

/* ---------- Nolan ---------- 40x46, feet at y=44, centre x=19 */
function guitar(p, x, y, dx, dy, s = 1, gold) {
  const b = gold ? GOLD : WOOD; p.limb(x, y, x + dx * 13 * s, y + dy * 13 * s, 1, 1, ['#4a2410', '#7a4420', '#7a4420']);
  p.ball(x + dx * 14 * s, y + dy * 14 * s, 1.8, 1.8, b);
  p.ball(x - dx * 3 * s, y - dy * 3 * s, 5 * s, 4.6 * s, b); p.ball(x + dx * 2 * s, y + dy * 2 * s, 3.8 * s, 3.5 * s, b); p.ell(x, y, 1.5 * s, 1.5 * s, '#3a1808');
}
const JKT = ['#0c5c6c', '#18a0a0', '#68e0cc'], BOOT = ['#4a2412', '#8a4a22', '#c07c40'], CURL = ['#b87018', '#eeb436', '#ffe486'];
function nolan(o) {
  return spr(40, 46, p => {
    const { f1 = [16, 43], f2 = [22, 43], h1 = [13, 33], h2 = [26, 33], b = 0, l = 0, mouth = 0, blink = 0, strum = 0, hair = 0 } = o;
    const hx = 18, hy = 34 + b, nx = 19 + l, ny = 26 + b, X = 20 + l, Y = 15 + b;
    const cuff = (x, y) => p.ball(x, y, 2, 1.5, GOLD);
    const leg = (hx, f) => { p.limb(hx, hy, f[0], f[1] - 3, 2.6, 2.1, DENIM); p.rect(f[0] - 2, f[1] - 5, 5, 4, BOOT[1]); p.rect(f[0] - 2, f[1] - 5, 5, 1, BOOT[2]); p.ball(f[0] + 1.2, f[1] - 1.2, 3.5, 1.9, BOOT); p.line(f[0] - 2, f[1], f[0] + 4, f[1], '#2c140c'); };
    const arm = (x, y, h) => { p.limb(x, y, h[0], h[1], 2.3, 1.8, JKT); cuff(x + (h[0] - x) * .82, y + (h[1] - y) * .82); p.ball(h[0], h[1], 1.9, 1.9, SKIN); };
    if (!strum) guitar(p, hx - 5, hy - 5, -.55, -.83, .85);
    arm(nx - 2, ny + 2, h1); leg(hx - 2, f1); leg(hx + 2, f2);
    // fiesta musician: open turquoise jacket with gold embroidery, cream shirt, marigold neckerchief
    p.limb(nx, ny + 2, hx, hy - 1, 5, 5.4, JKT); p.rect(hx - 4, hy + 2, 9, 2, DENIM[1]); p.rect(hx - 4, hy + 2, 9, 1, BOOT[1]); p.rect(hx + 1, hy + 2, 2, 1, GOLD[2]);
    p.poly([[nx, ny - 1], [nx + 5, ny - 1], [hx + 5, hy + 2], [hx, hy + 2]], '#f8ecd4'); p.line(nx + 3, ny + 2, hx + 3, hy + 1, '#d8bc98');
    p.line(nx - 1, ny + 1, hx - 1, hy + 1, GOLD[1]); p.line(nx + 5, ny + 2, hx + 5, hy + 1, GOLD[0]); for (const [q, w] of [[-4, -5], [-3, -3], [-5, -2], [-3, 0]]) p.set(hx + q, hy + w, GOLD[2]);
    p.limb(nx - 3, ny, nx + 4, ny, 1.3, 1.3, MARI[1]); p.poly([[nx + 1, ny], [nx + 5, ny], [nx + 3, ny + 4]], MARI[1][1]);
    // straight on top, curls bouncing at the back
    p.ball(X - 1, Y - 2.5, 9.6, 8.6, CURL);
    for (const [cx, cy, r] of [[-10.5, -3, 2.3], [-11 - hair * .5, .5, 2.4], [-10 - hair * .5, 4, 2.4], [-7, 5.5, 2.2]]) { p.ball(X + cx, Y + cy, r, r, CURL); p.set(X + cx, Y + cy, CURL[0]); p.set(X + cx + 1, Y + cy, CURL[0]); p.set(X + cx + 1, Y + cy - 1, CURL[0]); }
    // round face
    p.ball(X + 2, Y + 2.5, 8.4, 7.8, SKIN); p.ball(X - 2.5, Y + 5, 4, 3.8, [SKIN[1], SKIN[1], SKIN[1]]); p.ball(X + 7, Y + 5, 3.6, 3.6, [SKIN[1], SKIN[1], SKIN[1]]);
    p.ell(X - 5, Y + 3, 2, 2.4, SKIN[1]); p.set(X - 5, Y + 3, SKIN[0]);
    // bangs combed to one side from a part
    p.poly([[X - 8, Y + 2], [X - 9, Y - 5], [X - 4, Y - 10], [X + 4, Y - 10], [X + 10, Y - 4], [X + 11, Y + 1], [X + 8, Y - 1], [X + 4, Y - 2], [X, Y - 3], [X - 4, Y - 2], [X - 6, Y + 2]], CURL[1]);
    p.line(X - 4, Y - 8, X + 3, Y - 7, CURL[2]); p.line(X + 3, Y - 7, X + 8, Y - 4, CURL[2]); p.line(X - 5, Y - 7, X + 1, Y - 6, CURL[2]); p.line(X - 2, Y - 5, X + 2, Y - 4, CURL[0]); p.line(X + 5, Y - 4, X + 8, Y - 2, CURL[0]); p.line(X - 6, Y - 5, X - 7, Y, CURL[2]);
    for (const e of [X + 1, X + 7]) if (blink) p.line(e - 1, Y + 3, e + 1, Y + 3, '#5a2c1c'); else { p.rect(e - 1, Y + 1, 2, 4, '#5c2e14'); p.set(e, Y + 4, '#94582c'); p.set(e - 1, Y + 1, '#ffffff'); }
    p.rect(X - 3, Y + 5, 3, 2, '#ffa08c'); p.rect(X + 8, Y + 5, 2, 2, '#ffa08c'); p.set(X + 4, Y + 4, SKIN[0]);
    if (mouth === 2) p.ell(X + 4, Y + 7, 1.4, 1.4, '#8a2030');
    else { p.rect(X + 1, Y + 6, 6, 2, '#8a2030'); p.rect(X + 1, Y + 6, 6, 1, '#ffffff'); p.set(X, Y + 5, '#a8483c'); p.set(X + 7, Y + 5, '#a8483c'); if (mouth === 1) p.rect(X + 2, Y + 8, 4, 1, '#e0606c'); else { p.set(X + 1, Y + 7, SKIN[1]); p.set(X + 6, Y + 7, SKIN[1]); } }
    if (strum) guitar(p, hx + 3, hy - 3, .86, -.5, .85, strum === 2);
    arm(nx + 1, ny + 2, h2);
  });
}
const both = c => ({ r: c, l: flip(c), w: c.width, h: c.height });
const A = {};
function skeleton(o) {
  const { c = PINK, step = 0, arm = 0, jaw = 0, hat = 1 } = o;
  return spr(36, 46, p => {
    const s = Math.sin(step) * 5, s2 = -s, b = Math.abs(Math.cos(step)) * 1.5, h = 31 - b;
    for (const [x, d] of [[16, s], [20, s2]]) { p.limb(x, h, x + d * .5, 37, 1, 1, BONE); p.limb(x + d * .5, 37, x + d, 42, 1, 1, BONE); p.ball(x + d + 1, 43, 3, 1.6, ['#201430', '#3a2850', '#6a5080']); }
    p.limb(14, 23 - b, 9 - s * .5, 28 - b - arm * 8, 1.6, 1.2, c); p.ball(8 - s * .5, 29 - b - arm * 10, 1.8, 1.8, BONE);
    p.rect(14, 20 - b, 8, 11, '#1c0f2a'); p.line(18, 20 - b, 18, 31 - b, BONE[1]); for (let i = 0; i < 3; i++) p.line(15, 22 + i * 2 - b, 21, 22 + i * 2 - b, BONE[2]);
    p.poly([[12, 20 - b], [16, 20 - b], [15, 29 - b], [12, 30 - b]], c[1]); p.poly([[20, 20 - b], [25, 20 - b], [25, 30 - b], [21, 29 - b]], c[0]); p.set(14, 24 - b, GOLD[1]); p.set(14, 27 - b, GOLD[1]);
    p.limb(16, 31 - b, 20, 31 - b, 1.6, 1.6, BONE); p.ball(19, 21 - b, 2, 1.4, GOLD);
    const y = 12 - b; p.ball(19, y, 7.5, 6.8, BONE); p.rect(15, y + 5 + jaw, 9, 3, BONE[1]); if (jaw) p.rect(15, y + 5, 9, jaw, '#3a1030');
    for (let i = 16; i < 24; i += 2) p.set(i, y + 6 + jaw, '#4a3050');
    p.ell(17, y, 2.4, 2.6, '#1c0f2a'); p.ell(23, y, 2.2, 2.6, '#1c0f2a'); p.rect(17, y, 1, 2, '#ffb02c'); p.rect(23, y, 1, 2, '#ffb02c'); p.set(20, y + 3, '#1c0f2a'); p.set(21, y + 3, '#1c0f2a');
    p.set(14, y + 3, c[1]); p.set(26, y + 3, c[1]); p.set(20, y - 4, c[1]);
    if (hat) { p.ball(19, y - 5, 15, 2.6, c); p.ball(19, y - 8, 5.5, 4, c); p.line(14, y - 6, 24, y - 6, GOLD[1]); for (let i = 6; i < 34; i += 3) p.set(i, y - 4, GOLD[2]); }
    else { for (const [q, w] of [[13, PINK], [18, GOLD], [23, PINK]]) p.ball(q, y - 6, 3, 2.6, w); }
    p.limb(23, 23 - b, 27 + s * .5, 27 - b - arm * 14, 1.6, 1.2, c); p.ball(28 + s * .5, 28 - b - arm * 16, 1.8, 1.8, BONE);
  });
}
function bandito(o) {
  const { step = 0, arm = 0, dizzy = 0, sad = 0, b: B = 0 } = o;
  return spr(64, 60, p => {
    const s = Math.sin(step) * 7, b = Math.abs(Math.cos(step)) * 2 + B, h = 42 - b;
    // ringed bone tail
    for (let i = 0; i < 9; i++) { const a = i / 8, x = 24 - i * 2.2, y = h - 1 - Math.sin(a * 2.6 + step * .3) * 15; p.ball(x, y, 2.2 + a * 3, 2.2 + a * 3, i & 1 ? ['#2a1a3a', '#4a3460', '#6c5088'] : BONE); }
    for (const [x, d] of [[27, s], [35, -s]]) { p.limb(x, h, x + d * .5, 49, 2, 1.6, BONE); p.limb(x + d * .5, 49, x + d, 55, 1.6, 1.6, BONE); p.ball(x + d + 2, 56, 4.5, 2, PURP); }
    p.limb(24, 30 - b, 17 - s * .4, 38 - b - arm * 14, 2.4, 2, PURP); p.ball(16 - s * .4, 39 - b - arm * 16, 2.8, 2.8, BONE);
    p.ball(31, 35 - b, 9, 9.5, ['#140a20', '#1c0f2a', '#281840']); p.line(31, 28 - b, 31, 43 - b, BONE[1]); for (let i = 0; i < 4; i++) p.line(26, 30 + i * 3 - b, 36, 30 + i * 3 - b, BONE[2]);
    p.poly([[21, 27 - b], [28, 26 - b], [27, 42 - b], [21, 44 - b]], PURP[1]); p.poly([[35, 26 - b], [42, 27 - b], [42, 44 - b], [36, 42 - b]], PURP[0]);
    for (let i = 0; i < 4; i++) { p.set(26, 30 + i * 3 - b, GOLD[1]); p.set(37, 30 + i * 3 - b, GOLD[1]); }
    p.poly([[25, 26 - b], [31, 28 - b], [37, 26 - b], [37, 31 - b], [31, 28 - b], [25, 31 - b]], RED[1]);
    const y = 17 - b + sad * 3;
    p.ball(21, y - 7, 4, 4.5, ['#2a1a3a', '#4a3460', '#6c5088']); p.ball(40, y - 7, 4, 4.5, ['#2a1a3a', '#4a3460', '#6c5088']);
    p.ball(31, y, 12, 9.5, BONE); p.ball(40, y + 4, 6.5, 4.5, BONE); p.ball(46, y + 2.5, 2, 1.8, ['#1c0f2a', '#1c0f2a', '#8a70a0']);
    p.ell(28, y, 5.5, 4, '#3a2650'); p.ell(38, y - 1, 4.5, 3.8, '#3a2650');
    if (dizzy) for (const e of [28, 38]) { p.line(e - 2, y - 2, e + 2, y + 2, '#ffe070'); p.line(e + 2, y - 2, e - 2, y + 2, '#ffe070'); }
    else for (const e of [28, 38]) { p.ell(e, y, 2, 2, '#ffb02c'); p.rect(e, y - 1, 2, 2, '#c01c20'); if (sad) p.line(e - 3, y - 2, e + 2, y - 3, BONE[0]); else p.line(e - 3, y - 4, e + 2, y - 2, OUT); }
    for (let i = 36; i < 45; i += 2) p.line(i, y + 6, i, y + 7, '#4a3050');
    p.ball(30, y - 9, 18, 3, ['#28103c', '#54246c', '#8c44a4']); p.ball(30, y - 13, 7.5, 5, ['#28103c', '#54246c', '#8c44a4']); p.line(23, y - 10, 37, y - 10, GOLD[1]); for (let i = 14; i < 48; i += 3) p.set(i, y - 8, GOLD[2]);
    p.limb(38, 30 - b, 45 + s * .4, 36 - b - arm * 20, 2.4, 2, PURP); p.ball(46 + s * .4, 37 - b - arm * 23, 2.8, 2.8, BONE);
  });
}
function rooney(o) {
  const { t = 0, run = 0, tongue = 1, sit = 0 } = o, s = Math.sin(t) * 6 * run;
  return spr(50, 40, p => {
    const b = run ? Math.abs(Math.sin(t)) * 2 : 0, y = 21 - b, hy = y + sit * 6;
    p.limb(11, hy - 3, 3, hy - 8 + Math.sin(t * 2) * 3, 2.4, 1.3, LAB);
    for (const [x, d] of [[15, -s], [28, s]]) p.limb(x + 1, y + 5, x + d, 36, 2.6, 2.2, LAB[0]);
    if (sit) { p.limb(15, y + 8, 27, y + 1, 7.5, 7.5, LAB); p.ball(16, y + 10, 6, 5.5, LAB); p.limb(16, 36, 22, 36, 2, 2, LAB); } else { p.limb(14, y, 28, y, 7, 8, LAB); }
    for (const [x, d] of sit ? [[30, 0]] : [[13, s], [30, -s]]) { p.limb(x, y + 4, x + d, 35, 3.2, 2.4, LAB); p.ball(x + d + 1, 36.5, 3.2, 1.8, LAB); }
    p.limb(30, y - 3, 34, y - 9, 6.2, 5.4, LAB); p.limb(28, y - 7, 37, y - 3, 1.8, 1.8, GREEN); p.ball(36.5, y, 1.7, 1.8, GOLD);
    p.ball(36, y - 13, 7.2, 6.4, LAB); p.limb(40, y - 10, 44, y - 9.5, 4, 3.6, LAB); p.ball(46.5, y - 12, 1.9, 1.6, ['#1c0f1a', '#3a2028', '#8a7078']);
    p.line(40, y - 7, 46, y - 7, '#5a1c0c'); if (tongue) p.limb(43, y - 6, 43, y - 3, 1.4, 1.4, '#ff7a90');
    p.rect(38, y - 15, 2, 3, '#1c0f1a'); p.set(38, y - 15, '#ffffff'); p.limb(31, y - 15, 30, y - 8 - b, 3, 2.8, [LAB[0], '#94401a', LAB[1]]);
  });
}
function waffleSpr(sq = 1, gold = 0, r = 6) {
  const p3 = gold ? ['#c87808', '#ffd23c', '#fffbd0'] : ['#a85c14', '#e8a43c', '#ffd88a'], S = r * 2 + 4;
  return spr(S, S, p => {
    const c = r + 1.5; p.ball(c, c, Math.max(1.4, r * sq), r, p3);
    if (sq > .5) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if ((i / r) ** 2 + (j / r) ** 2 < .72 && ((i + 9) % 3 === 0 || (j + 9) % 3 === 0)) p.set(c + i * sq, c + j, p3[0]); p.rect(c - 2 * sq, c - 2, 3, 3, '#fff6b0'); p.set(c + 1, c + 1, '#f0c848'); }
  });
}
function flower(r, c) { return spr(r * 2 + 4, r * 2 + 4, p => { const m = r + 1.5; for (let k = 0; k < 3; k++) { const R = r * (1 - k * .3), n = 11 - k * 2; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k; p.ball(m + Math.cos(a) * R * .72, m + Math.sin(a) * R * .72, R * .32, R * .32, c[k]); } } p.ball(m, m, r * .22, r * .22, c[2]); }); }
const MARI = [['#a83208', '#e05a10', '#ff8420'], ['#c85008', '#ff8a18', '#ffb038'], ['#d87010', '#ffb428', '#ffe070']];
function glow(r, col) { const c = mkc(r * 2, r * 2), g = c.getContext('2d'), n = parseInt(col.slice(1), 16), q = g.createRadialGradient(r, r, 0, r, r, r); const k = `${n >> 16},${n >> 8 & 255},${n & 255}`; q.addColorStop(0, `rgba(${k},.55)`); q.addColorStop(.35, `rgba(${k},.2)`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); return c; }

function buildArt() {
  const N = A.nolan = {};
  N.idle = [0, 1, 2, 3].map(i => both(nolan({ b: [0, 0, 1, 1][i], h1: [13, 34 + (i >> 1)], h2: [27, 34 + (i >> 1)], blink: 0 }))); N.blink = [both(nolan({ blink: 1, h1: [13, 34], h2: [27, 34] }))];
  N.run = [...Array(8)].map((_, i) => { const a = i / 8 * 6.283, L = q => [19 + Math.sin(q) * 8, 43 - Math.max(0, Math.cos(q)) * 6]; return both(nolan({ f1: L(a), f2: L(a + Math.PI), h1: [16 + Math.sin(a + 3.14) * 8, 32 - Math.abs(Math.sin(a)) * 2], h2: [22 + Math.sin(a) * 9, 32 - Math.abs(Math.sin(a)) * 2], b: -Math.abs(Math.sin(a)) * 2, l: 2, hair: 1 + (i & 1) })); });
  N.jump = [both(nolan({ f1: [13, 41], f2: [25, 37], h1: [11, 26], h2: [30, 21], l: 1, mouth: 1, hair: -1 }))]; N.fall = [both(nolan({ f1: [14, 40], f2: [23, 42], h1: [9, 22], h2: [30, 22], mouth: 2, hair: 1 }))];
  N.throw = [both(nolan({ h2: [33, 25], h1: [12, 33], l: 2, mouth: 1, f1: [13, 43], f2: [25, 43] }))];
  N.strum = [0, 1].map(i => both(nolan({ strum: 1, h1: [32, 25], h2: [21, 30 + i * 4], mouth: 1, f2: [24, 43] }))); N.gold = [0, 1].map(i => both(nolan({ strum: 2, h1: [32, 25], h2: [21, 30 + i * 4], mouth: 1, f2: [24, 43], b: i })));
  N.hurt = [both(nolan({ f1: [11, 40], f2: [27, 40], h1: [9, 24], h2: [31, 24], mouth: 2, blink: 1, l: -2 }))]; N.swing = [both(nolan({ f1: [14, 41], f2: [22, 40], h1: [18, 5], h2: [22, 7], mouth: 1 }))];
  N.cart = [both(nolan({ h1: [10, 20], h2: [31, 20], mouth: 1, hair: 2 }))]; N.sleep = N.blink;
  A.skel = [PINK, ['#0f6a74', '#1fa39c', '#5fdcc4'], ['#a83c10', '#f07820', '#ffb050']].map(c => [...Array(6)].map((_, i) => both(skeleton({ c, step: i / 6 * 6.283, jaw: i % 3 === 0 ? 2 : 0 }))));
  A.thrower = [0, 1].map(i => both(skeleton({ c: PURP, arm: i, jaw: i * 2, hat: 0 }))); A.dancer = [0, 1, 2, 3].map(i => both(skeleton({ c: [PINK, TEAL, RED, PURP][i], arm: i & 1, hat: i > 1, jaw: 2, step: i })));
  A.boss = { idle: [0, 1].map(i => both(bandito({ b: i }))), run: [...Array(6)].map((_, i) => both(bandito({ step: i / 6 * 6.283 }))), throw: [both(bandito({ arm: 1 }))], dizzy: [0, 1].map(i => both(bandito({ dizzy: 1, b: i }))), sad: [both(bandito({ sad: 1 }))], happy: [0, 1].map(i => both(bandito({ arm: i, b: i }))) };
  A.rooney = { idle: [0, 1, 2, 3].map(i => both(rooney({ t: i * .8 }))), run: [...Array(6)].map((_, i) => both(rooney({ t: i / 6 * 6.283, run: 1 }))), sit: [0, 1, 2, 3].map(i => both(rooney({ t: i * .8, sit: 1 }))) };
  A.waffle = [1, .8, .35, .8].map(q => waffleSpr(q)); A.gold = [1, .8, .35, .8].map(q => waffleSpr(q, 1, 9)); A.wbig = waffleSpr(1, 0, 12);
  A.heart = spr(15, 14, p => { p.ball(4.5, 4.5, 3.6, 3.6, RED); p.ball(9.5, 4.5, 3.6, 3.6, RED); p.poly([[1, 6], [13, 6], [7.5, 13]], RED[1]); p.rect(3, 3, 2, 2, '#ffd0c0'); });
  A.heart0 = spr(15, 14, p => { p.ball(4.5, 4.5, 3.6, 3.6, ['#3a2850', '#3a2850', '#4c3868']); p.ball(9.5, 4.5, 3.6, 3.6, ['#3a2850', '#3a2850', '#4c3868']); p.poly([[1, 6], [13, 6], [7.5, 13]], '#3a2850'); });
  A.syrup = spr(16, 22, p => { p.rect(5, 1, 5, 4, RED[1]); p.limb(7.5, 9, 7.5, 16, 3.6, 5, ['#6a2408', '#b85418', '#f09038']); p.rect(3, 12, 9, 5, '#fff2cc'); p.rect(5, 14, 5, 1, '#d8343c'); p.set(5, 8, '#ffe0a0'); });
  A.note = ['#ffe070', '#ff7ac0', '#6cf0e0'].map(c => spr(12, 14, p => { p.ell(3.5, 10, 2.5, 2, c); p.line(6, 2, 6, 10, c); p.line(7, 2, 9, 4, c); p.line(7, 3, 9, 6, c); }));
  A.bone = [0, 1, 2, 3].map(i => spr(14, 14, p => { const a = i * Math.PI / 4, x = Math.cos(a) * 4, y = Math.sin(a) * 4; p.limb(6.5 - x, 6.5 - y, 6.5 + x, 6.5 + y, 1.2, 1.2, BONE); for (const q of [-1, 1]) { p.ell(6.5 + q * x - y * .35, 6.5 + q * y + x * .35, 1.6, 1.6, BONE[2]); p.ell(6.5 + q * x + y * .35, 6.5 + q * y - x * .35, 1.6, 1.6, BONE[1]); } }));
  A.bat = [0, 1, 2, 1].map(i => both(spr(34, 24, p => { const w = [-7, 0, 6][i], c = ['#3a1a5c', '#6a34a0', '#9c5cd0']; for (const s of [-1, 1]) { p.poly([[17, 9], [17 + s * 8, 9 + w], [17 + s * 15, 11 + w], [17 + s * 11, 15 + w * .6], [17 + s * 7, 13 + w * .4], [17, 16]], c[1]); p.line(17, 10, 17 + s * 14, 11 + w, c[2]); } p.ball(17, 12, 5, 5, c); p.poly([[12, 9], [13, 3], [16, 8]], c[1]); p.poly([[18, 8], [21, 3], [22, 9]], c[1]); p.ball(17.5, 12, 3.6, 3, BONE); p.rect(15, 11, 2, 2, '#c01c20'); p.rect(19, 11, 2, 2, '#c01c20'); p.set(16, 15, '#fff'); p.set(19, 15, '#fff'); })));
  A.ghost = [0, 1, 2, 3].map(i => both(spr(32, 38, p => { const c = ['#4a78c8', '#8cd8f0', '#e4fffc']; p.ball(16, 13, 10, 11, c); for (let y = 13; y < 34; y++) for (let x = 6; x < 27; x++) { const e = 30 + Math.sin(x * .9 + i * 1.57) * 3; if (y < e) p.set(x, y, x < 11 ? c[2] : x > 22 ? c[0] : c[1]); } p.ell(14, 12, 2.6, 3.4, '#1c1050'); p.ell(21, 12, 2.4, 3.4, '#1c1050'); p.rect(14, 12, 1, 2, '#ff5a7a'); p.rect(21, 12, 1, 2, '#ff5a7a'); p.ell(18, 20, 3, 3.8, '#1c1050'); p.limb(6, 20, 2, 16 + (i & 1), 2, 1.4, c); p.limb(26, 20, 29, 16 + (i & 1), 2, 1.4, c); p.ball(10, 4, 2.6, 2.4, PINK); p.ball(15, 2.6, 2.6, 2.2, GOLD); })));
  A.cactus = spr(18, 20, p => { const c = ['#145038', '#249058', '#68cc70']; p.limb(8.5, 6, 8.5, 18, 3.4, 3.8, c); p.limb(3, 9, 3, 12, 1.6, 1.6, c); p.limb(3, 12, 7, 13, 1.6, 1.6, c); p.limb(14, 7, 14, 10, 1.6, 1.6, c); p.limb(14, 10, 10, 12, 1.6, 1.6, c); for (let i = 0; i < 6; i++) p.set(7 + (i & 1) * 3, 5 + i * 2, '#fff8d0'); p.ball(8.5, 2.6, 2.4, 1.8, PINK); });
  A.mari = [6, 9].map(r => flower(r, MARI)); A.pink = flower(5, [PINK, PINK, GOLD]);
  A.bounce = [0, 1].map(i => spr(40, 26, p => { const s = i * 5; p.limb(20, 24, 20, 14 + s, 2, 2, ['#145038', '#249058', '#68cc70']); p.limb(20, 22, 11, 18, 2, 1, ['#145038', '#249058', '#68cc70']); p.limb(20, 22, 29, 18, 2, 1, ['#145038', '#249058', '#68cc70']); for (let k = 0; k < 3; k++) for (let q = -4; q <= 4; q++) p.ball(20 + q * (4 - k * .9), 12 + s - k * 3 + Math.abs(q) * .5, 3.2, 3.2 - i, MARI[k]); }));
  A.lift = spr(52, 20, p => { p.ball(25, 13, 14, 5, ['#a83208', '#f08020', '#ffd060']); p.rect(1, 3, 49, 6, WOOD[1]); p.rect(1, 3, 49, 2, WOOD[2]); for (let i = 5; i < 50; i += 9) p.line(i, 3, i, 8, WOOD[0]); p.rect(1, 8, 49, 1, WOOD[0]); });
  A.cart = spr(40, 26, p => { p.poly([[2, 3], [37, 3], [33, 19], [6, 19]], '#6e4a8e'); p.poly([[2, 3], [37, 3], [36, 7], [3, 7]], GOLD[1]); p.line(3, 3, 36, 3, GOLD[2]); p.poly([[28, 7], [36, 7], [33, 19], [28, 19]], '#46286a'); for (const x of [10, 29]) { p.ball(x, 20, 4, 4, ['#3a2c50', '#8878a8', '#d8ccf0']); p.ell(x, 20, 1.3, 1.3, OUT); } p.ball(19, 13, 3.5, 3, BONE); p.set(18, 12, OUT); p.set(21, 12, OUT); });
  A.lantern = [['#a83208', '#ff9430', '#ffe890'], PINK, TEAL].map(c => spr(18, 24, p => { p.rect(6, 1, 5, 2, OUT); p.ball(8.5, 10, 7, 8, c); for (const x of [5, 8, 11]) p.line(x, 4, x, 16, c[0]); p.ell(8.5, 10, 2, 4, c[2]); p.rect(6, 18, 5, 1, GOLD[1]); p.line(8, 19, 8, 22, RED[1]); }));
  A.candle = [0, 1].map(i => spr(10, 20, p => { p.rect(2, 8, 5, 11, '#ffe8c8'); p.rect(5, 8, 2, 11, '#d8a888'); p.rect(2, 13, 5, 2, PINK[1]); p.ell(4.5, 4.5 + i * .5, 1.6, 3, '#ff9a20'); p.rect(4, 4 + i, 1, 3, '#fff8c0'); }));
  A.gate = spr(66, 72, p => { for (let i = 0; i <= 26; i++) { const a = Math.PI - i / 26 * Math.PI; p.ball(32.5 + Math.cos(a) * 25, 30 - Math.sin(a) * 23, 3.5 + hash(i) * 1.5, 3.5 + hash(i, 3) * 1.5, MARI[i % 3]); } for (const x of [7, 58]) for (let y = 30; y < 71; y += 5) p.ball(x + (hash(y, x) - .5) * 2, y, 4.4, 4, y % 15 ? MARI[y % 3] : PINK); p.ball(32.5, 8, 7, 6.5, BONE); p.ell(30, 8, 1.8, 2, PINK[0]); p.ell(35.5, 8, 1.8, 2, PINK[0]); for (let i = 29; i < 38; i += 2) p.line(i, 12, i, 13, OUT); });
  A.flag = ['#e8408c', '#1fa39c', '#f7b52c', '#7a48c0', '#e85028'].map((c, k) => spr(14, 14, p => { p.rect(1, 0, 12, 10, c); for (let x = 1; x < 13; x++) if (x % 4 < 2) p.rect(x, 10, 1, 2, c); const h = [[4, 3], [9, 3], [6, 5], [7, 5], [5, 7], [6, 8], [7, 8], [8, 7], [2, 2], [11, 2], [2, 7], [11, 7]]; for (const [x, y] of h) p.set(x, y, 0); }, false));
  A.grave = spr(26, 30, p => { const c = ['#4a5a78', '#7488a0', '#a8bcc8']; p.ball(12.5, 11, 9.5, 9.5, c); p.rect(3, 11, 19, 17, c[1]); p.rect(3, 11, 3, 17, c[2]); p.rect(19, 11, 3, 17, c[0]); p.ball(12.5, 12, 4.5, 4, BONE); p.rect(10, 15, 5, 2, BONE[1]); p.rect(10, 11, 2, 3, OUT); p.rect(14, 11, 2, 3, OUT); p.rect(8, 21, 9, 1, c[0]); p.rect(9, 24, 7, 1, c[0]); p.rect(1, 26, 23, 2, '#3c7a48'); });
  A.pump = spr(24, 22, p => { const c = ['#b04410', '#f07c1c', '#ffb040']; p.rect(10, 1, 3, 5, '#3c7a48'); p.ball(6, 12, 5, 7, c); p.ball(17, 12, 5, 7, c); p.ball(11.5, 12, 6, 7.6, c); p.poly([[5, 11], [7.5, 7], [10, 11]], '#fff0a0'); p.poly([[13, 11], [15.5, 7], [18, 11]], '#fff0a0'); p.rect(5, 14, 13, 3, '#fff0a0'); for (const x of [7, 11, 15]) p.rect(x, 14, 2, 1, c[1]); p.rect(9, 16, 2, 1, c[1]); p.rect(13, 16, 2, 1, c[1]); });
  const slab = (w, h) => spr(w, h, p => { p.rect(1, 1, w - 2, h - 2, '#e8a43c'); p.rect(1, 1, w - 2, 2, '#ffd88a'); p.rect(1, h - 3, w - 2, 2, '#a85c14'); for (let x = 5; x < w - 2; x += 6) p.rect(x, 3, 1, h - 5, '#a85c14'); p.rect(1, 5, w - 2, 1, '#a85c14'); });
  A.crumb = slab(50, 12); A.raft = slab(70, 15);
  A.iron = [0, 1].map(o => both(spr(38, 36, p => { const c = ['#343048', '#646080', '#a4a0c0'], y = 21 - o * 7; p.limb(29, 27, 35, 27, 1.8, 1.8, RED); p.limb(28, y - 3, 34, y - 6 - o * 3, 1.8, 1.8, RED); p.rect(6, y, 23, 27 - y, '#7a1830'); p.ball(17, 28, 13, 6, c); p.rect(5, 23, 25, 3, '#e8a43c'); p.ball(17, y - 2, 13, 7, c); p.rect(4, y, 27, 2, c[0]); for (let x = 6; x < 29; x += 5) { p.poly([[x, y + 2], [x + 4, y + 2], [x + 2, y + 6]], BONE[2]); p.poly([[x, 24], [x + 4, 24], [x + 2, 20]], BONE[2]); } for (const x of [12, 21]) { p.ell(x, y - 4, 2.8, 2.8, '#ffe070'); p.rect(x - 1, y - 5, 2, 3, '#c01c20'); } p.rect(8, 33, 5, 2, c[0]); p.rect(22, 33, 5, 2, c[0]); })));
  A.vent = spr(30, 12, p => { p.ball(14.5, 9, 13, 7, ['#3a2c48', '#5c4870', '#8870a0']); p.rect(1, 11, 28, 1, 0); p.ell(14.5, 4, 7, 2, '#f09028'); });
  A.stack = spr(76, 84, p => { for (let i = 0; i < 7; i++) { p.ball(37 + (i % 2) * 2 - 1, 74 - i * 8, 30 - i * 2.4, 7, ['#a85c14', '#e8a43c', '#ffd88a']); for (let q = -20; q < 22; q += 5) p.line(37 + q, 76 - i * 8, 37 + q, 78 - i * 8, '#a85c14'); } p.ball(37, 23, 15, 5, ['#8a3a08', '#c86a18', '#f0a040']); for (const [x, l] of [[24, 14], [31, 26], [42, 18], [50, 32]]) p.limb(x, 25, x, 25 + l, 2, 2.4, ['#8a3a08', '#c86a18', '#f0a040']); p.rect(31, 17, 12, 5, '#fff0a0'); for (const x of [30, 43]) { p.rect(x, 7, 3, 12, x === 30 ? '#ff7ac0' : '#6cf0e0'); p.ell(x + 1, 4, 1.6, 2.6, '#ffb030'); } });
  A.gglow = glow(40, '#ffb040'); A.pglow = glow(34, '#ff60b0'); A.tglow = glow(36, '#50e0e0'); A.sglow = glow(18, '#ffd870');
  A.guitar = spr(34, 34, p => guitar(p, 13, 20, .72, -.7, 1.15, 1)); A.petal = ['#ff8a18', '#ffb428', '#ffe070', '#e8408c'];
  A.whites = new Map(); buildTiles(); buildBgs();
}
const whiteOf = c => { let w = A.whites.get(c); if (!w) A.whites.set(c, w = white(c)); return w; };

/* ---------- tiles ---------- */
function buildTiles() {
  A.tiles = {};
  const T = (f) => spr(16, 16, f, false);
  const walls = [['#7c2c44', '#b04c50', '#d87060'], ['#8c4a1c', '#c87c30', '#eaa850'], ['#144c60', '#1f7880', '#40a8a0'], ['#4c2868', '#7c409c', '#a868c0']];
  A.tiles.roof = walls.map(w => ({
    top: [0, 1].map(v => T(p => { p.rect(0, 0, 16, 16, w[1]); p.rect(0, 0, 16, 7, '#7c2418'); for (let x = 0; x < 16; x += 4) { p.rect(x, 0, 3, 6, '#dc6030'); p.rect(x, 0, 1, 5, '#ff9c58'); p.rect(x + 2, 1, 1, 6, '#a83c20'); } p.rect(0, 0, 16, 1, '#ffc488'); p.rect(0, 8, 16, 2, w[0]); if (v) p.rect(5, 12, 4, 1, w[2]); })),
    mid: [0, 1, 2, 3].map(v => T(p => { p.rect(0, 0, 16, 16, w[1]); if (v === 1) { p.rect(3, 5, 6, 1, w[2]); p.rect(3, 6, 6, 2, w[0]); } if (v === 2) { p.set(4, 4, w[2]); p.set(11, 10, w[0]); p.rect(9, 3, 3, 1, w[0]); } if (v === 3) { p.rect(2, 1, 12, 14, w[0]); p.rect(3, 2, 10, 12, '#ffb838'); p.rect(3, 2, 10, 4, '#ffe480'); p.rect(7, 2, 2, 12, '#7c3c20'); p.rect(3, 7, 10, 1, '#7c3c20'); p.rect(1, 14, 14, 2, w[2]); } })), edge: w
  }));
  const cave = [['#2c1450', '#482478', '#6c3ca0'], ['#241850', '#3c3080', '#5c54b0']];
  A.tiles.cave = cave.map(w => ({
    top: [0, 1].map(v => T(p => { p.rect(0, 0, 16, 16, w[1]); for (let i = 0; i < 26; i++) { const x = Math.floor(hash(i, v) * 16), y = Math.floor(hash(i, v + 9) * 5); p.rect(x, y, 2, 2, ['#e05a10', '#ff8a18', '#ffb428', '#ffe070'][i & 3]); } p.rect(0, 5, 16, 1, '#8c3010'); p.rect(3 + v * 5, 9, 5, 3, w[2]); p.rect(3 + v * 5, 12, 6, 1, w[0]); })),
    mid: [0, 1, 2, 3].map(v => T(p => { p.rect(0, 0, 16, 16, w[1]); p.rect(2 + v, 2, 6, 4, w[2]); p.rect(2 + v, 6, 7, 1, w[0]); p.rect(8 - v, 10, 5, 3, w[0]); if (v === 3) { p.line(6, 9, 8, 4, '#80ffe8'); p.line(8, 4, 10, 9, '#30b0c0'); p.rect(7, 6, 2, 4, '#50dcd8'); } if (v === 2) { p.ell(11, 5, 2.4, 2.4, '#c8b8d8'); p.set(10, 5, w[0]); p.set(12, 5, w[0]); } })), edge: w
  }));
  const lan = [['#1c2468', '#34449c', '#5c78d0'], ['#4c1c60', '#84348c', '#c058b0'], ['#0f4860', '#1c7484', '#40a8a8']];
  A.tiles.city = lan.map(w => ({
    top: [0, 1].map(v => T(p => { p.rect(0, 0, 16, 16, w[1]); p.rect(0, 0, 16, 5, '#e0a040'); p.rect(0, 0, 16, 1, '#fff0a8'); p.rect(0, 4, 16, 1, '#8c4c18'); for (let x = v * 4; x < 16; x += 8) p.rect(x, 1, 1, 3, '#a86420'); for (let x = 0; x < 16; x++) p.rect(x, 5, 1, 2 + Math.round(Math.sin(x / 8 * 3.14) ** 2 * 3), '#e8408c'); p.rect(0, 14, 16, 1, w[0]); })),
    mid: [0, 1, 2, 3].map(v => T(p => { p.rect(0, 0, 16, 16, w[1]); for (let y = 0; y < 16; y += 5) { p.rect(0, y + 4, 16, 1, w[0]); p.rect((y * 3 + 3) % 16, y, 1, 4, w[0]); p.rect((y * 3 + 4) % 16, y, 5, 1, w[2]); } if (v === 3) { p.ball(8, 8, 5.5, 6.5, [w[0], w[0], w[0]]); p.ball(8, 8, 4.3, 5.3, ['#f08020', '#ffc040', '#fff0a0']); p.rect(8, 2, 1, 12, w[0]); } })), edge: w
  }));
  const bog = [['#143440', '#1f5054', '#347468'], ['#24284c', '#3a4270', '#586898']];
  A.tiles.swamp = bog.map(w => ({
    top: [0, 1].map(v => T(p => { p.rect(0, 0, 16, 16, w[1]); for (let x = 0; x < 16; x++) { const d = 4 + Math.floor(hash(x, v + 20) * 5); p.rect(x, 0, 1, d, '#3c9850'); p.rect(x, 0, 1, 2, x % 3 ? '#7cd05c' : '#b8f080'); p.set(x, d, '#1c5840'); } p.rect(4 + v * 5, 12, 4, 2, w[2]); })),
    mid: [0, 1, 2, 3].map(v => T(p => { p.rect(0, 0, 16, 16, w[1]); p.rect(1 + v * 2, 3, 5, 3, w[2]); p.rect(1 + v * 2, 6, 6, 1, w[0]); p.rect(9 - v, 11, 5, 2, w[0]); if (v === 2) { p.line(4, 10, 11, 5, BONE[1]); for (const [x, y] of [[4, 9], [3, 10], [11, 4], [12, 5]]) p.rect(x, y, 2, 2, BONE[2]); } if (v === 3) { p.ell(8, 7, 4, 3.6, BONE[1]); p.rect(6, 10, 5, 2, BONE[1]); p.rect(6, 6, 2, 2, w[0]); p.rect(9, 6, 2, 2, w[0]); } })), edge: w
  }));
  A.awn = [['#e8408c', '#ffe9d0'], ['#1fa39c', '#ffe9d0'], ['#f58a2c', '#fff0c0']].map(c => ['l', 'm', 'r'].map(k => T(p => { for (let x = 0; x < 16; x++) { const q = (x >> 2) & 1; p.rect(x, 0, 1, 6, c[q]); p.rect(x, 6, 1, (x & 3) === 0 || (x & 3) === 3 ? 1 : 3, c[q]); } p.rect(0, 0, 16, 1, '#ffffff'); p.rect(0, 5, 16, 1, '#7c2c50'); if (k === 'l') p.rect(0, 0, 1, 7, OUT); if (k === 'r') p.rect(15, 0, 1, 7, OUT); })));
  A.plank = ['l', 'm', 'r'].map(k => T(p => { p.rect(0, 0, 16, 6, WOOD[1]); p.rect(0, 0, 16, 1, WOOD[2]); p.rect(0, 5, 16, 1, WOOD[0]); p.rect(7, 1, 1, 4, WOOD[0]); if (k !== 'm') p.rect(k === 'l' ? 2 : 11, 1, 2, 9, '#6a3010'); }));
  A.rail = T(p => { for (let x = 1; x < 16; x += 5) p.rect(x, 2, 3, 3, '#7a4420'); p.rect(0, 0, 16, 2, '#c8c0e0'); p.rect(0, 1, 16, 1, '#7868a0'); });
}

/* ---------- backgrounds ---------- */
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function sky(w, h, stops, stars, moon) {
  return spr(w, h, p => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(v)); p.d[y * w + x] = rgb(stops[(v - i) * 16 > BAY[(y & 3) * 4 + (x & 3)] + .5 ? i + 1 : i]); }
    for (let i = 0; i < stars; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h * .6; p.set(x, y, i % 4 ? '#c8b0f0' : '#fff8e0'); if (i % 9 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + a, y + b, '#a888e0'); }
    if (moon) { const [mx, my, r] = moon; p.ball(mx, my, r, r, ['#f0b860', '#ffe098', '#fff6d0']); for (const [a, b, c] of [[-.3, -.2, .2], [.3, .1, .26], [-.1, .5, .15], [.2, -.5, .12]]) p.ell(mx + a * r, my + b * r, c * r, c * r, '#f4c878'); }
  }, false);
}
function layer(h, f) { const c = mkc(512, h), g = c.getContext('2d'); const R = (x, y, w, hh, col) => { g.fillStyle = col; x = Math.round(x); y = Math.round(y); w = Math.round(w); hh = Math.round(hh); g.fillRect(x, y, w, hh); if (x + w > 512) g.fillRect(x - 512, y, w, hh); if (x < 0) g.fillRect(x + 512, y, w, hh); }; f(R, g); return c; }
function buildBgs() {
  A.bg = {};
  const hills = (h, base, amp, c1, c2, sd) => layer(h, R => { for (let x = 0; x < 512; x++) { const a = x / 512 * 6.283, y = base - Math.sin(a * 2 + sd) * amp - Math.sin(a * 5 + sd * 2) * amp * .4 - Math.sin(a * 11) * amp * .12; R(x, y, 1, h, c1); R(x, y, 1, 2, c2); } });
  const town = (h, c, lit, trim, sd, big) => layer(h, R => {
    let x = 0, i = 0; while (x < 500) {
      const w = 26 + hash(i, sd) * 34, t = h * (.35 + hash(i, sd + 1) * .35), k = hash(i, sd + 2);
      R(x, t, w, h, c); R(x, t, w, 2, trim); R(x + w - 3, t + 2, 3, h, trim);
      if (k > .7) { const m = x + w / 2; R(m - 9, t - 34, 18, 34, c); R(m - 9, t - 34, 18, 2, trim); for (let q = 0; q < 9; q++) R(m - q, t - 44 + q, q * 2, 1, c); R(m - 1, t - 52, 2, 9, c); R(m - 3, t - 49, 6, 2, c); R(m - 4, t - 28, 8, 13, lit); R(m - 2, t - 24, 4, 6, c); }
      else if (k > .4) for (let q = 0; q < 8; q++) R(x + q * 2, t - 8 + q, w - q * 4 > 0 ? 3 : 0, 8 - q, c);
      for (let wy = t + 9; wy < h - 12; wy += big ? 18 : 14) for (let wx = x + 5; wx < x + w - 9; wx += big ? 13 : 10) if (hash(wx, wy + sd) > .48) { R(wx, wy, 5, 7, lit); R(wx, wy + 3, 5, 1, c); }
      x += w + (hash(i, 9) > .7 ? 6 : 0); i++;
    }
  });
  A.bg.roof = { sky: sky(480, 330, ['#1c1048', '#3c1c70', '#7c2c80', '#c84878', '#f88050', '#ffc070'], 90, [330, 62, 26]), layers: [[hills(150, 66, 24, '#8c3478', '#c05484', 1), .1], [hills(120, 58, 16, '#602868', '#88386c', 3), .2], [town(140, '#48205c', '#ffb850', '#6c3070', 3), .35], [town(110, '#2c1444', '#ffd060', '#4c2460', 8, 1), .55]] };
  const teeth = (h, c, c2, sd, inv) => layer(h, R => { for (let i = 0; i < 22; i++) { const x = hash(i, sd) * 512, l = h * (.3 + hash(i, sd + 1) * .6), w = 9 + hash(i, sd + 2) * 16; for (let y = 0; y < l; y++) { const q = w * (1 - y / l) ** 1.4; R(x - q, inv ? h - y : y, q * 2, 1, c); R(x - q, inv ? h - y : y, 2, 1, c2); } } });
  const garden = (h, dark) => layer(h, (R, g) => { for (let x = 0; x < 512; x++) { const y = h * .45 - Math.sin(x / 512 * 6.283 * 3) * h * .15; R(x, y, 1, h, dark); } for (let i = 0; i < 70; i++) { const x = hash(i, 4) * 500, y = h * .45 - Math.sin(x / 512 * 6.283 * 3) * h * .15 + hash(i, 5) * 34 - 5; g.globalAlpha = .75; g.drawImage(A.mari[i & 1], Math.round(x - 6), Math.round(y - 6)); } g.globalAlpha = 1; });
  A.bg.cave = { sky: sky(480, 330, ['#0c0828', '#1c0c44', '#381460', '#6c2068', '#b04050'], 0), layers: [[teeth(170, '#241050', '#3c1c70', 2, 1), .12], [garden(110, '#2c1048'), .3], [teeth(90, '#180a38', '#2c1458', 5, 1), .5]], top: [[teeth(120, '#241050', '#3c1c70', 7), .15], [teeth(80, '#14082c', '#281050', 11), .45]] };
  const woods = (h, n, c, c2, sd, k) => layer(h, R => {
    R(0, h - 16, 512, 16, c); for (let i = 0; i < n; i++) { let x = (i + .2 + hash(i, sd) * .6) * 512 / n; const t = h * (.72 + hash(i, sd + 1) * .2); let dx = 0;
      for (let y = 0; y < t; y++) { const w = k * (1.2 + 6 * (1 - y / t) ** 2.2); dx = Math.sin(y * .05 + i * 2) * 5 * k; R(x + dx - w / 2, h - y - 6, w, 1, c); R(x + dx - w / 2, h - y - 6, 1, 1, c2); }
      for (let b = 0; b < 6; b++) { const y0 = t * (.45 + b * .1), s = b & 1 ? 1 : -1, l = (14 + hash(b, i + sd) * 20) * k, bx = x + Math.sin(y0 * .05 + i * 2) * 5 * k; for (let q = 0; q < l; q++) { const yy = h - y0 - 6 - q * .6 - Math.sin(q * .35 + b) * 2; R(bx + q * s, yy, 1, q < l * .5 ? 3 * k : 1, c); if (q > 6 && q % 11 === 0) R(bx + q * s, yy, 1, 7 * k, c2); } } } });
  const yard = (h, c, c2) => layer(h, R => { for (let x = 0; x < 512; x++) R(x, h - 20 - Math.sin(x / 512 * 6.283 * 4) * 6, 1, h, c); for (let i = 0; i < 15; i++) { const x = i * 34 + hash(i, 61) * 12, y = h - 22 - Math.sin(x / 512 * 6.283 * 4) * 6, k = hash(i, 62); if (k < .4) { R(x, y - 13, 12, 18, c); R(x + 1, y - 15, 10, 2, c); R(x, y - 13, 1, 16, c2); } else if (k < .65) { R(x + 4, y - 18, 3, 22, c); R(x, y - 13, 11, 3, c); } else { R(x, y - 7, 13, 11, c); R(x + 2, y - 9, 9, 2, c); R(x + 3, y - 5, 2, 3, '#ffb040'); R(x + 8, y - 5, 2, 3, '#ffb040'); R(x + 3, y, 7, 2, '#ffb040'); } } });
  A.bg.swamp = { sky: sky(480, 330, ['#040c20', '#08203c', '#0c3c50', '#1c6058', '#4c8858', '#b8b058'], 80, [250, 66, 36]), layers: [[hills(130, 64, 20, '#124048', '#1c5858', 2), .1], [woods(190, 8, '#0e3040', '#184850', 3, .8), .25], [woods(210, 5, '#081c30', '#103040', 9, 1.3), .42], [yard(70, '#06142a', '#143448'), .58]] };
  // villages hanging beneath giant paper lanterns
  const isles = (h, sd, n, c, tr, lit, sc) => layer(h, R => { for (let i = 0; i < n; i++) { const x = (i + .2 + hash(i, sd) * .5) * 512 / n, y = h * (.12 + hash(i, sd + 3) * .32), r = 24 * sc; for (let q = -r; q < r; q++) { const w = Math.sqrt(r * r - q * q) * 1.1; R(x - w, y + r + q, w * 2, 1, c); if (Math.abs(q) < r * .85) { R(x - w * .55, y + r + q, w * .5, 1, tr); } } for (let q = -2; q < 3; q++) R(x + q * r * .3, y + 3, 1, r * 1.9, c); R(x - 2, y + r - 4, 5, 8, lit); R(x - r * .5, y + r * 2, 1, 16, c); R(x + r * .5, y + r * 2, 1, 16, c); const b = y + r * 2 + 14; for (let k = 0; k < 4; k++) { const w = (17 - k * 0) * sc, bx = x - r * 1.2 + k * w * .85, t = b - hash(k, i + sd) * 16 * sc; R(bx, t, w, 28 * sc + b - t, c); R(bx, t, w, 2, tr); for (let wy = t + 6; wy < b + 20 * sc; wy += 10) if (hash(wy, k + i) > .3) R(bx + 4 * sc, wy, 4 * sc, 5, lit); } for (let q = 0; q < 14 * sc; q++) R(x - r * 1.2 + q * 2, b + 28 * sc + q, r * 2.6 - q * 4, 1, c); } });
  A.bg.city = { sky: sky(480, 330, ['#060420', '#0c1040', '#182060', '#3c2c80', '#7c3c90', '#c85c90'], 150, [110, 58, 32]), layers: [[isles(290, 2, 6, '#283078', '#4448a0', '#ffc860', .7), .12], [isles(300, 6, 4, '#1c1c58', '#383890', '#ffb040', 1), .3], [town(70, '#100c38', '#ff80b8', '#28205c', 21), .5]] };
}
