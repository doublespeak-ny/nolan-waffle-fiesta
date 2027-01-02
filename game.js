'use strict';
const TS = 16, cv = document.getElementById('c'), g = cv.getContext('2d'), $ = id => document.getElementById(id);
let VW = 400, VH = 224, state = 'boot', tick = 0, L, P, cam = { x: 0, y: 0, shake: 0 }, parts = [], shots = [], floats = [], pops = 0, lvl = 0, run, story = null, boss = null, fade = 0, fadeCb = null, freeze = 0, paused = false, endT = 0, clearT = 0;
const inp = { l: 0, r: 0, jump: 0, note: 0, toss: 0 }, hit = { jump: 0, note: 0, toss: 0, ok: 0 };
const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
let asking = false, titleT = 0, endBoard = false;
let best = 0; try { best = +localStorage.getItem('nolan-best') || 0; } catch (e) { }

/* ---------- screen & input ---------- */
function resize() {
  if (asking) return; // the phone keyboard resizes the page
  const w = innerWidth, h = innerHeight, port = h > w * 1.05; document.body.classList.toggle('port', port);
  let cw = w, ch = h; if (port) { ch = Math.min(h * (touch ? .64 : 1), w * 1.36); VW = 240; VH = Math.round(240 * ch / cw); }
  else { VH = 224; VW = Math.round(224 * w / h); if (VW > 480) { VW = 480; cw = h * 480 / 224; } VW = Math.max(VW, 256); if (VW === 256) ch = cw * 224 / 256; }
  cv.width = VW; cv.height = VH; cv.style.width = Math.floor(cw) + 'px'; cv.style.height = Math.floor(ch) + 'px'; g.imageSmoothingEnabled = false;
}
addEventListener('resize', resize);
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump', KeyX: 'note', KeyJ: 'note', KeyC: 'toss', KeyK: 'toss' };
const press = k => { if (k in hit && !inp[k]) hit[k] = 7; inp[k] = 1; };
addEventListener('keydown', e => {
  if (asking) return;
  if (e.metaKey || e.ctrlKey) return; Snd.init(); if (e.shiftKey && /^Digit[0-6]$/.test(e.code)) { e.preventDefault(); if (!e.repeat) warp(+e.code[5]); return; } const k = KEY[e.code]; if (k || e.code === 'Enter') e.preventDefault(); if (e.repeat) return;
  if (k) press(k); if (e.code === 'Enter' || e.code === 'Space') hit.ok = 2; if (e.code === 'KeyM') mute(); if (e.code === 'KeyP' || e.code === 'Escape') pause();
});
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) inp[k] = 0; });
const pads = ['l', 'r', 'jump', 'note', 'toss'];
function touches(e) {
  if (e.target.closest && e.target.closest('.sys,.form')) return; e.preventDefault(); Snd.init(); const on = {};
  for (const t of e.touches) { let b = null, bd = 1e9; for (const k of pads) { const r = $('b-' + k).getBoundingClientRect(); if (!r.width) continue; const d = Math.hypot(t.clientX - r.left - r.width / 2, t.clientY - r.top - r.height / 2) / r.width; if (d < bd) { bd = d; b = k; } } if (b && bd < .95) on[b] = 1; }
  for (const k of pads) { if (on[k]) press(k); else inp[k] = 0; $('b-' + k).classList.toggle('on', !!on[k]); }
  if (e.type === 'touchstart') hit.ok = 2;
}
for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) document.addEventListener(t, touches, { passive: false });
cv.addEventListener('mousedown', () => { Snd.init(); hit.ok = 2; });
document.addEventListener('contextmenu', e => e.preventDefault());
const mute = () => { Snd.init(); $('mute').textContent = Snd.mute() ? '🔇' : '🔊'; }, pause = () => { if (state === 'play') { paused = !paused; Pad.stop(); Snd.sleep(paused); } };
$('mute').onclick = e => { mute(); e.target.blur(); }; $('pause').onclick = e => { pause(); e.target.blur(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'play') paused = true; Snd.sleep(true); } else if (!paused) Snd.sleep(false); for (const k in inp) inp[k] = 0; });

/* ---------- flow ---------- */
const go = cb => { if (!fadeCb) { fadeCb = cb; fade = 1; } };
function setState(s) { state = s; document.body.classList.toggle('playing', s === 'play'); }
function title() { setState('title'); titleT = 0; Board.load(); Snd.play('title'); parts = []; shots = []; }
function dedication() { Ofrenda.start(); setState('dedicate'); Snd.play('title'); }
function newRun() { run = { waffles: 0, gold: 0, foes: 0, frames: 0, falls: 0 }; lvl = 0; }
function tell(pages, theme, song, cb) { story = { pages, i: 0, t: 0, theme, cb }; setState('story'); if (song !== undefined) Snd.play(song); }
const INTRO = [
  { a: 'town', t: 'Tonight is Día de los Muertos... and it is Nolan\'s 2nd birthday!' },
  { a: 'stack', t: 'The whole town has stacked up ONE THOUSAND WAFFLES for the fiesta. The Golden Guitar will play when the moon is high.' },
  { a: 'steal', who: 'Don Bandito', t: 'Hee hee hee! Waffles AND a golden guitar? Mine, mine, all mine!' },
  { a: 'go', t: 'Nolan grabs his little guitar. Rooney has already run ahead, sniffing out the syrup trail...' },
  { a: 'go', who: 'Nolan', t: 'WAFFLES!!' }];
const MID = [null, [{ a: 'taunt', who: 'Don Bandito', t: 'Still following me, little one? The caverns are full of bats. Big ones!' }, { a: 'go', who: 'Rooney', t: 'WOOF! (She smells syrup down there.)' }],
  [{ a: 'taunt', who: 'Don Bandito', t: 'You rode my mine cart?! Fine. Nobody has EVER crossed the Spooky Syrup Swamp!' }, { a: 'go', who: 'Nolan', t: 'SPOOKY!!' }],
  [{ a: 'taunt', who: 'Don Bandito', t: 'You sailed on my breakfast?! Fine. You will never find me in Lantern City!' }, { a: 'go', who: 'Nolan', t: 'MORE WAFFLES!' }]];
const BOSSIN = [{ a: 'face', who: 'Don Bandito', t: 'So! You climbed all this way for WAFFLES? You must beat me first!' }, { a: 'face', who: 'Nolan', t: 'MY waffles!' }];
const OUTRO = [{ a: 'sorry', who: 'Don Bandito', t: 'Sniff... I only took them because nobody ever invites me to parties.' }, { a: 'sorry', who: 'Nolan', t: 'You come! Party! Waffles!' }, { a: 'sorry', who: 'Don Bandito', t: 'Truly? Then take the Golden Guitar, amigo. Let us make some NOISE!' }];
function startLevel(n) {
  lvl = n; L = LEVELS[n](); L.w = L.cols.length; L.px = L.w * TS; L.golds = 0; boss = null; parts = []; shots = []; floats = []; L.t = 0; L.lock = 0;
  L.ents.forEach((e, i) => { Object.assign(e, { x0: e.x, y0: e.y, i, f: -1, ph: hash(i, n) * 6.28, cd: 60, dx: 0, dy: 0, n: 0, vx: 0, vy: 0, hp: e.t === 'ghost' || e.t === 'iron' ? 2 : 1 }); if (e.t === 'boss') { boss = e; Object.assign(e, { hp: 12, max: 12, st: 'wait', n: 0, vx: 0, vy: 0, inv: 0 }); } });
  P = { x: 40, y: 17 * TS - (n === 1 ? TS : 0), vx: 0, vy: 0, w: 5, h: 26, f: 1, hp: 4, inv: 0, coy: 0, cd: 0, boost: 0, an: 0, act: 0, actT: 0, rope: null, cart: 0, roo: 0, hist: [], g: 1 };
  P.safe = { x: P.x, y: P.y }; P.cp = { x: P.x, y: P.y, cart: 0 }; cam.x = 0; cam.y = L.H * TS - VH; setState('play'); Snd.play(L.song);
}
// Testing shortcut: Shift+1-4 = stage, Shift+5 = boss, Shift+6 = ending, Shift+0 = dedication. Skipped runs never save a best score.
function warp(n) {
  closeForm(); if (paused) { paused = false; Snd.sleep(false); } fade = 0; fadeCb = null; freeze = 0; for (const k in hit) hit[k] = 0; newRun(); run.test = 1; run.waffles = n > 4 ? 20 : 0; if (n === 6) return ending(); if (n === 0) return dedication();
  startLevel(Math.min(n, 4) - 1); if (n === 5) { P.x = L.arena * TS + 24; P.y = 17 * TS; P.safe = { x: P.x, y: P.y }; P.cp = { x: P.x, y: P.y, cart: 0 }; P.roo = 1; cam.x = clamp(P.x - VW / 2, 0, L.px - VW); }
}
const score = () => run.waffles * 10 + run.gold * 500 + run.foes * 50;

