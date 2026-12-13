// Landlord Simulator — V5: drawing ground-floor businesses (inside view, shopfront in the outside view, customers)
(function () {
  const L = LL, A = LL.art;
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const dimc = (c, k) => { if (k >= 1 || c[0] !== '#') return c; const [r, g, b] = hex(c); return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`; };
  const WALL = { cafe: '#f6e3c8', bakery: '#fbeed8', bar: '#4a2c48', pub: '#5a3a2a', shop: '#e4f2e6', kiosk: '#fff0c4', salon: '#fbe0ea', gym: '#dde6f0', office: '#eef0f4' };
  const FLOOR = { cafe: '#b8865a', bakery: '#c8a070', bar: '#2a1a28', pub: '#6a4428', shop: '#c8ccd4', kiosk: '#d8c8a0', salon: '#f0f0f0', gym: '#3a4048', office: '#a8b0c0' };
  const WORKER = { skin: 2, hair: 'short', hairc: 1, face: 'round', eyes: 'dot', beard: 'none', glasses: 'none', hat: 'none', outfit: 3, acc: 'none' };
  let CUST = null; const cust = k => { if (!CUST) CUST = Array.from({ length: 10 }, (_, n) => L.randomAvatar(20 + (n * 7) % 50)); return CUST[k % CUST.length]; };
  A.bizCustomers = (S, b, hour) => { if (!L.bizRun(b) || !L.bizOpen(b, hour)) return 0; const busy = L.BIZ[b.t].open; const peak = b.t === 'bar' ? (hour >= 20 || hour < 1) : b.t === 'cafe' ? (hour >= 7.5 && hour < 10) || (hour >= 12 && hour < 14) : true; return Math.max(0, Math.min(4, Math.round(b.h / 28 + (peak ? 1 : -.5)))); };

  // pad: room kept clear on the left for the unit number inside
  function face(S, u) { const b = u.biz; if (!L.bizRun(b)) return null; return L.bizFace(S, u) || (b.mine ? { avatar: S.landlord.avatar, age: S.landlord.age || 35 } : null); }
  function badge(ctx, x, y, lg) { ctx.fillStyle = '#2a2040'; ctx.fillRect(x - 1, y - 1, 9, 9); ctx.fillStyle = lg.c1; if (lg.shape === 'round') { ctx.fillRect(x + 1, y, 5, 7); ctx.fillRect(x, y + 1, 7, 5); } else if (lg.shape === 'diamond') { for (let k = 0; k < 4; k++) ctx.fillRect(x + 3 - k, y + k, 1 + k * 2, 1); for (let k = 0; k < 3; k++) ctx.fillRect(x + 1 + k, y + 4 + k, 5 - k * 2, 1); } else ctx.fillRect(x, y, 7, 7); ctx.fillStyle = lg.c2; ctx.fillRect(x + 2, y + 2, 3, 3); }
  function sign(ctx, r, txt, bg, fg, y, pad, lg) {
    pad = (pad || 0) + (lg ? 10 : 0); const max = Math.max(3, Math.floor((r.w - pad - 10) / 4)); let s = txt.toUpperCase().replace(/[^A-Z0-9 &'-]/g, ''); if (s.length > max) s = s.replace(/^THE /, ''); if (s.length > max) s = s.split(' ').reduce((o, w) => (o + ' ' + w).trim().length <= max ? (o + ' ' + w).trim() : o, '') || s.slice(0, max); s = s.trim(); const tw = s.length * 4 + 5; const sx = r.x + pad + Math.round((r.w - pad - tw) / 2);
    ctx.fillStyle = '#2a2040'; ctx.fillRect(sx - 1, y - 1, tw + 2, 9); ctx.fillStyle = bg; ctx.fillRect(sx, y, tw, 7); ctx.fillStyle = fg; A.drawText(ctx, s, sx + 3, y + 1);
    if (lg) badge(ctx, sx - 10, y, lg);
  }
  function table(ctx, x, fl, d) { ctx.fillStyle = dimc('#8a5a3a', d); ctx.fillRect(x, fl - 9, 10, 2); ctx.fillRect(x + 4, fl - 7, 2, 7); ctx.fillRect(x + 2, fl - 1, 6, 1); }
  function stool(ctx, x, fl, d, c) { ctx.fillStyle = dimc(c || '#c8484a', d); ctx.fillRect(x, fl - 8, 6, 2); ctx.fillStyle = dimc('#5a5068', d); ctx.fillRect(x + 2, fl - 6, 2, 6); }
  function shelf(ctx, x, y, w, d, cols, k) { ctx.fillStyle = dimc('#8a6a4a', d); ctx.fillRect(x, y + 5, w, 1); for (let q = 0; q < w - 2; q += 3) { ctx.fillStyle = dimc(cols[(q / 3 + k) % cols.length], d); ctx.fillRect(x + 1 + q, y + 1 + (q % 2), 2, 4 - (q % 2)); } }

  A.drawBizUnit = function (ctx, S, lay, u, i, t, hour, selected) {
    const r = lay.rects[i]; const night = A.isNight(hour); const fl = r.y + r.h - 4; const b = u.biz; const c = u.bizConv;
    // under construction: bare plaster, a worker and dust
    if (c) {
      const d = night ? .45 : 1; ctx.fillStyle = dimc('#d8d0c4', d); ctx.fillRect(r.x, r.y, r.w, r.h); ctx.fillStyle = dimc('#c4bcb0', d); for (let x = r.x + 3; x < r.x + r.w; x += 7) for (let y = r.y + 3; y < fl - 4; y += 6) ctx.fillRect(x + (y % 2), y, 2, 1);
      ctx.fillStyle = dimc('#9a8a7a', d); ctx.fillRect(r.x, fl, r.w, 4);
      ctx.fillStyle = '#ffd040'; for (let xx = r.x; xx < r.x + r.w - 3; xx += 8) ctx.fillRect(xx, fl - 3, 4, 3); ctx.fillStyle = '#2a2040'; for (let xx = r.x + 4; xx < r.x + r.w - 3; xx += 8) ctx.fillRect(xx, fl - 3, 4, 3);
      if (!night) { const wx = r.x + 8 + Math.round((Math.sin(t / 900 + i) * .5 + .5) * (r.w - 24)); A.sprite(ctx, WORKER, wx, fl - 18, Math.floor(t / 220), 'stand', 'carpenter', 40); ctx.fillStyle = 'rgba(230,220,200,.6)'; for (let q = 0; q < 4; q++) { const ph = ((t / 1200) + q * .25) % 1; ctx.fillRect(Math.round(r.x + 10 + q * (r.w - 20) / 3), Math.round(fl - 4 - ph * 14), 3, 2); } }
      if (c.to !== 'apt') sign(ctx, r, 'Shop fitting', '#fff4dc', '#2a2040', r.y + 3, 11);
      tag(ctx, r, i, selected); return;
    }
    const v = b.v; const p = face(S, u); const open = !!p && L.bizOpen(b, hour); const lg = b.mine && b.mine.logo; const d = open ? 1 : night ? .4 : .75; const T = L.BIZ[b.t];
    ctx.fillStyle = dimc(WALL[v] || '#eee', d); ctx.fillRect(r.x, r.y, r.w, r.h);
    // floor: tiles or boards
    ctx.fillStyle = dimc(FLOOR[v] || '#aaa', d); ctx.fillRect(r.x, fl, r.w, 4); ctx.fillStyle = dimc('#000000', .2); for (let x = r.x + 3; x < r.x + r.w; x += 6) ctx.fillRect(x, fl + 1, 1, 3);
    if (v === 'bar' || v === 'pub') { ctx.fillStyle = dimc(v === 'pub' ? '#7a4a2a' : '#6a3a5a', d); ctx.fillRect(r.x, fl - 12, r.w, 10); ctx.fillStyle = dimc('#000000', .25); for (let x = r.x + 4; x < r.x + r.w; x += 8) ctx.fillRect(x, fl - 12, 1, 10); }
    // the type's furniture
    const W = r.w, X = r.x; const cx = X + Math.round(W * .62);
    if (!b.t) {
      // an empty space: bare walls, a stepladder and paint pots
      ctx.fillStyle = dimc('#d8d4e0', d); ctx.fillRect(r.x, r.y, r.w, fl - r.y); ctx.fillStyle = dimc('#c4c0d0', d); ctx.fillRect(r.x, fl - 6, r.w, 2);
      ctx.fillStyle = dimc('#9a8a7a', d); ctx.fillRect(X + 10, fl - 16, 2, 16); ctx.fillRect(X + 18, fl - 16, 2, 16); for (let y = fl - 13; y < fl; y += 4) ctx.fillRect(X + 10, y, 10, 1);
      ctx.fillStyle = dimc('#e8e8f0', d); ctx.fillRect(X + W - 18, fl - 6, 6, 6); ctx.fillStyle = dimc('#4c8cff', d); ctx.fillRect(X + W - 18, fl - 6, 6, 2); ctx.fillStyle = dimc('#e8e8f0', d); ctx.fillRect(X + W - 10, fl - 5, 5, 5);
      if (b.ad) { ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 6, r.y + 14, 12, 9); ctx.fillStyle = '#ff7a59'; ctx.fillRect(cx - 4, r.y + 16, 8, 1); ctx.fillRect(cx - 4, r.y + 18, 6, 1); ctx.fillRect(cx - 4, r.y + 20, 7, 1); }
    } else if (b.t === 'cafe') {
      shelf(ctx, X + 4, r.y + 8, Math.min(30, W * .35), d, v === 'bakery' ? ['#c8884a', '#e0a860', '#a8683a'] : ['#ffffff', '#c8884a', '#ff9ab8', '#7ad0ff'], i);
      ctx.fillStyle = dimc('#8a5a3a', d); ctx.fillRect(cx - 4, fl - 12, Math.min(34, X + W - cx), 12); ctx.fillStyle = dimc('#fff4e0', d); ctx.fillRect(cx - 4, fl - 13, Math.min(34, X + W - cx), 2);
      ctx.fillStyle = dimc('#9aa0b0', d); ctx.fillRect(cx + 14, fl - 20, 7, 7); ctx.fillStyle = open ? '#ff5050' : dimc('#803030', d); ctx.fillRect(cx + 15, fl - 19, 1, 1);
      if (v === 'bakery') { ctx.fillStyle = dimc('#e0a860', d); for (let q = 0; q < 3; q++) ctx.fillRect(cx - 2 + q * 5, fl - 16, 4, 3); } else { ctx.fillStyle = dimc('#ff9ab8', d); ctx.fillRect(cx, fl - 16, 4, 3); ctx.fillStyle = dimc('#ffffff', d); ctx.fillRect(cx + 5, fl - 16, 4, 3); }
      table(ctx, X + 8, fl, d); if (W > 70) table(ctx, X + 26, fl, d);
      if ((b.up || {}).oven) { ctx.fillStyle = dimc('#5a5068', d); ctx.fillRect(X + W - 14, fl - 22, 11, 22); ctx.fillStyle = open ? '#ff9a3c' : dimc('#803020', d); ctx.fillRect(X + W - 12, fl - 14, 7, 4); }
    } else if (b.t === 'bar') {
      shelf(ctx, cx - 6, r.y + 8, Math.min(32, X + W - cx + 2), d, ['#40d878', '#ffd040', '#ff5a6e', '#7ad0ff', '#b07ae0'], i); shelf(ctx, cx - 6, r.y + 16, Math.min(32, X + W - cx + 2), d, ['#a86a3a', '#e8e8f0', '#40d878'], i + 2);
      ctx.fillStyle = dimc(v === 'pub' ? '#8a5a2a' : '#3a2a4a', d); ctx.fillRect(cx - 8, fl - 12, Math.min(36, X + W - cx + 4), 12); ctx.fillStyle = dimc('#c8a060', d); ctx.fillRect(cx - 8, fl - 13, Math.min(36, X + W - cx + 4), 2);
      if (v === 'pub') { ctx.fillStyle = dimc('#d8d8e0', d); ctx.fillRect(cx, fl - 18, 1, 5); ctx.fillRect(cx + 4, fl - 18, 1, 5); }
      stool(ctx, cx - 16, fl, d, '#c8484a'); if (W > 70) stool(ctx, X + 10, fl, d, '#c8484a');
      if (open && night) { const k = Math.floor(t / 400) % 3; ctx.fillStyle = ['rgba(255,80,180,.16)', 'rgba(80,200,255,.16)', 'rgba(255,220,80,.12)'][k]; ctx.fillRect(r.x, r.y, r.w, r.h); }
    } else if (b.t === 'shop') {
      const sw = Math.min(W - 26, 44); for (let row = 0; row < 3; row++) shelf(ctx, X + 4, r.y + 7 + row * 8, sw, d, ['#ff5a6e', '#ffd040', '#40d878', '#29adff', '#ff9a3c', '#ffffff'], i + row);
      if ((b.up || {}).fridge) { ctx.fillStyle = dimc('#d8e8f8', d); ctx.fillRect(X + W - 13, fl - 26, 10, 26); ctx.fillStyle = open ? '#9ad0ff' : dimc('#6a8aaa', d); ctx.fillRect(X + W - 12, fl - 25, 8, 11); ctx.fillRect(X + W - 12, fl - 12, 8, 10); }
      ctx.fillStyle = dimc('#5a5068', d); ctx.fillRect(cx, fl - 10, 16, 10); ctx.fillStyle = dimc('#2a2040', d); ctx.fillRect(cx + 4, fl - 15, 8, 5); ctx.fillStyle = open ? '#40d878' : dimc('#205a30', d); ctx.fillRect(cx + 5, fl - 14, 4, 2);
    } else {
      if (v === 'salon') { for (let q = 0; q < (W > 70 ? 2 : 1); q++) { const mx = X + 6 + q * 26; ctx.fillStyle = dimc('#c8e8ff', d); ctx.fillRect(mx, r.y + 8, 12, 14); ctx.fillStyle = dimc('#ffffff', d); ctx.fillRect(mx + 2, r.y + 10, 2, 6); ctx.fillStyle = dimc('#2a2040', d); ctx.fillRect(mx + 1, fl - 10, 10, 3); ctx.fillRect(mx + 2, fl - 7, 2, 7); ctx.fillRect(mx + 8, fl - 7, 2, 7); ctx.fillStyle = dimc('#ff7ab8', d); ctx.fillRect(mx + 1, fl - 16, 3, 6); } }
      else if (v === 'gym') { ctx.fillStyle = dimc('#2a2a3a', d); ctx.fillRect(X + 6, fl - 8, 22, 8); ctx.fillStyle = dimc('#40d878', d); ctx.fillRect(X + 7, fl - 9, 20, 1); ctx.fillStyle = dimc('#5a5068', d); ctx.fillRect(X + 24, fl - 20, 2, 12); for (let q = 0; q < 3; q++) { ctx.fillStyle = dimc('#3a3a48', d); ctx.fillRect(X + W - 26 + q * 7, fl - 6, 5, 3); ctx.fillRect(X + W - 26 + q * 7 + 2, fl - 8, 1, 5); } ctx.fillStyle = dimc('#4c8cff', d); ctx.fillRect(X + W - 28, r.y + 8, 22, 3); }
      else { for (let q = 0; q < (W > 70 ? 2 : 1); q++) { const dx = X + 6 + q * 30; ctx.fillStyle = dimc('#c8a070', d); ctx.fillRect(dx, fl - 10, 20, 2); ctx.fillRect(dx + 1, fl - 8, 2, 8); ctx.fillRect(dx + 17, fl - 8, 2, 8); ctx.fillStyle = dimc('#2a2040', d); ctx.fillRect(dx + 6, fl - 18, 10, 7); ctx.fillStyle = open ? '#7ad0ff' : dimc('#2a3a58', d); ctx.fillRect(dx + 7, fl - 17, 8, 5); } ctx.fillStyle = dimc('#40a860', d); ctx.fillRect(X + W - 10, fl - 12, 6, 12); ctx.fillStyle = dimc('#3fb06a', d); ctx.fillRect(X + W - 12, fl - 18, 10, 7); }
    }
    // the owner behind the counter, customers in front
    if (p && open) { const ox = b.t === 'studio' ? X + Math.round(W * .45) : cx + 2; A.sprite(ctx, p.avatar, Math.min(X + W - 13, ox), fl - 18, Math.floor(t / 400), 'stand', 'bizowner', p.age); }
    const n = A.bizCustomers(S, b, hour);
    for (let k = 0; k < n; k++) { const span = Math.max(10, W - 30); const cx2 = X + 4 + Math.round(((k * 37 + i * 13 + Math.floor(t / 4000) * 11) % span)); A.sprite(ctx, cust(k + i * 3), cx2, fl - 18 - (Math.floor(t / 300 + k) % 2 && b.t === 'studio' && v === 'gym' ? 1 : 0), Math.floor(t / 260) + k, 'stand', null, 30); }
    // lamps
    if (open && night) { ctx.fillStyle = 'rgba(255,220,120,.14)'; ctx.fillRect(r.x, r.y, r.w, r.h); }
    // the name board along the top; empty spaces show a sign
    sign(ctx, r, p ? L.bizName(b) : 'To let', lg ? lg.c1 : p ? T.col : '#ffffff', lg ? (lg.c2 === lg.c1 ? '#2a2040' : lg.c2) : p ? '#ffffff' : '#2a2040', r.y + 2, 11, lg);
    if (p && !open) { const s = 'CLOSED'; const tw = s.length * 4 + 5, sx = r.x + Math.round((r.w - tw) / 2); ctx.fillStyle = '#ff5a6e'; ctx.fillRect(sx, r.y + 24, tw, 9); ctx.fillStyle = '#ffffff'; A.drawText(ctx, s, sx + 3, r.y + 26); }
    if (b.upW) { ctx.fillStyle = '#ffd040'; for (let xx = r.x; xx < r.x + r.w - 3; xx += 8) ctx.fillRect(xx, r.y + r.h - 7, 4, 3); }
    if (b.h < 35 && p) { const g = .3 + .2 * Math.sin(t / 400); ctx.strokeStyle = `rgba(255,170,60,${g})`; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h); }
    tag(ctx, r, i, selected);
  };
  function tag(ctx, r, i, selected) {
    ctx.fillStyle = 'rgba(42,32,64,.7)'; ctx.fillRect(r.x + 1, r.y + 1, 9, 8); ctx.fillStyle = '#ffffff'; A.drawText(ctx, String(i + 1), r.x + 3, r.y + 2);
    if (selected) { ctx.strokeStyle = '#ffb040'; ctx.lineWidth = 2; ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2); }
    if (A.highlight === i) { const a = .45 + .35 * Math.sin(performance.now() / 160); ctx.strokeStyle = `rgba(255,122,89,${a})`; ctx.lineWidth = 3; ctx.strokeRect(r.x - .5, r.y - .5, r.w + 1, r.h + 1); }
  }

  // outside view: a shopfront with an awning, a big window and the name; customers stroll in from the street
  function front(ctx, S, lay, u, i, t, hour) {
    const r = lay.rects[i]; const night = A.isNight(hour); const b = u.biz; const fl = r.y + r.h - 4;
    if (u.bizConv) { ctx.fillStyle = '#c8b898'; ctx.fillRect(r.x + 2, r.y + 8, r.w - 4, r.h - 8); ctx.fillStyle = '#ffd040'; for (let xx = r.x + 2; xx < r.x + r.w - 5; xx += 8) ctx.fillRect(xx, r.y + 8, 4, r.h - 8); return; }
    const p = face(S, u); const open = !!p && L.bizOpen(b, hour); const T = L.BIZ[b.t]; const lg = b.mine && b.mine.logo;
    const wx = r.x + 4, ww = r.w - 8; const wy = r.y + 16, wh = fl - wy;
    ctx.fillStyle = '#3a3448'; ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 1);
    ctx.fillStyle = open ? (night ? '#ffd86a' : '#bfe4ff') : night ? '#2a3058' : '#8ab0d0'; ctx.fillRect(wx, wy, ww, wh);
    if (open) { const n = A.bizCustomers(S, b, hour); for (let k = 0; k < Math.min(3, n + 1); k++) { ctx.fillStyle = 'rgba(42,32,64,.35)'; const sx = wx + 6 + ((k * 23 + i * 7) % Math.max(8, ww - 14)); ctx.fillRect(sx, fl - 12, 5, 12); ctx.fillRect(sx + 1, fl - 15, 3, 3); } }
    ctx.fillStyle = '#3a3448'; ctx.fillRect(wx + Math.round(ww * .66), wy, 1, wh);
    // door
    const dx = wx + ww - 12; ctx.fillStyle = '#5a3a2a'; ctx.fillRect(dx, fl - 20, 10, 20); ctx.fillStyle = open ? '#ffe8a0' : '#8ab0d0'; ctx.fillRect(dx + 2, fl - 18, 6, 8); ctx.fillStyle = '#ffd040'; ctx.fillRect(dx + 8, fl - 9, 1, 2);
    // awning
    const col = lg ? lg.c1 : p ? T.col : '#a8a0b0'; for (let x = r.x + 1; x < r.x + r.w - 1; x += 6) { ctx.fillStyle = ((x - r.x) / 6 | 0) % 2 ? '#ffffff' : col; ctx.fillRect(x, wy - 6, Math.min(6, r.x + r.w - 1 - x), 5); }
    ctx.fillStyle = col; for (let x = r.x + 1; x < r.x + r.w - 1; x += 6) ctx.fillRect(x + 1, wy - 1, 4, 1);
    sign(ctx, r, p ? L.bizName(b) : 'To let', p ? '#fff4dc' : '#ffffff', '#2a2040', r.y + 3, 0, lg);
    if ((b.up || {}).terrace && open && !night) { for (let k = 0; k < 2; k++) { const tx = r.x + 6 + k * 14; ctx.fillStyle = '#ffffff'; ctx.fillRect(tx, lay.by + lay.bh + 2, 8, 1); ctx.fillRect(tx + 3, lay.by + lay.bh + 3, 1, 3); } }
    if ((b.up || {}).neon && open) { const on = Math.floor(t / 600) % 5; ctx.fillStyle = on ? '#ff4fd8' : '#a03080'; ctx.fillRect(wx + 3, wy + 3, 10, 1); ctx.fillRect(wx + 3, wy + 3, 1, 5); ctx.fillRect(wx + 12, wy + 3, 1, 5); ctx.fillRect(wx + 3, wy + 8, 10, 1); }
  }
  // people walking in from the street while it's open
  function walkers(ctx, S, lay, u, i, t, hour) {
    const b = u.biz; if (!L.bizRun(b) || u.bizConv) return; const n = A.bizCustomers(S, b, hour); if (!n) return; const r = lay.rects[i]; const gy = lay.by + lay.bh; const door = r.x + r.w - 10;
    for (let k = 0; k < Math.min(2, n); k++) {
      const cyc = 9000 + k * 2300, ph = ((t + i * 1700 + k * 4100) % cyc) / cyc; if (ph > .7) continue; const fromLeft = (k + i) % 2 === 0; const start = fromLeft ? 4 : lay.W - 16; const x = Math.round(start + (door - start) * (ph / .7));
      A.sprite(ctx, cust(k + 5 + i), x, gy - 18, Math.floor(t / 180) + k, 'stand', null, 30);
    }
  }
  const oldDraw = A.drawBuilding;
  A.drawBuilding = function (ctx, S, t, hour, sel, wk) {
    const lay = oldDraw.apply(this, arguments); if (!S || !S.building || S.preview || !S.building.units.some(u => u.biz || u.bizConv)) return lay;
    const FAC = A.facadeOn && A.facadeOn(S);
    S.building.units.forEach((u, i) => { if (!u.biz && !u.bizConv) return; if (FAC) front(ctx, S, lay, u, i, t, hour); walkers(ctx, S, lay, u, i, t, hour); });
    return lay;
  };
})();
