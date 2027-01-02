'use strict';
/* Game controllers: buttons, menus, name entry and rumble. Works with any standard pad; tuned for the 8BitDo Ultimate 2C. */
const Pad = (() => {
  const C = { on: false, rumble: true, hid: null, used: false }; let prev = {}, rep = {}, until = 0, power = 0, stopT = 0, chain = Promise.resolve(), q = [], openedAt = 0, wasAsking = false;
  try { C.rumble = localStorage.getItem('nolan-rumble') !== 'off'; } catch (e) { }
  const pads = () => { try { return [...navigator.getGamepads()].filter(p => p && p.connected && p.buttons.length > 3); } catch (e) { return []; } };
  const native = p => { const a = p && p.vibrationActuator; return a && a.playEffect && (!a.effects || a.effects.includes('dual-rumble')) ? a : null; };
  const now = () => performance.now();
  // Chrome's own rumble skips this pad over Bluetooth, so send its vibration report (id 5: four motors, 0-100) directly.
  const report = (s, w) => { const d = C.hid; if (!d || !d.opened) return; chain = chain.then(() => d.sendReport(5, new Uint8Array([Math.round(s * 100), Math.round(w * 100), 0, 0]))).catch(() => { }); };
  const canHid = d => d.collections.some(c => (c.outputReports || []).some(r => r.reportId === 5));
  async function useHid(d) { if (!canHid(d)) return false; if (!d.opened) await d.open(); C.hid = d; ui(); return true; }
  C.find = async () => { if (!navigator.hid) return; try { for (const d of await navigator.hid.getDevices()) if (d.vendorId === 0x2dc8 && await useHid(d)) return; } catch (e) { } };
  C.ask = async () => { try { for (const d of await navigator.hid.requestDevice({ filters: [{ vendorId: 0x2dc8 }] })) if (await useHid(d)) { C.rumble = true; C.buzz(350, .8, .8); return true; } } catch (e) { } return false; };
  function fire(ms, s, w) {
    const t = now(), pw = Math.max(s, w); if (t < until && pw < power) return; until = t + ms; power = pw; const a = native(pads()[0]);
    if (a) { try { const r = a.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: w }); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
    else if (C.hid) { report(s, w); clearTimeout(stopT); stopT = setTimeout(() => report(0, 0), ms); }
  }
  C.buzz = (ms, s, w, delay = 0) => { if (!C.rumble || !C.used && !C.hid) return; if (delay) q.push({ t: now() + delay, a: [ms, s, w] }); else fire(ms, s, w); };
  C.stop = () => { q = []; until = 0; clearTimeout(stopT); report(0, 0); const a = native(pads()[0]); if (a && a.reset) try { a.reset().catch(() => { }); } catch (e) { } };
  // what each moment feels like: [milliseconds, heavy motor, light motor, delay]
  const FEEL = {
    jump: [[45, 0, .25]], land: [[60, .3, .1]], waffle: [[35, 0, .3]], gold: [[80, .2, .5], [80, .3, .6, 110], [180, .5, .9, 220]], heart: [[70, .5, .1], [110, .7, .2, 150]], syrup: [[420, .2, .7]],
    strum: [[30, 0, .5], [50, .15, .35, 45]], toss: [[50, .1, .35]], pop: [[110, .5, .6]], bounce: [[170, .7, .3]], hurt: [[300, 1, .8]], rope: [[70, .2, .3]], bark: [[70, .6, .2], [70, .6, .2, 200]],
    boss: [[170, .85, .5]], laugh: [0, 1, 2, 3, 4].map(i => [55, .35, .2, i * 110]), roll: [[110, .16, .1]], river: [[260, .1, 0]], quake: [[130, .5, .2]], geyser: [[340, .35, .25]], crack: [[300, .1, .4]], splash: [[380, .8, .5]],
    win: [[90, .4, .4], [90, .4, .4, 190], [90, .5, .5, 380], [420, .9, .9, 570]], sel: [[40, .1, .4]], firework: [[90, .2, .3]]
  };
  C.feel = n => { for (const [ms, s, w, d] of FEEL[n] || []) C.buzz(ms, s, w, d); };
  C.toggle = () => { C.rumble = !C.rumble; try { localStorage.setItem('nolan-rumble', C.rumble ? 'on' : 'off'); } catch (e) { } if (C.rumble) C.feel('gold'); else C.stop(); if (state === 'play') say(C.rumble ? 'RUMBLE ON' : 'RUMBLE OFF', P.x, P.y - 44); ui(); };
  function ui() { const b = $('rumble'), p = pads()[0]; b.hidden = !(C.on && !C.hid && !native(p) && navigator.hid && p && /2dc8|8bitdo/i.test(p.id)); }
  const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .!-';
  function nameEntry(e) { // arcade style: up/down picks a letter, right adds, left deletes, A saves, B skips
    const f = $('fn'); let v = f.value.toUpperCase(); const turn = d => { const c = v.slice(-1), i = LET.indexOf(c); v = v ? v.slice(0, -1) + LET[(i + d + LET.length) % LET.length] : 'A'; };
    if (e.u) turn(1); if (e.d) turn(-1); if (e.r && v.length < 10) v += 'A'; if (e.l) v = v.slice(0, -1); if (e.u || e.d || e.l || e.r) { f.value = v; Snd.sfx('tick'); }
    if (e.jump || e.start) $('form').requestSubmit(); else if (e.back) $('skip').click();
  }
  C.poll = () => {
    const t = now(); for (const b of q.filter(b => b.t <= t)) fire(...b.a); q = q.filter(b => b.t > t);
    const p = pads().find(p => p.buttons.some(b => b.pressed)) || pads()[0], was = C.on; C.on = !!p; if (was !== C.on) { ui(); if (!p) { prev = {}; for (const k in inp) inp[k] = 0; if (C.used && state === 'play' && !paused) pause(); C.used = false; document.body.classList.remove('padded'); } else C.find(); } if (!p) return;
    const B = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5)), ax = p.axes[0] || 0, ay = p.axes[1] || 0, hat = p.mapping !== 'standard' && p.axes.length > 9 ? p.axes[9] : 9, H = (...v) => v.some(x => Math.abs(hat - x) < .1);
    const s = { l: ax < -.4 || B(14) || H(.714, .428, 1), r: ax > .4 || B(15) || H(-.428, -.714, -.143), u: ay < -.6 || B(12) || H(-1, -.714, 1), d: ay > .6 || B(13) || H(.143, -.143, .428), jump: B(0), back: B(1), note: B(2) || B(5) || B(7), toss: B(3) || B(1) || B(4) || B(6), sel: B(8), start: B(9) }, e = {};
    for (const k in s) { e[k] = s[k] && !prev[k]; if (s[k] && !prev[k]) rep[k] = t + 380; else if (s[k] && 'udlr'.includes(k) && t > rep[k]) { rep[k] = t + 110; if (asking) e[k] = true; } }
    const any = Object.values(e).some(Boolean); if (any) { Snd.init(); if (!C.used) { C.used = true; ui(); } document.body.classList.add('padded'); }
    if (asking !== wasAsking) { wasAsking = asking; openedAt = t; } const old = prev; prev = s;
    if (e.sel) C.toggle(); if (asking) { if (t - openedAt > 500) nameEntry(e); return; }
    for (const k of ['l', 'r', 'jump', 'note', 'toss']) if (e[k]) press(k); else if (old[k] && !s[k]) inp[k] = 0;
    if (e.start && state === 'play') { if (paused) hit.ok = 2; else pause(); } else if (e.start || e.jump) hit.ok = 2;
  };
  addEventListener('gamepadconnected', () => C.find()); document.addEventListener('touchstart', () => { if (C.used) { C.used = false; document.body.classList.remove('padded'); } }, { passive: true, capture: true });
  addEventListener('pagehide', C.stop); document.addEventListener('visibilitychange', () => { if (document.hidden) C.stop(); });
  if (navigator.hid) navigator.hid.addEventListener('disconnect', e => { if (e.device === C.hid) { C.hid = null; ui(); } });
  document.getElementById('rumble').onclick = async e => { const b = e.currentTarget; Snd.init(); b.blur(); if (!await C.ask()) b.textContent = 'Rumble not connected. Try again'; };
  return C;
})();
