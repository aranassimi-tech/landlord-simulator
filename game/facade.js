// Landlord Simulator — building looks: materials, roofs, details and name signs per building type, plus an outside (facade) view
(function () {
  const L = LL, A = LL.art; const shade = A.shade; const CH = L.GEO.CH, WALL = L.GEO.WALL;
  // per type: material, roof and details
  const LOOK = {
    small: { mat: 'plaster', roof: 'gable', shutters: true },
    fixer: { mat: 'plaster', roof: 'gable' },
    town: { mat: 'brick', roof: 'cornice', stoop: true },
    block: { mat: 'concrete', roof: 'flat', antenna: true, ribbon: true },
    duplex: { mat: 'siding', roof: 'gable', shutters: true },
    villa: { mat: 'plaster', roof: 'hip', ivy: true, shutters: true },
    student: { mat: 'brick', roof: 'flat', bunting: true },
    victorian: { mat: 'siding', roof: 'turret', bay: true, ornate: true },
    seniors: { mat: 'brick', roof: 'hip', awning: true },
    loft: { mat: 'brick', roof: 'saw', tank: true, industrial: true },
    walkup: { mat: 'brick', roof: 'cornice', fireEsc: true },
    courtyard: { mat: 'plaster', roof: 'mansard', arch: true },
    tower: { mat: 'concrete', roof: 'flat', tank: true, antenna: true, ribbon: true }
  };
  const look = S => LOOK[S.building.type] || {};
  // each type's own colours (the default paint); other paints still override
  const TINT = {
    small: ['#f0d8a8', '#ffffff', '#a04a3a'], fixer: ['#9aa88a', '#d8d0b8', '#5a4a3a'], town: ['#8a4a38', '#f0e0c0', '#3a2a2a'], block: ['#c8c4cc', '#f4f4f8', '#4a4a58'],
    duplex: ['#f0c860', '#ffffff', '#4a5a78'], villa: ['#f4efe4', '#8a9a7a', '#b05a3a'], student: ['#b0503a', '#f0e8d8', '#3a3a48'], victorian: ['#5ab8b0', '#fff0d8', '#6a3a5a'],
    seniors: ['#d8b890', '#ffffff', '#7a4a3a'], loft: ['#8a3a2a', '#3a3448', '#4a4458'], walkup: ['#a05a40', '#e8d8c0', '#3a3030'], courtyard: ['#e8c890', '#fff8e8', '#4a5a6a'], tower: ['#b8b8c8', '#e8e8f0', '#5a5a68']
  };
  A.typeStyle = S => { const t = TINT[S.building.type]; return t ? { main: t[0], trim: t[1], roof: t[2] } : null; };
  const ROOF_H = { gable: 34, hip: 26, turret: 34, mansard: 28, saw: 20, cornice: 16, flat: 14 };
  A.roofH = S => { const l = look(S); return (ROOF_H[l.roof] || 22) + (l.tank || l.antenna ? 10 : 0); };
  // deterministic noise
  const hash = (x, y) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };

  // ---------- wall materials ----------
  function material(ctx, S, style, N, sw, x0, y0, w, h, base) {
    const m = look(S).mat || (sw ? 'panel' : 'brick'); const c = base || style.main;
    ctx.fillStyle = N(m === 'concrete' ? mixc(c, '#b8b4c0', .55) : c); ctx.fillRect(x0, y0, w, h);
    if (m === 'brick') { ctx.fillStyle = N(shade(c, .84)); for (let yy = y0 + 2; yy < y0 + h; yy += 4) for (let xx = x0 + ((yy / 4) % 2 ? 0 : 3); xx < x0 + w; xx += 6) ctx.fillRect(xx, yy, 2, 1); }
    else if (m === 'siding') { ctx.fillStyle = N(shade(c, .86)); for (let yy = y0 + 2; yy < y0 + h; yy += 3) ctx.fillRect(x0, yy, w, 1); }
    else if (m === 'panel') { ctx.fillStyle = N(shade(c, .86)); for (let xx = x0 + 3; xx < x0 + w; xx += 5) ctx.fillRect(xx, y0, 1, h); }
    else if (m === 'concrete') { const cc = mixc(c, '#b8b4c0', .55); ctx.fillStyle = N(shade(cc, .88)); for (let yy = y0; yy < y0 + h; yy += CH / 2) ctx.fillRect(x0, Math.round(yy), w, 1); for (let xx = x0 + 24; xx < x0 + w; xx += 48) ctx.fillRect(xx, y0, 1, h); }
    else { ctx.fillStyle = N(shade(c, 1.06)); for (let yy = y0 + 1; yy < y0 + h; yy += 3) for (let xx = x0 + 1; xx < x0 + w; xx += 3) if (hash(xx, yy) < .18) ctx.fillRect(xx, yy, 1, 1); }
    wearFx(ctx, S, N, c, x0, y0, w, h);
  }
  // ---------- wear: a building in bad shape looks it. Follows the average condition; a repaint wipes the walls for a while ----------
  A.condAvg = S => { const us = S.building.units; return us.length ? us.reduce((s, u) => s + (u.cond || 0), 0) / us.length : 100; };
  A.wear = S => { const raw = Math.max(0, Math.min(1, (78 - A.condAvg(S)) / 48)); const pd = S.building.painted; const fresh = pd == null ? 1 : Math.max(0, Math.min(1, (S.day - pd) / 540)); return Math.round(raw * fresh * 4); };
  const rh = (k, s) => { let h = Math.imul(k + 1, 0x9E3779B1) ^ Math.imul(s + 7, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  function wearFx(ctx, S, N, c, x0, y0, w, h) {
    const wl = A.wear(S); if (!wl) return;
    const n = w * h / 900 * wl;
    ctx.fillStyle = N(shade(c, .78)); // grime patches
    for (let k = 0; k < n * .6; k++) { const xx = x0 + Math.floor(rh(k, 3) * (w - 8)), yy = y0 + Math.floor(rh(k, 5) * (h - 6)); ctx.fillRect(xx, yy, 3 + Math.floor(rh(k, 4) * 5), 2 + Math.floor(rh(k, 6) * 3)); }
    ctx.fillStyle = N(shade(c, .62)); // cracks
    for (let k = 0; k < n; k++) { const xx = x0 + Math.floor(rh(k, 7) * w), yy = y0 + Math.floor(rh(k, 9) * (h - 8)); ctx.fillRect(xx, yy, 1, 4); ctx.fillRect(xx + 1, yy + 3, 1, 3); if (wl >= 2) ctx.fillRect(xx + 2, yy + 6, 1, 2); }
    if (wl >= 2) { ctx.fillStyle = N(shade(c, .7), .9); for (let k = 0; k < w / 40 * wl; k++) { const xx = x0 + Math.floor(rh(k, 11) * w), yy = y0 + Math.floor(rh(k, 13) * h * .8); ctx.fillRect(xx, yy, 1, 6 + Math.floor(rh(k, 12) * 10)); } } // drip streaks
    if (wl >= 3) { for (let k = 0; k < n * .25; k++) { const xx = x0 + Math.floor(rh(k, 15) * (w - 12)), yy = y0 + Math.floor(rh(k, 17) * (h - 8)), pw = 5 + Math.floor(rh(k, 16) * 7); ctx.fillStyle = N('#c8b8a0'); ctx.fillRect(xx, yy, pw, 4); ctx.fillRect(xx + 1, yy + 4, pw - 3, 2); ctx.fillStyle = N('#a89880'); ctx.fillRect(xx, yy + 1, 1, 3); } } // peeling plaster
    if (wl >= 4) { for (let k = 0; k < Math.max(3, w / 50); k++) { const xx = x0 + 6 + Math.floor(rh(k, 19) * (w - 30)), yy = y0 + 6 + Math.floor(rh(k, 21) * (h - 24)); plank(ctx, N, xx, yy, 18, 0); plank(ctx, N, xx + 2, yy + 5, 16, 1); } } // boarded patches
  }
  function plank(ctx, N, x, y, len, tilt) { for (let q = 0; q < len; q++) { const yy = y + (tilt ? Math.floor(q / 6) : 0); ctx.fillStyle = N('#a87a4a'); ctx.fillRect(x + q, yy, 1, 3); ctx.fillStyle = N('#7a5432'); ctx.fillRect(x + q, yy + 3, 1, 1); } ctx.fillStyle = N('#4a4a58'); ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + len - 2, y + 1 + (tilt ? Math.floor((len - 2) / 6) : 0), 1, 1);
  }
  function mixc(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const r = (pa >> 16) * (1 - t) + (pb >> 16) * t, g = ((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t, bl = (pa & 255) * (1 - t) + (pb & 255) * t; return '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(bl)).toString(16).slice(1); }
  A.matFx = function (ctx, S, lay, style, N, sw, bx, by, bw, bh) { if (!LOOK[S.building.type]) return false; material(ctx, S, style, N, sw, bx, by, bw, bh); return true; };

  // ---------- roofs ----------
  A.roofFx = function (ctx, S, lay, style, N, sw) {
    const l = look(S); if (!l.roof) return false; const { bx, by, bw } = lay; const rh = ROOF_H[l.roof]; const rc = style.roof, tr = style.trim;
    const x0 = bx - 5, w0 = bw + 10;
    const tiles = (k, x, w) => { if (k % 3 === 1) { ctx.fillStyle = N(shade(rc, 1.25)); ctx.fillRect(x, by - k - 1, w, 1); ctx.fillStyle = N(rc); } };
    ctx.fillStyle = N(rc);
    if (l.roof === 'gable' || l.roof === 'turret') {
      const h = Math.min(rh, Math.ceil(w0 / 2)); const sl = (w0 / 2) / h;
      for (let k = 0; k < h; k++) { const x = Math.round(x0 + k * sl), w = Math.max(2, Math.round(w0 - 2 * k * sl)); ctx.fillRect(x, by - k - 1, w, 1); tiles(k, x, w); }
      ctx.fillStyle = N(tr); for (let k = 0; k < h; k += 1) { ctx.fillRect(Math.round(x0 + k * sl) - 1, by - k - 1, 2, 1); ctx.fillRect(Math.round(x0 + w0 - k * sl) - 1, by - k - 1, 2, 1); }
      // gable window
      const cx = Math.round(bx + bw / 2); if (h > 18) { ctx.fillStyle = N(tr); ctx.fillRect(cx - 5, by - 16, 10, 10); ctx.fillStyle = N('#9ad0ff', .4); ctx.fillRect(cx - 4, by - 15, 8, 8); ctx.fillStyle = N(tr); ctx.fillRect(cx, by - 15, 1, 8); ctx.fillRect(cx - 4, by - 11, 8, 1); }
      chimney(ctx, N, bx + Math.round(bw * .72), by - Math.round(h * .55) - 8, 12 + Math.round(h * .2));
      if (l.roof === 'turret') { const tx = bx + bw - 26; ctx.fillStyle = N(style.main); ctx.fillRect(tx, by - 22, 22, 22); ctx.fillStyle = N(shade(style.main, .86)); for (let yy = by - 20; yy < by; yy += 3) ctx.fillRect(tx, yy, 22, 1); ctx.fillStyle = N(tr); ctx.fillRect(tx - 1, by - 23, 24, 2); ctx.fillStyle = N('#9ad0ff', .4); ctx.fillRect(tx + 7, by - 17, 8, 10); ctx.fillStyle = N(rc); for (let k = 0; k < 16; k++) { const ww = Math.max(1, 24 - k * 1.5); ctx.fillRect(Math.round(tx + 11 - ww / 2), by - 24 - k, Math.round(ww), 1); } ctx.fillStyle = N('#ffd040'); ctx.fillRect(tx + 10, by - 43, 2, 4); }
    } else if (l.roof === 'hip') {
      for (let k = 0; k < rh; k++) { const ins = k * 1.6; const x = Math.round(x0 + ins), w = Math.max(4, Math.round(w0 - 2 * ins)); ctx.fillRect(x, by - k - 1, w, 1); tiles(k, x, w); }
      chimney(ctx, N, bx + Math.round(bw * .25), by - rh + 2, 12);
    } else if (l.roof === 'mansard') {
      for (let k = 0; k < rh; k++) { const ins = k < rh - 5 ? k * .35 : (rh - 5) * .35 + (k - rh + 5) * 3; const x = Math.round(x0 + ins), w = Math.round(w0 - 2 * ins); ctx.fillRect(x, by - k - 1, w, 1); }
      ctx.fillStyle = N(tr); ctx.fillRect(x0, by - 2, w0, 2);
      for (let x = bx + 14; x < bx + bw - 18; x += 34) { ctx.fillStyle = N(tr); ctx.fillRect(x, by - 18, 12, 14); ctx.fillStyle = N(rc); ctx.fillRect(x - 1, by - 20, 14, 2); ctx.fillStyle = N('#9ad0ff', .4); ctx.fillRect(x + 2, by - 16, 8, 10); }
    } else if (l.roof === 'saw') {
      const tw = 26; for (let x = bx - 3; x < bx + bw + 2; x += tw) { const w = Math.min(tw, bx + bw + 3 - x); for (let k = 0; k < rh; k++) { const ww = Math.round(w * (1 - k / rh)); ctx.fillStyle = N(rc); ctx.fillRect(x, by - k - 1, ww, 1); } ctx.fillStyle = N('#9ad0ff', .45); ctx.fillRect(x, by - rh, 3, rh - 1); ctx.fillStyle = N('#4a4458'); ctx.fillRect(x + 1, by - rh, 1, rh - 1); }
      ctx.fillStyle = N(shade(rc, .8)); ctx.fillRect(x0, by - 2, w0, 2);
    } else if (l.roof === 'cornice') {
      ctx.fillStyle = N(style.main); ctx.fillRect(bx - 2, by - rh, bw + 4, rh); ctx.fillStyle = N(tr); ctx.fillRect(bx - 5, by - rh, bw + 10, 3); ctx.fillRect(bx - 3, by - 4, bw + 6, 2); for (let x = bx - 3; x < bx + bw + 3; x += 5) ctx.fillRect(x, by - rh + 3, 2, 2);
    } else { // flat
      ctx.fillStyle = N(shade(rc, 1.1)); ctx.fillRect(bx - 3, by - rh, bw + 6, rh); ctx.fillStyle = N(tr); ctx.fillRect(bx - 3, by - rh, bw + 6, 2);
    }
    // roof extras
    const top = by - rh;
    if (l.tank) { const tx = bx + bw - 34; ctx.fillStyle = N('#5a4038'); ctx.fillRect(tx + 2, top - 3, 1, 4); ctx.fillRect(tx + 13, top - 3, 1, 4); ctx.fillStyle = N('#9a6a44'); ctx.fillRect(tx, top - 13, 16, 10); ctx.fillStyle = N('#7a5034'); for (let yy = top - 12; yy < top - 3; yy += 3) ctx.fillRect(tx, yy, 16, 1); ctx.fillStyle = N('#5a4038'); for (let k = 0; k < 4; k++) ctx.fillRect(tx + 2 + k, top - 14 - k, 12 - 2 * k, 1); }
    if (l.antenna) { const ax = bx + 22; ctx.fillStyle = N('#5a5070'); ctx.fillRect(ax, top - 12, 1, 12); ctx.fillRect(ax - 4, top - 10, 9, 1); ctx.fillRect(ax - 3, top - 7, 7, 1); ctx.fillStyle = '#ff5a6e'; ctx.fillRect(ax, top - 13, 1, 1); }
    return true;
  };
  function chimney(ctx, N, x, y, h) { ctx.fillStyle = N('#7a5a4a'); ctx.fillRect(x, y, 8, h); ctx.fillStyle = N('#5a4038'); ctx.fillRect(x - 1, y - 1, 10, 2); }


  // ---------- roof shape (for snow), chimney position ----------
  const tiltH = (lay, rh) => Math.min(rh, Math.ceil((lay.bw + 10) / 2));
  A.roofTop = function (S, lay, x) {
    const l = look(S); const { bx, by, bw } = lay; const rh = ROOF_H[l.roof] || 22; const x0 = bx - 5, w0 = bw + 10; const d = Math.min(x - x0, x0 + w0 - x);
    if (d < 0) return null;
    if (l.roof === 'gable' || l.roof === 'turret') { const h = tiltH(lay, rh), sl = (w0 / 2) / h; if (l.roof === 'turret' && x >= bx + bw - 27 && x <= bx + bw - 3) return by - 24 - Math.max(0, 15 - Math.abs(x - (bx + bw - 15)) / .75); return by - 1 - Math.min(h - 1, Math.floor(d / sl)); }
    if (l.roof === 'hip') return by - 1 - Math.min(rh - 1, Math.floor(d / 1.6));
    if (l.roof === 'mansard') { const a = (rh - 5) * .35; return d < a ? by - 1 - Math.floor(d / .35) : by - 1 - Math.min(rh - 1, rh - 5 + Math.floor((d - a) / 3)); }
    if (l.roof === 'saw') { const tw = 26; const k = ((x - (bx - 3)) % tw + tw) % tw; return by - 1 - Math.max(0, Math.floor(rh * (1 - k / tw)) - 1); }
    if (l.roof === 'cornice') return by - rh; if (l.roof === 'flat') return by - rh;
    return by - 9;
  };
  A.chimneyAt = function (S, lay) {
    const l = look(S); const { bx, by, bw } = lay; const rh = ROOF_H[l.roof] || 22;
    if (l.roof === 'gable' || l.roof === 'turret') { const h = tiltH(lay, rh); return { x: bx + Math.round(bw * .72) + 3, y: by - Math.round(h * .55) - 10 }; }
    if (l.roof === 'hip') return { x: bx + Math.round(bw * .25) + 3, y: by - rh };
    if (l.tank) return { x: bx + bw - 28, y: by - rh - 16 };
    return { x: bx + bw - 23, y: by - rh - 4 };
  };
  A.snowRoof = function (ctx, S, lay, N) {
    const l = look(S); if (!l.roof) return false; const { bx, by, bw } = lay; const pitched = ['gable', 'turret', 'hip', 'mansard'].includes(l.roof);
    ctx.fillStyle = N('#ffffff', .85);
    for (let x = bx - 5; x < bx + bw + 5; x++) {
      const y = A.roofTop(S, lay, x); if (y == null) continue;
      if (pitched) { const depth = Math.max(3, Math.round((by - y) * .7)); ctx.fillRect(x, y - 1, 1, depth); }
      else if (l.roof === 'saw') ctx.fillRect(x, y - 1, 1, 2);
      else ctx.fillRect(x, y - 2, 1, 3 + (hash(x, 1) < .3 ? 1 : 0));
    }
    if (pitched) { ctx.fillStyle = N('#e8f0ff', .85); for (let x = bx - 3; x < bx + bw + 3; x += 3) { const len = 1 + Math.floor(hash(x, 4) * 4); ctx.fillRect(x, by, 1, len); } } // icicles
    // snow caps on the tank, antenna and chimney
    const top = by - (ROOF_H[l.roof] || 22);
    ctx.fillStyle = N('#ffffff', .85);
    if (l.tank) ctx.fillRect(bx + bw - 36, top - 19, 20, 2);
    const ch = A.chimneyAt(S, lay); if (pitched) ctx.fillRect(ch.x - 4, ch.y + 1, 10, 2);
    return true;
  };


  // solar panels follow the roof: on a slope they step up with it, on a flat roof they sit on little frames
  A.solarFx = function (ctx, S, lay, N) {
    const l = look(S); if (!l.roof) return false; const { bx, by, bw } = lay; const pitched = ['gable', 'turret', 'hip', 'mansard'].includes(l.roof);
    const pw = Math.min(56, Math.round(bw / 3.2)); const x0 = bx + Math.round(bw * .12);
    for (let x = x0; x < x0 + pw; x++) {
      const top = A.roofTop(S, lay, x); if (top == null) continue;
      const y = pitched ? top + 3 : top - 6; const h = pitched ? 6 : 5;
      ctx.fillStyle = N('#2a3a7a'); ctx.fillRect(x, y, 1, h);
      if ((x - x0) % 5 !== 4) { ctx.fillStyle = N('#6a8ae0'); ctx.fillRect(x, y + 1, 1, 2); ctx.fillRect(x, y + 4, 1, 1); }
      if (!pitched && ((x - x0) === 2 || (x - x0) === pw - 3)) { ctx.fillStyle = N('#8a8098'); ctx.fillRect(x, y + h, 1, 6); }
    }
    return true;
  };

  // ---------- frame details (both views) ----------
  A.frameFx = function (ctx, S, lay, style, N, sw, night, sea) {
    const l = look(S); const { bx, by, bw, bh } = lay; const gy = by + bh; const tr = style.trim;
    // corner quoins / pilasters
    if (l.mat !== 'concrete') { for (const x of [bx - 2, bx + bw - 2]) { ctx.fillStyle = N(tr); for (let yy = by; yy < gy - 2; yy += 6) ctx.fillRect(x, yy, 4, 4); } }
    else { ctx.fillStyle = N(shade(mixc(style.main, '#b8b4c0', .55), .8)); ctx.fillRect(bx - 1, by, 2, bh); ctx.fillRect(bx + bw - 1, by, 2, bh); }
    // floor bands on the outer edge
    if (l.ornate || l.roof === 'cornice') { ctx.fillStyle = N(tr); for (let f = 1; f < lay.floors; f++) { const y = by + f * CH + 1; ctx.fillRect(bx - 3, y, 5, 2); ctx.fillRect(bx + bw - 2, y, 5, 2); } }
    // entrance canopy over the door
    const ex = lay.stair ? Math.round(lay.cx) : (lay.outside ? bx + bw + 14 : bx + bw / 2);
    if (l.awning) { ctx.fillStyle = N('#2fcf8f'); ctx.fillRect(ex - 14, gy - 26, 28, 4); ctx.fillStyle = N('#ffffff'); for (let x = ex - 12; x < ex + 14; x += 6) ctx.fillRect(x, gy - 26, 3, 4); ctx.fillStyle = N('#5a5070'); ctx.fillRect(ex - 13, gy - 22, 1, 20); ctx.fillRect(ex + 12, gy - 22, 1, 20); }
    else if (l.arch && lay.stair) { ctx.fillStyle = N(tr); ctx.fillRect(ex - 13, gy - 30, 26, 3); for (let k = 0; k < 5; k++) ctx.fillRect(ex - 11 + k, gy - 31 - k, 22 - 2 * k, 1); }
    else if (lay.stair) { ctx.fillStyle = N(tr); ctx.fillRect(ex - 11, gy - 27, 22, 2); ctx.fillStyle = N(style.roof); ctx.fillRect(ex - 9, gy - 29, 18, 2); }
    if (l.stoop && lay.stair) { ctx.fillStyle = N('#a8a0b8'); for (let k = 0; k < 3; k++) ctx.fillRect(ex - 10 - k * 2, gy - 2 + k, 20 + k * 4, 1); }
    // fire escapes (walk-up)
    if (l.fireEsc) { const fx = bx + bw + 2; ctx.fillStyle = N('#3a3448'); for (let f = 1; f < lay.floors; f++) { const y = by + (lay.floors - 1 - f) * CH + WALL + CH - 6; ctx.fillRect(fx, y, 16, 2); ctx.fillRect(fx, y - 8, 1, 8); ctx.fillRect(fx + 15, y - 8, 1, 8); ctx.fillRect(fx, y - 8, 16, 1); for (let k = 0; k < 12; k++) ctx.fillRect(fx + 2 + k, y + 2 + Math.round(k * (CH - 8) / 12), 1, 1); } }
    // ivy (villa)
    if (l.ivy) { for (let k = 0; k < 70; k++) { const x = bx - 2 + Math.floor(hash(k, 3) * 26), y = gy - 4 - Math.floor(Math.pow(hash(k, 5), .7) * bh * .9); const IV = { winter: ['#7a5a3a', '#6a4a30'], autumn: ['#d8502a', '#e8902a'], spring: ['#68d088', '#3fb06a'], summer: ['#3fb06a', '#2a8a50'] }[sea || 'summer']; if (sea === 'winter' && hash(k, 13) < .5) continue; ctx.fillStyle = N(hash(k, 11) < .5 ? IV[0] : IV[1]); ctx.fillRect(x, y, 2, sea === 'winter' ? 1 : 2); } }
    // bunting (student house)
    if (l.bunting) { const cols = ['#ff5a6e', '#ffd040', '#29adff', '#2fcf8f', '#b07ae0']; ctx.fillStyle = N('#5a5070'); ctx.fillRect(bx, by + 2, bw, 1); for (let x = bx + 3, k = 0; x < bx + bw - 4; x += 8, k++) { ctx.fillStyle = N(cols[k % 5]); ctx.fillRect(x, by + 3, 4, 2); ctx.fillRect(x + 1, by + 5, 2, 2); } }
    // industrial sign rail (loft)
    if (l.industrial) { ctx.fillStyle = N('#4a4458'); ctx.fillRect(bx, by + 1, bw, 2); }
  };

  // the name sign (drawn last, so snow and decorations never cover it)
  A.signFx = function (ctx, S, lay, style, N, night) {
    const l = look(S); const { bx, by, bw, bh } = lay; const gy = by + bh; const tr = style.trim;
    if (S.building.plaque) { const px = lay.stair ? Math.round(lay.cx + 12) : bx + 6; ctx.fillStyle = '#b8860b'; ctx.fillRect(px, gy - 20, 8, 7); ctx.fillStyle = '#ffd040'; ctx.fillRect(px + 1, gy - 19, 6, 5); ctx.fillStyle = '#fff6c0'; ctx.fillRect(px + 2, gy - 18, 2, 1); }
    A.numRect = null; if (S.preview || !A.facadeOn(S)) return;
    // the house number by the main door (tap it for the name); its look and spot can be redesigned
    const sg = S.building.sign || {}; const num = A.houseNum(S); const nw = num.length * 4 + 3; const ns = A.numStyle(S);
    let dl, dr, dc; if (lay.stair) { dc = Math.round(lay.cx); dl = dc - 9; dr = dc + 9; } else { const g0 = lay.rects.filter(r => r.f === 0)[0]; dl = g0 ? g0.x + g0.w - 20 : bx + bw / 2; dr = dl + 16; dc = dl + 8; }
    const pos = sg.pos && sg.pos !== 'auto' ? sg.pos : lay.stair && (l.ornate || l.arch || l.roof === 'cornice') ? 'above' : 'left'; // classical buildings carry it over the door
    const above = pos === 'above'; const pw = ns.big ? num.length * 8 - 2 : nw;
    const nx = above ? Math.round(dc - pw / 2) : pos === 'right' ? dr + (lay.stair && (S.building.up || {}).secdoor ? 9 : 4) : dl - pw - (ns.big ? 4 : 3), ny = above ? gy - (l.arch && lay.stair ? 37 : 33) : gy - 24;
    const C = ns.neon ? (c => c) : N; let rect;
    if (ns.neon && night) { ctx.fillStyle = hexA(ns.fg, .22); ctx.fillRect(nx - 4, ny - 4, pw + 8, 17); }
    if (ns.big) { // large digits straight on the wall
      const by2 = ny - 2; ctx.fillStyle = N(ns.sh); bigText(ctx, num, nx + 1, by2 + 1); ctx.fillStyle = N(ns.fg); bigText(ctx, num, nx, by2); rect = { x: nx - 1, y: by2 - 1, w: pw + 2, h: 12 };
    } else {
      ctx.fillStyle = C(ns.rim); ctx.fillRect(nx - 1, ny - 1, nw + 2, 11); if (ns.round) { ctx.fillRect(nx - 2, ny + 1, nw + 4, 7); }
      ctx.fillStyle = C(ns.bg); ctx.fillRect(nx, ny, nw, 9); if (ns.round) ctx.fillRect(nx - 1, ny + 2, nw + 2, 5);
      if (ns.grain) { ctx.fillStyle = N(ns.grain); ctx.fillRect(nx, ny + 3, nw, 1); ctx.fillRect(nx, ny + 7, nw, 1); }
      if (ns.rivet) { ctx.fillStyle = N(ns.rivet); ctx.fillRect(nx, ny, 1, 1); ctx.fillRect(nx + nw - 1, ny, 1, 1); ctx.fillRect(nx, ny + 8, 1, 1); ctx.fillRect(nx + nw - 1, ny + 8, 1, 1); }
      ctx.fillStyle = C(ns.fg); A.drawText(ctx, num, nx + 2, ny + 2);
      if (ns.tilt) { ctx.fillStyle = N(ns.bg); ctx.fillRect(nx + nw - 3, ny + 2, 2, 1); ctx.fillStyle = N(ns.fg); ctx.fillRect(nx + nw - 3, ny + 7, 1, 1); }
      if (ns.top) { ctx.fillStyle = N(ns.rim); ctx.fillRect(nx + Math.round(nw / 2) - 1, ny - 3, 3, 2); }
      rect = { x: nx - 2, y: ny - 3, w: nw + 4, h: 13 };
    }
    A.numRect = rect;
    // an optional name sign: over the door, on the roof, or lit up on the roof
    if (sg.name && sg.name !== 'none') {
      const name = (S.building.name || '').toUpperCase().replace(/[^A-Z0-9 '\-.&]/g, ''); const maxC = Math.floor((bw - 12) / 4); const txt = name.length > maxC ? name.slice(0, maxC - 1).trim() + '.' : name;
      if (txt) { const tw = txt.length * 4 + 5; const lit = sg.name === 'lit';
        let sx, sy; if (sg.name === 'door') { sx = Math.max(bx + 2, Math.min(bx + bw - tw - 2, Math.round(dc - tw / 2))); sy = above ? ny - 11 : gy - 37; }
        else { sx = Math.round(bx + bw / 2 - tw / 2); const roofTop = by - (ROOF_H[l.roof] || 22); sy = l.roof === 'cornice' || l.roof === 'flat' || !l.roof ? roofTop - (lit ? 10 : 4) : by - 11; if (lit) { ctx.fillStyle = N('#3a3448'); ctx.fillRect(sx + 4, sy + 7, 1, by - sy - 7); ctx.fillRect(sx + tw - 5, sy + 7, 1, by - sy - 7); } }
        if (lit && night) { ctx.fillStyle = 'rgba(255,208,64,.2)'; ctx.fillRect(sx - 4, sy - 4, tw + 8, 15); }
        ctx.fillStyle = N('#3a3448'); ctx.fillRect(sx - 1, sy - 1, tw + 2, 9); ctx.fillStyle = lit ? '#2a2040' : N(ns.big ? '#fff4dc' : ns.bg); ctx.fillRect(sx, sy, tw, 7);
        ctx.fillStyle = lit ? (night ? '#ffe070' : '#d8b040') : N(ns.big ? '#3a3448' : ns.fg); A.drawText(ctx, txt, sx + 3, sy + 1);
      }
    }
  };


  // ---------- the building's own pets: Buster the dog runs around the yard, the cat prowls the roof ----------
  A.buildingPets = function (ctx, S, lay, t0, hour) { const t = t0;
    const { bx, by, bw, bh } = lay; const gy = by + bh; const night = A.isNight(hour); const W = lay.W;
    const nDog = Math.min(3, +S.buildingDog || 0);
    for (let k = 0; k < nDog; k++) {
      const t = t0 + k * 4700;
      // doghouse by the left wall
      const hx = Math.max(4, bx - 30); if (k === 0) { ctx.fillStyle = '#a0603a'; ctx.fillRect(hx, gy - 12, 16, 12); ctx.fillStyle = '#7a4028'; for (let k = 0; k < 6; k++) ctx.fillRect(hx - 2 + k, gy - 13 - k, 20 - 2 * k, 1); ctx.fillStyle = '#3a2418'; ctx.fillRect(hx + 5, gy - 8, 6, 8); ctx.fillStyle = '#fff4dc'; ctx.fillRect(hx + 3, gy - 11, 10, 2); }
      const col = ['#c8884a', '#4a4048', '#e8e0d0'][k], dark = ['#8a5a2a', '#2a2228', '#a89880'][k];
      if (night) { // curled up asleep in front of the doghouse
        const x = hx + 2 + (k ? 14 + k * 13 : 0); ctx.fillStyle = col; ctx.fillRect(x, gy - 4, 11, 4); ctx.fillRect(x + 9, gy - 5, 4, 3); ctx.fillStyle = dark; ctx.fillRect(x + 11, gy - 5, 1, 1); ctx.fillStyle = '#c8d8ff'; const z = Math.floor(t / 600) % 3; ctx.fillRect(x + 13 + z * 2, gy - 9 - z * 3, 2, 1);
      } else {
        // runs back and forth, stops to sniff and wag
        const cyc = 14000 + k * 1700, ph = (t % cyc) / cyc; const left = Math.max(4, bx - 44), right = Math.min(W - 18, bx + bw + 44);
        const stop = (ph > .42 && ph < .52) || (ph > .9); const tri = ph < .5 ? Math.min(1, ph / .42) : Math.max(0, 1 - (ph - .52) / .38); const x = Math.round(left + tri * (right - left)); const dir = ph < .5 ? 1 : -1;
        const run = !stop; const step = Math.floor(t / (run ? 90 : 300)) % 2; const hop = run && step ? 1 : 0; const y = gy - hop;
        ctx.fillStyle = col; ctx.fillRect(x, y - 7, 10, 4); // body
        ctx.fillRect(dir > 0 ? x + 9 : x - 3, y - 10, 4, 4); // head
        ctx.fillStyle = dark; ctx.fillRect(dir > 0 ? x + 10 : x - 2, y - 11, 2, 2); // ear
        ctx.fillStyle = '#2a2020'; ctx.fillRect(dir > 0 ? x + 12 : x - 3, y - 8, 1, 1); // nose
        ctx.fillStyle = col; const legs = run ? (step ? [1, 3, 6, 8] : [0, 4, 5, 9]) : [1, 3, 6, 8]; legs.forEach(k => ctx.fillRect(x + k, y - 3, 1, 3));
        const wag = Math.floor(t / 110) % 2; ctx.fillRect(dir > 0 ? x - 2 : x + 10, y - 9 + wag, 2, 1); ctx.fillRect(dir > 0 ? x - 3 : x + 11, y - 10 + wag, 1, 1);
        ctx.fillStyle = '#ff5a6e'; ctx.fillRect(dir > 0 ? x + 8 : x - 1, y - 7, 1, 2); // collar
        if (stop && ph < .52) { ctx.fillStyle = '#ffffff'; ctx.fillRect(dir > 0 ? x + 15 : x - 7, y - 14 - (Math.floor(t / 300) % 2), 2, 2); } // sniff puff
      }
    }
    // the cat: a stray visits the roof; the building cat roams the yard by day and sleeps on the roof at night
    const pend = e => e && e.kind === 'straycat'; const visit = (S.catVisit > S.day || (S.events || []).some(pend) || (S.waiting || []).some(pend));
    const own = Math.min(3, +S.buildingCat || 0); const nCat = own + (visit ? 1 : 0);
    for (let k = 0; k < nCat && A.roofTop; k++) {
      const t = t0 + k * 6100; const stray = k >= own;
      const col = stray ? '#8a7a68' : ['#e8893a', '#3a3a44', '#d8d8e0'][k], wh = '#fff4e8', eye = night ? '#ffe040' : '#80e0a0';
      // drawn at 1.25x around its feet so it matches the dog
      const cat = (x, y, dir, pose) => { ctx.save(); const g = L.giantCats && L.giantCats(S) ? 4 : 1.25; ctx.translate(x, y); ctx.scale(g, g); ctx.translate(-x, -y); cat1(x, y, dir, pose); ctx.restore(); };
      const cat1 = (x, y, dir, pose) => {
        ctx.fillStyle = col;
        if (pose === 'sleep') { ctx.fillRect(x, y - 3, 8, 3); ctx.fillRect(x + 6, y - 4, 3, 2); ctx.fillRect(x - 1, y - 2, 2, 1); if (night) { ctx.fillStyle = eye; ctx.fillRect(x + 7, y - 4, 1, 1); } return; }
        if (pose === 'sit') { ctx.fillRect(x, y - 6, 4, 6); ctx.fillRect(x, y - 9, 4, 3); ctx.fillRect(x, y - 10, 1, 1); ctx.fillRect(x + 3, y - 10, 1, 1); const sw = Math.floor(t / 500) % 2; ctx.fillRect(x + 4, y - 2 - sw, 3, 1); ctx.fillRect(x + 6, y - 3 - sw, 1, 1); ctx.fillStyle = eye; ctx.fillRect(x + 1, y - 8, 1, 1); ctx.fillRect(x + 3, y - 8, 1, 1); if (!stray) { ctx.fillStyle = wh; ctx.fillRect(x + 1, y - 5, 2, 3); } return; }
        const step = Math.floor(t / 200) % 2; ctx.fillRect(x, y - 4, 7, 3); ctx.fillRect(dir > 0 ? x + 6 : x - 2, y - 6, 3, 3); ctx.fillRect(dir > 0 ? x + 6 : x - 2, y - 7, 1, 1); ctx.fillRect(dir > 0 ? x + 8 : x, y - 7, 1, 1);
        [step ? 0 : 1, step ? 5 : 4].forEach(k => ctx.fillRect(x + k, y - 1, 1, 1)); ctx.fillRect(dir > 0 ? x - 1 : x + 7, y - 6, 1, 3); ctx.fillRect(dir > 0 ? x - 2 : x + 8, y - 7, 1, 1); ctx.fillStyle = eye; ctx.fillRect(dir > 0 ? x + 7 : x - 1, y - 5, 1, 1); if (!stray) { ctx.fillStyle = wh; [step ? 0 : 1, step ? 5 : 4].forEach(k => ctx.fillRect(x + k, y - 1, 1, 1)); ctx.fillRect(dir > 0 ? x + 6 : x, y - 3, 1, 1); }
      };
      if (stray || night) { // up on the roof: strolls, sits by the chimney, curls up at night
        const cyc = 21000 + k * 2300, ph = (t % cyc) / cyc; const sit = (ph > .4 && ph < .62) || night; const tri = ph < .4 ? ph / .4 : ph > .62 ? 1 - (ph - .62) / .38 : 1;
        const x = Math.round(bx + 10 + tri * (bw - 40)); const top = A.roofTop(S, lay, x + 3); const y = (top == null ? by - 2 : top) - 1;
        cat(x, y, ph < .5 ? 1 : -1, night ? 'sleep' : sit ? (stray && ph > .5 ? 'sleep' : 'sit') : 'walk');
      } else { // down in the yard: slinks along, sits to wash, naps in the sun
        const cyc = 26000 + k * 3100, ph = (t % cyc) / cyc; const left = Math.max(4, bx - 40), right = Math.min(W - 22, bx + bw + 40);
        const legs = [[0, .3], [.3, .42, 'sit'], [.42, .7], [.7, .82, 'sleep'], [.82, 1]]; const seg = legs.find(g => ph >= g[0] && ph < g[1]);
        const walkPos = ph < .3 ? ph / .3 * .55 : ph < .42 ? .55 : ph < .7 ? .55 + (ph - .42) / .28 * .45 : ph < .82 ? 1 : 1 - (ph - .82) / .18;
        const dir = ph < .7 ? 1 : -1; const x = Math.round(right - walkPos * (right - left)); // starts on the right, away from the doghouse
        cat(x, gy, -dir, seg[2] || 'walk');
      }
    }
  };


  // ---------- kids ----------
  const KS = { baby: [0, 0], kid: [6, 10], teen: [7, 14] };
  function kidSprite(ctx, k, stage, x, y, t, n) {
    const a = k.av; const skin = L.SKIN[a.skin], hair = L.HAIRC[a.hairc], top = L.OUTFIT[a.outfit]; const P = (dx, dy, c, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w || 1, h || 1); };
    const step = Math.floor(t / 160 + n) % 2;
    if (stage === 'kid') { P(1, 0, hair, 4, 1); P(1, 1, skin, 4, 3); P(1, 1, hair, 1, 1); P(2, 2, '#2d2346'); P(4, 2, '#2d2346'); P(0, 4, top, 6, 3); P(1, 7, '#3a4a7a', 4, 1); P(1, 8, '#3a4a7a', 1, 2 - step); P(4, 8, '#3a4a7a', 1, 1 + step); }
    else { P(1, 0, hair, 5, 2); P(1, 2, skin, 5, 4); P(1, 2, hair, 1, 2); P(2, 3, '#2d2346'); P(5, 3, '#2d2346'); P(0, 1, '#2d2346', 1, 3); P(6, 1, '#2d2346', 1, 3); P(0, 0, '#2d2346', 7, 1); P(0, 6, top, 7, 5); P(1, 11, '#2a2a3a', 5, 1); P(1, 12, '#2a2a3a', 2, 2 - step); P(4, 12, '#2a2a3a', 2, 1 + step); }
  }
  function crib(ctx, k, x, fl, t) { const a = k.av; ctx.fillStyle = '#c8a070'; ctx.fillRect(x, fl - 9, 14, 2); ctx.fillRect(x, fl - 9, 1, 9); ctx.fillRect(x + 13, fl - 9, 1, 9); ctx.fillRect(x, fl - 2, 14, 2); for (let b = 3; b < 13; b += 3) ctx.fillRect(x + b, fl - 8, 1, 6); ctx.fillStyle = L.OUTFIT[a.outfit]; ctx.fillRect(x + 2, fl - 5, 8, 3); ctx.fillStyle = L.SKIN[a.skin]; ctx.fillRect(x + 9, fl - 6, 3, 3); if (Math.floor(t / 900) % 5 === 0) { ctx.fillStyle = '#c8d8ff'; ctx.fillRect(x + 12, fl - 11, 2, 1); } }
  const atSchool = (S, hour) => { const wd = L.weekday(S.day); return wd < 5 && hour >= 8 && hour < 15; };
  const kidAsleep = (stage, hour) => stage === 'teen' ? (hour >= 23 || hour < 7) : (hour >= 20 || hour < 7);
  const inYard = (S, k, hour, n) => { const wd = L.weekday(S.day); return hour >= (wd < 5 ? 15 : 10) && hour < 19 && ((Math.floor(S.day / 2) + n) % 3 === 0); };
  A.unitKids = function (ctx, S, u, r, fl, t, hour, i) {
    u.kids.forEach((k, n) => {
      const stage = L.kidStage(S, k);
      if (stage === 'baby') { crib(ctx, k, Math.round(r.x + r.w * .42), fl, t); return; }
      if (atSchool(S, hour) || inYard(S, k, hour, n)) return;
      if (kidAsleep(stage, hour)) { ctx.fillStyle = L.OUTFIT[k.av.outfit]; const bx = r.x + 6 + n * 12; ctx.fillRect(bx, fl - 3, 9, 3); ctx.fillStyle = L.SKIN[k.av.skin]; ctx.fillRect(bx + 8, fl - 4, 3, 3); return; } // asleep on a mattress
      const span = Math.max(10, r.w - 16); const sp = stage === 'kid' ? 5200 : 11000; const ph = (t / sp + n * .37 + i * .21) % 1; const tri = ph < .5 ? ph * 2 : 2 - ph * 2;
      const x = Math.round(r.x + 6 + tri * span); const [, h] = KS[stage]; const hop = stage === 'kid' && Math.floor(t / 160 + n) % 4 === 0 ? 1 : 0;
      kidSprite(ctx, k, stage, x, fl - h - hop, t, n);
    });
  };
  // kids playing in the yard after school and at weekends
  A.yardKids = function (ctx, S, lay, t, hour) {
    if (A.isNight(hour)) return; const gy = lay.by + lay.bh; let n = 0; const play = (S.building.out || {}).playground;
    S.building.units.forEach((u, i) => (u.kids || []).forEach((k, j) => { const stage = L.kidStage(S, k); if (stage === 'baby' || !inYard(S, k, hour, j)) return; n++;
      const left = lay.bx + lay.bw + 8, right = Math.min(lay.W - 12, lay.bx + lay.bw + 60); const ph = (t / (stage === 'kid' ? 3800 : 9000) + n * .29) % 1; const tri = ph < .5 ? ph * 2 : 2 - ph * 2;
      const x = Math.round((n % 2 ? lay.bx - 60 : left) + tri * Math.max(10, (n % 2 ? 50 : right - left))); const [, h] = KS[stage]; const hop = stage === 'kid' && Math.floor(t / 140 + n) % 3 === 0 ? 2 : 0;
      kidSprite(ctx, k, stage, Math.max(2, x), gy - h - hop, t, n);
      if (stage === 'kid' && n === 1) { const bx = Math.max(2, x) + 8 + Math.round(Math.abs(Math.sin(t / 300)) * 6); ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, gy - 3 - Math.round(Math.abs(Math.sin(t / 300)) * 8), 3, 3); ctx.fillStyle = '#2d2346'; ctx.fillRect(bx + 1, gy - 2 - Math.round(Math.abs(Math.sin(t / 300)) * 8), 1, 1); } // a ball
    }));
  };

  // ---------- outside view ----------
  A.viewOut = false;
  // house-number plates: each building type has its own, and any of them can be picked when redesigning
  const NUMSTY = {
    enamel: { n: 'Enamel', bg: '#2a4aa0', fg: '#ffffff', rim: '#e8e8f0' },
    wood: { n: 'Wood', bg: '#c89a60', fg: '#3a2a1a', rim: '#7a5a3a', grain: '#b88a50' },
    rust: { n: 'Old tin', bg: '#8a7a6a', fg: '#d8d0c0', rim: '#5a4a3a', rivet: '#3a2a1a', tilt: 1 },
    gold: { n: 'Gold', bg: '#2a2a32', fg: '#ffd040', rim: '#b8860b', round: 1, fancy: 1 },
    paint: { n: 'Painted', big: 1, fg: '#ffffff', sh: '#5a5868' },
    bold: { n: 'Bold', big: 1, fg: '#ff9a4a', sh: '#4a4858' },
    white: { n: 'Plain', bg: '#ffffff', fg: '#3a4a78', rim: '#3a4a78' },
    ceramic: { n: 'Ceramic', bg: '#f4efe4', fg: '#2a4aa0', rim: '#b05a3a', round: 1 },
    fun: { n: 'Hand-made', bg: '#ffd040', fg: '#d03a3a', rim: '#3a3a48' },
    brass: { n: 'Brass', bg: '#6a3a5a', fg: '#ffd040', rim: '#fff0d8', round: 1, top: 1, fancy: 1 },
    green: { n: 'Street', bg: '#2f8f6f', fg: '#ffffff', rim: '#e8e8f0' },
    iron: { n: 'Iron', bg: '#2a2a30', fg: '#e8e8e8', rim: '#6a5a4a', rivet: '#a8a0a0' },
    black: { n: 'Classic', bg: '#1a1a22', fg: '#f4efe4', rim: '#c8a060' },
    crest: { n: 'Crest', bg: '#24345a', fg: '#ffd040', rim: '#d8c090', round: 1, top: 1, fancy: 1 },
    neon: { n: 'Neon', bg: '#1a1030', fg: '#ff4ad8', rim: '#3a2a58', neon: 1, fancy: 1 }
  };
  const TYPE_STY = { small: 'wood', fixer: 'rust', town: 'gold', block: 'paint', tower: 'bold', duplex: 'white', villa: 'ceramic', student: 'fun', victorian: 'brass', seniors: 'green', loft: 'iron', walkup: 'black', courtyard: 'crest' };
  A.NUMSTY = NUMSTY; A.typeSty = S => TYPE_STY[S.building.type] || 'enamel';
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  // the plate as it is now: the chosen style, with any chosen colours on top
  A.plateOf = (S, sg) => { sg = sg || S.building.sign || {}; const base = NUMSTY[sg.st] || NUMSTY[A.typeSty(S)]; const o = Object.assign({}, base); if (sg.bg && !o.big) o.bg = sg.bg; if (sg.fg) o.fg = sg.fg; return o; };
  function bigText(ctx, s, x, y) { const F2 = A.FONT; for (const ch of s) { const g = F2[ch]; if (g) for (let k = 0; k < 15; k++) if (g[k] === '1') ctx.fillRect(x + (k % 3) * 2, y + Math.floor(k / 3) * 2, 2, 2); x += 8; } }
  A.numStyle = S => A.plateOf(S);
  // redesigning the house sign costs a flat fee; gold, brass, crest and neon plates and a lit name sign cost more
  L.SIGN_FEE = 800;
  L.signCost = (S, d) => L.SIGN_FEE + ((NUMSTY[d.st || A.typeSty(S)] || {}).fancy ? 700 : 0) + (d.name === 'lit' ? 600 : 0);
  L.redoSign = function (S, d) { const c = L.signCost(S, d); if (S.cash < c) return 'Not enough savings'; S.cash -= c; S.ledger.other += c; S.building.sign = Object.assign({}, d); L.tenantsList(S).forEach(p => { p.landMood = (p.landMood || 0) + .5; }); return null; };
  A.bubbleStyle = S => { const n = A.plateOf(S); return n.big ? { bg: n.sh, fg: n.fg, rim: n.fg, round: 0 } : n; };
  A.houseNum = S => { const B = S.building; if (B.num == null) { let h = 7; for (const ch of (B.type + B.area + (B.name || ''))) h = (h * 31 + ch.charCodeAt(0)) % 9973; B.num = String(2 + h % 58); } return String(B.num); };
  A.facadeOn = S => S.preview || A.viewOut;
  A.drawFacade = function (ctx, S, lay, hour, night, N, style, sw, sel, t, sea) {
    const fk = Math.floor((t || 0) / 450) % 2;
    const l = look(S); const { bx, by, bw, bh } = lay; const tr = style.trim; const day = !night;
    material(ctx, S, style, N, sw, bx, by, bw, bh);
    // floor lines
    ctx.fillStyle = N(shade(l.mat === 'concrete' ? mixc(style.main, '#b8b4c0', .55) : style.main, .78)); for (let f = 1; f < lay.floors; f++) ctx.fillRect(bx, by + f * CH + 1, bw, 1);
    ctx.fillStyle = N('#8a8098'); ctx.fillRect(bx - 2, by + bh - 3, bw + 4, 3);
    const glass = day ? '#9ad0ff' : '#2a3058'; const lit = '#ffd86a';
    S.building.units.forEach((u, i) => {
      const r = lay.rects[i]; if (!r || u.biz || u.bizConv) return; const occ = !!u.tenant || S.livesIn === i; const on = night && occ && !(L.noPower && L.noPower(S, i)) && (i * 7 + Math.floor(hour)) % 5 !== 0;
      const y = r.y + 10, wh = 16;
      if (l.ribbon) { // long window bands
        ctx.fillStyle = N(tr); ctx.fillRect(r.x + 3, y - 1, r.w - 6, wh + 2); ctx.fillStyle = on ? lit : N(glass, .5); ctx.fillRect(r.x + 4, y, r.w - 8, wh); ctx.fillStyle = N(tr); for (let x = r.x + 4 + 14; x < r.x + r.w - 6; x += 14) ctx.fillRect(x, y, 1, wh); if (sea === 'winter') { ctx.fillStyle = N('#ffffff', .85); ctx.fillRect(r.x + 3, y + wh + 1, r.w - 6, 1); }
      } else if (l.industrial) { // big steel grid windows
        ctx.fillStyle = N('#3a3448'); ctx.fillRect(r.x + 6, y - 4, r.w - 12, wh + 8); ctx.fillStyle = on ? lit : N(glass, .5); ctx.fillRect(r.x + 7, y - 3, r.w - 14, wh + 6); ctx.fillStyle = N('#3a3448'); for (let x = r.x + 7 + 8; x < r.x + r.w - 7; x += 8) ctx.fillRect(x, y - 3, 1, wh + 6); ctx.fillRect(r.x + 7, y + 4, r.w - 14, 1);
      } else {
        const n = Math.max(1, Math.round(r.w / 32)); const step = r.w / n;
        for (let k = 0; k < n; k++) {
          const wx = Math.round(r.x + step * k + step / 2 - 5); const bay = l.bay && u.size === 'b2' && k === 0;
          if (!lay.stair && (r.f === 0 || r.x + r.w >= bx + bw - 4) && wx + 12 > r.x + r.w - 20) continue; // keep clear of the door
          if (bay) { ctx.fillStyle = N(shade(style.main, .9)); ctx.fillRect(wx - 4, y - 4, 18, wh + 10); ctx.fillStyle = N(tr); ctx.fillRect(wx - 5, y - 5, 20, 2); ctx.fillRect(wx - 5, y + wh + 4, 20, 2); }
          ctx.fillStyle = N(tr); ctx.fillRect(wx - 1, y - 1, 12, wh + 2); ctx.fillStyle = on && (k + i) % 3 !== 2 ? lit : N(glass, .5); ctx.fillRect(wx, y, 10, wh);
          ctx.fillStyle = N(tr); ctx.fillRect(wx + 5, y, 1, wh); ctx.fillRect(wx, y + 6, 10, 1);
          if (l.ornate) { ctx.fillRect(wx - 2, y - 3, 14, 2); }
          if (l.shutters) { ctx.fillStyle = N(shade(style.roof, 1.2)); ctx.fillRect(wx - 4, y, 3, wh); ctx.fillRect(wx + 11, y, 3, wh); }
          ctx.fillStyle = N(tr); ctx.fillRect(wx - 2, y + wh + 1, 14, 2); // sill
          if (sea === 'winter') { ctx.fillStyle = N('#ffffff', .85); ctx.fillRect(wx - 2, y + wh, 14, 1); ctx.fillRect(wx - 1, y - 2, 12, 1); }
          else if ((sea === 'spring' || sea === 'summer') && u.tenant && (i * 3 + k) % 4 === 0) { ctx.fillStyle = N('#a8603a'); ctx.fillRect(wx - 1, y + wh + 3, 12, 3); const fc = ['#ff6a8a', '#ffd040', '#b07ae0', '#ffffff']; for (let q = 0; q < 4; q++) { ctx.fillStyle = N('#3fb06a'); ctx.fillRect(wx + q * 3, y + wh + 2, 2, 1); ctx.fillStyle = N(fc[(q + i) % 4]); ctx.fillRect(wx + q * 3, y + wh + 1, 2, 1); } }
          // the tenant's own holiday decorations in the window
          const p = L.tenantOf(S, u); const dk = p && L.decorates ? L.decorates(S, p) : null;
          if (dk && k === n - 1) {
            if (dk === 'xmas' || dk === 'newyear') { for (let q = 0; q < 5; q++) { ctx.fillStyle = (q + fk) % 2 ? ['#ff4a4a', '#ffd040', '#40d878', '#29adff'][q % 4] : 'rgba(255,255,255,.4)'; ctx.fillRect(wx + q * 2, y - 1, 1, 1); } ctx.fillStyle = '#ffd040'; ctx.fillRect(wx + 2, y + 2, 2, 2); ctx.fillRect(wx + 1, y + 3, 4, 1); }
            else if (dk === 'lucia') { ctx.fillStyle = '#ffffff'; ctx.fillRect(wx + 3, y + wh - 5, 4, 4); for (let q = 0; q < 3; q++) { ctx.fillStyle = fk ? '#ffd040' : '#ff8a2a'; ctx.fillRect(wx + 2 + q * 3, y + wh - 7, 1, 2); } }
            else if (dk === 'halloween') { ctx.fillStyle = '#ff8a2a'; ctx.fillRect(wx + 2, y + wh - 4, 6, 4); ctx.fillStyle = '#3a7a2a'; ctx.fillRect(wx + 4, y + wh - 5, 2, 1); if (night) { ctx.fillStyle = '#ffd040'; ctx.fillRect(wx + 3, y + wh - 3, 1, 1); ctx.fillRect(wx + 6, y + wh - 3, 1, 1); } }
            else if (dk === 'july4' || dk === 'midsummer' || dk === 'walpurgis' || dk === 'crayfish') { const cols = dk === 'july4' ? ['#e8455a', '#ffffff', '#2a5ab8'] : dk === 'crayfish' ? ['#ff6a4a', '#ffd040'] : ['#2a6ad8', '#ffd040']; for (let q = 0; q < 4; q++) { ctx.fillStyle = cols[q % cols.length]; ctx.fillRect(wx - 1 + q * 3, y - 3, 2, 2); } }
            else { ctx.fillStyle = dk === 'valentine' ? '#ff4f86' : dk === 'easter' ? '#ffd040' : '#d8702a'; ctx.fillRect(wx + 2, y + 3, 2, 2); ctx.fillRect(wx + 5, y + 3, 2, 2); ctx.fillRect(wx + 1, y + 4, 7, 2); ctx.fillRect(wx + 3, y + 6, 3, 1); }
          }
          if (!on && day && u.tenant && (i + k) % 2) { ctx.fillStyle = N(L.OUTFIT[(i * 5 + 2) % 12]); ctx.fillRect(wx, y, 3, wh); } // curtain
        }
      }
      if (u.cond < 50 && !l.ribbon && !l.industrial) { // run-down flats: dirty, cracked or boarded windows
        const n = Math.max(1, Math.round(r.w / 32)), step = r.w / n;
        for (let k = 0; k < n; k++) { const wx = Math.round(r.x + step * k + step / 2 - 5); if (!lay.stair && (r.f === 0 || r.x + r.w >= bx + bw - 4) && wx + 12 > r.x + r.w - 20) continue;
          if (u.cond < 28 && !occ) { plank(ctx, N, wx - 3, y + 2, 16, 0); plank(ctx, N, wx - 3, y + 9, 16, 1); }
          else if (u.cond < 38 && (i + k) % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let q = 0; q < 6; q++) ctx.fillRect(wx + 1 + q, y + 2 + q * 2, 1, 2); }
          else { ctx.fillStyle = 'rgba(90,80,60,.25)'; ctx.fillRect(wx, y + wh - 6, 10, 6); } }
      } else if (u.cond < 50) { ctx.fillStyle = 'rgba(90,80,60,.25)'; ctx.fillRect(r.x + 4, y + wh - 6, r.w - 8, 6); }
      // empty & advertised flats get a little sign
      if (!occ && u.notice) { ctx.fillStyle = N('#ffffff'); ctx.fillRect(r.x + 4, r.y + r.h - 12, 14, 8); ctx.fillStyle = N('#ff5a6e'); ctx.fillRect(r.x + 6, r.y + r.h - 10, 10, 1); ctx.fillRect(r.x + 6, r.y + r.h - 8, 7, 1); }
      if (sel === i) { ctx.strokeStyle = '#ffb040'; ctx.lineWidth = 2; ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2); }
      if (A.highlight === i) { ctx.strokeStyle = 'rgba(255,122,89,.8)'; ctx.lineWidth = 3; ctx.strokeRect(r.x - .5, r.y - .5, r.w + 1, r.h + 1); }
    });
    // stairwell: small windows and the front door
    if (lay.stair) {
      const sx = Math.round(lay.cx - lay.stair / 2), sw2 = lay.stair;
      for (let f = 0; f < lay.floors; f++) { const y = by + WALL + (lay.floors - 1 - f) * CH; if (f > 0) { ctx.fillStyle = N(tr); ctx.fillRect(sx + sw2 / 2 - 5, y + 12, 10, 12); ctx.fillStyle = night ? '#ffe7a0' : N(glass, .5); ctx.fillRect(sx + sw2 / 2 - 4, y + 13, 8, 10); } }
      const gy = by + bh - 3; const dx = Math.round(lay.cx - 7);
      ctx.fillStyle = N(tr); ctx.fillRect(dx - 2, gy - 22, 18, 22); ctx.fillStyle = N('#7a4a2a'); ctx.fillRect(dx, gy - 20, 14, 20); ctx.fillStyle = N('#9ad0ff', .5); ctx.fillRect(dx + 2, gy - 18, 10, 6); ctx.fillStyle = N('#ffd040'); ctx.fillRect(dx + 11, gy - 10, 1, 2);
      if ((S.building.up || {}).secdoor) { ctx.fillStyle = N('#3a3a48'); ctx.fillRect(dx + 17, gy - 15, 4, 6); ctx.fillStyle = '#40d878'; ctx.fillRect(dx + 18, gy - 14, 2, 1); }
    } else {
      // houses with outside stairs: a door per ground-floor home
      // upper floors open onto the stair tower
      for (let f = 1; f < lay.floors; f++) { const ly = by + (lay.floors - 1 - f) * CH + WALL + CH - 4; const dx = bx + bw - 14; ctx.fillStyle = N(tr); ctx.fillRect(dx - 2, ly - 23, 15, 23); ctx.fillStyle = N('#7a4a2a'); ctx.fillRect(dx, ly - 21, 11, 21); ctx.fillStyle = N('#ffd040'); ctx.fillRect(dx + 2, ly - 11, 1, 2); }
      S.building.units.forEach((u, i) => { const r = lay.rects[i]; if (!r || r.f !== 0) return; const dx = r.x + r.w - 18; const gy = by + bh - 3; if ((S.building.up || {}).secdoor) { ctx.fillStyle = N('#3a3a48'); ctx.fillRect(dx - 7, gy - 15, 4, 6); ctx.fillStyle = '#40d878'; ctx.fillRect(dx - 6, gy - 14, 2, 1); } ctx.fillStyle = N(tr); ctx.fillRect(dx - 2, gy - 22, 16, 22); ctx.fillStyle = N('#7a4a2a'); ctx.fillRect(dx, gy - 20, 12, 20); ctx.fillStyle = N('#ffd040'); ctx.fillRect(dx + 9, gy - 10, 1, 2); });
    }
  };
})();
