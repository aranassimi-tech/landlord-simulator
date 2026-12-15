// Landlord Simulator — pixel art
(function () {
  const L = LL;
  const A = L.art = {};
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; r = Math.max(0, Math.min(255, Math.round(r * f))); g = Math.max(0, Math.min(255, Math.round(g * f))); b = Math.max(0, Math.min(255, Math.round(b * f))); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); };
  A.shade = shade;

  // ---------- portrait 16x16 ----------
  A.portrait = function (ctx, a, ox, oy, s) {
    const px = (x, y, c, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x * s, oy + y * s, (w || 1) * s, (h || 1) * s); };
    const skin = L.SKIN[a.skin], sk2 = shade(skin, .82), hair = L.HAIRC[a.hairc], out = L.OUTFIT[a.outfit], out2 = shade(out, .75);
    // body
    px(2, 13, out, 12, 3); px(3, 12, out, 10, 1); px(7, 12, skin, 2, 1); px(2, 15, out2, 12, 1);
    if (a.acc === 'scarf') { px(4, 11, '#ff004d', 8, 2); px(9, 13, '#ff004d', 2, 2); }
    if (a.acc === 'necklace') { px(6, 13, '#ffec27'); px(8, 14, '#ffec27'); px(10, 13, '#ffec27'); }
    if (a.acc === 'toolbelt') { px(3, 12, '#ab5236', 1, 4); px(12, 12, '#ab5236', 1, 4); px(4, 14, '#c2c3c7', 1, 1); }
    // neck + head
    px(6, 11, sk2, 4, 1);
    const f = a.face;
    if (f === 'long') { px(5, 3, skin, 6, 8); px(4, 5, skin, 1, 4); px(11, 5, skin, 1, 4); }
    else if (f === 'square') { px(4, 3, skin, 8, 8); }
    else { px(5, 3, skin, 6, 8); px(4, 4, skin, 8, 6); }
    px(4, 9, sk2, 1, 1); px(11, 9, sk2, 1, 1);
    // ears
    px(3, 6, skin, 1, 2); px(12, 6, skin, 1, 2);
    // eyes
    const e = a.eyes;
    if (e === 'wide') { px(5, 6, '#fff', 2, 1); px(9, 6, '#fff', 2, 1); px(6, 6, '#1a1414'); px(10, 6, '#1a1414'); }
    else if (e === 'sleepy') { px(5, 6, '#1a1414', 2, 1); px(9, 6, '#1a1414', 2, 1); }
    else { px(6, 6, '#1a1414'); px(9, 6, '#1a1414'); }
    px(6, 5, shade(hair, .9)); px(9, 5, shade(hair, .9));
    // nose + mouth
    px(7, 7, sk2, 2, 1); px(6, 9, '#7e2553', 4, 1);
    // beard
    if (a.beard === 'full') { px(4, 8, hair, 8, 2); px(5, 10, hair, 6, 1); px(6, 9, '#7e2553', 4, 1); }
    else if (a.beard === 'stubble') { px(5, 9, shade(skin, .7)); px(10, 9, shade(skin, .7)); px(6, 10, shade(skin, .7), 4, 1); }
    else if (a.beard === 'mustache') { px(5, 8, hair, 6, 1); }
    // glasses
    if (a.glasses === 'round') { px(5, 5, '#5f574f', 2, 1); px(9, 5, '#5f574f', 2, 1); px(4, 6, '#5f574f'); px(7, 6, '#5f574f', 2, 1); px(11, 6, '#5f574f'); px(5, 7, '#5f574f', 2, 1); px(9, 7, '#5f574f', 2, 1); }
    if (a.glasses === 'shades') { px(4, 6, '#1a1414', 8, 1); px(5, 7, '#1a1414', 2, 1); px(9, 7, '#1a1414', 2, 1); }
    // hair
    switch (a.hair) {
      case 'short': px(4, 2, hair, 8, 2); px(4, 4, hair, 1, 2); px(11, 4, hair, 1, 2); break;
      case 'long': px(4, 2, hair, 8, 2); px(3, 3, hair, 2, 9); px(11, 3, hair, 2, 9); break;
      case 'curly': px(3, 1, hair, 10, 3); px(3, 4, hair, 1, 3); px(12, 4, hair, 1, 3); px(4, 0, hair, 2, 1); px(8, 0, hair, 3, 1); break;
      case 'bun': px(4, 2, hair, 8, 2); px(6, 0, hair, 4, 2); px(4, 4, hair, 1, 1); px(11, 4, hair, 1, 1); break;
      case 'mohawk': px(7, 0, hair, 2, 4); break;
      case 'side': px(4, 2, hair, 8, 2); px(4, 4, hair, 4, 1); px(11, 4, hair, 1, 3); break;
      case 'afro': px(2, 0, hair, 12, 4); px(2, 4, hair, 2, 4); px(12, 4, hair, 2, 4); break;
      default: break;
    }
    if (a.hat === 'cap') { px(4, 1, '#ff004d', 8, 2); px(10, 3, '#ff004d', 4, 1); }
    if (a.hat === 'beanie') { px(4, 0, '#29adff', 8, 3); px(4, 3, shade('#29adff', .7), 8, 1); px(7, -1, '#fff1e8', 2, 1); }
    if (a.acc === 'headphones') { px(3, 1, '#1a1414', 10, 1); px(2, 2, '#1a1414', 1, 4); px(13, 2, '#1a1414', 1, 4); px(2, 5, '#ff004d', 2, 3); px(12, 5, '#ff004d', 2, 3); }
  };
  A.portraitCanvas = function (a, s) {
    const c = document.createElement('canvas'); c.width = c.height = 16 * (s || 4);
    const ctx = c.getContext('2d'); A.portrait(ctx, a, 0, (s || 4), s || 4); c.className = 'pt'; return c;
  };

  // ---------- small sprite 7x12 ----------
  // person sprite 11x18 (stand) or lying 18x6 (sleep). job/age add outfits and details.
  const TRADE = { carpenter: '#e8862a', apprentice: '#e8862a', rhandyman: '#8a6a4a', plumber: '#2f6fd0', electrician: '#f0c020' };
  A.sprite = function (ctx, a, x, y, frame, pose, job, age) {
    const p = (dx, dy, c, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w || 1, h || 1); };
    const skin = L.SKIN[a.skin], skin2 = shade(skin, .85), hair = L.HAIRC[a.hairc];
    let top = L.OUTFIT[a.outfit], pants = '#3a4a7a', shoe = '#2d2346';
    if (job === 'nurse') { top = '#3cc8b4'; pants = '#3cc8b4'; shoe = '#f0f0f0'; }
    else if (job === 'chef') { top = '#f8f6f0'; pants = '#5a5a6a'; }
    else if (job === 'police') { top = '#23315e'; pants = '#23315e'; }
    else if (job === 'lawyer') { top = '#2d2346'; pants = '#2d2346'; }
    else if (job === 'media') { top = '#e8455a'; pants = '#2d2346'; }
    else if (job === 'film') { top = '#1a1a24'; pants = '#3a3a48'; }
    else if (TRADE[job]) pants = TRADE[job];
    const old = age >= 65;
    if (pose === 'sleep') {
      // lying on the bed, head to the right (pillow side)
      p(0, 2, top, 12, 3); p(11, 0, skin, 4, 4); p(11, 0, hair, 4, 1); p(14, 1, hair, 1, 2); p(12, 2, '#2d2346');
      p(-1, 3, shade(top, .8), 13, 2); return;
    }
    // head
    p(3, 2, skin, 5, 5); p(2, 3, skin, 1, 3); p(8, 3, skin, 1, 3);
    p(4, 4, '#2d2346'); p(6, 4, '#2d2346'); p(5, 5, skin2); p(4, 6, shade(skin, .7), 3, 1);
    // hair
    if (a.hair !== 'bald') { p(3, 1, hair, 5, 2); p(2, 2, hair, 1, 2); p(8, 2, hair, 1, 2); }
    if (a.hair === 'long' || a.hair === 'curly' || a.hair === 'afro') { p(2, 2, hair, 1, 6); p(8, 2, hair, 1, 6); }
    if (a.hair === 'afro' || a.hair === 'curly') { p(2, 0, hair, 7, 2); }
    if (a.hair === 'bun') p(4, -1, hair, 3, 2);
    if (a.hair === 'mohawk') p(5, -1, hair, 1, 3);
    if (a.beard === 'full') p(3, 6, hair, 5, 2); else if (a.beard === 'mustache') p(4, 6, hair, 3, 1);
    if (a.glasses !== 'none') { p(3, 4, a.glasses === 'shades' ? '#1a1414' : '#5f574f', 2, 1); p(6, 4, a.glasses === 'shades' ? '#1a1414' : '#5f574f', 2, 1); p(5, 4, '#5f574f'); }
    // hats by job, then avatar hat
    if (job === 'chef') { p(3, -2, '#ffffff', 5, 3); p(2, -3, '#ffffff', 7, 2); }
    else if (job === 'police') { p(2, 0, '#23315e', 7, 2); p(5, 0, '#ffd040'); p(7, 1, '#1a1a30', 3, 1); }
    else if (a.hat === 'cap') { p(2, 0, '#ff5a6e', 7, 2); p(7, 1, '#ff5a6e', 3, 1); }
    else if (a.hat === 'beanie') { p(2, 0, '#4cc3ff', 7, 2); p(5, -1, '#ffffff'); }
    if (a.acc === 'headphones' && job !== 'chef' && job !== 'police') { p(2, 0, '#2d2346', 7, 1); p(1, 3, '#ff5a6e', 2, 3); p(8, 3, '#ff5a6e', 2, 3); }
    // neck + torso + arms
    p(4, 7, skin2, 3, 1);
    p(2, 8, top, 7, 5); p(1, 9, top, 1, 4); p(9, 9, top, 1, 4);
    p(1, 13, skin, 1, 1); p(9, 13, skin, 1, 1);
    if (job === 'lawyer') { p(5, 8, '#ffffff', 1, 2); p(5, 9, '#e8455a', 1, 3); }
    if (job === 'police') { p(3, 9, '#ffd040'); }
    if (job === 'nurse') { p(3, 9, '#ffffff', 2, 1); }
    if (job === 'chef') { p(4, 9, '#c8c0b0'); p(4, 11, '#c8c0b0'); }
    if (TRADE[job]) { p(3, 8, pants, 1, 5); p(7, 8, pants, 1, 5); p(3, 11, pants, 5, 2); }
    if (job === 'student') { p(0, 8, '#e85a7a', 2, 5); }
    if (job === 'influencer') { p(10, 11, '#29adff', 1, 2); }
    if (job === 'media') { p(10, 11, '#f0f0f0', 1, 2); }
    if (job === 'film') { p(2, 1, '#1a1a24', 1, 3); p(1, 3, '#ffd040'); }
    if (a.acc === 'scarf') p(3, 8, '#ff5a6e', 5, 1);
    // legs + shoes (walk frames)
    p(3, 13, pants, 5, 1);
    if (frame % 2) { p(3, 14, pants, 2, 3); p(6, 14, pants, 2, 2); p(7, 16, pants, 1, 1); p(3, 17, shoe, 2, 1); p(7, 17, shoe, 2, 1); }
    else { p(3, 14, pants, 2, 2); p(2, 16, pants, 1, 1); p(6, 14, pants, 2, 3); p(2, 17, shoe, 2, 1); p(6, 17, shoe, 2, 1); }
    if (old) { p(10, 9, '#8a5a3a', 1, 9); p(9, 9, '#8a5a3a'); }
  };

  // ---------- building ----------
  const G = L.GEO, CH = G.CH, WALL = G.WALL, ROOMS = G.ROOMS;
  A.layout = function (S) {
    const g = L.geom(S); const B = L.BUILDINGS[S.building.type];
    const mL = Math.ceil(g.maxL), mR = Math.ceil(g.maxR);
    const bw = mL + mR + WALL * 2, bh = g.floors * CH + WALL;
    const ext = g.stair === 'outside' ? 34 : 0, balc = (L.balconyList ? L.balconyList(S) : (B.balconies || [])).length ? 16 : 0;
    const outN = A.yardKeys(S).length; const W = Math.max(bw + 2 * Math.max(ext, balc) + 36 + (outN ? 2 * Math.min(3, Math.ceil(outN / 2)) * 40 : 0), 200), roof = (A.roofH ? A.roofH(S) : 22) + ((S.building.works || []).some(w => w.k === 'floor') ? CH : 0), ground = A.hasBase(S) && !(A.facadeOn && A.facadeOn(S)) ? 60 : 28;
    const H = bh + roof + ground + 30;
    const bx = Math.floor((W - bw) / 2), by = H - ground - bh;
    const cx = bx + WALL + mL;
    const rects = g.cells.map(c => ({ x: Math.round(cx + c.x) + 1, y: by + (g.floors - 1 - c.f) * CH + WALL, w: c.w - 2, h: CH - 4, f: c.f }));
    return { W, H, bx, by, bw, bh, floors: g.floors, roof, ground, rects, g, mL, mR, stair: g.stair === 'inside' ? G.STAIR : 0, outside: g.stair === 'outside', cx };
  };
  A.hasBase = S => !S.preview && !!L.baseOf && (!!L.baseOf(S) || (S.building.works || []).some(w => w.k === 'dig'));
  A.yardKeys = S => S.preview ? [] : Object.keys(S.building.out || {}).concat((S.building.works || []).filter(w => w.out).map(w => w.k + '*'), ['laundry', 'bikes'].filter(k => (S.building.up || {})[k] && !(L.baseHas && L.baseHas(S, k))).map(k => k + '#'));
  A.unitRect = (lay, i) => lay.rects[i];
  A.unitAt = function (lay, x, y, n) {
    for (let i = 0; i < n; i++) { const r = lay.rects[i]; if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i; }
    return -1;
  };
  A.styles = c => STYLE[L.COUNTRIES[c].style];
  const STYLE = {
    brownstone: [{ main: '#a0503a', trim: '#f0e0c0', roof: '#4a3a3a' }, { main: '#6f5a4a', trim: '#f4ecd8', roof: '#3a3030' }, { main: '#4a6088', trim: '#f0f0e8', roof: '#2a3040' }],
    swedish: [{ main: '#b0342a', trim: '#fbf6ec', roof: '#3a3434' }, { main: '#e8b838', trim: '#fbf6ec', roof: '#4a4440' }, { main: '#7aa064', trim: '#fbf6ec', roof: '#363a38' }]
  };
  function skyColor(h) {
    const stops = [[0, '#141a3a'], [5, '#20285a'], [6.5, '#f0a088'], [8, '#9fd8ff'], [17, '#9fd8ff'], [19, '#ffa880'], [20.5, '#3a2e6a'], [24, '#141a3a']];
    for (let i = 0; i < stops.length - 1; i++) if (h >= stops[i][0] && h <= stops[i + 1][0]) { const t = (h - stops[i][0]) / (stops[i + 1][0] - stops[i][0]); return mix(stops[i][1], stops[i + 1][1], t); }
    return '#141a3a';
  }
  A.skyColor = skyColor;
  function mix(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const r = Math.round((pa >> 16) * (1 - t) + (pb >> 16) * t), g = Math.round((pa >> 8 & 255) * (1 - t) + (pb >> 8 & 255) * t), bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t); return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1); }
  A.isNight = h => h < 6.5 || h > 19.5;
  function asleep(traits, h) {
    if (traits.includes('night_shift')) return h >= 9 && h < 17;
    if (traits.includes('night_owl')) return h >= 3 && h < 11;
    if (traits.includes('early_bird')) return h >= 21 || h < 5;
    return h >= 23 || h < 7;
  }
  A.asleep = asleep;
  const WORK = { student: [8.5, 15.5], cafe: [6.5, 15], apprentice: [6.5, 16], carpenter: [6.5, 16], plumber: [7, 16.5], electrician: [7, 16.5], nurse: [19.5, 7.5], police: [7.5, 17.5], chef: [13.5, 23], dj: [21.5, 3], lawyer: [7.5, 18.5], influencer: [13, 17], media: [8.5, 17.5], film: [14, 2] };
  const WEEKEND_OFF = ['student', 'cafe', 'apprentice', 'carpenter', 'plumber', 'electrician', 'lawyer'];
  A.whereabouts = function (p, hour, day) {
    const w = WORK[p.job]; if (!w) return 'home';
    const wd = L.weekday(day);
    if (WEEKEND_OFF.includes(p.job) && wd >= 5) return 'home';
    if (p.job === 'dj' && (wd < 3 || wd === 6)) return 'home';
    const [a, b] = w; const inWin = a < b ? hour >= a && hour < b : hour >= a || hour < b;
    if (!inWin) return 'home';
    const since = (hour - a + 24) % 24, until = (b - hour + 24) % 24;
    if (since < .6) return 'leaving:' + since / .6;
    if (until < .6) return 'arriving:' + (1 - until / .6);
    return 'away';
  };
  const stars = Array.from({ length: 50 }, () => [Math.random(), Math.random() * .5]);
  const clouds = [[.1, .12, 26], [.62, .08, 34], [.85, .2, 20]];

  const BGC = new Map(), SHC = new Map();
  A.drawBuilding = function (ctx, S, t, hour, sel, walkers) {
    const lay = A.layout(S); const { W, H, bx, by, bw, bh } = lay;
    const style = (typeof S.building.paint === 'string' && L.PAINTS && L.PAINTS[S.building.paint]) || (!S.building.paint && A.typeStyle && A.typeStyle(S)) || STYLE[L.COUNTRIES[S.country].style][S.building.paint || 0] || STYLE[L.COUNTRIES[S.country].style][0];
    const night = A.isNight(hour); const sw = L.COUNTRIES[S.country].style === 'swedish';
    const N = (c, f) => night ? shade(c, f || .55) : c;
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, shade(skyColor(hour), .85)); g.addColorStop(1, skyColor(hour)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (night) { ctx.fillStyle = '#fff6e0'; stars.forEach(([x, y], i) => { if ((i + Math.floor(t / 700)) % 9) ctx.fillRect(Math.floor(x * W), Math.floor(y * H), 1, 1); }); ctx.fillStyle = '#fff6e0'; ctx.fillRect(W - 34, 12, 8, 8); ctx.fillStyle = skyColor(hour); ctx.fillRect(W - 31, 11, 7, 7); }
    else {
      const sa = ((hour - 6) / 14) * Math.PI; const sx = Math.round(W / 2 - Math.cos(sa) * W * .42), sy = Math.round(H * .5 - Math.sin(sa) * H * .42);
      ctx.fillStyle = 'rgba(255,236,120,.35)'; ctx.fillRect(sx - 7, sy - 7, 14, 14); ctx.fillStyle = '#ffe45a'; ctx.fillRect(sx - 4, sy - 5, 8, 10); ctx.fillRect(sx - 5, sy - 4, 10, 8);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; clouds.forEach(([x, y, w], k) => { const cx = Math.round(((x * W + t / (400 + k * 150)) % (W + 40)) - 20), cy = Math.round(y * H); ctx.fillRect(cx, cy, w, 5); ctx.fillRect(cx + 5, cy - 3, w - 12, 3); });
    }
    // backdrop
    const area = S.building.area; const gy = H - lay.ground;
    if (area === 'centre') { [[0, 70, 26], [W - 30, 84, 30]].forEach(([x, hh, w]) => { ctx.fillStyle = N('#8a92c0', .45); ctx.fillRect(x, gy - hh, w, hh); ctx.fillStyle = night ? '#ffd84a' : '#c8d8f0'; for (let r = 0; r < hh / 10 - 1; r++) for (let c = 0; c < w / 8 - 1; c++) if (!night || (r * 3 + c * 5 + x) % 4) ctx.fillRect(x + 4 + c * 8, gy - hh + 5 + r * 10, 3, 4); }); }
    const nOut = A.yardKeys(S).length; const trees = (area === 'outskirts' ? [4, 20, W - 36, W - 20] : area === 'suburbs' ? [8, W - 24] : []).filter(x => !(nOut >= 1 && x < 50) && !(nOut >= 2 && x > W - 60));
    const SEA = L.season && !S.preview ? L.season(S) : 'summer'; const LEAF = { winter: ['#8a7a6a', '#ffffff'], spring: ['#58c070', '#ffb8d8'], summer: ['#3fb06a', '#68d088'], autumn: ['#e8902a', '#d8502a'] }[SEA];
    trees.forEach(x => { ctx.fillStyle = N('#5a3a26'); ctx.fillRect(x + 6, gy - 9, 3, 9); ctx.fillStyle = N(LEAF[0]); if (SEA === 'winter') { ctx.fillRect(x + 7, gy - 28, 1, 19); ctx.fillRect(x + 3, gy - 22, 9, 1); ctx.fillRect(x + 4, gy - 16, 7, 1); ctx.fillStyle = N('#ffffff'); ctx.fillRect(x + 3, gy - 23, 9, 1); ctx.fillRect(x + 4, gy - 17, 7, 1); } else { ctx.fillRect(x, gy - 26, 15, 17); ctx.fillRect(x + 2, gy - 30, 11, 4); ctx.fillStyle = N(LEAF[1]); ctx.fillRect(x + 2, gy - 25, 5, 4); if (SEA === 'spring') { ctx.fillRect(x + 9, gy - 20, 3, 3); ctx.fillRect(x + 4, gy - 15, 3, 2); } } });
    // ground: grass strip, sidewalk, street
    ctx.fillStyle = N(SEA === 'winter' ? '#f0f4ff' : SEA === 'autumn' ? '#a8b050' : '#58c070'); ctx.fillRect(0, gy, W, 3);
    ctx.fillStyle = N('#c8c0d0'); ctx.fillRect(0, gy + 3, W, 8); ctx.fillStyle = N('#a8a0b8'); for (let x = 0; x < W; x += 10) ctx.fillRect(x, gy + 3, 1, 8);
    if (lay.ground > 28) { ctx.fillStyle = N('#7a5a3e'); ctx.fillRect(0, gy + 11, W, lay.ground - 11); for (let x = 3; x < W; x += 7) for (let y = gy + 14 + (x % 3) * 3; y < H; y += 9) { ctx.fillStyle = N((x + y) % 2 ? '#6a4a30' : '#8a6a4a'); ctx.fillRect(x, y, 2, 1); } }
    else { ctx.fillStyle = N('#585068'); ctx.fillRect(0, gy + 11, W, lay.ground - 11); ctx.fillStyle = N('#f0e8c0'); for (let x = 4; x < W; x += 18) ctx.fillRect(x, gy + 19, 9, 1); }
    const shKey = [SEA, S.country, S.building.paint || 0, A.wear ? A.wear(S) : 0, S.building.type, S.building.name, A.facadeOn && A.facadeOn(S) ? 1 : 0, night ? 1 : 0, W, H, S.building.plants ? 1 : 0, Object.keys(S.building.up || {}).join(''), (L.balconyList ? L.balconyList(S) : (L.BUILDINGS[S.building.type].balconies || [])).map(i => { const u = S.building.units[i]; const q = L.tenantOf(S, u); return (u.problems.some(x => x.type === 'balcony' && !x.fix) ? 'b' : '') + (q && q.traits.includes('green') ? 'g' : ''); }).join(',')].join('|');
    let sh = SHC.get(shKey);
    if (!sh) {
      sh = document.createElement('canvas'); sh.width = W; sh.height = H;
      ((ctx) => {
    // shell
    ctx.fillStyle = N(style.main); ctx.fillRect(bx, by, bw, bh);
    if (A.matFx && A.matFx(ctx, S, lay, style, N, sw, bx, by, bw, bh)) { }
    else if (!sw) { ctx.fillStyle = N(shade(style.main, .84)); for (let yy = by + 2; yy < by + bh; yy += 4) for (let xx = bx + ((yy / 4) % 2 ? 0 : 3); xx < bx + bw; xx += 6) ctx.fillRect(xx, yy, 2, 1); }
    else { ctx.fillStyle = N(shade(style.main, .86)); for (let xx = bx + 3; xx < bx + bw; xx += 5) ctx.fillRect(xx, by, 1, bh); ctx.fillStyle = N(style.trim); ctx.fillRect(bx, by, 3, bh); ctx.fillRect(bx + bw - 3, by, 3, bh); }
    // floor slabs
    for (let f = 0; f <= lay.floors; f++) { const y = by + f * CH + (f ? 0 : 0); ctx.fillStyle = N('#6a6478'); ctx.fillRect(bx + WALL, y + (f === 0 ? WALL - 2 : 0) + (f ? WALL - 4 : 0), bw - WALL * 2, f === 0 ? 2 : 4); }
    // plinth
    ctx.fillStyle = N('#8a8098'); ctx.fillRect(bx - 2, by + bh - 3, bw + 4, 3);
    // roof
    if (!(A.roofFx && A.roofFx(ctx, S, lay, style, N, sw))) {
    ctx.fillStyle = N(style.roof);
    if (sw) { for (let k = 0; k < lay.roof; k++) ctx.fillRect(bx - 5 + k, by - k - 1, bw + 10 - 2 * k, 1); ctx.fillStyle = N(shade(style.roof, 1.25)); for (let k = 2; k < lay.roof; k += 3) ctx.fillRect(bx - 5 + k, by - k - 1, bw + 10 - 2 * k, 1); }
    else { ctx.fillRect(bx - 4, by - 7, bw + 8, 7); ctx.fillStyle = N(style.trim); ctx.fillRect(bx - 4, by - 3, bw + 8, 2); for (let x = bx - 2; x < bx + bw; x += 6) ctx.fillRect(x, by - 7, 2, 2); }
    ctx.fillStyle = N('#7a5a4a'); ctx.fillRect(bx + bw - 26, by - (sw ? 14 : 15), 8, sw ? 10 : 8); ctx.fillStyle = N('#5a4038'); ctx.fillRect(bx + bw - 27, by - (sw ? 15 : 16), 10, 2);
    }
    if (lay.stair) drawStairs(ctx, lay, night, t, N);
    if (lay.outside) drawOutsideStairs(ctx, lay, night, N);
    (L.balconyList ? L.balconyList(S) : (L.BUILDINGS[S.building.type].balconies || [])).forEach(i => drawBalcony(ctx, lay, i, night, S, N));
    const BU = S.building.up || {}; S0u = BU;
    if (BU.solar && A.solarFx && A.solarFx(ctx, S, lay, N)) { }
    else if (BU.solar) { const pw = Math.min(60, bw / 3); for (let k = 0; k < 2; k++) { const sx = bx + 10 + k * (pw + 6), sy = by - (sw ? 12 : 13); ctx.fillStyle = N('#2a3a7a'); ctx.fillRect(sx, sy, pw, 6); ctx.fillStyle = N('#6a8ae0'); for (let gx = sx + 1; gx < sx + pw; gx += 5) ctx.fillRect(gx, sy + 1, 3, 2), ctx.fillRect(gx, sy + 4, 3, 1); ctx.fillStyle = N('#8a8098'); ctx.fillRect(sx + 2, sy + 6, 1, 3); ctx.fillRect(sx + pw - 3, sy + 6, 1, 3); } }
    if (BU.elevator && lay.stair) { const ex = Math.round(lay.cx + lay.stair / 2) - 9; const top = by + WALL; ctx.fillStyle = N('#8a8aa0'); ctx.fillRect(ex, top, 8, bh - WALL); for (let f = 0; f < lay.floors; f++) { const y = top + (lay.floors - 1 - f) * CH + CH - 4; ctx.fillStyle = N('#c8c8d8'); ctx.fillRect(ex + 1, y - 18, 6, 18); ctx.fillStyle = N('#9898b0'); ctx.fillRect(ex + 4, y - 18, 1, 18); ctx.fillStyle = '#ffb040'; ctx.fillRect(ex + 3, y - 21, 2, 2); } const nf = lay.floors - 1; if (nf > 0) { const ph = (t / 7000) % (2 * nf); const fpos = ph < nf ? ph : 2 * nf - ph; const cy = top + (nf - Math.min(nf, fpos)) * CH + CH - 4 - 19; ctx.fillStyle = N('#5a5070'); ctx.fillRect(ex, cy, 8, 19); ctx.fillStyle = night ? '#ffe08a' : N('#ffd86a'); ctx.fillRect(ex + 1, cy + 1, 6, 17); ctx.fillStyle = N('#5a5070'); ctx.fillRect(ex + 4, cy + 1, 1, 17); } ctx.fillStyle = N('#8a8aa0'); ctx.fillRect(ex - 4, by - 9, 16, 9); ctx.fillStyle = N('#6a6a80'); ctx.fillRect(ex - 4, by - 10, 16, 1); for (let q = 0; q < 3; q++) ctx.fillRect(ex - 1 + q * 4, by - 6, 2, 3); }
    if (BU.secdoor && lay.stair) { const gy3 = by + WALL + (lay.floors - 1) * CH + CH - 4; const dx = Math.round(lay.cx + lay.stair / 2) - 7; ctx.fillStyle = N('#3a3a48'); ctx.fillRect(dx, gy3 - 16, 3, 5); ctx.fillStyle = '#40d878'; ctx.fillRect(dx + 1, gy3 - 15, 1, 1); ctx.fillStyle = N('#3a3a48'); ctx.fillRect(dx - 2, gy3 - 30, 6, 4); ctx.fillRect(dx + 3, gy3 - 29, 2, 2); ctx.fillStyle = Math.floor(t / 600) % 2 ? '#ff4a4a' : N('#7a2a2a'); ctx.fillRect(dx - 1, gy3 - 29, 1, 1); }
    if (S.building.plants) { for (let x = bx + 8; x < bx + bw - 8; x += 14) { ctx.fillStyle = N('#c86a3a'); ctx.fillRect(x, by + bh - 7, 5, 4); ctx.fillStyle = N('#3fb06a'); ctx.fillRect(x - 1, by + bh - 11, 7, 4); } }
    if (A.frameFx) A.frameFx(ctx, S, lay, style, N, sw, night, SEA);
      })(sh.getContext('2d'));
      if (SHC.size > 40) SHC.clear(); SHC.set(shKey, sh);
    }
    ctx.drawImage(sh, 0, 0);
    const FAC = A.facadeOn && A.facadeOn(S);
    if (L.season && !S.preview && !FAC) seasonFx(ctx, S, lay, t, night, SEA, N);
    const bw0 = (S.building.works || []).find(w => w.u == null && !w.out && !w.bas && w.k !== 'dig');
    if (!S.preview) drawOutdoor(ctx, S, lay, t, night, N);
    if (lay.ground > 28) drawBasement(ctx, S, lay, t, night, N, A.facadeOn && A.facadeOn(S));
    if (bw0 && bw0.k === 'floor') { const fy = by - CH - 2, ph = Math.min(1, (S.day - bw0.start) / Math.max(1, bw0.until - bw0.start)); ctx.fillStyle = '#c89040'; for (let x = bx; x <= bx + bw; x += 12) ctx.fillRect(x, fy + Math.round(CH * (1 - ph)), 2, Math.round(CH * ph)); ctx.fillRect(bx, fy + Math.round(CH * (1 - ph)), bw, 2); ctx.fillStyle = '#ffd040'; ctx.fillRect(bx + bw - 30, fy - 30, 2, 30 + CH); ctx.fillRect(bx + bw - 60, fy - 30, 62, 2); ctx.fillStyle = '#2a2040'; ctx.fillRect(bx + bw - 58 + Math.round((Math.sin(t / 1500) * .5 + .5) * 40), fy - 28, 1, 10 + Math.floor(t / 300) % 4); }
    if (bw0) { ctx.fillStyle = '#c89040'; for (const sx of [bx - 6, bx + bw + 3]) { ctx.fillRect(sx, by - 6, 2, bh + 6); ctx.fillRect(sx + 3, by - 6, 1, bh + 6); for (let yy = by; yy < by + bh; yy += 12) ctx.fillRect(sx - 1, yy, 6, 1); } ctx.fillStyle = 'rgba(255,176,64,.9)'; const k = Math.floor(t / 400) % 2; ctx.fillRect(bx + bw / 2 - 2, by - 26 - k, 4, 4); ctx.fillStyle = '#2a2040'; ctx.fillRect(bx + bw / 2 - 1, by - 25 - k, 2, 2); }
    if (S.building.fx && S.building.fx.cat != null && lay.stair) drawCat(ctx, lay, t, N);
    const vk = S.day * 24 + Math.floor(hour); if (A._vk !== vk || A._vS !== S) { A._vk = vk; A._vS = S; A._vis = L.visits && !S.preview ? L.visits(S, hour, q => A.whereabouts(q, hour, S.day) === 'home' && !asleep(q.traits, hour)) : null; }
    S.building.units.forEach((u, i) => drawUnit(ctx, S, lay, u, i, t, hour, sel === i, walkers[i]));
    if (FAC) { A.drawFacade(ctx, S, lay, hour, night, N, style, sw, sel, t, SEA); if (A.frameFx) A.frameFx(ctx, S, lay, style, N, sw, night, SEA); if (L.season && !S.preview) seasonFx(ctx, S, lay, t, night, SEA, N); }
    if (FAC && A.hasBase(S) && L.baseOf(S)) cellarWins(ctx, S, lay, N);
    if (A.signFx) A.signFx(ctx, S, lay, style, N, night);
    if (A.buildingPets && !S.preview) A.buildingPets(ctx, S, lay, t, hour);
    if (A.yardKids && !S.preview) A.yardKids(ctx, S, lay, t, hour);
    return lay;
  };
  // seasons and holidays on the outside of the building
  function seasonFx(ctx, S, lay, t, night, sea, N) {
    const { W, H, bx, by, bw, bh } = lay; const gy = H - lay.ground; const ex = lay.stair ? Math.round(lay.cx) : Math.round(bx + bw / 2);
    if (sea === 'winter') { if (A.snowRoof && A.snowRoof(ctx, S, lay, N)) { } else { ctx.fillStyle = N('#ffffff', .85); ctx.fillRect(bx - 5, by - 9, bw + 10, 3); for (let x = bx - 4; x < bx + bw + 4; x += 7) ctx.fillRect(x, by - 10, 4, 1); } ctx.fillStyle = N('#ffffff', .85); ctx.fillRect(0, gy + 3, W, 2);
      if (L.heatingOn(S)) { const ch = A.chimneyAt ? A.chimneyAt(S, lay) : { x: bx + bw - 23, y: by - 18 }; ctx.fillStyle = 'rgba(230,230,240,.6)'; for (let k = 0; k < 3; k++) { const ph = ((t / 1400) + k / 3) % 1; ctx.fillRect(Math.round(ch.x + Math.sin(ph * 6) * 2), Math.round(ch.y - ph * 16), 3, 2); } } }
    if (S.building.flowers > S.day) { const cols = ['#ff6a8a', '#ffd040', '#b07ae0', '#ffffff']; for (let k = 0; k < 6; k++) { const x = ex - 30 + k * 5 + (k >= 3 ? 24 : 0); ctx.fillStyle = N('#3fb06a'); ctx.fillRect(x + 1, gy - 3, 1, 3); ctx.fillStyle = N(cols[k % 4]); ctx.fillRect(x, gy - 5, 3, 2); } }
    if (S.building.snowman > S.day && sea === 'winter') { const x = bx + bw + 8; ctx.fillStyle = N('#ffffff'); ctx.fillRect(x, gy - 8, 8, 8); ctx.fillRect(x + 1, gy - 14, 6, 6); ctx.fillStyle = '#2a2040'; ctx.fillRect(x + 2, gy - 12, 1, 1); ctx.fillRect(x + 5, gy - 12, 1, 1); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x + 3, gy - 11, 3, 1); ctx.fillStyle = '#e8455a'; ctx.fillRect(x, gy - 9, 8, 1); }
    if (S.building.grill && sea === 'summer') { const x = bx - 16; ctx.fillStyle = N('#3a3a48'); ctx.fillRect(x, gy - 7, 9, 3); ctx.fillRect(x + 1, gy - 4, 1, 4); ctx.fillRect(x + 7, gy - 4, 1, 4); if (!night) { ctx.fillStyle = 'rgba(220,220,230,.6)'; const ph = (t / 900) % 1; ctx.fillRect(x + 3, Math.round(gy - 9 - ph * 8), 2, 2); } }
    // falling snow or leaves
    if (sea === 'winter' || sea === 'autumn') { const n = sea === 'winter' ? 40 : 14; for (let k = 0; k < n; k++) { const sp = sea === 'winter' ? 25 : 40; const x = ((k * 97 + t / sp * (k % 3 + 1)) % (W + 20)) - 10; const y = ((k * 53 + t / (sea === 'winter' ? 40 : 30)) % (gy + 10)); ctx.fillStyle = sea === 'winter' ? 'rgba(255,255,255,.85)' : ['#e8902a', '#d8502a', '#f0c040'][k % 3]; ctx.fillRect(Math.round(x + Math.sin(t / 700 + k) * 3), Math.round(y), sea === 'winter' ? 1 : 2, 1); } }
    // the landlord's holiday decorations at the entrance
    const d = L.holidayDeco(S); if (!d) { if (L.holiday(S) && L.holiday(S).key === 'newyear' && night) fireworks(ctx, W, by, t); return; }
    const st = d.style; const dy = gy - 1; const flick = Math.floor(t / 400) % 2;
    if (st === 'Lights' || st === 'Star lamps' || st === 'Paper lanterns' || st === 'Bonfire lanterns' || st === 'Balloons') { const cols = st === 'Paper lanterns' ? ['#ff6a4a', '#ffd040'] : st === 'Balloons' ? ['#ff6a8a', '#29adff', '#ffd040'] : ['#ff4a4a', '#ffd040', '#40d878', '#29adff']; for (let x = bx; x < bx + bw; x += 6) { const k = (x / 6) | 0; ctx.fillStyle = (k + flick) % 2 || st === 'Balloons' ? cols[k % cols.length] : 'rgba(255,255,255,.4)'; ctx.fillRect(x, by + 1 + (k % 2), 2, st === 'Balloons' ? 3 : 2); } }
    if (st === 'Tree') { const x = ex + 16; ctx.fillStyle = N('#2a8a4a'); for (let k = 0; k < 4; k++) ctx.fillRect(x - k * 2, dy - 22 + k * 5, 5 + k * 4, 5); ctx.fillStyle = '#ffd040'; ctx.fillRect(x + 1, dy - 24, 3, 3); ctx.fillStyle = flick ? '#ff4a4a' : '#29adff'; ctx.fillRect(x - 2, dy - 10, 1, 1); ctx.fillRect(x + 5, dy - 14, 1, 1); ctx.fillStyle = '#7a4a2a'; ctx.fillRect(x + 1, dy - 2, 3, 2); }
    if (st === 'Wreath' || st === 'Autumn wreath' || st === 'Flower wreaths') { const c = st === 'Wreath' ? '#2a8a4a' : st === 'Autumn wreath' ? '#d8702a' : '#ff8ab8'; ctx.fillStyle = N(c); ctx.fillRect(ex - 3, dy - 24, 7, 2); ctx.fillRect(ex - 3, dy - 19, 7, 2); ctx.fillRect(ex - 4, dy - 23, 2, 4); ctx.fillRect(ex + 3, dy - 23, 2, 4); ctx.fillStyle = '#e8455a'; ctx.fillRect(ex, dy - 18, 2, 2); }
    if (st === 'Pumpkins' || st === 'Corn & gourds') { [ex - 18, ex + 13, ex + 20].forEach((x, k) => { ctx.fillStyle = N(st === 'Pumpkins' ? '#ff8a2a' : ['#e8b030', '#d8702a', '#a8c040'][k]); ctx.fillRect(x, dy - 4, 6, 4); ctx.fillStyle = N('#3a7a2a'); ctx.fillRect(x + 2, dy - 5, 2, 1); if (st === 'Pumpkins' && night) { ctx.fillStyle = '#ffd040'; ctx.fillRect(x + 1, dy - 3, 1, 1); ctx.fillRect(x + 4, dy - 3, 1, 1); } }); }
    if (st === 'Spooky') { ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 3; k++) { const x = bx + 10 + k * (bw / 3) + Math.sin(t / 900 + k) * 4; ctx.fillRect(Math.round(x), by + 14 + k * 4, 5, 6); } ctx.fillStyle = N('#2a2040'); for (let x = bx + 4; x < bx + bw; x += 22) { ctx.fillRect(x, by + 2, 1, 6); ctx.fillRect(x - 2, by + 8, 5, 2); } }
    if (st === 'Flags' || st === 'Bunting' || st === 'Spring flags' || st === 'Crayfish bunting') { const cols = st === 'Flags' || st === 'Bunting' ? ['#e8455a', '#ffffff', '#2a5ab8'] : st === 'Crayfish bunting' ? ['#ff6a4a', '#ffd040'] : ['#2a6ad8', '#ffd040']; for (let x = bx + 2; x < bx + bw - 2; x += 5) { ctx.fillStyle = cols[((x / 5) | 0) % cols.length]; ctx.fillRect(x, by + 2, 3, 2); ctx.fillRect(x + 1, by + 4, 1, 1); } }
    if (st === 'Maypole') { const x = bx - 14; ctx.fillStyle = N('#5a8a3a'); ctx.fillRect(x, gy - 34, 2, 34); ctx.fillRect(x - 6, gy - 28, 14, 2); ctx.fillStyle = N('#ffd040'); ctx.fillRect(x - 6, gy - 26, 2, 3); ctx.fillRect(x + 6, gy - 26, 2, 3); }
    if (st === 'Candles') { for (let x = bx + 10; x < bx + bw - 6; x += 30) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, by + 4, 2, 4); ctx.fillStyle = flick ? '#ffd040' : '#ff8a2a'; ctx.fillRect(x, by + 2, 2, 2); } }
    if (st === 'Hearts' || st === 'Roses') { ctx.fillStyle = st === 'Hearts' ? '#ff4f86' : '#e8455a'; for (let x = bx + 6; x < bx + bw; x += 16) { ctx.fillRect(x, by + 2, 2, 2); ctx.fillRect(x + 3, by + 2, 2, 2); ctx.fillRect(x - 1, by + 3, 7, 2); ctx.fillRect(x + 1, by + 5, 3, 1); } }
    if (st === 'Eggs' || st === 'Bunnies' || st === 'Feather twigs') { [ex - 20, ex + 14].forEach((x, k) => { if (st === 'Feather twigs') { ctx.fillStyle = N('#7a5a3a'); ctx.fillRect(x + 2, dy - 12, 1, 12); ['#ff6a8a', '#ffd040', '#29adff', '#40d878'].forEach((c, q) => { ctx.fillStyle = c; ctx.fillRect(x + (q % 2 ? 3 : -1), dy - 11 + q * 2, 2, 2); }); } else if (st === 'Eggs') { ['#ff8ab8', '#ffd040', '#8ad8ff'].forEach((c, q) => { ctx.fillStyle = c; ctx.fillRect(x + q * 4, dy - 3, 3, 3); }); } else { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, dy - 5, 5, 5); ctx.fillRect(x + 1, dy - 9, 1, 4); ctx.fillRect(x + 3, dy - 9, 1, 4); } }); }
    if (st === 'Fireworks' && night) fireworks(ctx, W, by, t);
  }
  // outdoor areas on the lot: slots left and right of the building
  function drawOutdoor(ctx, S, lay, t, night, N) {
    const keys = A.yardKeys(S); if (!keys.length) return;
    const { W, H } = lay; const gy = H - lay.ground; const slots = [8, W - 48, 48, W - 88, 88, W - 128];
    keys.forEach((k0, n) => { const x = slots[n] || slots[0]; if (k0.endsWith('#')) return shed(ctx, k0.slice(0, -1), x, gy, t, night, N); const k = k0.replace('*', ''); const building = k0.endsWith('*');
      ctx.fillStyle = N('#58c070'); ctx.fillRect(x - 2, gy - 1, 42, 4);
      if (building) { ctx.fillStyle = '#ffd040'; for (let q = 0; q < 40; q += 8) ctx.fillRect(x + q, gy - 6, 4, 2); ctx.fillStyle = '#2a2040'; for (let q = 4; q < 40; q += 8) ctx.fillRect(x + q, gy - 6, 4, 2); ctx.fillStyle = '#a8a0b8'; ctx.fillRect(x + 14, gy - 4, 10, 4); return; }
      if (k === 'garden') { ctx.fillStyle = N('#2a8a4a'); ctx.fillRect(x, gy - 8, 10, 8); ctx.fillRect(x + 28, gy - 8, 10, 8); ['#ff6a8a', '#ffd040', '#b07ae0', '#ffffff', '#ff8a2a'].forEach((c, q) => { ctx.fillStyle = N('#3fb06a'); ctx.fillRect(x + 12 + q * 3, gy - 3, 1, 3); ctx.fillStyle = N(c); ctx.fillRect(x + 11 + q * 3, gy - 5, 3, 2); }); }
      if (k === 'bbqarea') { ctx.fillStyle = N('#a87a4a'); ctx.fillRect(x + 4, gy - 7, 20, 2); ctx.fillRect(x + 6, gy - 5, 1, 5); ctx.fillRect(x + 21, gy - 5, 1, 5); ctx.fillRect(x + 2, gy - 3, 24, 1); ctx.fillStyle = N('#3a3a48'); ctx.fillRect(x + 29, gy - 8, 8, 3); ctx.fillRect(x + 30, gy - 5, 1, 5); ctx.fillRect(x + 35, gy - 5, 1, 5); if (!night && L.season && L.season(S) === 'summer') { ctx.fillStyle = 'rgba(220,220,230,.6)'; const ph = (t / 900) % 1; ctx.fillRect(x + 32, Math.round(gy - 10 - ph * 8), 2, 2); } }
      if (k === 'playground') { ctx.fillStyle = N('#e8455a'); ctx.fillRect(x + 2, gy - 18, 2, 18); ctx.fillRect(x + 16, gy - 18, 2, 18); ctx.fillRect(x + 2, gy - 18, 16, 2); ctx.fillStyle = N('#5a5070'); const sw = Math.round(Math.sin(t / 500) * 2); ctx.fillRect(x + 8 + sw, gy - 16, 1, 10); ctx.fillRect(x + 11 + sw, gy - 16, 1, 10); ctx.fillStyle = N('#29adff'); ctx.fillRect(x + 7 + sw, gy - 6, 6, 2); ctx.fillStyle = N('#ffd040'); for (let q = 0; q < 10; q++) ctx.fillRect(x + 24 + q, gy - 14 + q, 3, 2); ctx.fillStyle = N('#5a5070'); ctx.fillRect(x + 23, gy - 16, 2, 16); }
      if (k === 'parking') { ctx.fillStyle = N('#585068'); ctx.fillRect(x - 2, gy - 1, 42, 4); ctx.fillStyle = N('#f0e8c0'); [x, x + 19, x + 38].forEach(xx => ctx.fillRect(xx, gy - 1, 1, 3)); [[x + 3, '#29adff'], [x + 22, '#e8455a']].forEach(([cx, col]) => { ctx.fillStyle = N(col); ctx.fillRect(cx, gy - 7, 14, 4); ctx.fillRect(cx + 3, gy - 10, 8, 3); ctx.fillStyle = N('#bfe6ff'); ctx.fillRect(cx + 4, gy - 9, 3, 2); ctx.fillRect(cx + 8, gy - 9, 2, 2); ctx.fillStyle = N('#2a2040'); ctx.fillRect(cx + 2, gy - 3, 3, 3); ctx.fillRect(cx + 10, gy - 3, 3, 3); }); }
    });
  }
  function fireworks(ctx, W, by, t) { const cols = ['#ff4a4a', '#ffd040', '#40d878', '#29adff', '#ff7ab8']; for (let k = 0; k < 3; k++) { const ph = ((t / 1800) + k / 3) % 1; const cx = Math.round(W * (.2 + .3 * k)), cy = Math.round(by - 20 - k * 6); ctx.fillStyle = cols[(k + Math.floor(t / 1800)) % 5]; const r = Math.round(ph * 12); if (ph > .2) for (let a = 0; a < 8; a++) ctx.fillRect(cx + Math.round(Math.cos(a * .785) * r), cy + Math.round(Math.sin(a * .785) * r), 1, 1); else ctx.fillRect(cx, cy + Math.round((1 - ph * 5) * 20), 1, 2); } }
  function drawStairs(ctx, lay, night, t, N) {
    const x = Math.round(lay.cx - lay.stair / 2), w = lay.stair; const top = lay.by + WALL;
    // corridors (behind) + stairwell wall
    // leftover space at the outer ends of a floor: storage, laundry or bike room
    for (let f = 0; f < lay.floors; f++) {
      const y = top + (lay.floors - 1 - f) * CH, h = CH - 4; const rs = lay.rects.filter(r => r.f === f);
      const L0 = lay.bx + WALL, R1 = lay.bx + lay.bw - WALL;
      const lmin = Math.min(x, ...rs.filter(r => r.x < x).map(r => r.x - 1)), rmax = Math.max(x + w, ...rs.filter(r => r.x > x).map(r => r.x + r.w + 1));
      [[L0, lmin], [rmax, R1]].forEach(([a, b], side) => { if (b - a >= 6) utility(ctx, a, y, b - a, h, f, side, N, night); });
    }
    for (let f = 0; f < lay.floors; f++) {
      const y = top + (lay.floors - 1 - f) * CH, h = CH - 4;
      ctx.fillStyle = N('#c4bcd8'); ctx.fillRect(x, y, w, h);
      ctx.fillStyle = N('#d8d0ec'); for (let yy = y + 2; yy < y + h - 4; yy += 6) ctx.fillRect(x, yy, w, 1);
      // stairwell window
      ctx.fillStyle = night ? '#1a2048' : '#bfe6ff'; ctx.fillRect(x + w / 2 - 4, y + 6, 8, 10); ctx.fillStyle = N('#ffffff', .8); ctx.fillRect(x + w / 2 - 5, y + 5, 10, 1); ctx.fillRect(x + w / 2 - 5, y + 16, 10, 2); ctx.fillRect(x + w / 2, y + 6, 1, 10);
      // landing
      ctx.fillStyle = N('#9a8a7a'); ctx.fillRect(x, y + h - 4, w, 4);
      // flight from this floor's landing down to the floor below
      if (f > 0) {
        const steps = 10; const sh = Math.round((CH) / steps); const dir = f % 2;
        for (let k = 0; k < steps; k++) { const sx = dir ? x + 2 + k * Math.floor((w - 8) / steps) : x + w - 6 - k * Math.floor((w - 8) / steps); const sy = y + h + k * sh; ctx.fillStyle = N('#e8e0f0'); ctx.fillRect(sx, sy, Math.floor((w - 8) / steps) + 3, 2); ctx.fillStyle = N('#a89cc0'); ctx.fillRect(sx, sy + 2, Math.floor((w - 8) / steps) + 3, sh - 2); }
        ctx.fillStyle = N('#6a5a8a'); for (let k = 0; k < steps; k += 2) { const sx = dir ? x + 3 + k * Math.floor((w - 8) / steps) : x + w - 5 - k * Math.floor((w - 8) / steps); ctx.fillRect(sx, y + h + k * sh - 8, 1, 8); }
      }
      ctx.fillStyle = night ? '#ffd84a' : N('#8a7a9a'); ctx.fillRect(x + 3, y + 3, 3, 2);
      if (night) { ctx.fillStyle = 'rgba(255,216,74,.10)'; ctx.fillRect(x, y, w, h); }
    }
    // stairwell side walls
    ctx.fillStyle = N('#4a4058'); ctx.fillRect(x - 1, top, 1, lay.bh - WALL); ctx.fillRect(x + w, top, 1, lay.bh - WALL);
    // entrance
    const gy = top + (lay.floors - 1) * CH + CH - 4;
    ctx.fillStyle = N('#7a4a2a'); ctx.fillRect(x + 8, gy - 26, w - 16, 26); ctx.fillStyle = night ? '#ffd84a' : '#c8e8f8'; ctx.fillRect(x + 10, gy - 24, w - 20, 8); ctx.fillStyle = '#ffc040'; ctx.fillRect(x + w - 12, gy - 12, 1, 3);
    ctx.fillStyle = N('#f0e0c0'); ctx.fillRect(x + 6, gy - 28, w - 12, 2);
  }
  let S0u = {};
  function utility(ctx, x, y, w, h, f, side, N, night) {
    const fl = y + h - 4;
    ctx.fillStyle = N('#d8d0e4'); ctx.fillRect(x, y, w, h); ctx.fillStyle = N('#c8c0d8'); for (let yy = y + 3; yy < fl; yy += 5) ctx.fillRect(x, yy, w, 1);
    ctx.fillStyle = N('#9a8a7a'); ctx.fillRect(x, fl, w, 4);
    ctx.fillStyle = N('#4a4058'); ctx.fillRect(side ? x - 1 : x + w, y, 1, h);
    ctx.fillStyle = night ? 'rgba(20,20,50,.25)' : 'rgba(0,0,0,0)'; ctx.fillRect(x, y, w, h);
    if (w < 20) return;
    if (f === 0) { // lobby: mailboxes + bike
      for (let k = 0; k + 6 <= Math.min(w - 4, 30); k += 7) { ctx.fillStyle = N('#4cc3ff'); ctx.fillRect(x + 3 + k, y + 14, 6, 5); ctx.fillStyle = N('#2a8fd0'); ctx.fillRect(x + 4 + k, y + 16, 4, 1); }
      if (w > 34 && S0u.bikes) { const bx = x + w - 18; ctx.fillStyle = N('#2d2346'); ctx.fillRect(bx, fl - 6, 5, 5); ctx.fillRect(bx + 10, fl - 6, 5, 5); ctx.fillStyle = N('#ff7a59'); ctx.fillRect(bx + 2, fl - 8, 11, 1); ctx.fillRect(bx + 6, fl - 11, 1, 4); }
    } else if (f % 2 && (S0u.laundry)) { // laundry
      for (let k = 0; k + 13 <= w - 2; k += 14) { ctx.fillStyle = N('#ffffff'); ctx.fillRect(x + 2 + k, fl - 14, 12, 14); ctx.fillStyle = N('#c8c0d8'); ctx.fillRect(x + 2 + k, fl - 14, 12, 3); ctx.fillStyle = N('#4cc3ff'); ctx.fillRect(x + 5 + k, fl - 9, 6, 6); ctx.fillStyle = N('#ffffff'); ctx.fillRect(x + 7 + k, fl - 7, 2, 2); }
    } else { // storage
      for (let k = 0; k + 11 <= w - 2; k += 12) { ctx.fillStyle = N('#d8a868'); ctx.fillRect(x + 2 + k, fl - 10, 10, 10); ctx.fillStyle = N('#b8884a'); ctx.fillRect(x + 2 + k, fl - 6, 10, 1); ctx.fillStyle = N('#e8c088'); ctx.fillRect(x + 4 + k, fl - 18, 7, 8); }
    }
  }
  function drawCat(ctx, lay, t, N) { const x = Math.round(lay.cx - lay.stair / 2); const top = lay.by + WALL; const gy = top + (lay.floors - 1) * CH + CH - 4; const cy = gy; const cx = x + 2 + Math.round((Math.sin(t / 700) + 1) / 2 * 4); ctx.fillStyle = N('#6a6070'); ctx.fillRect(cx, cy - 4, 6, 3); ctx.fillRect(cx + 5, cy - 6, 3, 3); ctx.fillRect(cx + 5, cy - 7, 1, 1); ctx.fillRect(cx + 7, cy - 7, 1, 1); ctx.fillRect(cx - 2, cy - 6 + (Math.floor(t / 300) % 2), 2, 1); ctx.fillRect(cx, cy - 1, 1, 1); ctx.fillRect(cx + 4, cy - 1, 1, 1); ctx.fillStyle = '#ffd040'; ctx.fillRect(cx + 6, cy - 5, 1, 1); }
  // an outdoor stair tower: one landing per upper floor, flights zig-zag back and forth so any height stays tidy
  // ---------- the basement: a cutaway under the street ----------
  A.baseRooms = function (lay, S) {
    const n = L.baseSlots(S); const y = lay.H - lay.ground + 13, h = 38; const x0 = lay.bx + WALL, x1 = lay.bx + lay.bw - WALL;
    let segs = [[x0, x1]]; if (lay.stair) { const sx = Math.round(lay.cx - lay.stair / 2); segs = [[x0, sx - 1], [sx + lay.stair + 1, x1]]; }
    const sg = L.baseSegs(S); const out = [];
    segs.forEach(([p, q], k) => { const m = sg[k] || 0; if (!m) return; const w = (q - p) / m; for (let j = 0; j < m; j++) out.push({ x: Math.round(p + j * w), y, w: Math.round(p + (j + 1) * w) - Math.round(p + j * w) - 1, h }); });
    return out;
  };
  // the rooms as drawn: a room n slots wide covers its slots and the walls between them
  A.baseSpans = function (lay, S) {
    const R = A.baseRooms(lay, S); const m = L.baseMap(S); const out = [];
    for (let j = 0; j < R.length; j++) { const e = m[j]; if (e && e.s !== j) continue; const n = e ? e.n : 1; const a = R[j], z = R[Math.min(R.length - 1, j + n - 1)]; out.push({ x: a.x, y: a.y, w: z.x + z.w - a.x, h: a.h, s: j, n, k: e && !e.work ? e.k : null, work: e && e.work ? e.k : null, lv: e && !e.work ? L.baseLv(S, e.k) : 1 }); }
    return out;
  };
  // outside view: the basement stays hidden, only low cellar windows show at the foot of the wall
  function cellarWins(ctx, S, lay, N) {
    const { bx, bw } = lay; const gy = lay.H - lay.ground; const bs = L.baseOf(S); const rooms = A.baseRooms(lay, S); const dl = lay.stair ? Math.round(lay.cx) - 12 : -99, dr = lay.stair ? Math.round(lay.cx) + 12 : -99;
    ctx.fillStyle = N('#8a8494'); ctx.fillRect(bx, gy - 5, bw, 5);
    const mp = L.baseMap(S); rooms.forEach((r, k) => { const on = !!(mp[k] && !mp[k].work); for (const wx of [r.x + Math.round(r.w / 2) - 6]) { if (wx + 12 > dl && wx < dr) continue; ctx.fillStyle = N('#5a5070'); ctx.fillRect(wx - 1, gy - 5, 14, 5); ctx.fillStyle = on ? '#ffe08a' : N('#3a3448'); ctx.fillRect(wx, gy - 4, 12, 4); ctx.fillStyle = N('#5a5070'); ctx.fillRect(wx + 6, gy - 4, 1, 4); } });
  }
  function drawBasement(ctx, S, lay, t, night, N, fac) {
    if (!fac) { const N0 = N; N = (c, k) => (k != null ? N0(c, k) : c); }
    const { bx, bw } = lay; const y = lay.H - lay.ground + 11, h = 42; const bs = L.baseOf(S);
    const dig = (S.building.works || []).find(w => w.k === 'dig');
    if (!bs && dig) { // digging: a growing hole and an excavator
      const ph = Math.min(1, (S.day - dig.start) / Math.max(1, dig.until - dig.start)); const hw = Math.round((bw - 2 * WALL) * ph);
      ctx.fillStyle = N('#3a2a20'); ctx.fillRect(bx + WALL, y + 2, hw, h - 4); ctx.fillStyle = '#ffd040'; for (let x = bx; x < bx + bw; x += 8) ctx.fillRect(x, y, 4, 2);
      const ex = bx + WALL + hw - 4, ey = y + h - 6; const arm = Math.round(Math.sin(t / 400) * 2);
      ctx.fillStyle = N('#2a2040'); ctx.fillRect(ex - 14, ey, 16, 4); ctx.fillStyle = N('#ffb020'); ctx.fillRect(ex - 13, ey - 8, 11, 8); ctx.fillStyle = N('#9ad0ff'); ctx.fillRect(ex - 6, ey - 7, 3, 4); ctx.fillStyle = N('#ffb020'); ctx.fillRect(ex - 2, ey - 10 + arm, 8, 2); ctx.fillRect(ex + 5, ey - 10 + arm, 2, 7); ctx.fillStyle = N('#5a5070'); ctx.fillRect(ex + 4, ey - 4 + arm, 4, 3);
      return;
    }
    if (!bs) return;
    // shell
    ctx.fillStyle = N('#8a8494'); ctx.fillRect(bx, y, bw, h + 2); ctx.fillStyle = N('#6a6478'); ctx.fillRect(bx, y + h, bw, 2);
    const rooms = A.baseRooms(lay, S); const bw1 = (S.building.works || []).find(w => w.bas);
    if (fac) { // from outside: a concrete plinth with small cellar windows
      ctx.fillStyle = N('#a8a2b0'); ctx.fillRect(bx, y, bw, h); ctx.fillStyle = N('#98929f'); for (let yy = y + 6; yy < y + h; yy += 7) ctx.fillRect(bx, yy, bw, 1);
      const mp = L.baseMap(S); rooms.forEach((r, k) => { const on = !!(mp[k] && !mp[k].work); const wx = r.x + Math.round(r.w / 2) - 7; ctx.fillStyle = N('#5a5070'); ctx.fillRect(wx - 1, y + 3, 16, 9); ctx.fillStyle = on ? '#ffe08a' : N('#3a3448'); ctx.fillRect(wx, y + 4, 14, 7); ctx.fillStyle = N('#5a5070'); ctx.fillRect(wx + 7, y + 4, 1, 7); });
      return;
    }
    if (lay.stair) { const sx = Math.round(lay.cx - lay.stair / 2); ctx.fillStyle = N('#c8c0d8'); ctx.fillRect(sx, y, lay.stair, h); ctx.fillStyle = N('#9890a8'); for (let k = 0; k < 6; k++) ctx.fillRect(sx + 4 + k * 4, y + 6 + k * 6, 8, 2); }
    A.baseSpans(lay, S).forEach(r => baseRoom(ctx, r.k, r, t, night, N, r.work));
  }
  function baseRoom(ctx, k, r, t, night, N, building) {
    const { x, y, w, h } = r; const fl = y + h - 3;
    if (r.n > 1 && !r.part) { // a wide room: one wall and floor, the furniture repeated for each slot it covers
      baseRoom(ctx, k, Object.assign({}, r, { n: 1, bgOnly: 1 }), t, night, N, building); if (building) return;
      const pw = (w + 1) / r.n; for (let j = 0; j < r.n; j++) baseRoom(ctx, k, { x: Math.round(x + j * pw), y, w: Math.round(pw) - 1, h, n: 1, part: 1, j }, t, night, N, null);
      return;
    }
    if (!r.part) {
    const lv = k && !building ? (r.lv || 1) : 1; const sau = k === 'sauna';
    // walls: Basic is bare concrete, Good is painted, Deluxe is panelled
    const wall = !k ? ['#9a94a4', '#8a8494'] : sau ? [['#d8a060', '#c08a50'], ['#c88a50', '#b07440'], ['#a86a3a', '#8e5a30']][lv - 1] : [['#d8d2dc', '#c8c2cc'], ['#f0e2c8', '#e2d2b4'], ['#4a6478', '#40586a']][lv - 1];
    ctx.fillStyle = N(wall[0]); ctx.fillRect(x, y, w, h);
    ctx.fillStyle = N(wall[1]);
    if (sau) { for (let yy = y + 4; yy < fl; yy += 4) ctx.fillRect(x, yy, w, 1); }
    else if (lv === 3) { for (let xx = x + 5; xx < x + w; xx += 10) ctx.fillRect(xx, y + 3, 1, fl - y - 3); ctx.fillRect(x, y + Math.round(h * .55), w, 1); }
    else if (lv === 2) { for (let yy = y + 5; yy < fl - 3; yy += 6) ctx.fillRect(x, yy, w, 1); }
    else for (let xx = x + 3; xx < x + w; xx += 9) for (let yy = y + 3 + (xx % 2) * 4; yy < fl; yy += 8) ctx.fillRect(xx, yy, 4, 1);
    // floor: concrete, tiles, wood
    if (lv === 2) { for (let xx = x; xx < x + w; xx += 3) { ctx.fillStyle = N((xx - x) / 3 % 2 ? '#c8c2cc' : '#5a5070'); ctx.fillRect(xx, fl, Math.min(3, x + w - xx), 3); } ctx.fillStyle = N('#8a6a9a'); ctx.fillRect(x, fl - 1, w, 1); }
    else if (lv === 3) { ctx.fillStyle = N('#9a6a3a'); ctx.fillRect(x, fl, w, 3); ctx.fillStyle = N('#7a4a2a'); for (let xx = x + 4; xx < x + w; xx += 7) ctx.fillRect(xx, fl, 1, 3); ctx.fillStyle = N('#d8b050'); ctx.fillRect(x, fl - 1, w, 1); ctx.fillRect(x, y + 1, w, 1); }
    else { ctx.fillStyle = N('#6a6478'); ctx.fillRect(x, fl, w, 3); }
    ctx.fillStyle = N('#6a6478'); ctx.fillRect(x + w, y, 1, h);
    // lights: one bare bulb, two bulbs, warm pendants
    const lamps = lv === 1 ? [.5] : [.3, .7];
    lamps.forEach(f => { const bxl = x + Math.round(w * f);
      if (lv === 3) { ctx.fillStyle = 'rgba(255,214,120,.18)'; ctx.beginPath(); ctx.moveTo(bxl - 2, y + 6); ctx.lineTo(bxl + 3, y + 6); ctx.lineTo(bxl + 10, fl); ctx.lineTo(bxl - 9, fl); ctx.fill(); ctx.fillStyle = N('#2a2040'); ctx.fillRect(bxl, y + 1, 1, 3); ctx.fillStyle = N('#d8b050'); ctx.fillRect(bxl - 2, y + 4, 5, 2); ctx.fillStyle = '#ffe08a'; ctx.fillRect(bxl - 1, y + 6, 3, 1); }
      else { ctx.fillStyle = N('#4a4058'); ctx.fillRect(bxl, y, 1, 3); ctx.fillStyle = k ? '#ffe08a' : N('#c8c0a0'); ctx.fillRect(bxl - 1, y + 3, 3, 2); } });
    }
    if (r.bgOnly && !building) return;
    if (building) { ctx.fillStyle = 'rgba(200,180,150,.4)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#ffd040'; for (let xx = x; xx < x + w - 3; xx += 8) ctx.fillRect(xx, fl - 4, 4, 3); ctx.fillStyle = '#2a2040'; for (let xx = x + 4; xx < x + w - 3; xx += 8) ctx.fillRect(xx, fl - 4, 4, 3); ctx.fillStyle = N('#c89040'); ctx.fillRect(x + 4, y + 8, 2, fl - y - 12); ctx.fillRect(x + w - 6, y + 8, 2, fl - y - 12); ctx.fillRect(x + 4, y + 14, w - 8, 2); return; }
    const cx = x + Math.round(w / 2);
    if (!k) { // empty: a few old boxes and a cobweb
      ctx.fillStyle = N('#a88860'); ctx.fillRect(x + 4, fl - 7, 8, 7); ctx.fillRect(x + 13, fl - 5, 6, 5); ctx.fillStyle = N('#8a6a48'); ctx.fillRect(x + 4, fl - 5, 8, 1);
      ctx.fillStyle = N('#c8c2cc'); for (let q = 0; q < 5; q++) { ctx.fillRect(x + w - 2 - q, y + 1 + q, 1, 1); ctx.fillRect(x + w - 7 + q, y + 1, 1, 1); }
      return;
    }
    if (k === 'laundry') {
      ctx.fillStyle = N('#5a5070'); ctx.fillRect(x + 3, y + 7, w - 6, 1); [['#ff6a8a', 6], ['#29adff', 14], ['#ffd040', 22]].forEach(([c, dx]) => { if (dx + 6 < w) { ctx.fillStyle = N(c); ctx.fillRect(x + dx, y + 8, 5, 6); } });
      for (let q = 0; q < Math.min(3, Math.floor((w - 4) / 14)); q++) { const wx = x + 3 + q * 14; ctx.fillStyle = N('#ffffff'); ctx.fillRect(wx, fl - 13, 12, 13); ctx.fillStyle = N('#c8c0d8'); ctx.fillRect(wx, fl - 13, 12, 2); ctx.fillStyle = N('#5a5070'); ctx.fillRect(wx + 3, fl - 10, 6, 6); ctx.fillStyle = N(q === 2 ? '#ff9a5a' : '#4cc3ff'); ctx.fillRect(wx + 4, fl - 9, 4, 4); const sp = Math.floor(t / 160 + q) % 4; ctx.fillStyle = '#ffffff'; ctx.fillRect(wx + 4 + (sp === 1 || sp === 2 ? 2 : 0), fl - 9 + (sp >= 2 ? 2 : 0), 2, 2); }
    } else if (k === 'bikes') {
      ctx.fillStyle = N('#5a5070'); ctx.fillRect(x + 2, fl - 1, w - 4, 1);
      ['#ff6a4a', '#29adff', '#ffd040', '#40d878'].slice(0, Math.max(1, Math.floor((w - 4) / 12))).forEach((col, q) => { const bx = x + 3 + q * 12; ctx.fillStyle = N('#2a2040'); ctx.fillRect(bx, fl - 5, 4, 4); ctx.fillRect(bx + 6, fl - 5, 4, 4); ctx.fillStyle = N(col); ctx.fillRect(bx + 2, fl - 7, 7, 1); ctx.fillRect(bx + 5, fl - 7, 1, 3); ctx.fillRect(bx + 8, fl - 9, 1, 4); ctx.fillStyle = N('#2a2040'); ctx.fillRect(bx + 1, fl - 9, 3, 1); ctx.fillRect(bx + 7, fl - 10, 3, 1); });
    } else if (k === 'storage') {
      const cw = 13; for (let q = 0; q + cw <= w - 2; q += cw + 1) { const sx = x + 2 + q; ctx.fillStyle = N('#a88860'); ctx.fillRect(sx + 2, fl - 8, 7, 8); ctx.fillStyle = N('#c8a070'); ctx.fillRect(sx + 4, fl - 14, 6, 6); ctx.fillStyle = N(['#ff6a8a', '#29adff', '#40d878'][(q / 14 | 0) % 3]); ctx.fillRect(sx + 9, fl - 6, 3, 6);
        ctx.fillStyle = N('#5a5070'); ctx.fillRect(sx, y + 6, cw, 1); ctx.fillRect(sx, y + 6, 1, fl - y - 6); ctx.fillRect(sx + cw - 1, y + 6, 1, fl - y - 6); ctx.fillStyle = 'rgba(90,80,112,.55)'; for (let xx = sx + 2; xx < sx + cw - 1; xx += 2) ctx.fillRect(xx, y + 7, 1, fl - y - 7); ctx.fillStyle = '#ffd040'; ctx.fillRect(sx + cw - 4, fl - 16, 2, 2); }
    } else if (k === 'sauna') {
      ctx.fillStyle = N('#b87a40'); ctx.fillRect(x + 2, fl - 6, w - 16, 3); ctx.fillRect(x + 2, fl - 14, Math.round((w - 16) / 2), 3); ctx.fillRect(x + 3, fl - 3, 2, 3); ctx.fillRect(x + w - 17, fl - 3, 2, 3);
      const sx = x + w - 12; ctx.fillStyle = N('#3a3448'); ctx.fillRect(sx, fl - 12, 9, 12); ctx.fillStyle = N('#8a8494'); ctx.fillRect(sx + 1, fl - 15, 7, 3); ctx.fillStyle = '#ff6a3a'; ctx.fillRect(sx + 3, fl - 7, 3, 2);
      for (let q = 0; q < 3; q++) { const ph = ((t / 1400) + q / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${.6 * (1 - ph)})`; ctx.fillRect(sx + 2 + q * 2 + Math.round(Math.sin(ph * 6 + q) * 2), fl - 17 - Math.round(ph * 14), 3, 2); }
      ctx.fillStyle = N('#8a5a2a'); ctx.fillRect(x + 6, fl - 18, 3, 4); ctx.fillStyle = N('#c08a50'); ctx.fillRect(x + 6, fl - 18, 3, 1);
    } else if (k === 'gym') {
      ctx.fillStyle = N('#bfe6ff'); ctx.fillRect(x + 3, y + 6, Math.min(16, w - 30), 18); ctx.fillStyle = N('#ffffff'); ctx.fillRect(x + 5, y + 8, 2, 8);
      const tx = x + w - 22; ctx.fillStyle = N('#2a2040'); ctx.fillRect(tx, fl - 3, 18, 3); ctx.fillRect(tx + 14, fl - 14, 2, 11); ctx.fillRect(tx + 12, fl - 15, 6, 2); ctx.fillStyle = N('#5a5070'); for (let q = 0; q < 18; q += 3) ctx.fillRect(tx + ((q + Math.floor(t / 90)) % 18), fl - 3, 1, 1);
      ctx.fillStyle = N('#5a5070'); ctx.fillRect(x + 4, fl - 8, 12, 1); ctx.fillRect(x + 4, fl - 8, 1, 8); ctx.fillRect(x + 15, fl - 8, 1, 8); ctx.fillStyle = N('#2a2040'); [6, 10, 13].forEach(dx => { ctx.fillRect(x + dx - 1, fl - 11, 3, 3); }); ctx.fillStyle = N('#e8455a'); ctx.fillRect(x + 5, fl - 4, 10, 2);
    } else if (k === 'party') {
      const cols = ['#ff4a4a', '#ffd040', '#40d878', '#29adff', '#ff7ab8']; for (let q = x + 2; q < x + w - 2; q += 4) { ctx.fillStyle = (Math.floor(t / 400) + q / 4 | 0) % 2 ? cols[(q / 4 | 0) % 5] : N('#8a8494'); ctx.fillRect(q, y + 5 + ((q / 4 | 0) % 2), 2, 2); }
      ctx.fillStyle = N('#c8c0d8'); ctx.fillRect(cx - 1, y + 7, 1, 4); ctx.fillStyle = Math.floor(t / 250) % 2 ? '#ffffff' : N('#d8e0f0'); ctx.fillRect(cx - 3, y + 11, 5, 5);
      ctx.fillStyle = N('#e86a8a'); ctx.fillRect(x + 3, fl - 7, 14, 4); ctx.fillRect(x + 3, fl - 10, 3, 7); ctx.fillStyle = N('#a87a4a'); ctx.fillRect(x + w - 18, fl - 8, 14, 2); ctx.fillRect(x + w - 17, fl - 6, 1, 6); ctx.fillRect(x + w - 6, fl - 6, 1, 6); ctx.fillStyle = N('#ffffff'); ctx.fillRect(x + w - 14, fl - 12, 6, 4); ctx.fillStyle = N('#ff7ab8'); ctx.fillRect(x + w - 14, fl - 12, 6, 1); ctx.fillStyle = '#ffd040'; ctx.fillRect(x + w - 11, fl - 14, 1, 2);
    } else if (k === 'workshop') {
      ctx.fillStyle = N('#c8a878'); ctx.fillRect(x + 3, y + 6, w - 6, 14); ctx.fillStyle = N('#a88860'); for (let xx = x + 5; xx < x + w - 4; xx += 3) for (let yy = y + 8; yy < y + 19; yy += 3) ctx.fillRect(xx, yy, 1, 1);
      ctx.fillStyle = N('#5a5070'); ctx.fillRect(x + 6, y + 8, 1, 8); ctx.fillRect(x + 4, y + 8, 5, 2); ctx.fillStyle = N('#e8455a'); ctx.fillRect(x + 12, y + 9, 2, 7); ctx.fillStyle = N('#8a8494'); ctx.fillRect(x + 17, y + 8, 7, 3); ctx.fillRect(x + 22, y + 11, 2, 5);
      ctx.fillStyle = N('#8a5a2a'); ctx.fillRect(x + 2, fl - 9, w - 4, 3); ctx.fillRect(x + 3, fl - 6, 2, 6); ctx.fillRect(x + w - 5, fl - 6, 2, 6); ctx.fillStyle = N('#3a3448'); ctx.fillRect(x + w - 12, fl - 12, 5, 3); ctx.fillStyle = N('#ffd040'); ctx.fillRect(x + 8, fl - 11, 6, 2);
    }
  }
  // one basement room on its own, for the room screen
  A.drawBaseRoom = (ctx, k, r, t) => baseRoom(ctx, k, r, t, false, c => c, null);
  // the laundry room and the bike room: small buildings in the yard
  function shed(ctx, k, x, gy, t, night, N) {
    ctx.fillStyle = N('#a8a0b8'); ctx.fillRect(x - 2, gy - 1, 44, 4);
    if (k === 'laundry') {
      ctx.fillStyle = N('#bfe0f4'); ctx.fillRect(x + 1, gy - 27, 38, 27); ctx.fillStyle = N('#9cc8e4'); for (let yy = gy - 24; yy < gy; yy += 4) ctx.fillRect(x + 1, yy, 38, 1);
      ctx.fillStyle = N('#4a4058'); ctx.fillRect(x - 1, gy - 30, 42, 3); ctx.fillRect(x + 1, gy - 27, 1, 27); ctx.fillRect(x + 38, gy - 27, 1, 27);
      ctx.fillStyle = N('#ffffff'); ctx.fillRect(x + 11, gy - 26, 18, 6); ctx.fillStyle = N('#29adff'); [[13, 3], [17, 2], [21, 3], [25, 2]].forEach(([dx, dy]) => ctx.fillRect(x + dx, gy - 26 + dy, 2, 2));
      ctx.fillStyle = N('#4a4058'); ctx.fillRect(x + 3, gy - 19, 34, 17); ctx.fillStyle = night ? '#ffe08a' : N('#eaf6ff'); ctx.fillRect(x + 4, gy - 18, 32, 15);
      [x + 6, x + 22].forEach((wx, q) => { ctx.fillStyle = N('#ffffff'); ctx.fillRect(wx, gy - 15, 12, 12); ctx.fillStyle = N('#c8c0d8'); ctx.fillRect(wx, gy - 15, 12, 2); ctx.fillStyle = N('#5a5070'); ctx.fillRect(wx + 3, gy - 12, 6, 6); ctx.fillStyle = N('#4cc3ff'); ctx.fillRect(wx + 4, gy - 11, 4, 4); const sp = Math.floor(t / 180 + q) % 4; ctx.fillStyle = N('#ffffff'); ctx.fillRect(wx + 4 + (sp === 1 || sp === 2 ? 2 : 0), gy - 11 + (sp >= 2 ? 2 : 0), 2, 2); ctx.fillStyle = '#40d878'; ctx.fillRect(wx + 9, gy - 14, 1, 1); });
    } else {
      ctx.fillStyle = N('#d8c8a8'); ctx.fillRect(x + 2, gy - 21, 36, 21); ctx.fillStyle = N('#c0b090'); for (let xx = x + 6; xx < x + 38; xx += 6) ctx.fillRect(xx, gy - 21, 1, 21);
      ctx.fillStyle = N('#3a8a5a'); for (let i = 0; i < 44; i++) ctx.fillRect(x - 2 + i, gy - 26 + Math.floor(i / 11), 1, 3);
      ctx.fillStyle = N('#6a5a4a'); ctx.fillRect(x, gy - 23, 2, 23); ctx.fillRect(x + 38, gy - 21, 2, 21);
      [[x + 4, '#ff6a4a'], [x + 15, '#29adff'], [x + 26, '#ffd040']].forEach(([bx, col]) => { ctx.fillStyle = N('#2a2040'); ctx.fillRect(bx, gy - 5, 4, 4); ctx.fillRect(bx + 6, gy - 5, 4, 4); ctx.fillStyle = N('#d8d0e4'); ctx.fillRect(bx + 1, gy - 4, 2, 2); ctx.fillRect(bx + 7, gy - 4, 2, 2); ctx.fillStyle = N(col); ctx.fillRect(bx + 2, gy - 7, 7, 1); ctx.fillRect(bx + 2, gy - 6, 1, 2); ctx.fillRect(bx + 5, gy - 7, 1, 3); ctx.fillRect(bx + 8, gy - 9, 1, 4); ctx.fillStyle = N('#2a2040'); ctx.fillRect(bx + 1, gy - 9, 3, 1); ctx.fillRect(bx + 7, gy - 10, 3, 1); });
    }
  }
  function drawOutsideStairs(ctx, lay, night, N) {
    const x0 = lay.bx + lay.bw, gy = lay.by + lay.bh; const steel = N('#8a80a8'), rail = N('#5a5070'), TW = 28;
    const landY = f => lay.by + (lay.floors - 1 - f) * CH + WALL + CH - 4;
    if (lay.floors > 1) { ctx.fillStyle = rail; ctx.fillRect(x0 + TW, landY(lay.floors - 1) - 10, 1, gy - landY(lay.floors - 1) + 10); }
    for (let f = 1; f < lay.floors; f++) {
      const ly = landY(f), bottom = f === 1 ? gy : landY(f - 1);
      // landing with railing
      ctx.fillStyle = steel; ctx.fillRect(x0, ly, TW + 1, 3); ctx.fillStyle = rail; ctx.fillRect(x0, ly - 10, TW + 1, 1); for (let x = x0 + 4; x <= x0 + TW; x += 6) ctx.fillRect(x, ly - 10, 1, 10);
      // flight down to the floor below: alternate direction each floor
      const right = (lay.floors - 1 - f) % 2 === 0; const n = Math.floor((bottom - ly - 3) / 4); const dx = (TW - 8) / Math.max(1, n);
      for (let k = 0; k < n; k++) { const x = Math.round(right ? x0 + 4 + k * dx : x0 + TW - 8 - k * dx); const y = ly + 3 + (k + 1) * 4; ctx.fillStyle = steel; ctx.fillRect(x, y, 5, 2); if (k % 2 === 0) { ctx.fillStyle = rail; ctx.fillRect(x + 2, y - 9, 1, 9); } }
      // hand rail along the flight
      ctx.fillStyle = rail; for (let k = 0; k < n; k++) { const x = Math.round(right ? x0 + 4 + k * dx : x0 + TW - 8 - k * dx); ctx.fillRect(x, ly + 3 + (k + 1) * 4 - 9, 3, 1); }
      // door to this floor
      ctx.fillStyle = N('#7a4a2a'); ctx.fillRect(x0 - 4, ly - 22, 4, 22); ctx.fillStyle = '#ffc040'; ctx.fillRect(x0 - 3, ly - 11, 1, 2);
    }
    ctx.fillStyle = N('#7a4a2a'); ctx.fillRect(lay.bx, gy - 22, 4, 22); ctx.fillStyle = '#ffc040'; ctx.fillRect(lay.bx + 2, gy - 11, 1, 2);
  }
  function drawBalcony(ctx, lay, i, night, S, N) {
    const r = lay.rects[i]; if (!r) return; const left = r.x + r.w / 2 < lay.cx;
    const x = left ? lay.bx - 14 : lay.bx + lay.bw, y = r.y + r.h - 1;
    const broken = S.building.units[i].problems.some(p => p.type === 'balcony' && !p.fix);
    ctx.fillStyle = N('#d8d0e0'); ctx.fillRect(x, y, 14, 3); ctx.fillStyle = N('#a8a0b8'); ctx.fillRect(x, y + 3, 14, 1);
    ctx.fillStyle = N('#5a5070'); ctx.fillRect(x, y - 10, 14, 1);
    for (let k = 1; k < 14; k += 3) ctx.fillRect(x + k, y - 10, 1, broken && k === 7 ? 4 : 10);
    if (broken) ctx.fillRect(x + 8, y - 5, 5, 1);
    const p = L.tenantOf(S, S.building.units[i]);
    if (p && (p.traits.includes('green'))) { ctx.fillStyle = N('#c86a3a'); ctx.fillRect(x + 3, y - 4, 4, 4); ctx.fillStyle = N('#3fb06a'); ctx.fillRect(x + 2, y - 8, 6, 4); }
    ctx.fillStyle = night ? '#2a2a50' : '#c8e8f8'; ctx.fillRect(left ? lay.bx : lay.bx + lay.bw - 4, y - 20, 4, 20);
  }
  const WORKER = { skin: 2, hair: 'short', hairc: 1, face: 'round', eyes: 'dot', beard: 'none', glasses: 'none', hat: 'none', outfit: 3, acc: 'none' };
  const GUESTS = Array.from({ length: 6 }, (_, k) => ({ skin: k % 6, hair: ['short', 'long', 'curly', 'bun', 'afro', 'side'][k], hairc: (k * 3) % 8, face: 'round', eyes: 'dot', beard: 'none', glasses: 'none', hat: 'none', outfit: (k * 5 + 1) % 12, acc: 'none' }));
  function stairWalker(ctx, lay, i, p, wh, t) {
    const [kind, fs] = wh.split(':'); let f = +fs; if (kind === 'arriving') f = 1 - f;
    const floor = lay.rects[i].f; const top = lay.by + WALL;
    const yFloor = top + (lay.floors - 1 - floor) * CH + CH - 4 - 12, yGround = top + (lay.floors - 1) * CH + CH - 4 - 12;
    const y = Math.round(yFloor + (yGround - yFloor) * f);
    const x = Math.round(lay.cx - 4 + Math.sin(f * Math.PI * (floor + 1)) * 8 * (floor ? 1 : 0));
    if (f < .98) A.sprite(ctx, p.avatar, x - 2, y - 6, Math.floor(t / 180), 'stand', p.job, p.age);
  }
  // ----- furniture (lvl = future upgrade level) -----
  function bedX(r, rooms, RX, lo) { if (rooms === 1) return r.x + r.w - 22; const br = RX(rooms - 1), brw = r.x + r.w - br; return lo.flip ? br + 4 : br + brw - 24; }
  function kitchen(ctx, x, fl, top, dim, lvl) {
    const cab = lvl ? '#ffffff' : '#f0e6d0', cab2 = lvl ? '#4a4a5a' : '#c8b898';
    ctx.fillStyle = shade(cab, dim); ctx.fillRect(x, fl - 10, 16, 10);
    ctx.fillStyle = shade(cab2, dim); ctx.fillRect(x, fl - 11, 16, 1); ctx.fillRect(x + 8, fl - 9, 1, 9); ctx.fillRect(x + 3, fl - 6, 2, 1); ctx.fillRect(x + 11, fl - 6, 2, 1);
    ctx.fillStyle = shade('#3a3a48', dim); ctx.fillRect(x + 10, fl - 12, 5, 1); ctx.fillStyle = shade('#ff6a4a', dim); ctx.fillRect(x + 11, fl - 12, 1, 1); ctx.fillRect(x + 13, fl - 12, 1, 1);
    ctx.fillStyle = shade(cab, dim); ctx.fillRect(x, top + 6, 16, 7); ctx.fillStyle = shade(cab2, dim); ctx.fillRect(x + 8, top + 6, 1, 7); ctx.fillRect(x, top + 13, 16, 1);
    ctx.fillStyle = shade('#e8f0f8', dim); ctx.fillRect(x + 16, fl - 19, 7, 19); ctx.fillStyle = shade('#a8b8c8', dim); ctx.fillRect(x + 16, fl - 12, 7, 1); ctx.fillRect(x + 21, fl - 17, 1, 4); ctx.fillRect(x + 21, fl - 9, 1, 4);
  }
  function bathDoor(ctx, x, fl, dim) {
    ctx.fillStyle = shade('#d89a5a', dim); ctx.fillRect(x, fl - 22, 9, 22); ctx.fillStyle = shade('#b87a3a', dim); ctx.fillRect(x + 1, fl - 21, 7, 9); ctx.fillRect(x + 1, fl - 10, 7, 8);
    ctx.fillStyle = shade('#ffffff', dim); ctx.fillRect(x + 3, fl - 19, 3, 3); ctx.fillStyle = shade('#29adff', dim); ctx.fillRect(x + 4, fl - 18, 1, 1);
    ctx.fillStyle = shade('#ffd060', dim); ctx.fillRect(x + 7, fl - 11, 1, 2);
  }
  // a double bed: two pillows, one big duvet
  function bed2(ctx, x, fl, dim, col) { const w = 30; ctx.fillStyle = shade('#8a5a3a', dim); ctx.fillRect(x + w - 2, fl - 13, 3, 13); ctx.fillRect(x, fl - 4, w, 4); ctx.fillStyle = shade('#fff6ea', dim); ctx.fillRect(x, fl - 8, w - 2, 4); ctx.fillRect(x + w - 7, fl - 10, 5, 2); ctx.fillRect(x + w - 13, fl - 10, 5, 2); ctx.fillStyle = shade(col, dim); ctx.fillRect(x, fl - 9, w - 14, 5); ctx.fillStyle = shade(shade(col, .8), dim); ctx.fillRect(x, fl - 5, w - 14, 1); }
  function bed(ctx, x, fl, dim, col, w) {
    w = w || 20;
    ctx.fillStyle = shade('#8a5a3a', dim); ctx.fillRect(x + w - 2, fl - 13, 3, 13); ctx.fillRect(x, fl - 4, w, 4);
    ctx.fillStyle = shade('#fff6ea', dim); ctx.fillRect(x, fl - 8, w - 2, 4); ctx.fillRect(x + w - 7, fl - 10, 5, 2);
    ctx.fillStyle = shade(col, dim); ctx.fillRect(x, fl - 9, w - 8, 5); ctx.fillStyle = shade(shade(col, .8), dim); ctx.fillRect(x, fl - 5, w - 8, 1);
  }
  function nightstand(ctx, x, fl, dim, lit) { ctx.fillStyle = shade('#a87a4a', dim); ctx.fillRect(x, fl - 7, 6, 7); ctx.fillStyle = shade('#8a5a3a', dim); ctx.fillRect(x + 1, fl - 4, 4, 1); ctx.fillStyle = lit ? '#ffe080' : shade('#f0d0a0', dim); ctx.fillRect(x + 1, fl - 12, 4, 3); ctx.fillStyle = shade('#5a4a3a', dim); ctx.fillRect(x + 2, fl - 9, 2, 2); }
  function wardrobe(ctx, x, fl, dim) { ctx.fillStyle = shade('#c8a070', dim); ctx.fillRect(x, fl - 23, 11, 23); ctx.fillStyle = shade('#a07a4a', dim); ctx.fillRect(x + 5, fl - 22, 1, 21); ctx.fillRect(x + 3, fl - 12, 1, 2); ctx.fillRect(x + 7, fl - 12, 1, 2); ctx.fillRect(x, fl - 23, 11, 1); }
  function sofa(ctx, x, fl, dim, col) { ctx.fillStyle = shade(col, dim); ctx.fillRect(x, fl - 9, 20, 6); ctx.fillRect(x, fl - 12, 3, 9); ctx.fillRect(x + 17, fl - 12, 3, 9); ctx.fillStyle = shade(shade(col, .82), dim); ctx.fillRect(x + 3, fl - 12, 14, 3); ctx.fillStyle = shade('#5a4a3a', dim); ctx.fillRect(x + 1, fl - 3, 1, 3); ctx.fillRect(x + 18, fl - 3, 1, 3); ctx.fillStyle = shade('#ffd060', dim); ctx.fillRect(x + 4, fl - 11, 3, 2); }
  function rug(ctx, x, fl, w, dim, col) { ctx.fillStyle = shade(col, dim * .9); ctx.fillRect(x, fl - 1, w, 1); }
  function frame(ctx, x, y, dim, col) { ctx.fillStyle = shade('#8a5a3a', dim); ctx.fillRect(x, y, 9, 7); ctx.fillStyle = shade(col, dim); ctx.fillRect(x + 1, y + 1, 7, 5); ctx.fillStyle = shade('#ffffff', dim); ctx.fillRect(x + 2, y + 4, 2, 1); }
  function desk(ctx, x, fl, dim) { ctx.fillStyle = shade('#a87a4a', dim); ctx.fillRect(x, fl - 11, 16, 2); ctx.fillRect(x + 1, fl - 9, 1, 9); ctx.fillRect(x + 14, fl - 9, 1, 9); ctx.fillStyle = shade('#3a3a48', dim); ctx.fillRect(x + 4, fl - 18, 8, 6); ctx.fillStyle = shade('#7ad0ff', dim); ctx.fillRect(x + 5, fl - 17, 6, 4); ctx.fillStyle = shade('#3a3a48', dim); ctx.fillRect(x + 7, fl - 12, 2, 1); ctx.fillStyle = shade('#e85a7a', dim); ctx.fillRect(x + 17, fl - 9, 5, 2); ctx.fillRect(x + 21, fl - 15, 1, 8); ctx.fillRect(x + 17, fl - 7, 1, 7); }
  function shelf(ctx, x, fl, dim) { ctx.fillStyle = shade('#a87a4a', dim); ctx.fillRect(x, fl - 21, 10, 21); const cols = ['#e85a5a', '#5aa0e8', '#f0c040', '#6ac080', '#b07ae0']; for (let r = 0; r < 3; r++) { ctx.fillStyle = shade('#6a4a2a', dim); ctx.fillRect(x + 1, fl - 20 + r * 7, 8, 5); for (let k = 0; k < 4; k++) { ctx.fillStyle = shade(cols[(k + r) % 5], dim); ctx.fillRect(x + 1 + k * 2, fl - 19 + r * 7 + (k % 2), 1, 4 - (k % 2)); } } }
  function plant(ctx, x, fl, dim) { ctx.fillStyle = shade('#c86a3a', dim); ctx.fillRect(x, fl - 5, 5, 5); ctx.fillStyle = shade('#3fb06a', dim); ctx.fillRect(x - 1, fl - 11, 7, 6); ctx.fillStyle = shade('#68d088', dim); ctx.fillRect(x + 1, fl - 13, 2, 3); }
  function windowAt(ctx, x, y, dim, sky, curtain) {
    ctx.fillStyle = shade('#ffffff', dim); ctx.fillRect(x - 1, y - 1, 16, 14); ctx.fillStyle = sky; ctx.fillRect(x, y, 14, 12);
    ctx.fillStyle = shade('#ffffff', dim); ctx.fillRect(x + 7, y, 1, 12); ctx.fillRect(x, y + 6, 14, 1); ctx.fillRect(x - 2, y + 12, 18, 2);
    ctx.fillStyle = shade(curtain, dim); ctx.fillRect(x - 2, y - 2, 3, 13); ctx.fillRect(x + 13, y - 2, 3, 13); ctx.fillRect(x - 2, y - 3, 18, 1);
  }

  function decorItems(ctx, r, rooms, RX, fl, dim, items, glow) {
    const lv = RX(0), lvw = RX(1) - lv, last = RX(rooms - 1), lastW = r.x + r.w - last;
    if (items.includes('lights')) { for (let x = r.x + 3, k = 0; x < r.x + r.w - 3; x += 5, k++) { ctx.fillStyle = shade(['#ff7ab8', '#ffe45a', '#7ad0ff', '#7af0b0'][k % 4], glow ? 1 : dim); ctx.fillRect(x, r.y + 3 + (k % 2), 2, 2); } ctx.fillStyle = shade('#5a5068', dim); ctx.fillRect(r.x + 3, r.y + 3, r.w - 6, 1); }
    if (items.includes('posters')) { ctx.fillStyle = shade('#ff7a59', dim); ctx.fillRect(last + 4, r.y + 8, 7, 10); ctx.fillStyle = shade('#ffffff', dim); ctx.fillRect(last + 5, r.y + 10, 5, 2); ctx.fillStyle = shade('#4cc3ff', dim); ctx.fillRect(rooms > 1 ? lv + 36 : r.x + 30, r.y + 22, 8, 6); }
    if (items.includes('plants')) { [lv + 30, last + Math.max(4, lastW - 40)].forEach(x => { ctx.fillStyle = shade('#c86a3a', dim); ctx.fillRect(x, fl - 5, 5, 5); ctx.fillStyle = shade('#2f9a5a', dim); ctx.fillRect(x - 2, fl - 14, 9, 9); ctx.fillStyle = shade('#68d088', dim); ctx.fillRect(x, fl - 17, 3, 4); ctx.fillRect(x + 4, fl - 15, 2, 3); }); ctx.fillStyle = shade('#3fb06a', dim); ctx.fillRect(lv + lvw - 12, r.y + 4, 1, 6); ctx.fillRect(lv + lvw - 14, r.y + 9, 5, 3); }
    if (items.includes('speakers') && rooms > 1) { ctx.fillStyle = shade('#2d2346', dim); ctx.fillRect(lv + lvw - 28, fl - 12, 4, 12); ctx.fillStyle = shade('#8a80a8', dim); ctx.fillRect(lv + lvw - 27, fl - 10, 2, 2); ctx.fillRect(lv + lvw - 27, fl - 6, 2, 2); }
    if (items.includes('clutter')) { ctx.fillStyle = shade('#e85a7a', dim); ctx.fillRect(last + 14, fl - 2, 5, 2); ctx.fillStyle = shade('#5aa0e8', dim); ctx.fillRect(last + 17, fl - 3, 4, 2); ctx.fillStyle = shade('#f0c040', dim); ctx.fillRect(lv + 22, fl - 1, 3, 1); ctx.fillStyle = shade('#ffffff', dim); ctx.fillRect(lv + 4, fl - 13, 3, 2); }
    if (items.includes('ringlight')) { const x = last + 4; ctx.fillStyle = shade('#ffffff', glow ? 1 : dim); ctx.fillRect(x, fl - 22, 6, 1); ctx.fillRect(x, fl - 17, 6, 1); ctx.fillRect(x, fl - 21, 1, 4); ctx.fillRect(x + 5, fl - 21, 1, 4); ctx.fillStyle = shade('#5a5068', dim); ctx.fillRect(x + 3, fl - 16, 1, 16); }
    if (items.includes('armchair') && rooms > 1) { const x = lv + 34; ctx.fillStyle = shade('#8a5a8a', dim); ctx.fillRect(x, fl - 8, 9, 6); ctx.fillRect(x, fl - 12, 2, 10); ctx.fillRect(x + 7, fl - 10, 2, 8); ctx.fillStyle = shade('#6a3a6a', dim); ctx.fillRect(x + 1, fl - 2, 1, 2); ctx.fillRect(x + 7, fl - 2, 1, 2); }
    if (items.includes('pots')) { ctx.fillStyle = shade('#8a8098', dim); ctx.fillRect(lv + 2, r.y + 15, 16, 1); ctx.fillStyle = shade('#c86a3a', dim); ctx.fillRect(lv + 3, r.y + 16, 3, 3); ctx.fillStyle = shade('#5a5068', dim); ctx.fillRect(lv + 8, r.y + 16, 4, 3); ctx.fillStyle = shade('#c8a040', dim); ctx.fillRect(lv + 13, r.y + 16, 3, 2); }
    if (items.includes('screens') && rooms === 3) { const b2 = RX(1); ctx.fillStyle = shade('#3a3a48', dim); ctx.fillRect(b2 + 12, fl - 18, 7, 6); ctx.fillStyle = shade('#7ad0ff', glow ? 1 : dim); ctx.fillRect(b2 + 13, fl - 17, 5, 4); }
  }
  function drawPets(ctx, r, p, t, i, fl, dim, sleeping, S) {
    const span = Math.max(10, r.w - 20);
    if (p.traits.includes('dog')) { const ph = (t / 9000 + i * .37) % 1; const tri = ph < .5 ? ph * 2 : 2 - ph * 2; const dx = Math.round(r.x + 8 + tri * span); const dir = ph < .5 ? 1 : -1; const step = Math.floor(t / 180) % 2; ctx.fillStyle = shade('#c8884a', dim); ctx.fillRect(dx, fl - 5, 7, 3); ctx.fillRect(dir > 0 ? dx + 6 : dx - 2, fl - 7, 3, 3); ctx.fillRect(dx + (step ? 1 : 0), fl - 2, 1, 2); ctx.fillRect(dx + (step ? 5 : 4), fl - 2, 1, 2); ctx.fillRect(dir > 0 ? dx - 1 : dx + 7, fl - 6 + step, 1, 2); ctx.fillStyle = shade('#1a1414', dim); ctx.fillRect(dir > 0 ? dx + 8 : dx - 2, fl - 6, 1, 1); }
    if (p.traits.includes('cat')) { const ph = (t / 13000 + i * .53) % 1; const sit = ph > .55 && ph < .8; const tri = ph < .55 ? ph / .55 : 1 - (ph - .55) / .45; const cx = Math.round(r.x + 6 + tri * span * .9); const giant = S && L.giantCats && L.giantCats(S); if (giant) { ctx.save(); ctx.translate(cx, fl); ctx.scale(3, 3); ctx.translate(-cx, -fl); } ctx.fillStyle = shade('#6a6070', dim); if (sit) { ctx.fillRect(cx, fl - 6, 4, 6); ctx.fillRect(cx, fl - 8, 4, 3); ctx.fillRect(cx, fl - 9, 1, 1); ctx.fillRect(cx + 3, fl - 9, 1, 1); ctx.fillRect(cx + 4, fl - 2, 3, 1); } else { const step = Math.floor(t / 220) % 2; ctx.fillRect(cx, fl - 5, 6, 3); ctx.fillRect(cx + 5, fl - 7, 3, 3); ctx.fillRect(cx + 5, fl - 8, 1, 1); ctx.fillRect(cx + 7, fl - 8, 1, 1); ctx.fillRect(cx + (step ? 0 : 1), fl - 2, 1, 2); ctx.fillRect(cx + (step ? 4 : 5), fl - 2, 1, 2); ctx.fillRect(cx - 2, fl - 7 + step, 2, 1); } ctx.fillStyle = '#ffd040'; ctx.fillRect(sit ? cx + 1 : cx + 6, sit ? fl - 7 : fl - 6, 1, 1); if (giant) ctx.restore(); }
  }
  function drawUnit(ctx, S, lay, u, i, t, hour, selected, wk) {
    if ((u.biz || u.bizConv) && A.drawBizUnit) return A.drawBizUnit(ctx, S, lay, u, i, t, hour, selected);
    const r = lay.rects[i]; const night = A.isNight(hour);
    const p = L.tenantOf(S, u); const mine = S.livesIn === i;
    const occ = p || mine;
    const traits = p ? p.traits : mine ? S.landlord.traits.map(x => L.LANDLORD_TRAITS[x].asTrait).filter(Boolean) : [];
    const wh = p ? A.whereabouts(p, hour, S.day) : 'home'; const out = wh !== 'home';
    const sleeping = occ && !out && asleep(traits, hour);
    const noPow = L.noPower && L.noPower(S, i); const lit = occ && !sleeping && !out && !noPow;
    if (p && out && wh !== 'away' && lay.stair) stairWalker(ctx, lay, i, p, wh, t);
    const cond = u.cond / 100; const rooms = ROOMS[u.size]; const rw = r.w / rooms;
    const dim = night ? (lit ? .85 : noPow ? .26 : .36) : noPow ? .72 : 1;
    const fl = r.y + r.h - 4;
    const paper = [['#fbe8c8', '#f4d8b0'], ['#d8e6fb', '#c6d6f0'], ['#dcf2df', '#c8e6cc'], ['#f6dcea', '#ecc8da'], ['#efe6c8', '#e2d6b0']];
    const sky = night ? '#141a3a' : skyColor(hour);
    const curtainCol = L.OUTFIT[(i * 5 + 2) % 12];
    const RX = k => Math.round(r.x + k * rw);
    const coL = p && L.coOf ? L.coOf(S, u) : []; const hh = !coL.length ? '' : coL.some(q => L.relStatus && L.relStatus(S, p, q) === 'dating') ? 'couple' : 'mates';
    const bgKey = [hh, p && p.decor ? JSON.stringify(p.decor) : '', i, u.size, Math.round(u.cond / 5), u.wall || '', u.splat ? 1 : 0, occ ? 1 : 0, dim, sky, lit && night ? 1 : 0, Object.keys(u.up || {}).join(''), p ? p.traits.filter(t => t === 'green').join('') : '', S.building.plants ? 1 : 0, r.x, r.y, r.w, lay.stair, lay.cx, u.cond < 55 ? 1 : 0, u.cond < 35 ? 1 : 0].join('|');
    let bc = BGC.get(bgKey);
    if (!bc) {
      bc = document.createElement('canvas'); bc.width = r.w + 4; bc.height = r.h + 2;
      const c0 = bc.getContext('2d'); c0.translate(-(r.x - 2), -r.y);
      ((ctx) => {
    for (let k = 0; k < rooms; k++) {
      const rx = RX(k), rwi = RX(k + 1) - rx;
      let [w1, w2] = paper[k === 0 ? 0 : k]; if (u.wall && k === rooms - 1) { w1 = u.wall; w2 = shade(u.wall, .93); }
      ctx.fillStyle = shade(shade(w1, .7 + cond * .3), dim); ctx.fillRect(rx, r.y, rwi, r.h);
      ctx.fillStyle = shade(shade(w2, .7 + cond * .3), dim); for (let xx = rx + 2; xx < rx + rwi; xx += 4) for (let yy = r.y + 2 + (xx % 8 ? 0 : 2); yy < fl - 6; yy += 4) ctx.fillRect(xx, yy, 1, 1);
      // floor planks + skirting
      ctx.fillStyle = shade((u.up || {}).floors ? (k === 0 ? '#e0b47a' : '#d8a86c') : (k === 0 ? '#c89058' : '#b88050'), dim); ctx.fillRect(rx, fl, rwi, 4);
      ctx.fillStyle = shade('#9a6a3a', dim); for (let xx = rx + (k % 2) * 4; xx < rx + rwi; xx += 9) ctx.fillRect(xx, fl + 1, 1, 3); ctx.fillRect(rx, fl + 2, rwi, 1);
      ctx.fillStyle = shade('#ffffff', dim * .95); ctx.fillRect(rx, fl - 2, rwi, 2);
      // ceiling lamp
      ctx.fillStyle = shade('#5a5068', dim); ctx.fillRect(rx + Math.round(rwi / 2), r.y, 1, 3); ctx.fillStyle = lit && night ? '#ffe080' : shade('#f0e0c0', dim); ctx.fillRect(rx + Math.round(rwi / 2) - 2, r.y + 3, 5, 2);
      // window (not in the kitchen corner of the main room)
      windowAt(ctx, k === 0 && rooms > 1 ? rx + rwi - 18 : rx + Math.round(rwi / 2) - 7 + (k === 0 ? 8 : 0), r.y + 8, dim, sky, curtainCol);
      if (u.cond < 55) { ctx.fillStyle = shade('#8a7a5a', dim * .9); ctx.fillRect(rx + 4, r.y + 3, 5, 3); ctx.fillRect(rx + 5, r.y + 6, 2, 2); if (u.cond < 35) { ctx.fillRect(rx + rwi - 9, r.y + 20, 1, 6); ctx.fillRect(rx + rwi - 8, r.y + 26, 1, 3); } }
      if (u.splat && k === rooms - 1) { ctx.fillStyle = shade(u.wall || '#ffffff', dim * .9); [[3, -1], [9, 0], [14, -1], [rwi - 10, 0]].forEach(([dx, dy]) => ctx.fillRect(rx + dx, fl + 1 + dy, 2, 1)); ctx.fillRect(rx + 2, fl - 3, 1, 1); }
      // inner wall with doorway
      if (k > 0) { ctx.fillStyle = shade('#8a8098', dim); ctx.fillRect(rx - 1, r.y, 2, r.h - 24); }
    }
    // apartment walls + entry door
    ctx.fillStyle = shade('#4a4058', night ? .6 : 1); ctx.fillRect(r.x - 1, r.y, 1, r.h + 1); ctx.fillRect(r.x + r.w, r.y, 1, r.h + 1);
    if (lay.stair && (Math.abs(r.x + r.w - (lay.cx - lay.stair / 2)) < 5 || Math.abs(r.x - (lay.cx + lay.stair / 2)) < 5)) { const doorLeft = r.x > lay.cx; const dx = doorLeft ? r.x - 1 : r.x + r.w - 2; ctx.fillStyle = shade('#7a4a2a', night ? .6 : 1); ctx.fillRect(dx, fl - 22, 3, 22); ctx.fillStyle = '#ffc040'; ctx.fillRect(doorLeft ? dx - 3 : dx + 3, fl - 26, 3, 3); }
    if (occ) {
      const lv = RX(0), lvw = RX(1) - lv; const dec = (p && p.decor) || { sofa: '#e86a8a', bed: L.OUTFIT[(i * 3) % 12], rug: '#b07ae0', art: '#7ad0ff', items: [] }; const accent = dec.bed; const items = dec.items || [];
      const isRoom = u.size === 'room';
      if (!isRoom) kitchen(ctx, lv + 2, fl, r.y, dim, (u.up || {}).kitchen || 0);
      if (isRoom) desk(ctx, r.x + 3, fl, dim); else bathDoor(ctx, lv + 26, fl, dim); if ((u.up || {}).bathroom) { ctx.fillStyle = shade('#bfe6ff', dim); ctx.fillRect(lv + 27, fl - 21, 7, 9); ctx.fillStyle = shade('#ffffff', dim); for (let q = 0; q < 3; q++) ctx.fillRect(lv + 27 + q * 3, fl - 21, 1, 9); }
      if ((u.up || {}).dishwasher) { ctx.fillStyle = shade('#d8d8e0', dim); ctx.fillRect(lv + 2, fl - 10, 7, 10); ctx.fillStyle = shade('#8a8aa0', dim); ctx.fillRect(lv + 3, fl - 9, 5, 1); ctx.fillStyle = '#40d878'; ctx.fillRect(lv + 7, fl - 9, 1, 1); }
      const lo = dec.lay || {};
      if (rooms === 1) { if (hh === 'couple') bed2(ctx, bedX(r, rooms, RX, lo) - 10, fl, dim, accent); else bed(ctx, bedX(r, rooms, RX, lo), fl, dim, accent, 20); if (u.size === 'loft') { sofa(ctx, r.x + (lo.sofa ? 40 : 70), fl, dim, dec.sofa); rug(ctx, r.x + (lo.sofa ? 64 : 40), fl, 26, dim, dec.rug); desk(ctx, r.x + (lo.sofa ? 98 : 96), fl, dim); shelf(ctx, r.x + 112, fl, dim); } else if (lo.sofa && r.w >= 70) sofa(ctx, r.x + 38, fl, dim, dec.sofa); }
      else {
        const sx = lo.sofa ? lv + 37 : lv + lvw - 23; sofa(ctx, sx, fl, dim, dec.sofa); rug(ctx, lo.sofa ? lv + 58 : lv + 36, fl, Math.max(6, lvw - (lo.sofa ? 60 : 38)), dim, dec.rug);
        const br = RX(rooms - 1), brw = r.x + r.w - br; const bx3 = bedX(r, rooms, RX, lo); if (hh === 'couple') bed2(ctx, lo.flip ? bx3 : bx3 - 8, fl, dim, accent); else bed(ctx, bx3, fl, dim, accent, 22); nightstand(ctx, lo.flip ? bx3 + (hh === 'couple' ? 31 : 23) : bx3 - (hh === 'couple' ? 15 : 7), fl, dim, lit && night); wardrobe(ctx, lo.flip ? br + brw - 14 : br + 3, fl, dim); frame(ctx, lo.flip ? br + 6 : br + brw - 18, r.y + 6, dim, dec.art);
        if (rooms >= 3) { const b2 = RX(1); if (hh === 'mates') { bed(ctx, b2 + (RX(2) - b2) - 24, fl, dim, L.OUTFIT[(i * 5 + 4) % 12], 22); nightstand(ctx, b2 + 3, fl, dim, lit && night); } else { desk(ctx, b2 + 4, fl, dim); shelf(ctx, b2 + (RX(2) - b2) - 13, fl, dim); } }
        for (let k = 2; k <= rooms - 2; k++) { const bx = RX(k), bw = RX(k + 1) - bx; if (k - 2 < (u.kids || []).length || (hh === 'mates' && k <= coL.length)) { bed(ctx, bx + bw - 24, fl, dim, L.OUTFIT[(i * 5 + k * 3) % 12], 18); nightstand(ctx, bx + 3, fl, dim, lit && night); } else { desk(ctx, bx + 4, fl, dim); shelf(ctx, bx + bw - 13, fl, dim); } }
      }
      if ((p && p.traits.includes('green')) || (S.building.plants && i % 2)) plant(ctx, lv + lvw - 6, fl, dim);
      decorItems(ctx, r, rooms, RX, fl, dim, items, lit && night);
      if (lit && night) { ctx.fillStyle = 'rgba(255,220,120,.16)'; ctx.fillRect(r.x, r.y, r.w, r.h); }
    }
      })(c0);
      if (BGC.size > 300) BGC.clear(); BGC.set(bgKey, bc);
    }
    ctx.drawImage(bc, r.x - 2, r.y);
    if (p) drawPets(ctx, r, p, t, i, fl, dim, sleeping, S);
    if (occ) {
      const fx = u.fx || {};
      // party night: disco lights + guests
      if (fx.party && ((S.day === fx.party && hour >= 20) || (S.day === fx.party + 1 && hour < 2)) && !out) {
        const cols = ['rgba(255,90,140,.22)', 'rgba(80,200,255,.22)', 'rgba(255,220,60,.22)'], k = Math.floor(t / 250) % 3;
        ctx.fillStyle = cols[k]; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.fillStyle = cols[(k + 1) % 3].replace('.22', '.5'); ctx.fillRect(r.x + Math.round(r.w / 2) - 2, r.y + 4, 4, 4);
        for (let g = 0; g < (fx.loud ? 3 : 1); g++) { const gx = r.x + 6 + ((g * 23 + Math.floor(t / 400) * 3) % Math.max(10, r.w - 18)); A.sprite(ctx, GUESTS[(i + g) % GUESTS.length], gx, fl - 18 - (Math.floor(t / 200 + g) % 2), Math.floor(t / 200) + g, 'stand'); }
        ctx.fillStyle = '#ff7ab8'; const m = Math.floor(t / 300) % 3; ctx.fillRect(r.x + 8 + m * 5, r.y + 4 + m, 3, 2); ctx.fillRect(r.x + 10 + m * 5, r.y + m, 1, 5);
      }
      // bugs
      if (fx.pests && S.day < fx.pests) { ctx.fillStyle = shade('#2d2346', dim); for (let b = 0; b < 5; b++) { const bx = r.x + ((b * 37 + t / (60 + b * 9)) % (r.w - 4)); ctx.fillRect(Math.round(bx), fl - 1 - (b % 2), 2, 1); } }
      // smokers on the balcony / by the window now and then
      if (p && p.traits.includes('smoker') && !out && !sleeping && Math.floor((t + i * 1300) / 4000) % 3 === 0) { const sx = L.hasBalcony(S, i) ? (r.x + r.w / 2 < lay.cx ? lay.bx - 8 : lay.bx + lay.bw + 6) : r.x + r.w - 20; for (let k2 = 0; k2 < 4; k2++) { const ph = ((t / 900) + k2 * .25) % 1; ctx.fillStyle = `rgba(220,220,230,${.75 - ph * .7})`; ctx.fillRect(Math.round(sx + Math.sin(ph * 6 + k2) * 3), Math.round(r.y + 22 - ph * 18), 3, 2); } }
      const av = p ? p.avatar : S.landlord.avatar;
      const wx = wk ? Math.min(r.w - 13, Math.max(2, wk.x * (r.w - 15) / 46)) : 4;
      const visiting = p && A._vis && A._vis.guest[p.id] != null; const host = A._vis && A._vis.host[i];
      if (out || visiting) { /* away or visiting a friend */ }
      else if (sleeping) { const lo2 = ((p && p.decor) || {}).lay || {}; let bx2 = bedX(r, rooms, RX, lo2); if (hh === 'couple') bx2 = (rooms === 1 || !lo2.flip ? bx2 - 8 : bx2) - 2; A.sprite(ctx, av, bx2 + 4, fl - 11, 0, 'sleep'); ctx.fillStyle = '#c8d8ff'; const z = Math.floor(t / 500) % 3; ctx.fillRect(bx2 + 4 + z * 2, fl - 18 - z * 3, 2, 1); }
      else if (wk) A.sprite(ctx, av, Math.round(r.x + wx), fl - 18, Math.floor(t / 220) * (wk.moving ? 1 : 0), 'stand', p ? p.job : null, p ? p.age : 40);
      if (host && !sleeping && !out) { const g = L.person(S, host.id); if (g) { let gx = Math.round(r.x + r.w * .55); if (wk && Math.abs(r.x + wx - gx) < 12) gx = Math.round(r.x + wx + (r.x + wx > r.x + r.w / 2 ? -14 : 14)); gx = Math.max(r.x + 2, Math.min(r.x + r.w - 13, gx)); A.sprite(ctx, g.avatar, gx, fl - 18, 0, 'stand', g.job, g.age); if (host.st !== 'friend' && Math.floor(t / 600) % 2) { const hx = Math.round((gx + r.x + wx) / 2) + 4, hy = fl - 34; ctx.fillStyle = '#ff4f86'; ctx.fillRect(hx, hy, 2, 2); ctx.fillRect(hx + 3, hy, 2, 2); ctx.fillRect(hx - 1, hy + 1, 7, 2); ctx.fillRect(hx, hy + 3, 5, 1); ctx.fillRect(hx + 1, hy + 4, 3, 1); ctx.fillRect(hx + 2, hy + 5, 1, 1); } } }
      if (A.showFaces !== false && p && !sleeping && !out && !visiting && wk && !((A.reacting || {})[p.id] > performance.now())) { const h = p.happy; const c = h >= 60 ? '#40d878' : h >= 35 ? '#ffd040' : '#ff5070'; const mx = Math.round(r.x + wx + 1), my = fl - 30; ctx.fillStyle = '#ffffff'; ctx.fillRect(mx, my, 8, 6); ctx.fillRect(mx + 1, my - 1, 6, 8); ctx.fillStyle = c; ctx.fillRect(mx + 1, my, 6, 6); ctx.fillStyle = '#2a2040'; ctx.fillRect(mx + 2, my + 2, 1, 1); ctx.fillRect(mx + 5, my + 2, 1, 1); if (h >= 60) { ctx.fillRect(mx + 2, my + 4, 4, 1); } else if (h < 35) { ctx.fillRect(mx + 3, my + 4, 2, 1); ctx.fillRect(mx + 2, my + 5, 1, 1); ctx.fillRect(mx + 5, my + 5, 1, 1); } else ctx.fillRect(mx + 2, my + 4, 4, 1); }
      const dk = p && L.decorates ? L.decorates(S, p) : null;
      if (dk) { const fk = Math.floor(t / 450 + i) % 2;
        if (dk === 'xmas' || dk === 'newyear' || dk === 'lucia') { for (let x = r.x + 3; x < r.x + r.w - 3; x += 5) { ctx.fillStyle = ((x / 5 | 0) + fk) % 2 ? ['#ff4a4a', '#ffd040', '#40d878', '#29adff'][(x / 5 | 0) % 4] : 'rgba(255,255,255,.35)'; ctx.fillRect(x, r.y + 2, 2, 2); } if (dk === 'lucia') { ctx.fillStyle = '#ffffff'; ctx.fillRect(r.x + r.w - 12, r.y + 15, 2, 4); ctx.fillStyle = fk ? '#ffd040' : '#ff8a2a'; ctx.fillRect(r.x + r.w - 12, r.y + 13, 2, 2); } }
        else if (dk === 'halloween') { ctx.fillStyle = '#ff8a2a'; ctx.fillRect(r.x + r.w - 10, fl - 4, 6, 4); ctx.fillStyle = '#3a7a2a'; ctx.fillRect(r.x + r.w - 8, fl - 5, 2, 1); if (night) { ctx.fillStyle = '#ffd040'; ctx.fillRect(r.x + r.w - 9, fl - 3, 1, 1); ctx.fillRect(r.x + r.w - 6, fl - 3, 1, 1); } }
        else if (dk === 'july4' || dk === 'midsummer' || dk === 'walpurgis' || dk === 'crayfish') { const cols = dk === 'july4' ? ['#e8455a', '#ffffff', '#2a5ab8'] : dk === 'crayfish' ? ['#ff6a4a', '#ffd040'] : ['#2a6ad8', '#ffd040', '#ffffff']; for (let x = r.x + 3; x < r.x + r.w - 3; x += 4) { ctx.fillStyle = cols[(x / 4 | 0) % cols.length]; ctx.fillRect(x, r.y + 2, 3, 2); } }
        else if (dk === 'valentine' || dk === 'easter' || dk === 'thanks') { ctx.fillStyle = dk === 'valentine' ? '#ff4f86' : dk === 'easter' ? '#ffd040' : '#d8702a'; ctx.fillRect(r.x + r.w - 12, r.y + 14, 2, 2); ctx.fillRect(r.x + r.w - 9, r.y + 14, 2, 2); ctx.fillRect(r.x + r.w - 13, r.y + 15, 7, 2); ctx.fillRect(r.x + r.w - 11, r.y + 17, 3, 1); }
      }
      if (p && A.unitKids && u.kids && u.kids.length) A.unitKids(ctx, S, u, r, fl, t, hour, i);
      if (p && L.coOf) L.coOf(S, u).forEach((q, n) => { const wq = A.whereabouts(q, hour, S.day); if (wq !== 'home' || (A._vis && A._vis.guest[q.id] != null)) return; const qs = asleep(q.traits, hour); if (qs) { const lo4 = ((p && p.decor) || {}).lay || {}; const bx4 = bedX(r, rooms, RX, lo4); if (hh === 'mates' && rooms === 3) { const b2 = RX(1); A.sprite(ctx, q.avatar, b2 + (RX(2) - b2) - 20, fl - 11, 0, 'sleep'); } else A.sprite(ctx, q.avatar, (rooms === 1 || !lo4.flip ? bx4 - 8 : bx4) + 10, fl - 13, 0, 'sleep'); } else { const cx2 = Math.round(r.x + 6 + ((Math.sin(t / 2300 + n * 2 + i) * .5 + .5) * (r.w - 20))); A.sprite(ctx, q.avatar, cx2, fl - 18, Math.floor(t / 260), 'stand', q.job, q.age); } });
      if (mine && !sleeping && wk) { ctx.fillStyle = '#ffb040'; ctx.fillRect(Math.round(r.x + wx) + 4, fl - 24, 3, 3); }
      if (p && !sleeping && !out && (hour > 21 || hour < 3) && (p.traits.includes('loud_music') || p.traits.includes('party'))) { ctx.fillStyle = '#ff7ab8'; const k = Math.floor(t / 300) % 3; const nx = r.x + Math.round(r.w / 2) - 6; ctx.fillRect(nx + k * 5, r.y + 4 + k, 3, 2); ctx.fillRect(nx + 2 + k * 5, r.y + k, 1, 5); }
    } else {
      if (u.cleanUntil > S.day) { const mx = r.x + Math.round(r.w / 2); ctx.fillStyle = '#29adff'; ctx.fillRect(mx - 4, fl - 7, 8, 7); ctx.fillStyle = '#c2c3c7'; ctx.fillRect(mx + 6, fl - 22, 1, 22); ctx.fillStyle = '#ffd040'; ctx.fillRect(mx + 4, fl - 3, 5, 3); }
      else if (!S.preview && !(S.building.works || []).some(w => w.u === i || w.u2 === i)) { const lbl = u.notice ? 'AD' : 'EMPTY'; const tw = lbl.length * 4 + 5; const sx = r.x + Math.round((r.w - tw) / 2); ctx.fillStyle = u.notice ? '#ffb040' : '#ffffff'; ctx.fillRect(sx, r.y + 26, tw, 11); ctx.fillRect(sx + 1, r.y + 25, tw - 2, 13); ctx.fillStyle = '#2a2040'; drawText(ctx, lbl, sx + 3, r.y + 29); }
    }
    const uw = (S.building.works || []).find(w => w.u === i || w.u2 === i);
    if (uw) { ctx.fillStyle = 'rgba(200,180,150,.35)'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.fillStyle = '#ffd040'; for (let xx = r.x; xx < r.x + r.w - 3; xx += 8) { ctx.fillRect(xx, r.y + r.h - 7, 4, 3); } ctx.fillStyle = '#2a2040'; for (let xx = r.x + 4; xx < r.x + r.w - 3; xx += 8) ctx.fillRect(xx, r.y + r.h - 7, 4, 3);
      if (!occ || uw.k === 'dishwasher' || uw.k === 'balcony') { const wx2 = r.x + 8 + Math.round((Math.sin(t / 900 + i) * .5 + .5) * (r.w - 24)); A.sprite(ctx, WORKER, wx2, fl - 18, Math.floor(t / 220), 'stand', 'carpenter', 40); if (Math.floor(t / 250) % 2) { ctx.fillStyle = '#c8c8d0'; ctx.fillRect(wx2 + 11, fl - 14, 3, 2); } }
      ctx.fillStyle = 'rgba(230,220,200,.5)'; for (let q = 0; q < 4; q++) { const ph = ((t / 1200) + q * .25) % 1; ctx.fillRect(Math.round(r.x + 10 + q * (r.w - 20) / 3), Math.round(fl - 4 - ph * 14), 3, 2); } }
    if (u.problems.some(q => !q.fix)) { const g = .35 + .25 * Math.sin(t / 300); ctx.strokeStyle = `rgba(255,90,110,${g})`; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h); ctx.fillStyle = `rgba(255,90,110,${g * .12})`; ctx.fillRect(r.x, r.y, r.w, r.h); }
    // number tag
    ctx.fillStyle = 'rgba(42,32,64,.7)'; ctx.fillRect(r.x + 1, r.y + 1, 9, 8); ctx.fillStyle = '#ffffff'; drawText(ctx, String(i + 1), r.x + 3, r.y + 2);
    if (selected) { ctx.strokeStyle = '#ffb040'; ctx.lineWidth = 2; ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2); }
    if (A.highlight === i) { const a = .45 + .35 * Math.sin(t / 160); ctx.strokeStyle = `rgba(255,122,89,${a})`; ctx.lineWidth = 3; ctx.strokeRect(r.x - .5, r.y - .5, r.w + 1, r.h + 1); ctx.fillStyle = `rgba(255,200,120,${a * .25})`; ctx.fillRect(r.x, r.y, r.w, r.h);
      if (A.peek) { const px = Math.round(r.x + r.w / 2), py = r.y + 4 + Math.round(Math.abs(Math.sin(t / 220)) * -4); ctx.fillStyle = '#2a2040'; ctx.fillRect(px - 6, py - 1, 13, 7); ctx.fillRect(px - 4, py + 6, 9, 2); ctx.fillRect(px - 2, py + 8, 5, 2); ctx.fillRect(px - 1, py + 10, 3, 1); ctx.fillStyle = '#ff7a59'; ctx.fillRect(px - 5, py, 11, 6); ctx.fillRect(px - 3, py + 6, 7, 2); ctx.fillRect(px - 1, py + 8, 3, 2); } }
  }
  // tiny 3x5 font
  const F = { A: '010101111101101', D: '110101101101110', C: '011100100100011', E: '111100110100111', I: '111010010010111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', T: '111010010010010', Y: '101101010010010', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100110101010', 7: '111001010010010', 8: '111101111101111', 9: '010101011001110', B: '110101110101110', F: '111100110100100', G: '011100101101011', H: '101101111101101', J: '001001001101010', K: '101101110101101', L: '100100100100111', Q: '010101101110011', R: '110101110101101', S: '011100010001110', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Z: '111001010100111', "'": '010010000000000', '-': '000000111000000', '.': '000000000000010', '&': '010101010101011' };
  function drawText(ctx, s, x, y) { for (const ch of s) { const g = F[ch]; if (g) for (let k = 0; k < 15; k++) if (g[k] === '1') ctx.fillRect(x + k % 3, y + Math.floor(k / 3), 1, 1); x += 4; } }
  A.drawText = drawText; A.FONT = F;
})();
