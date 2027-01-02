'use strict';
/* Game controllers: buttons, menus, name entry and rumble. Works with any standard pad; tuned for the 8BitDo Ultimate 2C.
   That pad refuses rumble over Bluetooth, so rumble needs its 2.4G USB adapter or a USB cable. */
const Pad = (() => {
  const C = { on: false, rumble: true, usb: null, used: false }; let prev = {}, rep = {}, until = 0, power = 0, stopT = 0, chain = Promise.resolve(), q = [], openedAt = 0, wasAsking = false;
  try { C.rumble = localStorage.getItem('nolan-rumble') !== 'off'; } catch (e) { }
  const pads = () => { if (C.usb) return [C.usb.pad]; try { return [...navigator.getGamepads()].filter(p => p && p.connected && p.buttons.length > 3); } catch (e) { return []; } };
  const native = p => { const a = p && p.vibrationActuator; return a && a.playEffect && (!a.effects || a.effects.includes('dual-rumble')) ? a : null; };
  const now = () => performance.now();
  // Direct USB link (Xbox 360 style), for when the browser does not pick the adapter up as a gamepad by itself.
  const blank = id => ({ id, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
  function read(pad, d) { // 20-byte input report
    if (d.byteLength < 14 || d.getUint8(0) !== 0 || d.getUint8(1) !== 0x14) return; const b = d.getUint16(2, true), set = (i, v) => { pad.buttons[i] = { pressed: v > .12, value: v }; };
    [[12, 0], [13, 1], [14, 2], [15, 3], [9, 4], [8, 5], [10, 6], [11, 7], [4, 8], [5, 9], [16, 10], [0, 12], [1, 13], [2, 14], [3, 15]].forEach(([i, k]) => set(i, b >> k & 1)); set(6, d.getUint8(4) / 255); set(7, d.getUint8(5) / 255);
    for (let i = 0; i < 4; i++) pad.axes[i] = d.getInt16(6 + i * 2, true) / 32768 * (i & 1 ? -1 : 1);
  }
  const report = (s, w) => { const u = C.usb; if (u) chain = chain.then(() => u.dev.transferOut(u.out, new Uint8Array([0, 8, 0, Math.round(s * 255), Math.round(w * 255), 0, 0, 0]))).catch(() => { }); };
  async function useUsb(dev) {
    if (!dev.opened) await dev.open(); if (!dev.configuration) await dev.selectConfiguration(1);
    for (const f of dev.configuration.interfaces) for (const a of f.alternates) {
      if (a.interfaceClass !== 255 || a.interfaceSubclass !== 93 || a.interfaceProtocol !== 1) continue; const I = a.endpoints.find(e => e.direction === 'in'), O = a.endpoints.find(e => e.direction === 'out'); if (!I || !O) continue;
      await dev.claimInterface(f.interfaceNumber); const u = C.usb = { dev, out: O.endpointNumber, pad: blank('USB ' + dev.productName) }; ui();
      (async () => { try { while (C.usb === u) { const d = await dev.transferIn(I.endpointNumber, I.packetSize); if (d.data) read(u.pad, d.data); if (d.status === 'stall') await dev.clearHalt('in', I.endpointNumber); } } catch (e) { if (C.usb === u) { C.usb = null; ui(); } } })(); return true;
    }
    await dev.close(); return false;
  }
  C.find = async () => { if (!navigator.usb || C.usb || native(pads()[0])) return; try { for (const d of await navigator.usb.getDevices()) if (d.vendorId === 0x2dc8 && await useUsb(d)) return; } catch (e) { } };
  C.ask = async () => { // returns what to tell the player
    if (native(pads()[0])) { C.rumble = C.used = true; C.buzz(450, 1, 1); return 'Did it buzz? You are set'; }
    let d; try { d = await navigator.usb.requestDevice({ filters: [{ vendorId: 0x2dc8 }] }); } catch (e) { return 'Plug in the USB adapter, then click again'; }
    try { if (await useUsb(d)) { C.rumble = C.used = true; C.buzz(450, 1, 1); return 'Did it buzz? You are set'; } return 'That mode has no rumble. Try the 2.4G switch'; } catch (e) { C.why = String(e); return 'Adapter is busy: ' + (e.name || 'error'); }
  };
  function fire(ms, s, w) {
    const t = now(), pw = Math.max(s, w); if (t < until && pw < power) return; until = t + ms; power = pw; const a = native(pads()[0]);
    if (a) { try { const r = a.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: w }); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
    else if (C.usb) { report(s, w); clearTimeout(stopT); stopT = setTimeout(() => report(0, 0), ms); }
  }
  C.buzz = (ms, s, w, delay = 0) => { if (!C.rumble || !C.used) return; if (delay) q.push({ t: now() + delay, a: [ms, s, w] }); else fire(ms, s, w); };
  C.stop = () => { q = []; until = 0; clearTimeout(stopT); report(0, 0); const a = native(pads()[0]); if (a && a.reset) try { a.reset().catch(() => { }); } catch (e) { } };
  // what each moment feels like: [milliseconds, heavy motor, light motor, delay]
  const FEEL = {
    jump: [[70, .1, .45]], land: [[80, .45, .15]], waffle: [[55, 0, .4]], gold: [[90, .3, .6], [90, .4, .8, 120], [240, .7, 1, 240]], heart: [[90, .7, .2], [140, .9, .3, 170]], syrup: [[500, .4, .9]],
    strum: [[60, .15, .75], [80, .4, .5, 75]], toss: [[95, .55, .5]], pop: [[150, .9, .7]], bounce: [[220, .9, .4]], hurt: [[380, 1, 1]], rope: [[100, .35, .4]], bark: [[90, .8, .3], [90, .8, .3, 210]],
    boss: [[210, 1, .7]], laugh: [0, 1, 2, 3, 4].map(i => [75, .5, .3, i * 120]), roll: [[140, .28, .2]], river: [[300, .22, 0]], quake: [[200, .8, .4]], geyser: [[420, .5, .4]], crack: [[380, .2, .65]], splash: [[460, 1, .7]],
    win: [[110, .6, .6], [110, .6, .6, 190], [110, .7, .7, 380], [520, 1, 1, 570]], sel: [[70, .2, .5]], firework: [[120, .4, .5]]
  };
  C.feel = n => { for (const [ms, s, w, d] of FEEL[n] || []) C.buzz(ms, s, w, d); };
  C.toggle = () => { C.rumble = !C.rumble; try { localStorage.setItem('nolan-rumble', C.rumble ? 'on' : 'off'); } catch (e) { } if (C.rumble) C.feel('gold'); else C.stop(); if (state === 'play') say(C.rumble ? 'RUMBLE ON' : 'RUMBLE OFF', P.x, P.y - 44); ui(); };
  const label = '\u{1F3AE} Controller rumble';
  function ui() { const b = $('rumble'); b.hidden = touch || !navigator.usb || !!C.usb || C.felt; if (b.hidden) b.textContent = label; }
  C.ui = ui;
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
  if (navigator.usb) { navigator.usb.addEventListener('disconnect', e => { if (C.usb && e.device === C.usb.dev) { C.usb = null; ui(); } }); navigator.usb.addEventListener('connect', () => C.find()); }
  document.getElementById('rumble').onclick = async e => { const b = e.currentTarget; Snd.init(); b.blur(); const m = await C.ask(); b.textContent = m; if (/set$/.test(m)) { b.hidden = false; C.felt = true; setTimeout(ui, 3500); } };
  return C;
})();
