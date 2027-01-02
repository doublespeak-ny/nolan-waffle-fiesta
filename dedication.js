'use strict';
/* A quiet candlelit ofrenda for Papa Jack, shown between the title and the story. */
const Ofrenda = (() => {
  const W = 156, H = 138, CX = 78; let altar, fly, t = 0;
  const CANDLES = [[14, 104, 20], [27, 104, 13], [129, 104, 13], [142, 104, 20], [37, 80, 17], [48, 80, 11], [108, 80, 11], [119, 80, 17]];
  function build() {
    altar = spr(W, H, p => {
      const tier = (x, y, w, h, c) => { p.rect(x, y, w, h, c[1]); for (let i = 0; i < w; i += 11) p.rect(x + i, y + 6, 2, h - 6, c[0]); p.rect(x, y, w, 2, c[2]); for (let i = 0; i < w; i++) { const k = Math.abs((i % 10) - 5); p.rect(x + i, y + 2, 1, 7 - k, '#eadfd0'); if (k === 0) p.set(x + i, y + 4, c[1]); } p.rect(x, y + h - 2, w, 1, c[2]); };
      tier(6, 104, 144, 33, ['#35122e', '#541c42', '#8a3a5c']); tier(28, 80, 100, 24, ['#3a1538', '#61244e', '#9c4868']); tier(48, 60, 60, 20, ['#431a40', '#702c58', '#b05a74']);
      // marigold arch
      for (let i = 0; i <= 40; i++) { const a = Math.PI * (1.12 - i / 40 * 1.24), r = 3 + hash(i, 5) * 1.4; p.ball(CX + Math.cos(a) * 42, 56 - Math.sin(a) * 50, r, r, MARI[Math.floor(hash(i, 6) * 3)]); if (i % 5 === 2) p.ball(CX + Math.cos(a) * 46, 56 - Math.sin(a) * 54, 1.6, 1.1, GREEN); }
      // wooden frame with a night sky and one bright star
      p.rect(CX - 18, 17, 36, 43, '#6a3a18'); p.rect(CX - 17, 18, 34, 41, '#c88a38'); p.rect(CX - 17, 18, 34, 1, '#ffdc90'); p.rect(CX - 17, 18, 1, 41, '#ffdc90'); p.rect(CX - 14, 21, 28, 35, '#6a3a18');
      for (let y = 22; y < 55; y++) p.rect(CX - 13, y, 26, 1, ['#141c48', '#1c2c62', '#2c4480', '#5c6490', '#b88078', '#f0b070'][Math.min(5, Math.floor((y - 22) / 5.6))]);
      for (const [x, y] of [[-9, 26], [-4, 31], [8, 27], [10, 35], [-10, 37], [4, 39]]) p.set(CX + x, y, '#c8d4f0'); p.rect(CX + 1, 27, 1, 9, '#fff4c8'); p.rect(CX - 3, 31, 9, 1, '#fff4c8'); p.rect(CX, 30, 3, 3, '#ffffff');
      for (let x = -13; x < 13; x++) p.rect(CX + x, 52 - Math.round(Math.sin(x * .22 + 1) * 2), 1, 3 + Math.round(Math.sin(x * .22 + 1) * 2), '#2c1c3c');
      for (const [x, y, h] of CANDLES) { p.rect(x - 2, y - h, 5, h, '#f4e6cc'); p.rect(x + 1, y - h, 2, h, '#d0ac88'); p.rect(x - 2, y - h, 5, 1, '#fff8e4'); p.set(x - 1, y - h + 3, '#fffaf0'); p.rect(x - 3, y - 1, 7, 2, '#a87430'); p.set(x, y - h - 1, '#3a2018'); }
      for (const [x, y, r] of [[58, 78, 4], [66, 79, 3.4], [90, 79, 3.4], [98, 78, 4], [36, 102, 4], [45, 103, 3.4], [111, 103, 3.4], [120, 102, 4], [6, 135, 4.5], [15, 136, 3.6], [141, 136, 3.6], [150, 135, 4.5]]) { p.ball(x, y, r, r, MARI[1]); p.ball(x, y, r * .6, r * .6, MARI[2]); }
      // a glass of water, pan de muerto, and a waffle from Nolan
      p.rect(75, 92, 7, 12, '#b8dcec'); p.rect(76, 95, 5, 8, '#78b4d4'); p.rect(76, 92, 1, 11, '#ffffff');
      p.ell(99, 102, 11, 2.2, '#e8dcd0'); p.ball(99, 98, 8, 5, ['#8c4818', '#c87c34', '#eeb468']); p.limb(94, 96, 104, 99, 1, 1, '#f4cc88'); p.limb(104, 96, 94, 99, 1, 1, '#f4cc88'); p.ball(99, 94, 1.9, 1.8, ['#c87c34', '#eeb468', '#ffe0a8']);
      p.ell(57, 102, 11, 2.2, '#e8dcd0'); p.ball(57, 99, 8, 3.2, ['#a85c14', '#e0983c', '#ffd88a']); for (let x = 51; x < 64; x += 3) p.line(x, 97, x, 100, '#a85c14'); p.rect(56, 95, 3, 2, '#fff0a0');
    });
    fly = [0, 1, 2].map(k => spr(17, 14, p => { const w = [7, 5, 2][k]; for (const s of [-1, 1]) { p.poly([[8, 6], [8 + s * w, 1], [8 + s * (w + .6), 5], [8 + s * w * .5, 8]], '#f08020'); p.poly([[8, 7], [8 + s * w * .8, 8], [8 + s * w * .6, 12], [8 + s, 10]], '#d86414'); p.line(8, 6, 8 + s * w, 2, OUT); p.set(8 + s * w, 4, '#fff4dc'); p.set(8 + s * w * .7, 11, '#fff4dc'); } p.rect(8, 4, 1, 7, OUT); }));
  }
  const ease = (a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
  function draw() {
    if (!altar) build(); const side = VW >= 340, ax = Math.round(side ? VW * .29 : VW / 2), ay = Math.round(side ? VH - 22 : VH > 260 ? VH * .55 : VH - 84), L0 = ax - CX, T0 = ay - H;
    g.fillStyle = '#0c0716'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#150c20'; g.fillRect(0, ay - 3, VW, VH); g.fillStyle = '#251430'; g.fillRect(0, ay - 3, VW, 1);
    if (side || VH > 260) for (let i = 0; i < 70; i++) { const k = hash(i, 71), y = ay + k * 15, w = 30 + k * 50; g.globalAlpha = .9 - k * .45; g.fillStyle = A.petal[i % 3]; g.fillRect(Math.round(ax + (hash(i, 72) - .5) * 2 * w), Math.round(y), 3, 1 + i % 2); }
    g.globalAlpha = 1; g.drawImage(altar, L0, T0);
    // candles light the room one pair at a time
    g.globalCompositeOperation = 'lighter'; CANDLES.forEach(([x, y, h], i) => { const on = ease(14 + (i >> 1) * 16, 44 + (i >> 1) * 16); if (!on) return; g.globalAlpha = on * (.62 + Math.sin(t * .11 + i * 2.3) * .05 + Math.sin(t * .29 + i) * .04); g.drawImage(A.gglow, L0 + x - 40, T0 + y - h - 44); });
    g.globalAlpha = ease(60, 150) * .55; g.drawImage(A.gglow, ax - 70, T0 - 32, 140, 140); g.globalCompositeOperation = 'source-over';
    CANDLES.forEach(([x, y, h], i) => { if (!ease(14 + (i >> 1) * 16, 44 + (i >> 1) * 16)) return; g.globalAlpha = 1; const X = L0 + x, Y = T0 + y - h, q = Math.sin(t * .13 + i * 1.9), s = q > .5 ? 1 : 0; g.fillStyle = '#f08420'; g.fillRect(X - 1, Y - 5, 3, 4); g.fillRect(X + (q > .8 ? 1 : 0), Y - 7 - s, 1, 3); g.fillStyle = '#ffe48c'; g.fillRect(X, Y - 5 - s, 1, 4); });
    // one monarch settles on the frame
    const k = ease(110, 330), bx = ax + 78 - k * 61 + Math.sin(t * .045) * 13 * (1 - k), by = T0 - 20 + k * 36 + Math.sin(t * .08) * 7 * (1 - k), rest = k >= 1; g.globalAlpha = ease(110, 150); const wing = rest ? [0, 0, 1, 2, 2, 1][Math.floor(t / 16) % 6] : [0, 1, 2, 1][Math.floor(t / 5) % 4]; g.drawImage(fly[wing], Math.round(bx - 8), Math.round(by - 7));
    for (let i = 0; i < 6; i++) { const q = (t * .22 + hash(i, 81) * 260) % (VH + 20), x = hash(i, 82) * VW + Math.sin(t * .012 + i * 2) * 14; g.globalAlpha = .55; g.fillStyle = A.petal[i % 3]; g.fillRect(Math.round(x), Math.round(q - 10), 2, 2); }
    const mx = side ? Math.round(VW * .735) : ax, cols = side ? Math.floor((VW * .47) / 6) : Math.floor((VW - 20) / 6), body = wrap('who we know is still here with us every moment of every day.', Math.min(cols, 31)), ns = VW >= 380 || !side && VH > 260 ? 3 : 2; let y = side ? Math.round(VH / 2 - 46) : ay + (VH > 260 ? 24 : 6);
    g.globalAlpha = ease(70, 130); textMix(g, 'In loving memory of', mx, y, '#eadfd0', 1, 1); y += 15; g.globalAlpha = ease(100, 170); textMix(g, 'Papa Jack,', mx, y, '#fff6d8,#ffdf90,#f7b54c', ns, 1); y += ns * 7 + 11; g.globalAlpha = ease(150, 220); for (const l of body) { textMix(g, l, mx, y, '#eadfd0', 1, 1); y += 12; }
    if (t > 300 && (side || VH > 260)) { g.globalAlpha = Math.min(.6, (t - 300) / 90); textMix(g, Pad.used ? 'Press A' : touch ? 'Tap to continue' : 'Press Enter', side ? mx : ax, VH - (VH > 240 ? 14 : 11), '#a890b8', 1, 1); } g.globalAlpha = 1;
  }
  return { start() { t = 0; }, step() { t++; }, draw, get t() { return t; } };
})();
