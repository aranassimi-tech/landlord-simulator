// Landlord Simulator — V5: drawing ground-floor businesses (inside view, shopfront in the outside view, customers)
(function () {
  const L = LL, A = LL.art;
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const dimc = (c, k) => { if (k >= 1 || c[0] !== '#') return c; const [r, g, b] = hex(c); return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`; };
  const WALL = { cafe: '#f6e3c8', bakery: '#fbeed8', pizzeria: '#fbe6d0', sushi: '#f4ece0', icecream: '#fff0f6', pub: '#5a3a2a', winebar: '#3a1e2e', corner: '#e4f2e6', florist: '#eaf8ee', bookshop: '#f2e6d2', petshop: '#e2f4ee', barber: '#fbe0ea', laundromat: '#e6f2fb', gym: '#dde6f0', tattoo: '#2e2436', arcade: '#1e1a3a' };
  const FLOOR = { cafe: '#b8865a', bakery: '#c8a070', pizzeria: '#a85a3a', sushi: '#4a3020', icecream: '#ffc8dc', pub: '#6a4428', winebar: '#2a1a20', corner: '#c8ccd4', florist: '#8aa070', bookshop: '#8a6040', petshop: '#a8c8b8', barber: '#f0f0f0', laundromat: '#c8d4e0', gym: '#3a4048', tattoo: '#1a1420', arcade: '#2a2050' };
  const R = (ctx, c, d, x, y, w, h) => { ctx.fillStyle = dimc(c, d); ctx.fillRect(x, y, w, h); };
  const WORKER = { skin: 2, hair: 'short', hairc: 1, face: 'round', eyes: 'dot', beard: 'none', glasses: 'none', hat: 'none', outfit: 3, acc: 'none' };
  let CUST = null; const cust = k => { if (!CUST) CUST = Array.from({ length: 10 }, (_, n) => L.randomAvatar(20 + (n * 7) % 50)); return CUST[k % CUST.length]; };
  A.bizCustomers = (S, b, hour) => { if (!L.bizRun(b) || !L.bizOpen(b, hour)) return 0; const busy = L.BIZ[b.t].open; const peak = b.t === 'bar' ? (hour >= 20 || hour < 1) : b.t === 'cafe' ? (hour >= 7.5 && hour < 10) || (hour >= 12 && hour < 14) : true; return Math.max(0, Math.min(4, Math.round(b.h / 28 + (peak ? 1 : -.5)))); };

  // pad: room kept clear on the left for the unit number inside
  function face(S, u) { const b = u.biz; if (!L.bizRun(b)) return null; return L.bizFace(S, u) || (b.mine ? { avatar: S.landlord.avatar, age: S.landlord.age || 35 } : null); }
  function badge(ctx, x, y, lg) { ctx.fillStyle = '#2a2040'; ctx.fillRect(x - 1, y - 1, 9, 9); ctx.fillStyle = lg.c1; if (lg.shape === 'round') { ctx.fillRect(x + 1, y, 5, 7); ctx.fillRect(x, y + 1, 7, 5); } else if (lg.shape === 'diamond') { for (let k = 0; k < 4; k++) ctx.fillRect(x + 3 - k, y + k, 1 + k * 2, 1); for (let k = 0; k < 3; k++) ctx.fillRect(x + 1 + k, y + 4 + k, 5 - k * 2, 1); } else ctx.fillRect(x, y, 7, 7); ctx.fillStyle = lg.c2; ctx.fillRect(x + 2, y + 2, 3, 3); }
  function sign(ctx, r, txt, bg, fg, y, pad, lg) {
    pad = (pad || 0) + (lg ? 10 : 0); const max = Math.max(3, Math.floor((r.w - pad - 10) / 4)); let s = txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 &'-]/g, ''); if (s.length > max) s = s.replace(/^THE /, ''); if (s.length > max) s = s.split(' ').reduce((o, w) => (o + ' ' + w).trim().length <= max ? (o + ' ' + w).trim() : o, '') || s.slice(0, max); s = s.trim(); const tw = s.length * 4 + 5; const sx = r.x + pad + Math.round((r.w - pad - tw) / 2);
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
    const v = b.t ? (L.bizDef(b) || {}).key || b.v : b.v; const p = face(S, u); const open = !!p && L.bizOpen(b, hour); const lg = b.mine && b.mine.logo; const d = open ? 1 : night ? .4 : .75; const T = (b.t && L.bizDef(b)) || L.BIZ[b.t];
    ctx.fillStyle = dimc(WALL[v] || '#eee', d); ctx.fillRect(r.x, r.y, r.w, r.h);
    // floor: tiles or boards
    ctx.fillStyle = dimc(FLOOR[v] || '#aaa', d); ctx.fillRect(r.x, fl, r.w, 4); ctx.fillStyle = dimc('#000000', .2); for (let x = r.x + 3; x < r.x + r.w; x += 6) ctx.fillRect(x, fl + 1, 1, 3);
    if (v === 'pub' || v === 'winebar') { ctx.fillStyle = dimc(v === 'pub' ? '#7a4a2a' : '#4a2030', d); ctx.fillRect(r.x, fl - 12, r.w, 10); ctx.fillStyle = dimc('#000000', .25); for (let x = r.x + 4; x < r.x + r.w; x += 8) ctx.fillRect(x, fl - 12, 1, 10); }
    // the type's furniture
    const W = r.w, X = r.x; const cx = X + Math.round(W * .62);
    if (!b.t) {
      // an empty space: bare walls, a stepladder and paint pots
      ctx.fillStyle = dimc('#d8d4e0', d); ctx.fillRect(r.x, r.y, r.w, fl - r.y); ctx.fillStyle = dimc('#c4c0d0', d); ctx.fillRect(r.x, fl - 6, r.w, 2);
      ctx.fillStyle = dimc('#9a8a7a', d); ctx.fillRect(X + 10, fl - 16, 2, 16); ctx.fillRect(X + 18, fl - 16, 2, 16); for (let y = fl - 13; y < fl; y += 4) ctx.fillRect(X + 10, y, 10, 1);
      ctx.fillStyle = dimc('#e8e8f0', d); ctx.fillRect(X + W - 18, fl - 6, 6, 6); ctx.fillStyle = dimc('#4c8cff', d); ctx.fillRect(X + W - 18, fl - 6, 6, 2); ctx.fillStyle = dimc('#e8e8f0', d); ctx.fillRect(X + W - 10, fl - 5, 5, 5);
      if (b.ad) { ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 6, r.y + 14, 12, 9); ctx.fillStyle = '#ff7a59'; ctx.fillRect(cx - 4, r.y + 16, 8, 1); ctx.fillRect(cx - 4, r.y + 18, 6, 1); ctx.fillRect(cx - 4, r.y + 20, 7, 1); }
    } else if (v === 'cafe' || v === 'bakery') {
      shelf(ctx, X + 4, r.y + 8, Math.min(30, W * .35), d, v === 'bakery' ? ['#c8884a', '#e0a860', '#a8683a'] : ['#ffffff', '#c8884a', '#ff9ab8', '#7ad0ff'], i);
      R(ctx, '#8a5a3a', d, cx - 4, fl - 12, Math.min(34, X + W - cx), 12); R(ctx, '#fff4e0', d, cx - 4, fl - 13, Math.min(34, X + W - cx), 2);
      if (v === 'bakery') { for (let q = 0; q < 3; q++) R(ctx, '#e0a860', d, cx - 2 + q * 5, fl - 16, 4, 3); R(ctx, '#c8884a', d, X + 4, r.y + 18, 10, 4); R(ctx, '#e0a860', d, X + 16, r.y + 18, 8, 4); }
      else { R(ctx, '#9aa0b0', d, cx + 14, fl - 20, 7, 7); ctx.fillStyle = open ? '#ff5050' : dimc('#803030', d); ctx.fillRect(cx + 15, fl - 19, 1, 1); R(ctx, '#ff9ab8', d, cx, fl - 16, 4, 3); R(ctx, '#ffffff', d, cx + 5, fl - 16, 4, 3); }
      table(ctx, X + 8, fl, d); if (W > 70) table(ctx, X + 26, fl, d);
      if ((b.up || {}).oven) { R(ctx, '#5a5068', d, X + W - 14, fl - 22, 11, 22); ctx.fillStyle = open ? '#ff9a3c' : dimc('#803020', d); ctx.fillRect(X + W - 12, fl - 14, 7, 4); }
    } else if (v === 'pizzeria') {
      // red-and-white band, a brick oven with fire, a counter with a pizza, checked tablecloths
      for (let x = X; x < X + W; x += 4) R(ctx, (x - X) / 4 % 2 ? '#ffffff' : '#e5484d', d, x, fl - 8, 4, 2);
      R(ctx, '#b85a3a', d, X + 4, fl - 22, 20, 22); R(ctx, '#a04a2a', d, X + 6, fl - 25, 16, 3); R(ctx, '#2a1a1a', d, X + 9, fl - 14, 10, 7);
      if (open) { const f = Math.floor(t / 150) % 3; ctx.fillStyle = ['#ff9a3c', '#ffd040', '#ff5a3c'][f]; ctx.fillRect(X + 10, fl - 11, 8, 4); ctx.fillStyle = '#ffd040'; ctx.fillRect(X + 12 + f, fl - 13, 2, 2); }
      for (let k = 0; k < 4; k++) R(ctx, '#d8d0c8', d, X + 8 + k * 3, fl - 30 - k % 2, 1, 4);
      R(ctx, '#e8e0d0', d, cx - 4, fl - 12, Math.min(30, X + W - cx), 12); R(ctx, '#8a5a3a', d, cx - 4, fl - 13, Math.min(30, X + W - cx), 2);
      R(ctx, '#f0c060', d, cx, fl - 16, 9, 3); R(ctx, '#e5484d', d, cx + 2, fl - 16, 1, 1); R(ctx, '#e5484d', d, cx + 5, fl - 15, 1, 1); R(ctx, '#40a860', d, cx + 7, fl - 16, 1, 1);
      if (W > 70) { R(ctx, '#e5484d', d, X + 28, fl - 10, 12, 2); R(ctx, '#ffffff', d, X + 30, fl - 10, 2, 2); R(ctx, '#ffffff', d, X + 34, fl - 10, 2, 2); R(ctx, '#8a5a3a', d, X + 33, fl - 8, 2, 8); }
    } else if (v === 'sushi') {
      // a noren curtain, a red lantern, a counter with a moving belt of plates
      R(ctx, '#2a2040', d, X + 4, r.y + 6, Math.min(36, W - 8), 6); for (let x = X + 8; x < X + Math.min(40, W - 4); x += 8) R(ctx, '#f4ece0', d, x, r.y + 6, 1, 6); R(ctx, '#e5484d', d, X + 14, r.y + 8, 6, 2);
      R(ctx, '#e5484d', d, X + W - 14, r.y + 8, 6, 8); R(ctx, '#2a2040', d, X + W - 14, r.y + 8, 6, 1); if (open && night) { ctx.fillStyle = 'rgba(255,90,90,.18)'; ctx.fillRect(X + W - 20, r.y + 4, 18, 18); }
      const cw = W - 10; R(ctx, '#8a6040', d, X + 4, fl - 12, cw, 12); R(ctx, '#9aa0b0', d, X + 4, fl - 14, cw, 2);
      const off = open ? Math.floor(t / 120) % 9 : 0; for (let x = X + 5 + off; x < X + 4 + cw - 6; x += 9) { R(ctx, ['#ffffff', '#ffd040', '#4c8cff', '#e5484d'][((x - X) / 9 | 0) % 4], d, x, fl - 16, 5, 2); R(ctx, '#ff8a6a', d, x + 1, fl - 17, 3, 1); }
      stool(ctx, X + 10, fl, d, '#2a2040'); if (W > 70) stool(ctx, X + 30, fl, d, '#2a2040');
    } else if (v === 'icecream') {
      // a big cone on the wall, a freezer counter with coloured tubs, pink checks
      for (let x = X; x < X + W; x += 4) R(ctx, (x - X) / 4 % 2 ? '#ffffff' : '#ffb8d0', d, x, fl, 4, 4);
      R(ctx, '#e0a860', d, X + 8, r.y + 14, 6, 2); R(ctx, '#e0a860', d, X + 9, r.y + 16, 4, 2); R(ctx, '#e0a860', d, X + 10, r.y + 18, 2, 2); R(ctx, '#ff9ab8', d, X + 7, r.y + 9, 8, 5); R(ctx, '#7ad0ff', d, X + 9, r.y + 7, 4, 3);
      R(ctx, '#d8e8f8', d, cx - 6, fl - 12, Math.min(34, X + W - cx + 2), 12); R(ctx, '#9ad0ff', d, cx - 6, fl - 15, Math.min(34, X + W - cx + 2), 3);
      ['#ff9ab8', '#fff4c0', '#8a5a3a', '#7ad8a0', '#c8a0ff'].forEach((c, k) => { if (cx - 4 + k * 6 < X + W - 4) R(ctx, c, d, cx - 4 + k * 6, fl - 14, 4, 2); });
      stool(ctx, X + 20, fl, d, '#ff9ab8'); if (W > 70) table(ctx, X + 30, fl, d);
    } else if (v === 'pub' || v === 'winebar') {
      if (v === 'winebar') { for (let rw = 0; rw < 3; rw++) for (let x = cx - 6; x < Math.min(X + W - 4, cx + 26); x += 4) R(ctx, ['#6a1a2a', '#3a6a2a', '#d8c060'][(rw + (x / 4 | 0) + i) % 3], d, x, r.y + 7 + rw * 5, 3, 3); R(ctx, '#2a1420', d, cx - 7, r.y + 6, Math.min(34, X + W - cx + 3), 1); }
      else { shelf(ctx, cx - 6, r.y + 8, Math.min(32, X + W - cx + 2), d, ['#40d878', '#ffd040', '#ff5a6e', '#7ad0ff', '#b07ae0'], i); shelf(ctx, cx - 6, r.y + 16, Math.min(32, X + W - cx + 2), d, ['#a86a3a', '#e8e8f0', '#40d878'], i + 2); }
      R(ctx, v === 'pub' ? '#8a5a2a' : '#3a2a3a', d, cx - 8, fl - 12, Math.min(36, X + W - cx + 4), 12); R(ctx, '#c8a060', d, cx - 8, fl - 13, Math.min(36, X + W - cx + 4), 2);
      if (v === 'pub') { R(ctx, '#d8d8e0', d, cx, fl - 18, 1, 5); R(ctx, '#d8d8e0', d, cx + 4, fl - 18, 1, 5); stool(ctx, cx - 16, fl, d, '#c8484a'); if (W > 70) stool(ctx, X + 10, fl, d, '#c8484a'); }
      else { for (let q = 0; q < (W > 70 ? 2 : 1); q++) { const tx = X + 8 + q * 20; R(ctx, '#2a1a1a', d, tx, fl - 14, 10, 2); R(ctx, '#2a1a1a', d, tx + 4, fl - 12, 2, 12); R(ctx, '#fff4c0', d, tx + 4, fl - 17, 1, 3); if (open) { ctx.fillStyle = Math.floor(t / 200 + q) % 2 ? '#ffd040' : '#ff9a3c'; ctx.fillRect(tx + 4, fl - 18, 1, 1); } } }
      if (open && night) { const k = Math.floor(t / 400) % 3; ctx.fillStyle = v === 'pub' ? ['rgba(255,200,80,.12)', 'rgba(255,180,60,.14)', 'rgba(255,220,80,.12)'][k] : 'rgba(255,120,80,.10)'; ctx.fillRect(r.x, r.y, r.w, r.h); }
    } else if (v === 'corner') {
      const sw = Math.min(W - 26, 44); for (let row = 0; row < 3; row++) shelf(ctx, X + 4, r.y + 7 + row * 8, sw, d, ['#ff5a6e', '#ffd040', '#40d878', '#29adff', '#ff9a3c', '#ffffff'], i + row);
      if ((b.up || {}).fridge) { R(ctx, '#d8e8f8', d, X + W - 13, fl - 26, 10, 26); ctx.fillStyle = open ? '#9ad0ff' : dimc('#6a8aaa', d); ctx.fillRect(X + W - 12, fl - 25, 8, 11); ctx.fillRect(X + W - 12, fl - 12, 8, 10); }
      R(ctx, '#5a5068', d, cx, fl - 10, 16, 10); R(ctx, '#2a2040', d, cx + 4, fl - 15, 8, 5); ctx.fillStyle = open ? '#40d878' : dimc('#205a30', d); ctx.fillRect(cx + 5, fl - 14, 4, 2);
    } else if (v === 'florist') {
      // buckets of flowers on the floor, hanging plants, a counter with a bouquet
      for (let k = 0; k < (W > 70 ? 5 : 3); k++) { const bx = X + 4 + k * 8; R(ctx, '#7a8a9a', d, bx, fl - 5, 6, 5); for (let q = 0; q < 3; q++) { R(ctx, '#40a860', d, bx + 1 + q * 2, fl - 11, 1, 6); R(ctx, ['#ff5aa8', '#ffd040', '#ffffff', '#e5484d', '#c8a0ff'][(k + q) % 5], d, bx + q * 2, fl - 13 - (q % 2), 3, 2); } }
      for (let k = 0; k < 3; k++) { const hx = X + 8 + k * 14; R(ctx, '#8a8098', d, hx + 2, r.y + 4, 1, 4); R(ctx, '#c8784a', d, hx, r.y + 8, 5, 3); R(ctx, '#3fb06a', d, hx - 1, r.y + 11, 2, 4); R(ctx, '#3fb06a', d, hx + 4, r.y + 11, 2, 5); }
      R(ctx, '#a8c8a0', d, cx + 2, fl - 10, Math.min(20, X + W - cx - 2), 10); R(ctx, '#ff5aa8', d, cx + 6, fl - 15, 3, 3); R(ctx, '#ffd040', d, cx + 9, fl - 14, 3, 3); R(ctx, '#40a860', d, cx + 8, fl - 12, 1, 2);
    } else if (v === 'bookshop') {
      // tall shelves full of spines, an armchair and a reading lamp
      const sw = Math.min(W - 30, 40); for (let row = 0; row < 4; row++) { R(ctx, '#6a4428', d, X + 4, r.y + 6 + row * 7 + 6, sw, 1); for (let x = X + 4; x < X + 4 + sw; x += 2) { const h = 4 + ((x * 7 + row * 3 + i) % 3); R(ctx, ['#e5484d', '#4c8cff', '#2fcf8f', '#ffd040', '#8a5a3a', '#7a5af0'][((x / 2 | 0) + row * 2) % 6], d, x, r.y + 12 + row * 7 - h, 2, h); } }
      R(ctx, '#b0303c', d, X + W - 20, fl - 9, 12, 9); R(ctx, '#b0303c', d, X + W - 20, fl - 14, 3, 6); R(ctx, '#d04050', d, X + W - 17, fl - 7, 8, 3);
      R(ctx, '#5a5068', d, X + W - 6, fl - 22, 1, 22); R(ctx, '#ffd86a', d, X + W - 9, fl - 24, 6, 3); if (open && night) { ctx.fillStyle = 'rgba(255,220,120,.14)'; ctx.fillRect(X + W - 24, fl - 24, 22, 24); }
    } else if (v === 'petshop') {
      // fish tanks with swimming fish, a cage and food sacks
      for (let k = 0; k < (W > 70 ? 2 : 1); k++) { const ax = X + 4 + k * 20; R(ctx, '#5a5068', d, ax, r.y + 22, 18, 1); R(ctx, '#7ad0ff', d, ax, r.y + 10, 18, 12); R(ctx, '#40a860', d, ax + 2, r.y + 17, 1, 5); R(ctx, '#40a860', d, ax + 14, r.y + 16, 1, 6);
        const fx = ax + 2 + Math.floor((t / 220 + k * 5) % 12); R(ctx, k ? '#ffd040' : '#ff8a3a', d, fx, r.y + 14 + k * 3, 3, 2); R(ctx, '#ffffff', d, ax + 6, r.y + 12 + (Math.floor(t / 300) % 3), 1, 1); R(ctx, '#5a5068', d, ax + 8, r.y + 22, 2, fl - r.y - 22); }
      R(ctx, '#c8c0d0', d, cx, fl - 14, 14, 1); for (let x = cx; x <= cx + 14; x += 3) R(ctx, '#c8c0d0', d, x, fl - 14, 1, 10); R(ctx, '#c8c0d0', d, cx, fl - 4, 15, 1); R(ctx, '#ffd040', d, cx + 5, fl - 9, 4, 3);
      R(ctx, '#c8a060', d, X + W - 12, fl - 9, 8, 9); R(ctx, '#2fcf8f', d, X + W - 11, fl - 6, 6, 2);
    } else if (v === 'barber') {
      for (let q = 0; q < (W > 70 ? 2 : 1); q++) { const mx = X + 6 + q * 26; R(ctx, '#c8e8ff', d, mx, r.y + 8, 12, 14); R(ctx, '#ffffff', d, mx + 2, r.y + 10, 2, 6); R(ctx, '#2a2040', d, mx + 1, fl - 10, 10, 3); R(ctx, '#2a2040', d, mx + 2, fl - 7, 2, 7); R(ctx, '#2a2040', d, mx + 8, fl - 7, 2, 7); R(ctx, '#8a3a2a', d, mx + 1, fl - 16, 3, 6); }
      // the striped pole turns while it's open
      if ((b.up || {}).pole) { const px = X + W - 8; R(ctx, '#ffffff', d, px, r.y + 8, 4, 16); const o = open ? Math.floor(t / 150) % 4 : 0; for (let y = 0; y < 16; y++) if ((y + o) % 4 < 2) R(ctx, (y + o) % 8 < 4 ? '#e5484d' : '#4c8cff', d, px + ((y + o) % 4 < 1 ? 0 : 2), r.y + 8 + y, 2, 1); R(ctx, '#c8c0d0', d, px - 1, r.y + 7, 6, 1); R(ctx, '#c8c0d0', d, px - 1, r.y + 24, 6, 1); }
    } else if (v === 'laundromat') {
      // a row of washers with round doors, spinning while it's open
      const n = (b.up || {}).machines ? Math.max(2, Math.min(6, Math.floor((W - 14) / 12))) : 2; for (let k = 0; k < n; k++) { const wx = X + 4 + k * 12; R(ctx, '#f4f6fa', d, wx, fl - 16, 11, 16); R(ctx, '#c8d0dc', d, wx, fl - 16, 11, 2); R(ctx, '#5a6070', d, wx + 2, fl - 12, 7, 7); const sp = open ? Math.floor(t / 90 + k * 2) % 4 : 0; R(ctx, ['#4c8cff', '#ff5aa8', '#ffd040', '#2fcf8f'][(k + sp) % 4], d, wx + 3 + (sp % 2) * 2, fl - 11 + (sp > 1 ? 2 : 0), 3, 3); R(ctx, '#40d878', d, wx + 8, fl - 15, 1, 1); }
      R(ctx, '#c8a070', d, X + W - 12, fl - 9, 9, 2); R(ctx, '#8a8098', d, X + W - 11, fl - 7, 1, 7); R(ctx, '#8a8098', d, X + W - 5, fl - 7, 1, 7); R(ctx, '#ff9ab8', d, X + W - 11, fl - 11, 6, 2);
      R(ctx, '#ffffff', d, X + 6, r.y + 6, 18, 5); R(ctx, '#29adff', d, X + 8, r.y + 8, 14, 1);
    } else if (v === 'gym') {
      R(ctx, '#2a2a3a', d, X + 6, fl - 8, 22, 8); R(ctx, '#40d878', d, X + 7, fl - 9, 20, 1); R(ctx, '#5a5068', d, X + 24, fl - 20, 2, 12); for (let q = 0; q < 3; q++) { R(ctx, '#3a3a48', d, X + W - 26 + q * 7, fl - 6, 5, 3); R(ctx, '#3a3a48', d, X + W - 26 + q * 7 + 2, fl - 8, 1, 5); } R(ctx, '#4c8cff', d, X + W - 28, r.y + 8, 22, 3);
    } else if (v === 'tattoo') {
      // flash art on the walls, a reclining chair and a work lamp
      for (let k = 0; k < Math.min(6, Math.floor((W - 10) / 9)); k++) { R(ctx, '#f4ece0', d, X + 4 + k * 9, r.y + 7, 7, 8); R(ctx, ['#e5484d', '#2fcf8f', '#4c8cff', '#ffd040', '#2a2040', '#ff5aa8'][(k + i) % 6], d, X + 6 + k * 9, r.y + 9, 3, 4); }
      R(ctx, '#2a2040', d, X + 8, fl - 10, 20, 3); R(ctx, '#2a2040', d, X + 24, fl - 15, 4, 6); R(ctx, '#5a5068', d, X + 16, fl - 7, 3, 7); R(ctx, '#b0303c', d, X + 9, fl - 11, 18, 1);
      R(ctx, '#5a5068', d, cx + 8, fl - 24, 1, 24); R(ctx, '#5a5068', d, cx + 2, fl - 24, 7, 1); R(ctx, open ? '#fff4c0' : '#8a8098', d, cx, fl - 23, 4, 2); if (open) { ctx.fillStyle = 'rgba(255,244,192,.12)'; ctx.fillRect(X + 4, fl - 22, 30, 22); }
    } else if (v === 'arcade') {
      // glowing game cabinets and a neon strip
      const n = (b.up || {}).machines ? Math.max(2, Math.min(5, Math.floor((W - 8) / 14))) : 2; for (let k = 0; k < n; k++) { const ax = X + 4 + k * 14; R(ctx, ['#7a5af0', '#e5484d', '#2fcf8f', '#4c8cff'][k % 4], d, ax, fl - 22, 11, 22); R(ctx, '#1a1430', d, ax + 2, fl - 19, 7, 6); if (open) { const f = Math.floor(t / 250 + k) % 3; ctx.fillStyle = ['#7ad0ff', '#ffd040', '#ff5aa8'][f]; ctx.fillRect(ax + 3, fl - 18, 5, 4); ctx.fillStyle = '#ffffff'; ctx.fillRect(ax + 3 + f, fl - 16, 1, 1); } R(ctx, '#2a2040', d, ax + 2, fl - 11, 7, 2); R(ctx, '#ff5a6e', d, ax + 3, fl - 12, 1, 1); R(ctx, '#ffd040', d, ax + 6, fl - 12, 1, 1); }
      if (open) { const k = Math.floor(t / 300) % 2; ctx.fillStyle = k ? '#ff4fd8' : '#4fd8ff'; ctx.fillRect(X + 2, r.y + 5, W - 4, 1); ctx.fillStyle = 'rgba(122,90,240,.12)'; ctx.fillRect(r.x, r.y, r.w, r.h); }
    }
    inUps(ctx, b, v, X, W, r, fl, d, open, night, t, i, cx);
    // the owner behind the counter, customers in front
    if (p && open) { const ox = v === 'laundromat' || v === 'arcade' ? X + W - 14 : b.t === 'studio' ? X + Math.round(W * .45) : cx + 2; A.sprite(ctx, p.avatar, Math.min(X + W - 13, ox), fl - 18, Math.floor(t / 400), 'stand', 'bizowner', p.age); const q2 = L.ownStaff2 && L.ownStaff2(S, b); if (q2) { const x2 = Math.min(X + W - 13, ox) - 15; A.sprite(ctx, q2.avatar, x2 < X + 2 ? Math.min(X + W - 13, ox) + 13 : x2, fl - 18, Math.floor(t / 400) + 2, 'stand', 'bizowner', q2.age); } }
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
  // what upgrades look like inside
  function inUps(ctx, b, v, X, W, r, fl, d, open, night, t, i, cx) {
    const q = b.up || {}; if (!b.t) return; const right = X + W;
    if (q.soundproof) { for (let x = X + 2; x < right - 2; x += 4) for (let y = r.y + 12; y < r.y + 18; y += 3) R(ctx, ((x + y) / 3 | 0) % 2 ? '#5a5068' : '#6a6078', d, x, y, 3, 2); }
    if (q.aircon) { R(ctx, '#f4f6fa', d, right - 18, r.y + 11, 14, 5); R(ctx, '#a8b0c0', d, right - 16, r.y + 14, 10, 1); if (open) { ctx.fillStyle = 'rgba(160,220,255,.5)'; const k = Math.floor(t / 300) % 3; ctx.fillRect(right - 15 + k, r.y + 17 + k, 1, 2); ctx.fillRect(right - 9 - k, r.y + 18 + k, 1, 2); } }
    if (q.neon && open) { const on = Math.floor(t / 500) % 6; ctx.fillStyle = on ? '#ff4fd8' : '#a03080'; const nx = X + 6, ny = r.y + 12; ctx.fillRect(nx, ny, 10, 1); ctx.fillRect(nx, ny + 5, 10, 1); ctx.fillRect(nx, ny, 1, 6); ctx.fillRect(nx + 9, ny, 1, 6); ctx.fillStyle = on ? '#4fd8ff' : '#307090'; ctx.fillRect(nx + 3, ny + 2, 4, 2); ctx.fillStyle = 'rgba(255,80,220,.10)'; ctx.fillRect(nx - 4, ny - 4, 18, 14); }
    if (q.espresso) { const ex = Math.min(right - 12, cx + 20); R(ctx, '#c8ccd4', d, ex, fl - 22, 9, 9); R(ctx, '#5a5068', d, ex + 2, fl - 15, 5, 2); R(ctx, '#e5484d', d, ex + 1, fl - 21, 2, 1); if (open) { ctx.fillStyle = 'rgba(255,255,255,.7)'; const k = Math.floor(t / 250) % 3; ctx.fillRect(ex + 3 + (k % 2), fl - 25 - k, 1, 2); } }
    if (q.woodoven) { R(ctx, '#8a3a2a', d, X + 2, fl - 26, 24, 4); R(ctx, '#c8784a', d, X + 4, fl - 28, 20, 2); for (let k = 0; k < 3; k++) R(ctx, '#6a4428', d, X + 27 + k * 2, fl - 4 - (k % 2) * 2, 2, 4 - (k % 2) * 2 + (k % 2) * 2); if (open) { ctx.fillStyle = 'rgba(255,150,60,.18)'; ctx.fillRect(X + 2, fl - 22, 26, 22); } }
    if (q.tank && v !== 'petshop') { const tx = right - 26; R(ctx, '#5a5068', d, tx, r.y + 22, 20, 1); R(ctx, '#7ad0ff', d, tx, r.y + 10, 20, 12); R(ctx, '#40a860', d, tx + 3, r.y + 16, 1, 6); R(ctx, '#ff8a3a', d, tx + 2 + Math.floor((t / 260) % 14), r.y + 14, 3, 2); R(ctx, '#ffd040', d, tx + 15 - Math.floor((t / 330) % 12), r.y + 18, 3, 2); }
    if (q.tank && v === 'petshop') { const tx = X + W - 30; R(ctx, '#5a5068', d, tx, fl - 2, 16, 2); R(ctx, '#3a8ad0', d, tx, fl - 16, 16, 14); R(ctx, '#7ad0ff', d, tx + 1, fl - 15, 14, 12); R(ctx, '#e5484d', d, tx + 2 + Math.floor((t / 240) % 10), fl - 11, 3, 2); }
    if (q.freezer) { R(ctx, '#d8e8f8', d, right - 13, fl - 26, 10, 26); ctx.fillStyle = open ? '#bfe4ff' : dimc('#6a8aaa', d); ctx.fillRect(right - 12, fl - 25, 8, 22); ['#ff9ab8', '#fff4c0', '#7ad8a0'].forEach((c, k) => R(ctx, c, d, right - 11, fl - 23 + k * 7, 6, 3)); }
    if (q.tv) { R(ctx, '#2a2040', d, X + 4, r.y + 7, 18, 11); ctx.fillStyle = open ? '#3fb06a' : dimc('#203020', d); ctx.fillRect(X + 5, r.y + 8, 16, 9); if (open) { ctx.fillStyle = '#ffffff'; ctx.fillRect(X + 12, r.y + 8, 1, 9); ctx.fillRect(X + 6 + Math.floor((t / 200) % 14), r.y + 12, 1, 1); } }
    if (q.winewall) { for (let rw = 0; rw < 4; rw++) for (let x = X + 4; x < X + 24; x += 4) R(ctx, ['#6a1a2a', '#3a6a2a', '#d8c060', '#8a1c3a'][(rw + (x / 4 | 0)) % 4], d, x, r.y + 8 + rw * 5, 3, 3); R(ctx, '#4a2a1a', d, X + 3, r.y + 7, 22, 1); }
    if (q.fridge && v !== 'corner') { R(ctx, '#d8e8f8', d, right - 13, fl - 26, 10, 26); }
    if (q.coolroom) { R(ctx, '#a8b0c0', d, right - 14, fl - 26, 12, 26); ctx.fillStyle = open ? '#d8f4ff' : dimc('#8ab0c0', d); ctx.fillRect(right - 13, fl - 25, 10, 24); ['#ff5aa8', '#ffd040', '#e5484d'].forEach((c, k) => { R(ctx, '#40a860', d, right - 11 + k * 3, fl - 14, 1, 6); R(ctx, c, d, right - 12 + k * 3, fl - 16, 3, 2); }); }
    if (q.reading) { const rx = X + Math.round(W * .5) - 8; R(ctx, '#c84a5a', d, rx - 4, fl - 1, 24, 1); R(ctx, '#8a5a3a', d, rx + 6, fl - 7, 6, 1); R(ctx, '#8a5a3a', d, rx + 8, fl - 6, 2, 6); R(ctx, '#ffffff', d, rx + 7, fl - 9, 3, 2); R(ctx, '#4c8cff', d, rx - 4, fl - 8, 8, 8); R(ctx, '#4c8cff', d, rx - 4, fl - 13, 2, 6); }
    if (q.coffee) { const ccx = v === 'laundromat' ? X + W - 24 : X + Math.round(W * .5) + 10; R(ctx, '#8a6040', d, ccx, r.y + 14, 14, 2); R(ctx, '#5a5068', d, ccx + 1, r.y + 8, 5, 6); R(ctx, '#ffffff', d, ccx + 8, r.y + 11, 2, 3); R(ctx, '#ffffff', d, ccx + 11, r.y + 11, 2, 3); if (open) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(ccx + 3, r.y + 5 - (Math.floor(t / 300) % 2), 1, 2); } }
    if (q.grooming) { const gx = X + Math.round(W * .45) - 16; R(ctx, '#c8ccd4', d, gx, fl - 9, 14, 2); R(ctx, '#8a8098', d, gx + 2, fl - 7, 1, 7); R(ctx, '#8a8098', d, gx + 11, fl - 7, 1, 7); R(ctx, '#e8c890', d, gx + 3, fl - 13, 8, 4); R(ctx, '#e8c890', d, gx + 9, fl - 15, 3, 3); R(ctx, '#2a2020', d, gx + 11, fl - 14, 1, 1); if (open) R(ctx, '#ffffff', d, gx + 1 + Math.floor(t / 300) % 3, fl - 16, 2, 2); }
    if (q.chair2) { const sx = v === 'tattoo' ? X + W - 22 : X + W - 28; if (v === 'tattoo') { R(ctx, '#2a2040', d, sx, fl - 10, 16, 3); R(ctx, '#2a2040', d, sx + 12, fl - 15, 4, 6); R(ctx, '#5a5068', d, sx + 6, fl - 7, 3, 7); R(ctx, '#b0303c', d, sx + 1, fl - 11, 14, 1); } else { R(ctx, '#c8e8ff', d, sx, r.y + 8, 12, 14); R(ctx, '#ffffff', d, sx + 2, r.y + 10, 2, 6); R(ctx, '#2a2040', d, sx + 1, fl - 10, 10, 3); R(ctx, '#2a2040', d, sx + 2, fl - 7, 2, 7); R(ctx, '#2a2040', d, sx + 8, fl - 7, 2, 7); R(ctx, '#8a3a2a', d, sx + 1, fl - 16, 3, 6); } }
    if (q.machines && v === 'gym') { const mx = X + Math.round(W * .42); R(ctx, '#2a2a3a', d, mx, fl - 3, 18, 3); R(ctx, '#5a5068', d, mx + 14, fl - 16, 2, 13); R(ctx, '#3a3a48', d, mx + 12, fl - 17, 6, 3); if (open) { ctx.fillStyle = '#40d878'; ctx.fillRect(mx + 13, fl - 16, 1, 1); ctx.fillStyle = '#5a5068'; ctx.fillRect(mx + 2 + Math.floor(t / 120) % 10, fl - 3, 2, 1); } }
    if (q.machines && v === 'laundromat') { const nn = Math.max(2, Math.min(6, Math.floor((W - 14) / 12))); for (let k = 0; k < nn; k++) { const wx = X + 4 + k * 12; R(ctx, '#e8ecf4', d, wx, fl - 28, 11, 11); R(ctx, '#5a6070', d, wx + 3, fl - 26, 5, 5); if (open && (k + Math.floor(t / 700)) % 2) R(ctx, '#ff9a3c', d, wx + 4, fl - 25, 3, 3); } }
    if (q.sign) { ctx.fillStyle = '#ffd040'; for (let x = r.x + 14; x < r.x + r.w - 4; x += 4) if ((x / 4 + Math.floor(t / 400)) % 2 || !open) ctx.fillRect(x, r.y + 1, 1, 1); }
  }
  // what upgrades look like on the pavement: tables, a beer garden, a scooter, a giant cone, flower buckets, loading-zone lines
  function street(ctx, S, lay, u, i, t, hour) {
    const b = u.biz; if (!b || !b.t || u.bizConv) return; const q = b.up || {}; const r = lay.rects[i]; const gy = lay.by + lay.bh; const night = A.isNight(hour); const open = L.bizRun(b) && L.bizOpen(b, hour); const X = r.x, W = r.w;
    const P = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    if (q.bay) { for (let x = X + 2; x < X + W - 4; x += 6) P('#ffd040', x, gy + 6, 3, 1); P('#ffffff', X + 2, gy + 5, W - 6, 1); }
    if (q.terrace || q.garden) { const n = W > 70 ? 3 : 2; for (let k = 0; k < n; k++) { const tx = X + 4 + k * 16; if (q.garden) { P('#8a5a3a', tx, gy - 5, 12, 2); P('#6a4428', tx + 1, gy - 3, 1, 3); P('#6a4428', tx + 10, gy - 3, 1, 3); P('#8a5a3a', tx - 1, gy - 2, 14, 1); P('#ffd040', tx + 3, gy - 8, 2, 3); } else { P('#ffffff', tx, gy - 6, 8, 1); P('#c8c0d0', tx + 3, gy - 5, 1, 5); if (open) { P(k % 2 ? '#ff7a59' : '#4c8cff', tx - 2, gy - 15, 12, 2); P('#c8c0d0', tx + 3, gy - 13, 1, 7); } else P(k % 2 ? '#ff7a59' : '#4c8cff', tx + 2, gy - 15, 3, 9); } }
      if (q.garden && night && open) { for (let x = X + 2; x < X + W - 2; x += 5) { P('#3a3448', x, gy - 20 + ((x / 5 | 0) % 2), 5, 1); P(((x / 5 | 0) + Math.floor(t / 500)) % 3 ? '#ffd86a' : '#ff9a3c', x + 2, gy - 19 + ((x / 5 | 0) % 2), 1, 1); } } }
    if (q.scooter) { const away = open && Math.floor(t / 7000 + i) % 3 === 0; const sx = away ? X + W + 6 + ((t / 30) % 60) : X + W - 20; if (sx < lay.W - 14) { P('#e5484d', sx + 2, gy - 6, 9, 3); P('#e5484d', sx + 9, gy - 10, 2, 5); P('#2a2040', sx + 8, gy - 11, 4, 1); P('#2a2040', sx + 1, gy - 3, 3, 3); P('#2a2040', sx + 9, gy - 3, 3, 3); P('#ffd040', sx + 2, gy - 10, 5, 4); } }
    if (q.cone) { const cx = X + W - 26; P('#e0a860', cx + 1, gy - 10, 6, 3); P('#e0a860', cx + 2, gy - 7, 4, 3); P('#e0a860', cx + 3, gy - 4, 2, 4); P('#ff9ab8', cx, gy - 16, 8, 6); P('#7ad0ff', cx + 2, gy - 19, 4, 3); P('#e5484d', cx + 3, gy - 21, 2, 2); }
    if (q.display) { for (let k = 0; k < 3; k++) { const bx = X + 3 + k * 7; P('#7a8a9a', bx, gy - 4, 5, 4); [0, 2].forEach(z => { P('#40a860', bx + z + 1, gy - 8, 1, 4); P(['#ff5aa8', '#ffd040', '#e5484d'][(k + z) % 3], bx + z, gy - 10, 3, 2); }); } }
    if (q.pole && A.facadeOn && A.facadeOn(S)) { const px = X + W - 3; P('#ffffff', px, r.y + 18, 3, 12); const o = open ? Math.floor(t / 150) % 4 : 0; for (let y = 0; y < 12; y++) if ((y + o) % 4 < 2) P('#e5484d', px + ((y + o) % 4 < 1 ? 0 : 1), r.y + 18 + y, 2, 1); }
    if (q.sign && A.facadeOn && A.facadeOn(S)) { const sx = X - 3; const col = (b.mine && b.mine.logo ? b.mine.logo.c1 : (L.bizDef(b) || {}).col) || '#ff7a59'; P('#5a5068', sx, r.y + 6, 4, 1); P(col, sx - 2, r.y + 7, 6, 16); P('#ffffff', sx - 1, r.y + 9, 4, 1); P('#ffffff', sx - 1, r.y + 12, 4, 1); P('#ffffff', sx - 1, r.y + 15, 4, 1); if (open) { P(Math.floor(t / 400) % 2 ? '#ffd040' : '#fff4c0', sx - 2, r.y + 7, 1, 1); P(Math.floor(t / 400) % 2 ? '#fff4c0' : '#ffd040', sx + 3, r.y + 22, 1, 1); } }
  }
  function tag(ctx, r, i, selected) {
    ctx.fillStyle = 'rgba(42,32,64,.7)'; ctx.fillRect(r.x + 1, r.y + 1, 9, 8); ctx.fillStyle = '#ffffff'; A.drawText(ctx, String(i + 1), r.x + 3, r.y + 2);
    if (selected) { ctx.strokeStyle = '#ffb040'; ctx.lineWidth = 2; ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2); }
    if (A.highlight === i) { const a = .45 + .35 * Math.sin(performance.now() / 160); ctx.strokeStyle = `rgba(255,122,89,${a})`; ctx.lineWidth = 3; ctx.strokeRect(r.x - .5, r.y - .5, r.w + 1, r.h + 1); }
  }

  // outside view: a shopfront with an awning, a big window and the name; customers stroll in from the street
  function front(ctx, S, lay, u, i, t, hour) {
    const r = lay.rects[i]; const night = A.isNight(hour); const b = u.biz; const fl = r.y + r.h - 4;
    if (u.bizConv) { ctx.fillStyle = '#c8b898'; ctx.fillRect(r.x + 2, r.y + 8, r.w - 4, r.h - 8); ctx.fillStyle = '#ffd040'; for (let xx = r.x + 2; xx < r.x + r.w - 5; xx += 8) ctx.fillRect(xx, r.y + 8, 4, r.h - 8); return; }
    const p = face(S, u); const open = !!p && L.bizOpen(b, hour); const T = L.bizDef(b) || L.BIZ[b.t]; const lg = b.mine && b.mine.logo;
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
    S.building.units.forEach((u, i) => { if (!u.biz && !u.bizConv) return; if (FAC) front(ctx, S, lay, u, i, t, hour); street(ctx, S, lay, u, i, t, hour); walkers(ctx, S, lay, u, i, t, hour); });
    return lay;
  };
})();