/* ---------- world ---------- */
const tile = (c, r) => c < 0 || c >= L.w ? 1 : r < 0 || r >= L.H ? 0 : L.cols[c][r];
const solid = (x, y) => tile(Math.floor(x / TS), Math.floor(y / TS)) === 1;
function move(o, w, h) {
  let bx = 0; o.x += o.vx; const s = Math.sign(o.vx);
  if (s) { const ex = o.x + s * w; for (let y = o.y - h; y < o.y; y += 8) if (solid(ex, y) || solid(ex, o.y - 1)) { const c = Math.floor(ex / TS); o.x = s > 0 ? c * TS - w - .01 : (c + 1) * TS + w + .01; bx = s; break; } }
  const py = o.y; o.y += o.vy; o.g = 0;
  if (o.vy >= 0) { for (const x of [o.x - w + .5, o.x, o.x + w - .5]) { const r = Math.floor(o.y / TS), t = tile(Math.floor(x / TS), r); if ((t === 1 || (t === 2 && py <= r * TS + 1)) && py <= r * TS + 9) { o.y = r * TS; o.vy = 0; o.g = 1; } } }
  else for (const x of [o.x - w + 1, o.x + w - 1]) if (solid(x, o.y - h)) { o.y = (Math.floor((o.y - h) / TS) + 1) * TS + h; o.vy = 0; }
  return bx;
}
function petals(x, y, n, sp = 2, cols = A.petal) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, sp); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .6, c: cols[i % cols.length], life: rnd(24, 50), s: i % 3 ? 2 : 3, gr: .05 }); } }
const say = (s, x, y, c = '#ffe070') => floats.push({ s, x, y, c, t: 50 });
function hurt(n = 1, dir = 0) {
  if (P.inv || P.boost > 0 && n < 2) return false; P.hp -= 1; P.inv = 100; cam.shake = 8; Snd.sfx('hurt'); Pad.feel('hurt'); petals(P.x, P.y - 14, 8, 2, ['#ff7a5c', '#fff']);
  if (!P.cart && !P.rope && dir && !L.ents.some(e => e.t === 'raft' && e.n && e.x < e.xe && Math.abs(P.x - e.x) < 60)) { P.vx = dir * 2.4; P.vy = -3; } if (P.hp <= 0) respawn(); return true;
}
function respawn() {
  P.hp = 4; run.falls++; say('TRY AGAIN!', P.cp.x, P.cp.y - 44); Object.assign(P, { x: P.cp.x, y: P.cp.y, vx: 0, vy: 0, cart: 0, rope: null, inv: 120 }); P.safe = { x: P.x, y: P.y }; P.hist = [];
  if (boss && L.lock) { P.x = L.arena * TS + 90; P.y = 17 * TS; P.safe = { x: P.x, y: P.y }; boss.hp = Math.min(boss.max, boss.hp + 2); }
  for (const e of L.ents) if (e.t === 'cart') e.used = 0;
  resetRides();
}
function resetRides() { P.lift = null; for (const e of L.ents) if (e.t === 'raft' || e.t === 'crumb') { e.x = e.x0; e.y = e.y0; e.dx = 0; e.n = 0; e.vy = 0; } }
function fell() {
  P.hp--; P.inv = 110; Snd.sfx('hurt'); Pad.feel('hurt'); cam.shake = 6; if (P.hp <= 0) return respawn();
  Object.assign(P, { x: P.safe.x, y: P.safe.y, vx: 0, vy: 0, rope: null }); P.hist = []; resetRides();
}
function defeat(e) { e.dead = 1; run.foes++; run.waffles++; Snd.sfx('pop'); Pad.feel('pop'); petals(e.x, e.y - 18, 20, 3, [...A.petal, '#fffdf0', '#e6dcd8']); say('+50', e.x, e.y - 34); parts.push({ img: A.waffle[0], x: e.x, y: e.y - 20, vx: 0, vy: -2.2, life: 26, gr: .06 }); freeze = 3; }
function dmg(e, n) {
  if (e.t === 'boss') { if (e.inv || e.st === 'wait' || e.st === 'dead') return; e.hp -= e.st === 'tired' ? n + 1 : n; e.inv = 34; Snd.sfx('boss'); Pad.feel('boss'); cam.shake = 5; petals(e.x, e.y - 30, 12, 3); if (e.hp <= 0) { e.st = 'dead'; e.n = 0; e.hp = 0; Snd.play(''); Snd.sfx('win'); Pad.feel('win'); shots = []; } return; }
  e.hp -= n; e.fl = 6; if (e.hp <= 0) defeat(e); else Snd.sfx('boss');
}
function player() {
  const p = P; if (p.inv) p.inv--; if (p.cd) p.cd--; if (p.boost) p.boost--; if (p.actT) p.actT--; p.sq = (p.sq || 0) * .8;
  const dir = inp.r - inp.l; if (dir) p.f = dir;
  if (p.rope) {
    const r = p.rope, a = r.a; p.x = r.ex; p.y = r.ey + 36; p.vx = 0; p.g = 0; if (hit.jump) { hit.jump = 0; p.rope = null; p.ropeCd = 26; p.vy = -4.8; p.vx = clamp(r.av * r.len * 1.1, -2.6, 2.6) + dir * .5; p.jumped = 0; p.air = 1; Snd.sfx('jump'); Pad.feel('jump'); }
  } else {
    const max = p.cart ? 2.7 : p.boost ? 2.75 : 1.95;
    if (p.cart) { p.vx = max; p.f = 1; } else if (dir) p.vx += clamp(dir * max - p.vx, -.2, .2); else p.vx *= p.g ? .78 : .93; if (Math.abs(p.vx) < .05) p.vx = 0;
    if (p.g) p.coy = 7; else if (p.coy) p.coy--;
    if (hit.jump && p.coy) { hit.jump = 0; p.coy = 0; p.vy = -5.9; p.jumped = 1; p.lift = null; p.sq = -.22; Snd.sfx('jump'); Pad.feel('jump'); for (let i = 0; i < 4; i++) parts.push({ x: p.x + rnd(-5, 5), y: p.y, vx: rnd(-1, 1), vy: -rnd(0, .5), c: '#ffe8c8', life: 14, s: 2, gr: 0 }); }
    if (p.jumped && !inp.jump && p.vy < -2.4) p.vy = -2.4; p.vy = Math.min(p.vy + .28, 6.2); if (p.vy > 0) p.jumped = 0;
    const was = p.g, vy = p.vy, py = p.y; if (p.lift) { p.x += p.lift.dx; if (!solid(p.x, p.y - 10)) p.y = p.lift.y; }
    const blocked = move(p, p.w, p.h); if (blocked) { if (p.cart && p.y < L.H * TS - 8 && !solid(p.x + 10, p.y - 18)) { p.y -= 18; p.x += 3; } else p.vx = 0; }
    p.lift = null; if (p.vy >= 0) for (const e of L.ents) if ((e.t === 'lift' || e.t === 'raft' || e.t === 'crumb' && e.n < 46) && Math.abs(p.x - e.x) < (e.t === 'raft' ? 38 : 29) && py <= e.y - Math.min(e.dy, 0) + 4 && p.y >= e.y - 3) { p.lift = e; p.y = e.y; p.vy = 0; p.g = 1; break; }
    if (p.g && p.cart && tick % 7 === 0) Pad.feel('roll'); if (p.lift && p.lift.t === 'raft' && p.lift.dx && tick % 46 === 0) Pad.feel('river');
    if (p.g && !was && vy > 3) { p.sq = .2; Pad.feel('land'); for (let i = 0; i < 5; i++) parts.push({ x: p.x + rnd(-7, 7), y: p.y, vx: rnd(-1, 1), vy: -rnd(0, .6), c: '#ffe8c8', life: 14, s: 2, gr: 0 }); }
    if (p.g && !p.lift) { let ok = 1; for (let k = p.cart ? 0 : -1; k < (p.cart ? 7 : 2); k++) { let any = 0; for (let r = -1; r < 2; r++) if (tile(Math.floor(p.x / TS) + k, Math.floor(p.y / TS) + r)) any = 1; if (!any) ok = 0; } if (ok && !L.ents.some(e => (e.t === 'cactus' || e.t === 'geyser') && Math.abs(e.x - p.x) < 28)) p.safe = { x: p.x, y: p.y }; }
  }
  if (L.lock) p.x = Math.max(p.x, L.arena * TS + 12); p.x = clamp(p.x, 8, L.px - 8);
  if (hit.note && !p.cd) { hit.note = 0; p.cd = 20; p.act = 'strum'; p.actT = 18; Snd.sfx('note'); Pad.feel('strum'); for (let i = 0; i < 2; i++) shots.push({ k: 'note', x: p.x + p.f * 12, y: p.y - 14 - i * 9, vx: p.f * 3.7 + p.vx * .4, vy: 0, life: 32, ph: i * 3, c: Math.floor(Math.random() * 3) }); }
  if (hit.toss && !p.cd) { hit.toss = 0; if (run.waffles > 0) { run.waffles--; p.cd = 15; p.act = 'throw'; p.actT = 14; Snd.sfx('toss'); Pad.feel('toss'); shots.push({ k: 'waffle', x: p.x + p.f * 10, y: p.y - 22, vx: p.f * 4.6 + p.vx * .4, vy: -1.5, life: 80 }); } else { say('NO WAFFLES!', p.x, p.y - 44, '#ff94b8'); p.cd = 20; } }
  if (L.syrup && p.y > L.syrup + 24) { petals(p.x, L.syrup, 26, 3.4, ['#f09028', '#ffc058', '#a85414']); Snd.sfx('bounce'); fell(); Pad.feel('splash'); } else if (p.y > L.H * TS + 30) fell();
  p.an += Math.abs(p.vx) * .105; p.hist.unshift({ x: p.x, y: p.y, g: p.g, f: p.f }); if (p.hist.length > 26) p.hist.pop();
  if (p.boost && tick % 3 === 0) parts.push({ x: p.x - p.f * 6, y: p.y - rnd(4, 26), vx: 0, vy: -.2, c: tick % 2 ? '#ffb030' : '#ffe890', life: 20, s: 2, gr: 0 });
}
function collect(e, k) { e.dead = 1; Snd.sfx(k); Pad.feel(k); petals(e.x, e.y, 5, 1.5, ['#fff6b0', '#ffd23c']); }
function entities() {
  const p = P, px = p.x, py = p.y - 14;
  for (const e of L.ents) {
    if (e.dead) continue; if (e.t !== 'lift' && e.t !== 'rope' && e.t !== 'raft' && e.t !== 'boss' && Math.abs(e.x - px) > VW * .75 + 60) continue; e.ph += .05; if (e.fl) e.fl--;
    const dx = Math.abs(px - e.x), touchE = (w, h, up = 0) => dx < w + 5 && p.y > e.y - h - up && p.y - 26 < e.y - up;
    switch (e.t) {
      case 'waffle': case 'gold': { const d = Math.hypot(px - e.x, py - e.y); if (p.roo && e.t === 'waffle' && d < 58) { e.x += (px - e.x) * .16; e.y += (py - e.y) * .16; } if (d < (e.t === 'gold' ? 24 : 19)) { if (e.t === 'gold') { run.gold++; L.golds++; say('GOLDEN WAFFLE!', e.x, e.y - 14); } else run.waffles++; collect(e, e.t); } break; }
      case 'heart': if (Math.hypot(px - e.x, py - e.y) < 20) { p.hp = Math.min(4, p.hp + 1); collect(e, 'heart'); } break;
      case 'syrup': if (Math.hypot(px - e.x, py - e.y) < 22) { p.boost = 420; say('SYRUP POWER!', e.x, e.y - 20); collect(e, 'syrup'); } break;
      case 'rooney': if (dx < 20 && Math.abs(p.y - e.y) < 40) { e.dead = 1; p.roo = 1; p.hp = 4; p.cp = { x: e.x, y: e.y }; say('ROONEY! CHECKPOINT!', e.x, e.y - 44); Snd.sfx('bark'); Pad.feel('bark'); petals(e.x, e.y - 14, 16, 2.4); } break;
      case 'bounce': if (e.sq) e.sq--; if (p.vy > 0 && dx < 22 && p.y > e.y - 19 && p.y < e.y + 4 && !p.rope) { p.vy = -8.7; p.jumped = 0; p.g = 0; p.coy = 0; e.sq = 10; p.sq = -.3; Snd.sfx('bounce'); Pad.feel('bounce'); petals(e.x, e.y - 18, 8); } break;
      case 'cactus': if (touchE(5, 13)) hurt(1, Math.sign(px - e.x) || -1); break;
      case 'lift': { const ox = e.x, oy = e.y, a = L.t * e.sp; e.x = e.x0 + Math.sin(a) * e.ax; e.y = e.y0 + Math.sin(a) * e.ay; e.dx = e.x - ox; e.dy = e.y - oy; break; }
      case 'crumb': if (p.lift === e || e.n) { e.n++; if (e.n === 20) { Snd.sfx('tick'); if (p.lift === e) Pad.feel('crack'); } if (e.n === 46) { Snd.sfx('toss'); petals(e.x, e.y + 6, 12, 2, ['#e8a43c', '#ffd88a', '#a85c14']); if (p.lift === e) p.lift = null; } if (e.n > 46) { e.vy += .25; e.y += e.vy; } if (e.n > 190) { e.n = 0; e.vy = 0; e.y = e.y0; } } break;
      case 'raft': if (p.lift === e && !e.n) { e.n = 1; say('ALL ABOARD THE WAFFLE RAFT!', p.x, p.y - 48); Snd.sfx('win'); } e.dx = 0; if (e.n && e.x < e.xe) { e.dx = .95; e.x += e.dx; if (tick % 5 === 0) parts.push({ x: e.x - 34, y: e.y + 8, vx: -.6, vy: -rnd(.3, 1), c: '#ffc058', life: 22, s: 2, gr: .05 }); } break;
      case 'geyser': { const t = e.k = (L.t + e.off) % 180; if (t === 122 && dx < 160) { Snd.sfx('bounce'); Pad.feel('geyser'); } if (t > 92 && t < 124 && tick % 4 === 0) parts.push({ x: e.x + rnd(-6, 6), y: e.y - 8, vx: 0, vy: -rnd(.6, 1.6), c: '#ffc058', life: 20, s: 2, gr: .04 }); if (t > 124 && t < 172 && dx < 11 && p.y > e.y - 66 && p.y - 26 < e.y) hurt(1, Math.sign(px - e.x) || -1); break; }
      case 'iron': if (e.y >= e.y0) { e.f = px > e.x ? 1 : -1; if (dx < 170 && --e.cd <= 0) { e.cd = 64; e.vy = -4.4; e.vx = e.f * 1.15; e.y -= 1; } } else { e.vy += .24; e.y += e.vy; e.x = clamp(e.x + e.vx, e.x0 - 38, e.x0 + 38); if (e.y >= e.y0) { e.y = e.y0; if (dx < 150) Snd.sfx('tick'); petals(e.x, e.y, 4, 1.2, ['#b8f080', '#ffe8c8']); } } foe(e, 12, 26); break;
      case 'rope': { const a0 = e.a || 0; e.a = Math.sin(L.t * .037) * .92; e.av = e.a - a0; e.ex = e.x + Math.sin(e.a) * e.len; e.ey = e.y + Math.cos(e.a) * e.len; if (p.ropeCd) p.ropeCd--; else if (!p.rope && !p.g) for (const q of [1, .85, .7]) if (Math.hypot(e.x + Math.sin(e.a) * e.len * q - px, e.y + Math.cos(e.a) * e.len * q - (p.y - 28)) < 17) { p.rope = e; Snd.sfx('toss'); Pad.feel('rope'); break; } break; }
      case 'cart': if (!e.used && dx < 16 && Math.abs(p.y - e.y) < 26) { e.used = 1; p.cart = 1; p.cp = { x: e.x - 30, y: e.y }; say('HOLD ON! JUMP THE GAPS!', p.x + 30, p.y - 50); Snd.sfx('win'); Pad.feel('win'); } break;
      case 'cartend': if (p.cart && p.x > e.x) { p.cart = 0; p.vx = 2; p.vy = -3.4; p.cp = { x: e.x + 14, y: e.y }; petals(p.x, p.y - 10, 20, 3); Snd.sfx('pop'); e.show = 1; } break;
      case 'gate': if (p.x > e.x - 4 && Math.abs(p.y - e.y) < 90) { setState('clear'); clearT = 0; Snd.play(''); Snd.sfx('win'); Pad.feel('win'); } break;
      case 'skel': { e.x += e.f * .55; const c = Math.floor((e.x + e.f * 9) / TS), r = Math.floor(e.y / TS); if (!tile(c, r) || tile(c, r - 1) === 1 || L.ents.some(q => q.t === 'cactus' && Math.abs(q.x - e.x - e.f * 12) < 8)) e.f *= -1; foe(e, 8, 30); break; }
      case 'bat': e.x = e.x0 + Math.sin(e.ph * .7) * 34; e.f = Math.cos(e.ph * .7) > 0 ? 1 : -1; e.y = e.y0 + Math.sin(e.ph * 1.6) * 14; foe(e, 9, 14); break;
      case 'ghost': { const d = Math.hypot(px - e.x, py - e.y); if (d < 150) { e.x += clamp((px - e.x) * .02, -.62, .62); e.y += clamp((py + 12 - e.y) * .02, -.45, .45); } else e.y += Math.sin(e.ph) * .3; e.f = px > e.x ? 1 : -1; foe(e, 9, 24); break; }
      case 'thrower': e.f = px > e.x ? 1 : -1; if (dx < 190 && --e.cd <= 0) { e.cd = 115; e.arm = 18; const T = 46; shots.push({ k: 'bone', bad: 1, x: e.x, y: e.y - 30, vx: clamp((px - e.x) / T, -3, 3), vy: -3.1, life: 130 }); Snd.sfx('toss'); } if (e.arm) e.arm--; foe(e, 8, 30); break;
      case 'boss': bossAI(e); break;
    }
  }
  L.ents = L.ents.filter(e => !e.dead);
}
function foe(e, w, h) {
  if (Math.abs(P.x - e.x) > w + 6 || P.y < e.y - h || P.y - 26 > e.y) return;
  if (P.cart || P.boost) return dmg(e, 3);
  if (P.vy > .4 && P.y < e.y - h * .45 && !P.rope) { P.vy = inp.jump ? -5.6 : -4; P.jumped = 0; dmg(e, 2); } else hurt(1, Math.sign(P.x - e.x) || 1);
}
function bossAI(e) {
  const aL = L.arena * TS + 30, aR = (L.arena + 30) * TS - 14, fast = e.hp <= e.max / 2; if (e.inv) e.inv--; e.n++;
  if (e.st === 'wait') { if (P.x > (L.arena + 5) * TS && P.g) { L.lock = 1; P.cp = { x: P.x, y: P.y }; for (const k in inp) inp[k] = 0; P.vx = 0; Snd.sfx('laugh'); tell(BOSSIN, 'city', 'boss', () => { setState('play'); e.st = 'throw'; e.n = 0; }); } return; }
  if (e.st === 'dead') { if (e.n % 9 === 0) petals(e.x + rnd(-18, 18), e.y - rnd(8, 44), 14, 3); if (e.n > 110) { e.dead = 1; go(() => tell(OUTRO, 'city', 'title', () => go(ending))); } return; }
  if (e.st !== 'dash') e.f = P.x > e.x ? 1 : -1;
  if (e.st === 'throw') { const gap = fast ? 26 : 40, k = fast ? 4 : 3; if (e.n % gap === 0 && e.n / gap <= k) { e.arm = 14; Snd.sfx('toss'); const T = 50; shots.push({ k: 'bone', bad: 1, x: e.x + e.f * 14, y: e.y - 40, vx: clamp((P.x - e.x) / T, -4.2, 4.2) + rnd(-.3, .3), vy: -3.2, life: 140 }); } if (e.n > gap * k + 26) { e.st = Math.random() < .5 ? 'tele' : 'hop'; e.n = 0; e.hops = 0; } }
  else if (e.st === 'tele') { if (e.n === 1) { Snd.sfx('laugh'); Pad.feel('laugh'); } e.shk = 1; if (e.n > 34) { e.shk = 0; e.st = 'dash'; e.n = 0; e.f = P.x > e.x ? 1 : -1; } }
  else if (e.st === 'dash') { e.x += e.f * (fast ? 3.6 : 3); if (tick % 4 === 0) parts.push({ x: e.x - e.f * 14, y: e.y, vx: -e.f, vy: -.6, c: '#ffe8c8', life: 18, s: 3, gr: 0 }); if (e.x < aL || e.x > aR) { e.x = clamp(e.x, aL, aR); cam.shake = 8; Snd.sfx('boss'); Pad.feel('boss'); e.st = 'tired'; e.n = 0; } }
  else if (e.st === 'hop') { if (e.y >= e.y0 && e.n > 16) { if (e.hops++ >= 3) { e.st = 'tired'; e.n = 0; } else { e.vy = -5.8; e.vx = clamp((P.x - e.x) / 42, -2.8, 2.8); e.n = 0; e.y -= 1; Snd.sfx('jump'); } } }
  else if (e.st === 'tired') { if (e.n === 1) for (let i = 0; i < 3; i++) L.ents.push({ t: 'waffle', x: clamp(e.x + (i - 1) * 24 - e.f * 40, aL, aR), y: e.y - 14, ph: i, f: 1 }); if (e.n > (fast ? 80 : 115)) { e.st = 'throw'; e.n = 0; } }
  if (e.y < e.y0) { e.x = clamp(e.x + e.vx, aL, aR); e.vy += .28; e.y += e.vy; if (e.y >= e.y0) { e.y = e.y0; e.n = 0; cam.shake = 6; Snd.sfx('boss'); Pad.feel('quake'); petals(e.x, e.y, 10, 2.4, ['#ffe8c8', '#ffb428']); } }
  if (e.arm) e.arm--;
  if (Math.abs(P.x - e.x) < 21 && P.y > e.y - 46 && P.y - 26 < e.y) { if (P.vy > .4 && P.y < e.y - 24) { P.vy = -5.4; P.vx = (Math.sign(P.x - e.x) || 1) * 2; P.jumped = 0; dmg(e, 2); } else if (e.st !== 'tired' && !e.inv) hurt(1, Math.sign(P.x - e.x) || 1); }
}
function projectiles() {
  for (const s of shots) {
    s.life--; s.x += s.vx; if (s.k === 'note') { s.ph += .35; s.y += Math.sin(s.ph) * .9; } else { s.vy += s.k === 'waffle' ? .13 : .13; s.y += s.vy; }
    if (s.k !== 'note' && s.vy > 0 && tile(Math.floor(s.x / TS), Math.floor(s.y / TS)) || solid(s.x, s.y)) { s.life = 0; petals(s.x, s.y, 4, 1.2, s.bad ? ['#fffdf0'] : ['#ffd88a', '#a85c14']); }
    if (s.bad) { if (Math.abs(s.x - P.x) < 11 && s.y > P.y - 30 && s.y < P.y) { if (hurt(1, Math.sign(s.vx))) s.life = 0; } for (const q of shots) if (!q.bad && q.life > 0 && Math.hypot(q.x - s.x, q.y - s.y) < 13) { s.life = 0; q.life = 0; petals(s.x, s.y, 8, 2); } }
    else for (const e of L.ents) if (!e.dead && /skel|bat|ghost|thrower|iron|boss/.test(e.t)) { const b = e.t === 'boss', w = b ? 24 : 13, h = b ? 50 : e.t === 'bat' ? 18 : 34; if (Math.abs(s.x - e.x) < w && s.y > e.y - h - 4 && s.y < e.y + 5) { s.life = 0; dmg(e, s.k === 'waffle' ? 2 : 1); break; } }
  }
  shots = shots.filter(s => s.life > 0);
}
function ptick() { for (const q of parts) { q.x += q.vx; q.y += q.vy; q.vy += q.gr; q.vx *= .98; q.life--; } parts = parts.filter(q => q.life > 0); if (parts.length > 350) parts.splice(0, parts.length - 350); for (const f of floats) { f.y -= .5; f.t--; } floats = floats.filter(f => f.t > 0); }
function step() {
  if (paused) { if (hit.ok) { paused = false; Snd.sleep(false); hit.ok = 0; hit.jump = 0; } return; }
  tick++; if (fadeCb) { fade += 1; if (fade > 22) { const c = fadeCb; fadeCb = null; fade = 22; c(); for (const k in hit) hit[k] = 0; } } else if (fade > 0) fade--;
  const ok = hit.ok && !fadeCb && fade < 8;
  if (state === 'play') { if (freeze) { freeze--; return; } L.t++; run.frames++; player(); entities(); if (state === 'play') projectiles(); ptick(); camera(); }
  else if (state === 'title') { ptick(); if (++titleT % 1800 === 0) Board.load(); if (ok) { Snd.sfx('sel'); Pad.feel('sel'); newRun(); go(dedication); } }
  else if (state === 'dedicate') { Ofrenda.step(); if (ok && Ofrenda.t > 50) go(() => tell(INTRO, 'roof', 'title', () => go(() => startLevel(0)))); }
  else if (state === 'story') { story.t++; const pg = story.pages[story.i]; if (story.t < pg.t.length * 1.4 && story.t % 4 === 0) Snd.sfx('tick'); if (story.t === 1 && pg.who === 'Don Bandito') { Snd.sfx('laugh'); Pad.feel('laugh'); } if (story.t === 1 && pg.who === 'Rooney') { Snd.sfx('bark'); Pad.feel('bark'); } if (ok && story.t > 8) { if (story.t < pg.t.length * 1.4) story.t = 9999; else if (++story.i >= story.pages.length) { story.i--; const c = story.cb; story.cb = () => { }; Snd.sfx('sel'); c(); } else story.t = 0; } }
  else if (state === 'clear') { clearT++; ptick(); P.an += .1; if (clearT % 14 === 0) petals(P.x + rnd(-50, 50), P.y - rnd(20, 80), 10, 2.4); if (ok && clearT > 70) { const n = lvl + 1; go(() => tell(MID[n], LEVELS[n]().theme, 'title', () => go(() => startLevel(n)))); } }
  else if (state === 'end') { endT++; ptick(); if (endT % 34 === 0) { const x = rnd(20, VW - 20), y = rnd(16, VH * .5), c = [A.petal, ['#6cf0e0', '#fff', '#1fa39c'], ['#ff94b8', '#fff', '#e8408c'], ['#a860c0', '#ffe070']][endT / 34 & 3]; petals(x, y, 34, 2.8, c); Pad.feel('firework'); } if (!Board.on) { if (ok && endT > 150) go(title); } else if (endT === 340 && !run.asked) askName(); else if (ok && endT > 150 && !asking) { if (!run.asked) askName(); else if (endBoard) go(title); } }
  for (const k in hit) if (hit[k]) hit[k]--;
}
const speed = () => Math.max(0, 600 - Math.floor(run.frames / 60)) * 5; // 5 points for each second under ten minutes
function askName() { run.asked = asking = true; Board.load(); $('fs').textContent = run.score.toLocaleString('en-US'); $('fb').textContent = run.test ? 'Test run: this score will not be saved' : 'Includes ' + run.bonus.toLocaleString('en-US') + ' speed bonus'; $('fn').value = Board.name(); $('fl').textContent = Pad.used ? 'D-pad: up/down picks a letter, right adds, left deletes. A saves' : 'First name or nickname for the leaderboard'; $('form').hidden = false; if (!touch) $('fn').focus(); }
function closeForm() { if (!asking) return; asking = false; $('form').hidden = true; $('fn').blur(); for (const k in inp) inp[k] = 0; for (const k in hit) hit[k] = 0; setTimeout(resize, 350); }
$('form').addEventListener('submit', e => { e.preventDefault(); const n = Board.clean($('fn').value); if (!n) { $('fn').value = ''; $('fn').focus(); return; } Snd.init(); Snd.sfx('gold'); Board.submit(n, run.score, run.test); closeForm(); endBoard = true; });
$('skip').onclick = () => { Board.mine = null; closeForm(); endBoard = true; };
function drawBoard(y) {
  const rh = VH > 240 ? 12 : 10, w = Math.min(216, VW - 24), x = Math.round((VW - w) / 2), R = Board.rows, my = R.findIndex(r => r.id === Board.mine), extra = my > 9, h = 32 + rh * (extra ? 11 : 10); box(x, y, w, h);
  text(g, 'WAFFLE CHAMPIONS', VW / 2, y + 10, '#fff6b0,#ffb428,#ff7a30', 1, 1); if (Board.note) text(g, Board.note, VW / 2, y + h + 8, '#ff94b8', 1, 1);
  const row = (i, k) => { const r = R[i], yy = y + 24 + k * rh, me = i === my, c = me ? (tick & 8 ? '#ffffff' : '#6cf0e0') : ['#ffe070', '#dce4f4', '#f0a868'][i] || '#c8b0f0'; text(g, i + 1, x + 32, yy, c, 1, 2); text(g, r ? r.name : '---', x + 44, yy, r ? c : '#5c3a80'); if (r) text(g, r.score, x + w - 16, yy, c, 1, 2); };
  for (let i = 0; i < 10; i++) row(i, i); if (extra) row(my, 10);
}
function ending() { setState('end'); endT = 0; endBoard = false; Board.mine = null; Board.note = ''; parts = []; Snd.play('party'); run.bonus = speed(); run.score = score() + run.bonus; run.best = !run.test && run.score > best; if (run.best) { best = run.score; try { localStorage.setItem('nolan-best', best); } catch (e) { } } }
function camera() {
  const look = P.cart ? VW * .22 : P.f * 22; cam.lx = (cam.lx || 0) + (look - (cam.lx || 0)) * .04; let tx = P.x - VW / 2 + cam.lx; const min = L.lock ? Math.max(0, Math.min(L.arena * TS, L.px - TS - VW)) : 0;
  cam.x += (clamp(tx, min, Math.max(min, L.px - VW)) - cam.x) * .16; const ty = clamp(P.y - VH * (VH > 240 ? .62 : .6), 0, L.H * TS - VH); cam.y += (ty - cam.y) * (P.vy > 4 ? .2 : .08); if (cam.shake) cam.shake--;
}

