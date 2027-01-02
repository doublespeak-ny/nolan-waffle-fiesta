'use strict';
/* Shared leaderboard. DB_URL is the Firebase Realtime Database address; when empty, scores stay on this device. */
const DB_URL = '';
const Board = (() => {
  const db = (window.__DB || DB_URL).replace(/\/+$/, ''), get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const B = { on: !!db, rows: get('nolan-board', []), mine: null, note: '', busy: false };
  const clean = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[’‘]/g, "'").replace(/[^A-Z0-9 .!'-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 10).trim();
  const sort = a => a.sort((x, y) => y.score - x.score || x.t - y.t).slice(0, 50);
  const call = async (q, o = {}) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(db + '/scores.json' + q, { ...o, signal: c.signal }); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status }); return await r.json(); } finally { clearTimeout(t); } };
  const send = r => call('', { method: 'POST', body: JSON.stringify({ name: r.name, score: r.score, t: { '.sv': 'timestamp' } }) });
  async function flush() { // scores that could not be sent earlier (bad signal) go out on the next visit
    const q = get('nolan-pending', []); if (!q.length) return; const left = [];
    for (const r of q) try { const id = (await send(r)).name; if (B.mine === r.id) B.mine = id; } catch (e) { if (!(e.status >= 400 && e.status < 500)) left.push(r); }
    put('nolan-pending', left);
  }
  B.load = async () => {
    if (!db || B.busy) return; B.busy = true;
    try { await flush(); const d = await call('?orderBy=%22score%22&limitToLast=50') || {}; const rows = Object.entries(d).filter(([, r]) => r && typeof r.name === 'string' && Number.isFinite(r.score)).map(([id, r]) => ({ id, name: clean(r.name) || '???', score: Math.round(r.score), t: +r.t || 0 })); B.rows = sort([...rows, ...get('nolan-pending', [])]); put('nolan-board', B.rows); B.note = ''; }
    catch (e) { B.note = 'OFFLINE'; } finally { B.busy = false; }
  };
  B.submit = async (name, score, test) => {
    const r = { id: 'me' + Date.now(), name: clean(name), score: Math.round(score), t: Date.now() }; if (!r.name) return false; B.mine = r.id; B.rows = sort([...B.rows, r]);
    if (test) { B.note = 'TEST RUN: NOT SAVED'; return true; } put('nolan-name', r.name); if (!db) { put('nolan-board', B.rows); return true; }
    put('nolan-pending', [...get('nolan-pending', []), r]); while (B.busy) await new Promise(f => setTimeout(f, 100)); await B.load(); return true;
  };
  B.name = () => get('nolan-name', ''); B.clean = clean; return B;
})();
