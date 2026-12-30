'use strict';
/* Tiles: 0 air, 1 solid, 2 one-way platform. Rows count down from the top (22 rows, 16px each). */
class Build {
  constructor(name, sub, theme, song) { Object.assign(this, { name, sub, theme, song, x: 0, H: 22, cols: [], ents: [], seg: [], deco: [], segN: 0 }); }
  col(c) { while (this.cols.length <= c) this.cols.push(new Uint8Array(this.H)); return this.cols[c]; }
  flat(n, top, rail) { const s = this.x; for (let i = 0; i < n; i++) { const c = this.col(s + i); for (let r = top; r < this.H; r++) c[r] = 1; this.seg[s + i] = this.segN; if (rail) this.e('rail', s + i, top); } this.segN++; this.x += n; return s; }
  gap(n) { const s = this.x; this.col(s + n - 1); this.x += n; return s; }
  plat(c, r, n) { for (let i = 0; i < n; i++) this.col(c + i)[r] = 2; return this; }
  block(c, r, w, h) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) this.col(c + i)[r + j] = 1; return this; }
  e(t, c, r, o) { this.ents.push({ t, x: c * 16 + 8, y: r * 16, ...o }); return this; }
  w(c, r, n) { for (let i = 0; i < n; i++) this.e('waffle', c + i, r + .5); return this; }
  arc(c, r, n, h = 2) { for (let i = 0; i < n; i++) this.e('waffle', c + i, r + .5 - Math.sin((i + .5) / n * Math.PI) * h); return this; }
  d(k, c, r) { this.deco.push({ k, x: c * 16 + 8, y: r * 16 }); return this; }
}
function level1() {
  const b = new Build('FIESTA ROOFTOPS', 'FOLLOW THE SYRUP TRAIL!', 'roof', 'roof'); let s;
  s = b.flat(16, 17); b.w(s + 8, 15, 5).d('lamp', s + 2, 17).d('mari', s + 5, 17).d('lamp', s + 13, 17);
  s = b.flat(9, 15); b.w(s + 2, 13, 4).d('mari', s + 7, 15);
  s = b.gap(3); b.arc(s - 1, 13, 5);
  s = b.flat(14, 16); b.e('skel', s + 8, 16, { c: 0 }).plat(s + 3, 13, 4).plat(s + 8, 10, 4).e('gold', s + 9.5, 8.6).w(s + 3, 12, 4).d('candle', s + 1, 16).d('lamp', s + 12, 16);
  s = b.gap(3); b.arc(s, 13, 3);
  s = b.flat(10, 14); b.e('cactus', s + 4, 14).arc(s + 2, 12, 5).d('mari', s + 8, 14);
  s = b.gap(4); b.plat(s + 1, 14, 2).w(s + 1, 12, 2);
  s = b.flat(15, 17); b.e('bounce', s + 3, 17).plat(s + 5, 10, 6).w(s + 5, 9, 6).e('skel', s + 10, 17, { c: 1 }).e('heart', s + 10, 9).d('lamp', s + 1, 17).d('mari', s + 13, 17);
  s = b.gap(3); b.arc(s, 14, 3);
  s = b.flat(8, 15); b.e('bat', s + 5, 12).w(s + 1, 14, 5);
  s = b.flat(12, 17); b.e('rooney', s + 4, 17).w(s + 6, 15, 5).d('lamp', s + 2, 17).d('candle', s + 9, 17);
  s = b.gap(9); b.e('rope', s + 4, 9, { len: 84 }).w(s + 3, 15.5, 3);
  s = b.flat(12, 16); b.e('skel', s + 7, 16, { c: 2 }).plat(s + 3, 13, 3).w(s + 3, 12, 3).e('syrup', s + 10, 14.6).d('mari', s + 1, 16);
  s = b.flat(20, 17); b.w(s + 1, 16, 4).w(s + 7, 15, 4).w(s + 13, 16, 5).e('cactus', s + 11, 17).e('skel', s + 16, 17, { c: 0 }).d('lamp', s + 5, 17);
  s = b.gap(3); b.arc(s - 1, 14, 5);
  s = b.flat(6, 14); b.d('candle', s + 1, 14);
  s = b.gap(3);
  s = b.flat(6, 12); b.e('bat', s + 3, 9).w(s + 1, 11, 4).plat(s + 6, 9, 3).e('gold', s + 7, 7.6);
  s = b.gap(4); b.plat(s + 1, 14, 2);
  s = b.flat(14, 16); b.e('skel', s + 5, 16, { c: 1 }).e('skel', s + 10, 16, { c: 2 }).w(s + 3, 14, 7).d('mari', s + 12, 16);
  s = b.gap(3); b.arc(s, 13, 3);
  s = b.flat(9, 15); b.e('bounce', s + 4, 15).plat(s + 6, 8, 4).e('gold', s + 7.5, 6.6).w(s + 6, 7, 1);
  s = b.flat(20, 17); b.e('bat', s + 4, 13).w(s + 3, 15, 8).e('gate', s + 14, 17).d('lamp', s + 11, 17).d('lamp', s + 17, 17); return b;
}
function level2() {
  const b = new Build('MARIGOLD CAVERNS', 'WATCH THE BATS!', 'cave', 'cave'); let s;
  s = b.flat(13, 16); b.w(s + 6, 14, 5).d('candle', s + 2, 16).d('mari', s + 4, 16);
  s = b.gap(3); b.arc(s, 13, 3);
  s = b.flat(10, 17); b.e('bat', s + 5, 14).w(s + 2, 16, 6).d('mari', s + 8, 17);
  s = b.gap(9); b.e('rope', s + 4, 9, { len: 84 }).w(s + 3, 15.5, 3);
  s = b.flat(12, 16); b.e('skel', s + 6, 16, { c: 2 }).e('cactus', s + 9, 16).plat(s + 2, 13, 3).plat(s + 6, 10, 3).e('gold', s + 7, 8.6).w(s + 2, 12, 3).d('candle', s + 4, 16);
  s = b.gap(3);
  s = b.flat(7, 14); b.e('thrower', s + 5, 14).w(s + 1, 13, 3);
  s = b.gap(6); b.e('lift', s + 2.5, 14, { ax: 26, ay: 0, sp: .02 }).arc(s, 12, 6);
  s = b.flat(10, 15); b.e('bounce', s + 3, 15).plat(s + 5, 8, 4).w(s + 5, 7, 4).e('heart', s + 8, 14.2).d('mari', s + 1, 15);
  s = b.gap(3); b.arc(s, 13, 3);
  s = b.flat(9, 17); b.e('bat', s + 3, 13).e('bat', s + 7, 12).w(s + 2, 16, 5);
  s = b.gap(10); b.e('rope', s + 4.5, 8, { len: 100 }).e('gold', s + 4.5, 15.6);
  s = b.flat(17, 16); b.e('rooney', s + 3, 16).w(s + 5, 14, 5).e('cart', s + 14, 16).d('candle', s + 1, 16).d('mari', s + 9, 16);
  s = b.flat(20, 16, 1); b.w(s + 6, 14.5, 8);
  s = b.gap(3); b.arc(s - 1, 14, 5);
  s = b.flat(14, 17, 1); b.e('cactus', s + 9, 17).arc(s + 6, 15, 7, 2);
  s = b.flat(10, 15, 1); b.w(s + 2, 14, 6);
  s = b.gap(4); b.arc(s - 1, 13, 6);
  s = b.flat(12, 17, 1); b.e('bat', s + 9, 14.5);
  s = b.gap(3); b.arc(s - 1, 15, 5);
  s = b.flat(9, 16, 1); b.w(s + 2, 15, 5);
  s = b.gap(4); b.arc(s - 1, 13, 6);
  s = b.flat(16, 15, 1); b.e('cactus', s + 6, 15).arc(s + 3, 13, 7).w(s + 11, 14, 3).e('gold', s + 9.5, 11.5);
  s = b.gap(4); b.arc(s - 1, 14, 6);
  s = b.flat(16, 17, 1); b.w(s + 2, 16, 10);
  s = b.flat(20, 17); b.e('cartend', s + 2, 17).e('skel', s + 9, 17, { c: 0 }).w(s + 5, 15, 5).e('gate', s + 15, 17).d('candle', s + 12, 17).d('mari', s + 18, 17); return b;
}
function level3() {
  const b = new Build('LANTERN CITY', 'DON BANDITO IS NEAR...', 'city', 'city'); let s;
  s = b.flat(13, 17); b.w(s + 6, 15, 5).d('lamp', s + 2, 17).d('candle', s + 4, 17);
  s = b.gap(6); b.e('lift', s + 2.5, 15, { ax: 0, ay: 30, sp: .022 }).w(s + 2, 11, 2);
  s = b.flat(9, 14); b.e('skel', s + 5, 14, { c: 1 }).w(s + 2, 12, 5).d('lamp', s + 7, 14);
  s = b.gap(3); b.arc(s, 11, 3);
  s = b.flat(9, 13); b.e('ghost', s + 7, 10).e('heart', s + 4, 12.2);
  s = b.gap(3); b.plat(s - 4, 10, 3).plat(s, 7, 3).e('gold', s + 1, 5.6).w(s - 4, 9, 3);
  s = b.flat(11, 15); b.e('thrower', s + 8, 15).e('cactus', s + 4, 15).arc(s + 2, 13, 5).d('candle', s + 1, 15);
  s = b.gap(9); b.e('rope', s + 4, 8, { len: 84 }).w(s + 3, 14.5, 3);
  s = b.flat(9, 16); b.e('ghost', s + 6, 12).e('syrup', s + 7, 14.6).d('lamp', s + 2, 16);
  s = b.flat(16, 17); b.w(s + 1, 16, 13).e('skel', s + 6, 17, { c: 0 }).e('skel', s + 12, 17, { c: 2 });
  s = b.gap(11); b.e('lift', s + 2.5, 16, { ax: 20, ay: 12, sp: .024 }).e('lift', s + 7.5, 14, { ax: 20, ay: -12, sp: .024 }).arc(s + 1, 12, 9);
  s = b.flat(10, 13); b.e('rooney', s + 4, 13).w(s + 6, 11, 3).d('lamp', s + 1, 13).d('candle', s + 8, 13);
  s = b.gap(4); b.plat(s + 1, 13, 2).e('bat', s + 2, 10);
  s = b.flat(10, 16); b.e('bounce', s + 4, 16).plat(s + 6, 9, 4).e('gold', s + 7.5, 7.6).e('bat', s + 8, 13);
  s = b.gap(3); b.arc(s, 13, 3);
  s = b.flat(12, 15); b.e('thrower', s + 9, 15).e('ghost', s + 5, 11).w(s + 2, 14, 5).d('lamp', s + 6, 15);
  s = b.gap(6); b.e('lift', s + 2.5, 15, { ax: 26, ay: 0, sp: .022 }).e('gold', s + 2.5, 11);
  s = b.flat(9, 16); b.e('heart', s + 5, 15.2).d('candle', s + 2, 16).d('candle', s + 7, 16);
  s = b.flat(32, 17); b.arena = s; b.e('boss', s + 24, 17).d('lamp', s + 2, 17).d('lamp', s + 29, 17).d('lamp', s + 15, 17); b.plat(s + 6, 13, 4).plat(s + 22, 13, 4).block(s + 31, 0, 1, 22); return b;
}
function levelSwamp() {
  const b = new Build('SPOOKY SYRUP SWAMP', 'DO NOT FALL IN. STICKY!', 'swamp', 'swamp'); let s; b.syrup = 312;
  s = b.flat(13, 17); b.w(s + 6, 15, 5).d('grave', s + 2, 17).d('pump', s + 4, 17).d('grave', s + 11, 17);
  s = b.gap(3); b.arc(s, 14, 3);
  s = b.flat(9, 16); b.e('skel', s + 5, 16, { c: 1 }).w(s + 2, 14, 5).d('pump', s + 7, 16);
  s = b.flat(14, 17); b.e('geyser', s + 5, 17, { off: 0 }).e('geyser', s + 10, 17, { off: 60 }).w(s + 1, 16, 3).w(s + 7, 16, 2).d('grave', s + 12, 17);
  s = b.gap(13); b.e('crumb', s + 2, 16).e('crumb', s + 6, 15).e('crumb', s + 10, 14).w(s + 1, 14, 3).w(s + 5, 13, 3).w(s + 9, 12, 3);
  s = b.flat(10, 15); b.e('iron', s + 6, 15).d('pump', s + 1, 15).d('grave', s + 8, 15);
  s = b.gap(3); b.arc(s, 12, 3);
  s = b.flat(8, 13); b.e('thrower', s + 6, 13).plat(s + 2, 10, 3).e('gold', s + 3, 8.6).d('candle', s + 1, 13);
  s = b.gap(4); b.arc(s, 13, 4);
  s = b.flat(12, 16); b.e('bounce', s + 3, 16).plat(s + 5, 9, 5).w(s + 5, 8, 2).e('gold', s + 7.5, 7.6).w(s + 9, 8, 1).e('iron', s + 8, 16).e('heart', s + 10, 15.2);
  s = b.gap(9); b.e('rope', s + 4, 9, { len: 84 }).w(s + 3, 15.5, 3);
  s = b.flat(20, 17); b.e('rooney', s + 3, 17).e('geyser', s + 9, 17, { off: 30 }).w(s + 5, 16, 3).w(s + 11, 15, 5).d('pump', s + 1, 17).d('grave', s + 13, 17).d('candle', s + 16, 17);
  s = b.gap(36); b.e('raft', s + 2, 19, { xe: (s + 36) * 16 - 40 }).w(s + 5, 17, 4).e('bat', s + 11, 16).w(s + 13, 16, 4).e('gold', s + 18, 15).e('bat', s + 22, 15.5).w(s + 23, 17, 4).e('ghost', s + 28, 14).arc(s + 29, 17, 5);
  s = b.flat(10, 17); b.e('cactus', s + 6, 17).arc(s + 4, 15, 5).d('grave', s + 2, 17).d('pump', s + 9, 17);
  s = b.gap(3); b.arc(s, 14, 3);
  s = b.flat(12, 15); b.e('skel', s + 4, 15, { c: 2 }).e('iron', s + 9, 15).w(s + 2, 14, 4).d('grave', s + 7, 15);
  s = b.gap(17); b.e('crumb', s + 2, 14).e('crumb', s + 6, 13).e('crumb', s + 10, 14).e('crumb', s + 14, 14).e('bat', s + 8, 9).w(s + 1, 12, 3).w(s + 5, 11, 3).w(s + 9, 12, 3).w(s + 13, 12, 3);
  s = b.flat(17, 16); b.e('geyser', s + 5, 16, { off: 0 }).e('geyser', s + 9, 16, { off: 60 }).e('geyser', s + 13, 16, { off: 120 }).w(s + 6, 15, 2).w(s + 10, 15, 2).e('syrup', s + 15, 14.6).d('pump', s + 2, 16);
  s = b.gap(6); b.e('lift', s + 2.5, 15, { ax: 26, ay: 0, sp: .02 }).arc(s, 12, 6);
  s = b.flat(12, 14); b.e('skel', s + 5, 14, { c: 0 }).e('thrower', s + 10, 14).w(s + 2, 13, 6).d('candle', s + 1, 14);
  s = b.gap(3); b.arc(s, 13, 3);
  s = b.flat(10, 16); b.e('ghost', s + 7, 12).e('heart', s + 4, 15.2).d('grave', s + 2, 16).d('grave', s + 8, 16);
  s = b.flat(20, 17); b.e('iron', s + 6, 17).w(s + 3, 15, 7).e('gate', s + 15, 17).d('pump', s + 11, 17).d('pump', s + 18, 17); return b;
}
const LEVELS = [level1, level2, levelSwamp, level3];