/* ---------- drawing ---------- */
const img = (c, x, y) => g.drawImage(c, Math.round(x), Math.round(y));
const spDraw = (s, x, y, f = 1, foot = 2, fl) => { const c = f > 0 ? s.r : s.l; img(fl ? whiteOf(c) : c, x - s.w / 2, y - s.h + foot); };
function backdrop(th, cx, cy) {
  const b = A.bg[th]; g.drawImage(b.sky, 0, 0, 480, 330, 0, 0, Math.max(480, VW), Math.max(330, VH));
  const lay = (c, f, y) => { let x = -Math.floor((cx * f) % 512); for (; x < VW; x += 512) g.drawImage(c, x, Math.round(y)); };
  for (const [c, f] of b.layers) { const y = VH - c.height + cy * f * .5 + (th === 'city' && c.height > 200 ? -10 - (VH > 240 ? 20 : 0) + Math.sin(tick * .012 + f * 9) * 4 : 0); lay(c, f, y); if (y + c.height < VH) { g.fillStyle = '#1c0f2a'; g.fillRect(0, y + c.height, VW, VH); } }
  if (b.top) for (const [c, f] of b.top) lay(c, f, -12 - cy * f * .3);
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const x = ((hash(i, 40) * 700 - cx * .4 + Math.sin(tick * .008 + i) * 20) % 520 + 520) % 520 - 20, y = VH * (.15 + hash(i, 41) * .7) + Math.sin(tick * .015 + i * 2) * 9; g.globalAlpha = .35 + Math.sin(tick * .04 + i) * .25; img(A.sglow, x, y); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function picado(cx, y, f) { for (let k = Math.floor(cx * f / 170) - 1; k * 170 < cx * f + VW + 170; k++) { const x0 = k * 170 - cx * f; g.fillStyle = '#1c0f2a'; for (let q = 0; q < 170; q += 2) g.fillRect(Math.round(x0 + q), Math.round(y + Math.sin(q / 170 * Math.PI) * 20), 2, 1); for (let i = 0; i < 11; i++) { const q = 3 + i * 15; img(A.flag[(i + k * 3 + 500) % 5], x0 + q + Math.sin(tick * .05 + i) * .8, y + Math.sin((q + 7) / 170 * Math.PI) * 20 + 1); } } }
function deco(d) {
  const f = tick >> 3 & 1; if (d.k === 'lamp') { g.fillStyle = '#1c0f2a'; g.fillRect(d.x - 2, d.y - 52, 4, 52); g.fillStyle = '#5c3a70'; g.fillRect(d.x - 1, d.y - 52, 1, 52); g.fillStyle = '#1c0f2a'; g.fillRect(d.x - 1, d.y - 54, 13, 3); const c = A.lantern[(d.c !== undefined ? d.c : Math.floor(d.x / 16)) % 3]; img(c, d.x + 2, d.y - 52 + Math.sin(tick * .04 + d.x)); glows.push([A.gglow, d.x + 11, d.y - 41]); }
  else if (d.k === 'candle') { img(A.candle[f], d.x - 12, d.y - 18); img(A.candle[1 - f], d.x + 2, d.y - 18); img(A.candle[f], d.x - 5, d.y - 14); glows.push([A.gglow, d.x, d.y - 16]); }
  else if (d.k === 'grave') img(A.grave, d.x - 13, d.y - 28); else if (d.k === 'pump') { img(A.pump, d.x - 12, d.y - 21); glows.push([A.gglow, d.x, d.y - 10]); }
  else { img(A.mari[0], d.x - 20, d.y - 13); img(A.pink, d.x + 8, d.y - 11); img(A.mari[1], d.x - 10, d.y - 18); }
}
let glows = [];
function drawEnt(e) {
  const f = tick >> 3; switch (e.t) {
    case 'waffle': img(A.waffle[(f + e.i) & 3], e.x - 8, e.y - 8 + Math.sin(tick * .07 + e.x) * 1.5); break;
    case 'gold': img(A.gold[f & 3], e.x - 11, e.y - 11 + Math.sin(tick * .06) * 2); glows.push([A.gglow, e.x, e.y]); break;
    case 'heart': img(A.heart, e.x - 7, e.y - 7 + Math.sin(tick * .08) * 2); glows.push([A.pglow, e.x, e.y]); break; case 'syrup': img(A.syrup, e.x - 8, e.y - 11 + Math.sin(tick * .08) * 2); glows.push([A.gglow, e.x, e.y]); break;
    case 'rooney': spDraw(A.rooney.sit[f & 3], e.x, e.y, P.x > e.x ? 1 : -1); break; case 'bounce': img(A.bounce[e.sq > 4 ? 1 : 0], e.x - 20, e.y - 25); break; case 'cactus': img(A.cactus, e.x - 9, e.y - 19); break;
    case 'crumb': if (e.n < 180) img(A.crumb, e.x - 25 + (e.n > 8 && e.n < 46 ? (tick & 2) - 1 : 0), e.y - 1); break; case 'raft': img(A.raft, e.x - 35, e.y - 1 + (e.n ? Math.sin(tick * .1) : 0)); break;
    case 'iron': spDraw(A.iron[e.y < e.y0 || e.cd < 14 ? 1 : 0], e.x, e.y, e.f, 1, e.fl); break;
    case 'geyser': { const t = e.k || 0; if (t > 120 && t < 176) { const h = Math.min(1, (t - 120) / 7, (176 - t) / 8) * 64; for (let q = 0; q < h; q += 2) { const w = 9 + Math.sin(q * .3 + tick * .5) * 2 + (q > h - 12 ? 5 : 0), x = Math.round(e.x - w / 2), y = Math.round(e.y - 8 - q); g.fillStyle = '#a85414'; g.fillRect(x - 1, y, w + 2, 2); g.fillStyle = '#f09028'; g.fillRect(x, y, w, 2); g.fillStyle = '#ffd880'; g.fillRect(x + 2, y, 2, 2); } glows.push([A.gglow, e.x, e.y - 34]); } img(A.vent, e.x - 15, e.y - 11); break; }
    case 'rail': img(A.rail, e.x - 8, e.y - 1); break; case 'lift': img(A.lift, e.x - 26, e.y - 3); glows.push([A.gglow, e.x, e.y + 12]); break;
    case 'rope': for (let q = 0; q < e.len; q += 1) { const t = q / e.len, a = (e.a || 0) * (1 - (1 - t) * .12); g.fillStyle = q % 6 < 3 ? '#f2b254' : '#a85c14'; g.fillRect(Math.round(e.x + Math.sin(a) * q) - 1, Math.round(e.y + Math.cos(a) * q), 3, 1); } g.drawImage(A.lantern[0], Math.round(e.x - 18), Math.round(e.y - 42), 36, 48); img(A.mari[0], (e.ex || e.x) - 8, (e.ey || e.y + e.len) - 4); glows.push([A.gglow, e.x, e.y - 20]); break;
    case 'cart': if (!e.used) img(A.cart, e.x - 20, e.y - 24); break; case 'cartend': if (e.show) img(A.cart, e.x - 20, e.y - 24); break; case 'gate': glows.push([A.gglow, e.x, e.y - 34], [A.pglow, e.x, e.y - 34]); img(A.gate, e.x - 33, e.y - 71); break;
    case 'skel': spDraw(A.skel[e.c || 0][Math.floor(tick / 7) % 6], e.x, e.y, e.f, 2, e.fl); break; case 'bat': spDraw(A.bat[f & 3], e.x, e.y, e.f, 4, e.fl); break; case 'ghost': g.globalAlpha = .82; spDraw(A.ghost[f & 3], e.x, e.y + Math.sin(e.ph) * 2, e.f, 4, e.fl); g.globalAlpha = 1; glows.push([A.tglow, e.x, e.y - 14]); break;
    case 'thrower': spDraw(A.thrower[e.arm || e.cd < 16 ? 1 : 0], e.x, e.y, e.f, 2, e.fl); break;
    case 'boss': { const B = A.boss, s = e.st === 'tired' || e.st === 'dead' ? B.dizzy[f & 1] : e.arm ? B.throw[0] : e.st === 'dash' ? B.run[Math.floor(tick / 4) % 6] : e.y < e.y0 ? B.throw[0] : B.idle[f >> 1 & 1]; spDraw(s, e.x + (e.shk ? (tick & 2) - 1 : 0), e.y, e.f, 2, e.inv > 26 || (e.st === 'dead' && tick & 4)); if (e.st === 'tired') for (let i = 0; i < 3; i++) img(A.note[i], e.x - 6 + Math.cos(tick * .1 + i * 2.1) * 22, e.y - 62 + Math.sin(tick * .1 + i * 2.1) * 5); break; }
  }
}
function drawTiles() {
  const c0 = Math.floor(cam.x / TS), c1 = Math.ceil((cam.x + VW) / TS), r0 = Math.max(0, Math.floor(cam.y / TS)), r1 = Math.min(L.H - 1, Math.ceil((cam.y + VH) / TS)), sets = A.tiles[L.theme];
  for (let c = c0; c <= c1; c++) if (c >= 0 && c < L.w) for (let r = r0; r <= r1; r++) {
    const t = L.cols[c][r]; if (!t) continue; const x = c * TS - camx, y = r * TS - camy, v = hash(c, r);
    if (t === 2) { const a = tile(c - 1, r) === 2, b = tile(c + 1, r) === 2; let s = c; while (tile(s - 1, r) === 2) s--; const set = L.theme === 'cave' || L.theme === 'swamp' ? A.plank : A.awn[s % 3]; g.drawImage(set[a ? b ? 1 : 2 : 0], x, y); continue; }
    const S = sets[(L.seg[c] || 0) % sets.length]; g.drawImage(!r || tile(c, r - 1) !== 1 ? S.top[v > .6 ? 1 : 0] : S.mid[v > .82 ? 3 : v > .7 ? 2 : v > .5 ? 1 : 0], x, y);
    if (tile(c - 1, r) !== 1 || L.seg[c - 1] !== L.seg[c]) { g.fillStyle = tile(c - 1, r) !== 1 ? '#1c0f2a' : S.edge[0]; g.fillRect(x, y, 1, TS); if (r && tile(c, r - 1) === 1) { g.fillStyle = S.edge[2]; g.fillRect(x + 1, y, 1, TS); } } if (tile(c + 1, r) !== 1 || L.seg[c + 1] !== L.seg[c]) { g.fillStyle = S.edge[0]; g.fillRect(x + 13, y + (tile(c, r - 1) === 1 ? 0 : 8), 2, TS); g.fillStyle = '#1c0f2a'; g.fillRect(x + 15, y, 1, TS); }
  }
}
let camx = 0, camy = 0;
function drawPlayer() {
  const p = P, N = A.nolan; if (p.roo && p.hist.length > 20) { const h = p.hist[20], mv = Math.abs(p.hist[14].x - h.x) > 1; spDraw(mv || !h.g ? A.rooney.run[Math.floor(tick / 5) % 6] : A.rooney.idle[tick >> 3 & 3], h.x - h.f * 14, h.y, h.f); }
  if (p.inv && tick & 2 && state === 'play') return; let s; const c = (a, i) => a[Math.floor(i) % a.length];
  if (state === 'clear') s = c(N.strum, tick / 8); else if (p.rope) s = N.swing[0]; else if (p.cart) s = N.cart[0]; else if (p.inv > 80) s = N.hurt[0]; else if (p.actT) s = p.act === 'strum' ? c(N.strum, p.actT / 5) : N.throw[0]; else if (!p.g && !p.coy) s = p.vy < 0 ? N.jump[0] : N.fall[0]; else if (Math.abs(p.vx) > .3) s = c(N.run, p.an * 2); else s = tick % 170 < 7 ? N.blink[0] : c(N.idle, tick / 14);
  const q = p.sq || 0, w = s.w * (1 + q), h = s.h * (1 - q), y = p.y + 1 - (p.cart ? 9 : 0); if (p.boost && tick % 90 < 200) glows.push([A.gglow, p.x, p.y - 14]);
  g.drawImage(p.f > 0 ? s.r : s.l, Math.round(p.x - w / 2), Math.round(y - h), Math.round(w), Math.round(h)); if (p.cart) img(A.cart, p.x - 20, p.y - 24);
}
function drawParts() { for (const q of parts) if (q.img) img(q.img, q.x - 8, q.y - 8); else { g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y), q.life < 9 ? 1 : q.s, q.life < 9 ? 1 : q.s); } }
function drawWorld() {
  const sx = cam.shake ? rnd(-2, 2) : 0; camx = Math.round(cam.x + sx); camy = Math.round(cam.y + (cam.shake ? rnd(-1.5, 1.5) : 0)); backdrop(L.theme, cam.x, L.H * TS - VH - cam.y); if (L.theme === 'roof' || L.theme === 'city') picado(cam.x, 34 - camy * .25 + 22, .7);
  if (L.syrup) { const y0 = L.syrup - camy; for (let x = 0; x < VW; x += 2) { const y = Math.round(y0 + Math.sin((x + camx) * .06 + tick * .05) * 2); g.fillStyle = '#ffd070'; g.fillRect(x, y, 2, 2); g.fillStyle = '#e08424'; g.fillRect(x, y + 2, 2, 9); g.fillStyle = '#a04c14'; g.fillRect(x, y + 11, 2, VH); } }
  drawTiles(); g.save(); g.translate(-camx, -camy); glows = []; const vis = e => e.x > cam.x - 70 && e.x < cam.x + VW + 70; for (const d of L.deco) if (vis(d)) deco(d); for (const e of L.ents) if (vis(e)) drawEnt(e);
  drawPlayer(); for (const s of shots) if (s.k === 'note') { img(A.note[s.c], s.x - 6, s.y - 7); glows.push([A.sglow, s.x, s.y]); } else img(s.k === 'waffle' ? A.waffle[(tick >> 2) & 3] : A.bone[(tick >> 2) & 3], s.x - 7, s.y - 7);
  drawParts(); g.globalCompositeOperation = 'lighter'; for (const [c, x, y] of glows) { g.globalAlpha = .8 + Math.sin(tick * .09 + x) * .12; img(c, x - c.width / 2, y - c.height / 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (const f of floats) { const w = f.s.length * 3; text(g, f.s, clamp(f.x, camx + w + 4, camx + VW - w - 4), f.y, f.c, 1, 1); } g.restore();
}
function hud() {
  for (let i = 0; i < 4; i++) img(i < P.hp ? A.heart : A.heart0, 7 + i * 16, 7 + (P.hp === 1 && !i ? Math.sin(tick * .2) : 0)); img(A.waffle[0], 6, 23); text(g, '×'.replace('×', 'X') + run.waffles, 24, 28, '#ffffff,#ffe070');
  for (let i = 0; i < 3; i++) { g.globalAlpha = i < L.golds ? 1 : .25; g.drawImage(A.gold[0], 80 + i * 16, 6, 16, 16); } g.globalAlpha = 1;
  if (P.boost) { g.fillStyle = '#1c0f2a'; g.fillRect(6, 42, 62, 6); g.fillStyle = '#ffb030'; g.fillRect(7, 43, P.boost / 7, 4); }
  if (L.t < 170) { const y = VH * .3, a = Math.min(1, L.t / 14, (170 - L.t) / 14), o = (1 - a) * VW; text(g, 'STAGE ' + (lvl + 1), VW / 2 - o, y - 16, '#6cf0e0', 1, 1); text(g, L.name, VW / 2 + o, y, '#fff6b0,#ffb428,#ff7a30', 2, 1); text(g, L.sub, VW / 2 - o, y + 24, '#ffffff', 1, 1); }
  else if (lvl === 0 && L.t < 620) { const a = Pad.used ? ['A: JUMP   X: MUSIC NOTES', 'Y: TOSS WAFFLE   START: PAUSE'] : touch ? ['GRAB WAFFLES! BOP, STRUM OR', 'TOSS AT SPOOKY SKELETONS'] : ['ARROWS: MOVE   SPACE: JUMP', 'X: MUSIC NOTES   C: TOSS WAFFLE']; a.forEach((s, i) => text(g, s, VW / 2, 58 + i * 12, '#ffffff', 1, 1)); }
  if (boss && L.lock && !boss.dead) { const w = Math.min(160, VW - 90), x = VW - w - 10, y = document.body.classList.contains('port') || touch ? 42 : 30; text(g, 'DON BANDITO', x, y, '#ff94b8'); g.fillStyle = '#1c0f2a'; g.fillRect(x - 1, y + 10, w + 2, 8); g.fillStyle = '#e8408c'; g.fillRect(x, y + 11, w * boss.hp / boss.max, 6); g.fillStyle = '#ff94b8'; g.fillRect(x, y + 11, w * boss.hp / boss.max, 2); }
}
function strip(th, y, cx = 0) { const S = A.tiles[th][0]; for (let x = -(Math.floor(cx) % 16); x < VW; x += 16) { img(S.top[0], x, y); for (let q = y + 16, k = 0; q < VH; q += 16, k++) img(S.mid[hash(Math.floor((x + cx) / 16), k) > .8 ? 2 : 0], x, q); } }
const box = (x, y, w, h) => { g.fillStyle = '#1c0f2a'; g.fillRect(x, y, w, h); g.fillStyle = '#f7b52c'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#8e1860'; g.fillRect(x + 3, y + 3, w - 6, h - 6); g.fillStyle = '#28103c'; g.fillRect(x + 4, y + 4, w - 8, h - 8); for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) img(A.mari[0], a - 8, b - 8); };
function credit(gy) { // who wrote the music
  g.fillStyle = '#1c0f2a'; g.fillRect(0, gy + 20, VW, 31); g.fillStyle = '#f7b52c'; g.fillRect(0, gy + 21, VW, 1); g.fillRect(0, gy + 49, VW, 1);
  const a = 'Original game score by', b = 'Zach TK Zanghi // TK The Architect'; textMix(g, a, VW / 2, gy + 26, '#ffffff', 1, 1); textMix(g, b, VW / 2, gy + 38, '#c8fff4,#6cf0e0', 1, 1);
}
function drawTitle() {
  const cx = tick * 1.2, gy = VH - 64; backdrop('roof', cx, 0); picado(cx, -7, .7); strip('roof', gy, cx); const m = VW / 2, f = c => c[Math.floor(tick / 5) % c.length];
  for (let k = Math.floor(cx / 230); k * 230 < cx + VW + 60; k++) { glows = []; deco({ k: 'lamp', c: k + 3, x: k * 230 + 90 - cx, y: gy }); g.globalCompositeOperation = 'lighter'; for (const [c, x, y] of glows) img(c, x - 40, y - 40); g.globalCompositeOperation = 'source-over'; }
  spDraw(A.boss.run[Math.floor(tick / 5) % 6], m + 78, gy, 1); img(A.wbig, m + 106, gy - 62 + Math.sin(tick * .1) * 3); spDraw(f(A.rooney.run), m - 2, gy, 1); spDraw(f(A.nolan.run), m - 56, gy, 1); for (let i = 0; i < 3; i++) img(A.waffle[(tick >> 3) + i & 3], m + 28 + i * 9, gy - 26 - Math.abs(Math.sin(tick * .06 + i)) * 18);
  if (Board.on && Board.rows.length && titleT % 960 > 540) { drawBoard(VH > 240 ? 24 : 5); if (tick % 60 < 42) text(g, Pad.used ? 'PRESS A TO START' : touch ? 'TAP TO START' : 'PRESS ENTER OR CLICK TO START', m, gy + 9, '#ffffff', 1, 1); credit(gy); return; }
  credit(gy);
  const y = Math.max(VH > 240 ? 24 : 15, VH * .07) + Math.sin(tick * .03) * 2; text(g, 'NOLAN', m, y, '#fffbd0,#ffe070,#ffb428,#ff7a30,#e8408c', 5, 1); text(g, 'AND THE NIGHT OF A', m, y + 43, '#ffffff', 1, 1); text(g, 'THOUSAND WAFFLES', m, y + 55, '#fff0a0,#f7b52c,#e07818', 2, 1);
  if (tick % 60 < 42) text(g, Pad.used ? 'PRESS A TO START' : touch ? 'TAP TO START' : 'PRESS ENTER OR CLICK TO START', m, gy + 9, '#ffffff', 1, 1); if (Pad.used && !Snd.live) text(g, 'CLICK THE SCREEN ONCE FOR SOUND', m, VH - 10, '#6cf0e0', 1, 1); else if (best) text(g, 'BEST ' + best, m, VH - 10, '#ffffff', 1, 1);
}
function drawStory() {
  const pg = story.pages[story.i], n = Math.floor((VW - 32) / 6), lines = wrap(pg.t, n), bh = Math.max(52, 26 + lines.length * 11 + (pg.who ? 6 : 0)), by = VH - bh - 10, gy = by - 14, m = VW / 2, f = tick >> 3; backdrop(story.theme, tick * .15, 0); if (story.theme === 'roof' || story.theme === 'city') picado(tick * .1, 8, 1); strip(story.theme, gy);
  const N = A.nolan, R = A.rooney, B = A.boss, idle = N.idle[f >> 1 & 3], talk = who => pg.who === who && story.t < pg.t.length * 1.4 && f & 1 ? 2 : 0;
  if (pg.a === 'town') { spDraw(idle, m - 10, gy); spDraw(R.sit[f & 3], m + 30, gy, -1); for (let i = 0; i < 2; i++) spDraw(A.dancer[i + (f >> 2 & 1)], m + (i ? 84 : -76), gy, i ? -1 : 1); }
  else if (pg.a === 'stack') { img(A.stack, m - 38, gy - 82); img(A.guitar, m + 48, gy - 40 + Math.sin(tick * .06) * 3); spDraw(N.jump[0], m - 62, gy - Math.abs(Math.sin(tick * .09)) * 12); }
  else if (pg.a === 'steal') { const x = m - 40 + Math.min(story.t, 300) * .25; img(A.stack, x - 66, gy - 86); img(A.guitar, x + 24, gy - 48); spDraw(B.run[Math.floor(tick / 5) % 6], x + 10, gy - talk('Don Bandito'), 1); }
  else if (pg.a === 'go') { spDraw(pg.who === 'Nolan' ? N.jump[0] : N.strum[f & 1], m - 26, gy - (pg.who === 'Nolan' ? Math.abs(Math.sin(tick * .12)) * 14 : 0)); spDraw(R.idle[f & 3], m + 26, gy - talk('Rooney') * 2, 1); }
  else if (pg.a === 'taunt') { spDraw(B.happy[f >> 1 & 1], m, gy, -1); img(A.guitar, m + 28, gy - 38); img(A.wbig, m - 58, gy - 50 + Math.sin(tick * .1) * 4); }
  else if (pg.a === 'face') { spDraw(idle, m - 50, gy - talk('Nolan'), 1); spDraw(B.idle[f >> 1 & 1], m + 44, gy - talk('Don Bandito'), -1); }
  else if (pg.a === 'sorry') { const last = story.i === 2; spDraw(idle, m - 40, gy - talk('Nolan'), 1); spDraw(R.sit[f & 3], m - 82, gy, 1); spDraw(last ? B.happy[f & 1] : B.sad[0], m + 36, gy, -1); img(A.guitar, last ? m - 14 : m + 68, last ? gy - 58 + Math.sin(tick * .07) * 3 : gy - 32); }
  box(8, by, VW - 16, bh); let y = by + 12; if (pg.who) { text(g, pg.who, 18, y, '#6cf0e0'); y += 13; } let k = Math.floor(story.t / 1.4); for (const l of lines) { if (k > 0) text(g, l.slice(0, k), 18, y, '#ffffff'); k -= l.length; y += 11; } if (story.t > pg.t.length * 1.4 && tick % 40 < 26) img(A.waffle[0], VW - 32, by + bh - 20);
}
function drawClear() { const w = 204, x = (VW - w) / 2, y = Math.max(6, VH / 2 - 88 + Math.max(0, 40 - clearT) * -5); box(x, y, w, 92); text(g, 'STAGE CLEAR!', VW / 2, y + 12, '#fff6b0,#ffb428,#ff7a30', 2, 1); text(g, 'WAFFLES', x + 20, y + 36); text(g, run.waffles, x + w - 20, y + 36, '#ffe070', 1, 2); text(g, 'GOLDEN WAFFLES', x + 20, y + 50); text(g, L.golds + '/3', x + w - 20, y + 50, '#ffe070', 1, 2); text(g, 'SCORE', x + 20, y + 64); text(g, score(), x + w - 20, y + 64, '#ffe070', 1, 2); if (clearT > 70 && tick % 50 < 34) text(g, Pad.used ? 'PRESS A TO CONTINUE' : touch ? 'TAP TO CONTINUE' : 'PRESS ENTER', VW / 2, y + 78, '#6cf0e0', 1, 1); }
function drawEnd() {
  const gy = VH - 44, m = VW / 2, f = tick >> 3; backdrop('city', tick * .12, 0); picado(tick * .1, 0, 1); drawParts(); strip('city', gy); const hop = i => Math.abs(Math.sin(tick * .09 + i)) * 7;
  for (let i = 0; i < 4; i++) { const x = m + [-172, -132, 134, 174][i]; if (x > -20 && x < VW + 20) spDraw(A.dancer[(i + (f >> 1)) & 3], x, gy - hop(i), i < 2 ? 1 : -1); }
  img(A.stack, m - 112, gy - 82); spDraw(A.boss.happy[f & 1], m + 78, gy - hop(2), -1); spDraw(A.nolan.gold[f & 1], m, gy - hop(0), 1); spDraw(A.rooney.sit[f & 3], m + 34, gy, -1); g.globalCompositeOperation = 'lighter'; img(A.gglow, m - 34, gy - 58); img(A.gglow, m - 112, gy - 116); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) { const t = (tick + i * 40) % 120; g.globalAlpha = 1 - t / 120; img(A.note[i], m + 6 + Math.sin(t * .08 + i) * 14, gy - 46 - t * .6); } g.globalAlpha = 1;
  if (endBoard) { drawBoard(VH > 240 ? 24 : 5); if (tick % 60 < 42) text(g, Pad.used ? 'PRESS A TO PLAY AGAIN' : touch ? 'TAP TO PLAY AGAIN' : 'PRESS ENTER TO PLAY AGAIN', m, VH - 14, '#ffffff', 1, 1); return; }
  const y = VH * .07 + 8; text(g, 'HAPPY BIRTHDAY', m, y, '#ffffff,#ffe070,#ffb428', 2, 1); text(g, 'NOLAN!', m, y + 20, '#fffbd0,#ffe070,#ffb428,#ff7a30,#e8408c', 4, 1); if (endT > 50) text(g, 'YOU ROCK!', m, y + 54 + Math.sin(tick * .1) * 2, '#c8fff4,#6cf0e0,#1fa39c', 2, 1);
  text(g, (run.best ? 'NEW BEST! ' : 'SCORE ') + run.score, m, VH - 24, '#ffe070', 1, 1); if (endT > 150 && !asking && tick % 60 < 42) text(g, Pad.used ? 'PRESS A TO PLAY AGAIN' : touch ? 'TAP TO PLAY AGAIN' : 'PRESS ENTER TO PLAY AGAIN', m, VH - 12, '#ffffff', 1, 1);
}
function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (state === 'title') drawTitle(); else if (state === 'dedicate') Ofrenda.draw(); else if (state === 'story') drawStory(); else if (state === 'end') drawEnd(); else if (L) { drawWorld(); if (state === 'play') hud(); else drawClear(); }
  if (paused) { g.fillStyle = 'rgba(16,6,32,.65)'; g.fillRect(0, 0, VW, VH); text(g, 'PAUSED', VW / 2, VH / 2 - 16, '#ffe070', 3, 1); text(g, Pad.used ? 'PRESS A TO RESUME' : touch ? 'TAP TO RESUME' : 'PRESS P OR ENTER', VW / 2, VH / 2 + 16, '#fff', 1, 1); }
  if (fade > 0) { const k = clamp(fade / 20, 0, 1), R = Math.hypot(VW, VH) / 2 * (1 - k); g.fillStyle = '#10061c'; g.beginPath(); g.rect(0, 0, VW, VH); g.arc(VW / 2, VH / 2, Math.max(0, R), 0, 6.2832, true); g.fill('evenodd'); }
}
let last = 0, acc = 0;
function loop(t) { requestAnimationFrame(loop); if (window.__manual) return; Pad.poll(); acc += Math.min(100, t - last); last = t; let n = 0; while (acc >= 16.6 && n++ < 6) { step(); acc -= 16.667; } if (n) draw(); }
if (touch) document.body.classList.add('touch'); resize(); buildArt(); title(); Pad.ui(); Pad.find(); requestAnimationFrame(loop);
