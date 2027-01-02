'use strict';
/* All music here is original, synthesised live: plucked-string guitars, bass, brass, marimba and shakers. */
const Snd = (() => {
  let ac, master, mus, sfxG, muted = false, cur = null, name = '', noiseB; const ks = {};
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const CH = { Am: [45, 52, 57, 60, 64], G: [43, 50, 55, 59, 62, 67], F: [41, 48, 53, 57, 60], E: [40, 47, 52, 56, 59, 64], C: [48, 52, 55, 60, 64], Dm: [50, 57, 62, 65], D: [50, 57, 62, 66], A: [45, 52, 57, 61, 64], B7: [47, 54, 57, 63, 66], Em: [40, 47, 52, 55, 59, 64], Bb: [46, 53, 58, 62, 65] };
  const NN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => NN[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (+s[s.length - 1] + 1);
  // step = one eighth note. rhythm: B/b bass root/fifth, d/D soft/strong strum, x slap, 0-5 pluck, . rest
  const SONGS = {
    title: { bpm: 200, v: 'guitar', ch: 'C Am F G C Am Dm G F G Em Am Dm G C C', r: ['023432', '012321'], m: 'E5/3 G5/3|E5/2 C5 A4/3|C5/2 D5 F5/3|D5/6|E5/3 G5/2 A5|G5/2 E5 C5/3|D5/2 F5 E5/2 D5|G4/6|A5/2 G5 F5/3|G5/2 F5 D5/3|E5/2 G5 B5/2 G5|A5/6|F5/2 E5 D5/3|B4/2 D5 G5/3|C5/6|-/6' },
    roof: { bpm: 330, v: 'brass', perc: 1, ch: 'G G D D D D G G G G D D D D G G C C G G D D G G C C G G D D G G', r: ['BddbDd', 'BdDbdD'], m: 'B4 D5 G5 B5/2 A5|G5 D5 G5 B5/3|A5 F#5 D5 A5/2 G5|F#5/3 D5/3|C5 D5 F#5 A5/2 C6|B5 A5 F#5 D5/3|G5 B5 A5 G5 F#5 E5|D5/3 G5/3|B4 D5 G5 B5/2 A5|G5 D5 G5 B5/3|A5 F#5 D5 A5/2 G5|F#5/3 A5/3|C6 B5 A5 F#5/2 D5|E5 F#5 A5 C6/3|B5 A5 G5 F#5 E5 D5|G5/6|E5/2 G5 C6/2 B5|A5 G5 E5 C5/3|D5/2 G5 B5/2 A5|G5/3 D5/3|F#5 F#5 A5 C6 B5 A5|F#5/2 A5 D5/3|G5 D5 B4 G4 B4 D5|G5/3 -/3|E5/2 G5 C6/2 B5|A5/2 G5 E5/3|D5/2 G5 B5/2 D6|B5/3 G5/3|A5 B5 C6 B5 A5 F#5|D5/2 E5 F#5/3|G5/2 B5 D6/2 B5|G5/6' },
    cave: { bpm: 235, v: 'marimba', perc: 2, ch: 'Am Am Dm Am F C E E Am G F E Dm Am E Am', r: ['B.2.3.', 'B.324.'], m: 'A4/2 C5 E5/2 D5|C5/2 B4 A4/3|D5/2 F5 A5/2 F5|E5/6|A5/2 G5 F5/2 C5|E5/2 D5 C5/3|B4 C5 D5 E5/2 G#5|E5/6|C6/2 A5 E5/2 A5|B5/2 G5 D5/3|A5/2 F5 C5/2 F5|G#5/3 E5/3|F5 E5 D5 A5/3|E5 D5 C5 A4/3|B4/2 G#4 B4/2 D5|A4/6' },
    swamp: { bpm: 290, v: 'guitar', perc: 2, ch: 'Em Em Am Em C G B7 B7 Em Em Am Em C B7 Em Em Am Am Em Em C D B7 B7', r: ['B.db.d', 'Bdxb.D'], m: 'E5/2 G5 B5/2 G5|F#5 G5 F#5 E5/3|A5/2 C6 B5/2 A5|G5/3 E5/3|C5 E5 G5 C6/2 B5|B5/2 G5 D5/3|D#5 F#5 A5 B5/2 A5|F#5/3 B4/3|E5 B5 G5 E5 G5 B5|D6/2 B5 G5/3|C6 B5 A5 E5/2 A5|B5/3 G5/3|C6/2 G5 E5/2 C5|D#5/2 F#5 A5/2 F#5|G5/2 F#5 E5/2 B4|E5/6|A5 C6 E6 D6/2 C6|A5/2 E5 C5/3|B5 G5 E5 B5/2 G5|E5/3 B4/3|G5/2 E5 C6/2 G5|F#5/2 A5 D6/3|B5 A5 F#5 D#5/2 F#5|B5/6' },
    city: { bpm: 345, v: 'guitar', perc: 1, ch: 'Am G F E Am G F E Dm Am E Am Dm Am E E F G C Am Dm E Am Am', r: ['BdDbdD', 'BddbDx'], m: 'E5 A5 C6 B5/2 A5|D5 G5 B5 A5/2 G5|C5 F5 A5 G5/2 F5|E5/2 F5 E5/3|E5 A5 C6 E6/2 C6|B5 D6 B5 G5/3|A5 C6 A5 F5/2 A5|G#5/3 B5/3|D6/2 C6 A5/3|C6/2 B5 A5/2 E5|G#5 A5 B5 D6 C6 B5|C6/3 A5/3|F5 A5 D6 C6 A5 F5|E5 A5 C6 B5 A5 E5|B4 D5 E5 G#5 B5 D6|E6/6|C6/2 A5 F5/3|D6/2 B5 G5/3|E6 D6 C6 G5/3|C6 B5 A5 E5/3|F5 G5 A5 D6/3|B5 A5 G#5 E5/3|A5/2 E5 C5/2 E5|A5/6' },
    boss: { bpm: 390, v: 'brass', perc: 1, ch: 'Am Am Bb Am Am Am Bb E Dm Dm Am Am E E Am E', r: ['BDdBDd', 'BdDbDx'], m: 'A4 A4 C5 E5/2 C5|A4 C5 E5 A5/3|Bb5 A5 F5 D5/2 F5|E5/6|A5 A5 G5 E5/2 G5|A5 G5 E5 C5/3|D5 F5 Bb5 A5/2 F5|G#5/3 E5/3|F5 D5 F5 A5 F5 D5|A5/2 F5 D5/3|E5 C5 E5 A5 E5 C5|A5/2 E5 C5/3|B4 E5 G#5 B5/2 G#5|D6 B5 G#5 E5/3|A5 E5 C5 A4/3|E5/2 E5 E5/3' },
    party: { bpm: 300, v: 'brass', perc: 1, ch: 'D D A A A A D D G G D D A A D D', r: ['BddbDd', 'BdDbDD'], m: 'F#5 A5/2 D6/2 A5|B5 A5 F#5 D5/3|E5 A5/2 C#6/2 A5|B5 A5 G5 E5/3|C#5 E5 G5 B5 A5 G5|A5/2 E5 C#6/3|D6 C#6 B5 A5 G5 F#5|A5/6|G5 B5/2 D6/2 B5|D6 C#6 B5 G5/3|F#5 A5/2 D6/2 A5|F#5 G5 A5 D5/3|E5 G5 B5 A5 G5 E5|C#5 E5 A5 C#6/3|D6/2 A5 F#5 A5 C#6|D6/6' }
  };
  const compile = s => {
    if (s.ev) return s; const ev = [], bars = s.ch.split(' ');
    bars.forEach((c, b) => { const ch = CH[c]; [...s.r[b % s.r.length]].forEach((k, i) => {
      const t = b * 6 + i; if (k === '.') return;
      if (k === 'B') ev.push([t, 'bass', ch[0] - (ch[0] > 47 ? 12 : 0), .5]); else if (k === 'b') ev.push([t, 'bass', ch[1] - (ch[1] > 50 ? 12 : 0), .42]);
      else if (k === 'd' || k === 'D') ch.slice(1).forEach((m, q) => ev.push([t, 'g', m, k === 'D' ? .2 : .11, (k === 'D' ? q : ch.length - 1 - q) * .011]));
      else if (k === 'x') ev.push([t, 'slap', 0, .3]); else ev.push([t, 'g', ch[Math.min(+k, ch.length - 1)] + (s.v === 'guitar' && s.bpm < 250 ? 0 : 0), .26]); }); 
      if (s.perc) for (let i = 0; i < 6; i++) if (s.perc === 1 || i % 2 === 0) ev.push([b * 6 + i, 'shk', 0, i % 3 ? .045 : .09]); });
    s.m.split('|').forEach((bar, b) => { let t = b * 6; bar.trim().split(' ').forEach(tok => { const [n, d] = tok.split('/'), L = +(d || 1); if (n !== '-') ev.push([t, s.v, midi(n), L]); t += L; }); });
    s.len = bars.length * 6; s.ev = ev.sort((a, b) => a[0] - b[0]); return s;
  };
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
    master = ac.createGain(); const cmp = ac.createDynamicsCompressor(); master.connect(cmp); cmp.connect(ac.destination); master.gain.value = muted ? 0 : .8;
    mus = ac.createGain(); mus.gain.value = .62; mus.connect(master); sfxG = ac.createGain(); sfxG.gain.value = .6; sfxG.connect(master);
    const d = ac.createDelay(), f = ac.createGain(), w = ac.createGain(); d.delayTime.value = .19; f.gain.value = .26; w.gain.value = .22; mus.connect(d); d.connect(f); f.connect(d); d.connect(w); w.connect(master);
    noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const n = noiseB.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    if (ac.state !== 'running') ac.resume(); if (name) { const q = name; name = ''; play(q); } setInterval(tick, 40);
  }
  function pluckBuf(m) {
    if (ks[m]) return ks[m]; const sr = ac.sampleRate, N = Math.round(sr / hz(m)), L = Math.floor(sr * 1.5), b = ac.createBuffer(1, L, sr), o = b.getChannelData(0), r = new Float32Array(N); let p = 0;
    for (let i = 0; i < N; i++) { p = p * .45 + (Math.random() * 2 - 1) * .55; r[i] = p; } for (let i = N - 1; i > 0; i--) r[i] -= .5 * r[Math.floor(i * .2)];
    const dec = .9965 - Math.max(0, m - 60) * .00006; let k = 0, last = 0; for (let i = 0; i < L; i++) { const v = r[k], nx = r[(k + 1) % N]; o[i] = v * 1.5; r[k] = (v * .55 + nx * .45) * dec; k = (k + 1) % N; }
    for (let i = 0; i < 2000; i++) o[L - 1 - i] *= i / 2000; return ks[m] = b;
  }
  function pluck(m, t, v, out) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = pluckBuf(m); g.gain.value = v; s.connect(g); g.connect(out); s.start(t); }
  function osc(type, f, t, d, v, out, f2, lp) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); let q = o; if (lp) { q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); } q.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); return o; }
  function noise(t, d, v, f, out, type = 'bandpass') { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseB; s.loop = true; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(q); q.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d); }
  function brass(m, t, d) { const g = ac.createGain(), q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(700, t); q.frequency.linearRampToValueAtTime(2600, t + .05); q.frequency.linearRampToValueAtTime(1500, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075, t + .025); g.gain.setValueAtTime(.065, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d * .96); q.connect(g); g.connect(mus); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(d > .4 ? 7 : 0, t + d); l.connect(lg); l.start(t); l.stop(t + d); for (const [dt, iv] of [[-5, 0], [5, 0], [0, -3]]) { if (iv && d < .3) continue; const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m + (iv ? -12 : 0)); o.detune.value = dt; lg.connect(o.detune); o.connect(q); o.start(t); o.stop(t + d); } }
  function tick() {
    if (!cur || ac.state !== 'running') return; const s = cur.s, st = 60 / s.bpm;
    if (cur.t0 + cur.base * st < ac.currentTime - 1) { cur.t0 = ac.currentTime + .05; cur.base = 0; cur.i = 0; }
    for (let guard = 0; guard < 400; guard++) {
      if (cur.i >= s.ev.length) { cur.i = 0; cur.base += s.len; } const e = s.ev[cur.i], t = Math.max(ac.currentTime, cur.t0 + (cur.base + e[0]) * st); if (t > ac.currentTime + .16) break; cur.i++;
      const [, k, m, v, d] = e;
      if (k === 'bass') { pluck(m, t, v * 1.1, mus); osc('sine', hz(m), t, .32, .16, mus); } else if (k === 'g') pluck(m, t + (d || 0), v, mus); else if (k === 'slap') { noise(t, .05, v, 1400, mus); osc('sine', 140, t, .07, .25, mus, 70); } else if (k === 'shk') noise(t, .045, v, 6500, mus, 'highpass');
      else if (k === 'brass') brass(m, t, v * st); else if (k === 'marimba') { osc('sine', hz(m), t, .55, .3, mus); osc('sine', hz(m) * 4, t, .09, .1, mus); pluck(m - 12, t, .16, mus); } else if (k === 'guitar') { pluck(m, t, .5, mus); pluck(m + 0.0, t + .012, .25, mus); }
    }
    if (cur.i < s.ev.length && cur.t0 + (cur.base + s.ev[cur.i][0]) * st < ac.currentTime - .5) { cur.t0 = ac.currentTime; cur.base = 0; cur.i = 0; }
  }
  function play(n) { if (n === name) return; name = n; if (!ac) return; cur = n ? { s: compile(SONGS[n]), t0: ac.currentTime + .08, base: 0, i: 0 } : null; }
  const S = {
    jump: t => osc('square', 260, t, .14, .11, sfxG, 620, 2400), waffle: t => { osc('triangle', 988, t, .07, .3, sfxG); osc('triangle', 1319, t + .06, .2, .3, sfxG); }, gold: t => [784, 988, 1175, 1568, 1976].forEach((f, i) => osc('triangle', f, t + i * .06, .3, .3, sfxG)),
    note: t => [64, 67, 71].forEach((m, i) => pluck(m + 5, t + i * .014, .55, sfxG)), toss: t => noise(t, .14, .4, 1100, sfxG), pop: t => { noise(t, .12, .5, 700, sfxG); osc('square', 420, t, .16, .12, sfxG, 110); for (let i = 0; i < 4; i++) osc('triangle', 900 + i * 170, t + .05 + i * .035, .06, .2, sfxG); },
    hurt: t => osc('sawtooth', 420, t, .3, .2, sfxG, 110, 1500), bounce: t => osc('sine', 190, t, .28, .5, sfxG, 720), heart: t => [659, 784, 1047].forEach((f, i) => osc('triangle', f, t + i * .08, .25, .3, sfxG)), syrup: t => [523, 659, 784, 1047, 1319].forEach((f, i) => osc('square', f, t + i * .05, .16, .1, sfxG, 0, 2600)),
    bark: t => { for (const d of [0, .2]) { osc('sawtooth', 320, t + d, .12, .4, sfxG, 130, 900); noise(t + d, .08, .3, 600, sfxG); } }, laugh: t => { for (let i = 0; i < 5; i++) osc('sawtooth', 330 - i * 26, t + i * .11, .09, .24, sfxG, 210 - i * 18, 1100); }, boss: t => { osc('square', 170, t, .24, .3, sfxG, 60, 900); noise(t, .16, .5, 420, sfxG); },
    win: t => [[55, 59, 62, 67], [60, 64, 67, 72], [62, 66, 69, 74], [67, 71, 74, 79]].forEach((c, i) => c.forEach((m, q) => { pluck(m, t + i * .19 + q * .012, .5, sfxG); if (q > 1) osc('sawtooth', hz(m), t + i * .19, i === 3 ? .8 : .17, .1, sfxG, 0, 1900); })), tick: t => osc('square', 1200, t, .02, .035, sfxG), sel: t => { pluck(67, t, .6, sfxG); pluck(74, t + .06, .6, sfxG); }
  };
  return { init, play, sfx: n => { if (ac && ac.state === 'running' && !muted) S[n](ac.currentTime + .001); }, mute() { muted = !muted; if (master) master.gain.value = muted ? 0 : .8; return muted; }, get muted() { return muted; }, get live() { return !!ac && ac.state === 'running'; }, sleep(b) { if (ac) b ? ac.suspend() : ac.resume(); }, SONGS };
})();
