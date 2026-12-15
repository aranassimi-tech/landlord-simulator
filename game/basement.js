// Landlord Simulator — basements (källare): bigger buildings come with one (in Sweden most do), others can dig one.
// The basement has room for a few shared rooms, by the building's width: laundry, bike room, storage units,
// sauna, gym, party room and workshop. The laundry and bike room move down here when there is a basement.
(function () {
  const L = LL;
  const has = (p, t) => p && p.traits.includes(t);
  // building types that come with a basement; in Sweden these too
  const WITH = ['fixer', 'block', 'victorian', 'seniors', 'loft', 'walkup', 'courtyard', 'tower'];
  const SWE = ['town', 'student', 'villa', 'small'];
  // rent: market rent bump in %. upkeep: added to the utilities bill each month.
  L.BASE_UP = {
    laundry: { name: 'Laundry room', icon: 'washer', days: 14, bup: true },
    bikes: { name: 'Bike room', icon: 'key', days: 7, bup: true },
    storage: { name: 'Storage units', icon: 'box', cost: 6000, days: 14, rent: 3 },
    sauna: { name: 'Sauna', icon: 'drip', cost: 9000, days: 21, rent: 2, upkeep: 40 },
    gym: { name: 'Gym', icon: 'dumbbell', cost: 7000, days: 14, rent: 2, upkeep: 15 },
    party: { name: 'Party room', icon: 'party', cost: 6000, days: 14, rent: 1 },
    workshop: { name: 'Workshop', icon: 'wrench', cost: 5000, days: 10, rent: 1 }
  };
  L.BASE_KEYS = Object.keys(L.BASE_UP);
  L.DIG_DAYS = 90;
  const B = S => S.building;
  const comes = S => WITH.includes(B(S).type) || (S.country === 'sweden' && SWE.includes(B(S).type));
  // how many rooms fit: by the building's width
  L.baseSlots = S => { const g = L.geom(S); const w = g.maxL + g.maxR - (g.stair === 'inside' ? L.GEO.STAIR : 0); return Math.max(2, Math.min(6, Math.round(w / 80))); };
  // slots left and right of the stairwell: a room can't span across the stairs
  L.baseSegs = S => { const n = L.baseSlots(S); const g = L.geom(S); if (g.stair !== 'inside') return [n]; const st = L.GEO.STAIR; const a = Math.max(1, g.maxL - st / 2), b = Math.max(1, g.maxR - st / 2); const m = Math.max(1, Math.min(n - 1, Math.round(n * a / (a + b)))); return [m, n - m]; };
  const segOf = (S, s) => { const sg = L.baseSegs(S); let a = 0; for (const m of sg) { if (s < a + m) return [a, a + m]; a += m; } return [0, 0]; };
  L.BASE_MAXN = 3;
  L.baseMult = n => 1 + .5 * ((n || 1) - 1);
  L.baseSize = (S, k) => { const bs = L.baseOf(S); return bs && bs.at && bs.at[k] ? bs.at[k].n : 1; };
  // quality levels: Basic, Good, Deluxe. Each level makes the room's effect stronger and changes its look.
  L.BASE_LV = ['Basic', 'Good', 'Deluxe'];
  L.baseLv = (S, k) => { const bs = L.baseOf(S); const a = bs && bs.at && bs.at[k]; return a && a.lv ? Math.max(1, Math.min(3, a.lv | 0)) : 1; };
  L.baseLvMult = lv => [1, 1.5, 2][(lv || 1) - 1] || 1;
  L.basePow = (S, k) => L.baseMult(L.baseSize(S, k)) * L.baseLvMult(L.baseLv(S, k));
  // what sits in each slot: built rooms and rooms being built
  L.baseMap = function (S) {
    const bs = L.baseOf(S); if (!bs) return []; const m = new Array(L.baseSlots(S)).fill(null);
    bs.rooms.forEach(k => { const a = bs.at[k]; if (a) for (let j = 0; j < a.n; j++) if (a.s + j < m.length) m[a.s + j] = { k, s: a.s, n: a.n }; });
    L.works(S).filter(w => w.bas).forEach(w => { if (w.s == null) { w.s = m.findIndex(x => !x); w.n = 1; if (w.s < 0) return; } for (let j = 0; j < w.n; j++) if (w.s + j < m.length) m[w.s + j] = { k: w.k, s: w.s, n: w.n, work: w }; });
    return m;
  };
  // how wide a room can be when it starts at slot s
  L.baseFit = function (S, s) { const m = L.baseMap(S); if (s < 0 || s >= m.length || m[s]) return 0; const [, e] = segOf(S, s); let n = 0; while (n < L.BASE_MAXN && s + n < e && !m[s + n]) n++; return n; };
  const freeSlot = S => { const m = L.baseMap(S); return m.findIndex(x => !x); };
  // the basement, set up the first time it's needed; null when the building has none
  L.baseOf = function (S) {
    if (!S || S.preview || !B(S)) return null; const b = B(S);
    if (!b.baseInit) { b.baseInit = 1; if (comes(S) && !b.base) b.base = { rooms: [] }; }
    const bs = b.base; if (!bs) return null;
    if (!bs.at) { bs.at = {}; bs.rooms.forEach((k, j) => { bs.at[k] = { s: j, n: 1 }; }); }
    if (bs._mig) return bs; const n0 = L.baseSlots(S);
    const okA = a => a && Number.isInteger(a.s) && Number.isInteger(a.n) && a.s >= 0 && a.n >= 1 && a.s + a.n <= n0;
    if (!bs.rooms.some(k => !okA(bs.at[k])) && !['laundry', 'bikes'].some(k => (b.up || {})[k] && !bs.rooms.includes(k))) return bs;
    bs._mig = 1;
    try {
      // older saves and odd shapes: rooms without a spot get the first free slot
      const n = L.baseSlots(S); bs.rooms = bs.rooms.filter(k => { const a = bs.at[k]; if (okA(a)) return true; delete bs.at[k]; const f = L.baseMap(S).findIndex(x => !x); if (f < 0) return false; bs.at[k] = { s: f, n: 1 }; return true; });
      // a laundry or bike room built in the yard before moves down when there's room
      ['laundry', 'bikes'].forEach(k => { if ((b.up || {})[k] && !bs.rooms.includes(k)) { const f = L.baseMap(S).findIndex(x => !x); if (f >= 0) { bs.rooms.push(k); bs.at[k] = { s: f, n: 1 }; } } });
    } finally { delete bs._mig; }
    return bs;
  };
  L.baseHas = (S, k) => { const bs = L.baseOf(S); return !!bs && bs.rooms.includes(k); };
  const scale = S => Math.max(1, B(S).units.length / 6);
  L.baseCost = (S, k, n) => { const d = L.BASE_UP[k]; const c = d.bup ? L.buildCost(S, k) : Math.round(d.cost * scale(S) / 100) * 100; return Math.round(c * (n || 1) * (n > 1 ? .9 : 1) / 100) * 100; };
  L.baseDays = (k, n) => Math.round(L.BASE_UP[k].days * L.baseMult(n));
  L.digCost = S => Math.round((30000 + 9000 * L.baseSlots(S)) / 1000) * 1000;
  const baseWork = S => L.works(S).find(w => w.bas || w.k === 'dig');
  L.digState = function (S) {
    if (L.baseOf(S)) return { na: true };
    if (baseWork(S)) return { busy: true, why: 'Digging' };
    const c = L.digCost(S); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c, days: L.DIG_DAYS };
  };
  L.baseUpState = function (S, k, s, n) {
    const bs = L.baseOf(S); if (!bs) return { na: true }; n = n || 1;
    if (bs.rooms.includes(k) || (L.BASE_UP[k].bup && (B(S).up || {})[k])) return { done: true };
    const w = baseWork(S); if (w) return { busy: true, why: w.k === k ? 'Being built' : 'Builders busy downstairs' };
    if (s == null) { if (freeSlot(S) < 0) return { locked: true, why: 'Basement full' }; }
    else if (L.baseFit(S, s) < n) return { locked: true, why: 'No room there' };
    const c = L.baseCost(S, k, n); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c, days: L.baseDays(k, n) };
  };
  const pay = (S, c) => { S.cash -= c; S.ledger.other += c; S.stats.upgrades = (S.stats.upgrades || 0) + 1; };
  L.baseLvCost = (S, k) => Math.round(L.baseCost(S, k, L.baseSize(S, k)) * (L.baseLv(S, k) === 1 ? .7 : 1.1) / 100) * 100;
  L.baseLvDays = (S, k) => Math.round(L.baseDays(k, L.baseSize(S, k)) * .8);
  L.baseLvState = function (S, k) {
    const bs = L.baseOf(S); if (!bs || !bs.rooms.includes(k)) return { na: true };
    if (L.baseLv(S, k) >= 3) return { done: true };
    const w = baseWork(S); if (w) return { busy: true, why: w.k === k ? 'Being built' : 'Builders busy downstairs' };
    const c = L.baseLvCost(S, k); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c, days: L.baseLvDays(S, k) };
  };
  L.startBaseLv = function (S, k) { const st = L.baseLvState(S, k); if (!st.ok) return st.why || 'Not possible'; const a = L.baseOf(S).at[k]; pay(S, st.cost); L.works(S).push({ k, bas: true, lvUp: true, s: a.s, n: a.n, start: S.day, until: S.day + st.days, cost: st.cost }); return null; };
  L.startDig = function (S) { const st = L.digState(S); if (!st.ok) return st.why || 'Not possible'; pay(S, st.cost); L.works(S).push({ k: 'dig', start: S.day, until: S.day + L.DIG_DAYS, cost: st.cost }); return null; };
  L.startBaseUp = function (S, k, s, n) { n = n || 1; if (s == null) s = freeSlot(S); const st = L.baseUpState(S, k, s, n); if (!st.ok) return st.why || 'Not possible'; pay(S, st.cost); L.works(S).push({ k, bas: true, s, n, start: S.day, until: S.day + st.days, cost: st.cost }); return null; };
  // basement work doesn't block other building projects
  L.buildWork = S => L.works(S).find(w => w.u == null && !w.out && !w.bas && w.k !== 'dig');
  // with a basement, the laundry and bike room are built down there
  const oldBUS = L.buildUpState;
  L.buildUpState = function (S, k) { if ((k === 'laundry' || k === 'bikes') && L.baseOf(S) && (!(B(S).up || {})[k] || L.baseHas(S, k))) return { na: true }; return oldBUS.apply(this, arguments); };
  L.finishBase = function (S, w) {
    const b = B(S);
    if (w.k === 'dig') { b.base = { rooms: [] }; b.baseInit = 1; L.baseOf(S); L.mail(S, { cat: 'building', from: 'Builders', subject: 'Basement finished', body: `The basement is dug and dry, with room for ${L.baseSlots(S)} shared rooms.` }); (S.toasts = S.toasts || []).push('Basement finished'); return; }
    const bs = L.baseOf(S); if (!bs) return;
    if (w.lvUp) { const a = bs.at[w.k]; if (!a || !bs.rooms.includes(w.k)) return; a.lv = Math.min(3, (a.lv || 1) + 1); a.lvPaid = (a.lvPaid || 0) + (w.cost || 0);
      L.tenantsList(S).forEach(p => { p.landMood = (p.landMood || 0) + 1; L.react(S, p.id, 1); });
      const nm = `${L.BASE_UP[w.k].name} · ${L.BASE_LV[a.lv - 1]}`; L.mail(S, { cat: 'building', from: 'Builders', subject: `${nm} done`, body: `The ${L.BASE_UP[w.k].name.toLowerCase()} in the basement is now ${L.BASE_LV[a.lv - 1].toLowerCase()}.` });
      (S.toasts = S.toasts || []).push(nm); if (L.refreshRents) L.refreshRents(S); return; }
    if (!bs.rooms.includes(w.k)) { const mp = L.baseMap(S), n = w.n || 1; let s0 = w.s; const okAt = s0 != null && s0 + n <= mp.length && mp.slice(s0, s0 + n).every(x => !x || x.work === w); if (!okAt) s0 = mp.findIndex(x => !x || x.work === w); if (s0 < 0) return; bs.at[w.k] = { s: s0, n: okAt ? n : 1 }; bs.rooms.push(w.k); }
    if (L.BASE_UP[w.k].bup) (b.up = b.up || {})[w.k] = 1;
    L.tenantsList(S).forEach(p => { p.landMood = (p.landMood || 0) + 2; L.react(S, p.id, 1); });
    L.mail(S, { cat: 'building', from: 'Builders', subject: `${L.BASE_UP[w.k].name} done`, body: `The ${L.BASE_UP[w.k].name.toLowerCase()} in the basement is ready.` });
    (S.toasts = S.toasts || []).push(`${L.BASE_UP[w.k].name} finished`);
    if (L.refreshRents) L.refreshRents(S);
  };

  // ---------- effects ----------
  const oldUR = L.upRent;
  L.upRent = function (S, i) { let pct = oldUR(S, i); const bs = L.baseOf(S); if (bs) bs.rooms.forEach(k => { const d = L.BASE_UP[k]; const n = L.baseSize(S, k); const lv = L.baseLv(S, k); if (d && d.rent) pct += d.rent * L.baseMult(n) * L.baseLvMult(lv); else if (d && d.bup) pct += n - 1 + (lv - 1); }); return pct; };
  const oldHP = L.happyParts;
  L.happyParts = function (S, ui) {
    const pr = oldHP(S, ui); if (!pr) return pr; const bs = L.baseOf(S); if (!bs || !bs.rooms.length) return pr;
    const p = L._hp || L.tenantOf(S, S.building.units[ui]); if (!p) return pr; const R = k => bs.rooms.includes(k) ? L.basePow(S, k) : 0;
    let x = 0;
    if (R('storage')) x += R('storage') * (1 + (has(p, 'messy') || has(p, 'homebody') ? 2 : 0));
    if (R('sauna')) x += R('sauna') * (1 + (S.country === 'sweden' ? 1 : 0) + (has(p, 'quiet') || has(p, 'early_bird') || has(p, 'homebody') ? 2 : 0));
    if (R('gym')) x += R('gym') * (p.age < 40 ? 3 : 1);
    if (R('party')) x += R('party') * (has(p, 'party') || has(p, 'social') || has(p, 'loud_music') ? 3 : has(p, 'quiet') ? 1 : 0);
    if (R('workshop')) x += R('workshop') * (has(p, 'handy') ? 4 : has(p, 'neat') ? 1 : 0);
    ['laundry', 'bikes'].forEach(k => { if (R(k) > 1) x += (R(k) - 1) * 2; });
    pr.extra = (pr.extra || 0) + Math.min(16, Math.round(x)); return pr;
  };
  const oldRC = L.runningCosts;
  L.runningCosts = function (S) { const rc = oldRC(S); const bs = L.baseOf(S); if (bs) bs.rooms.forEach(k => { const d = L.BASE_UP[k]; if (d && d.upkeep) rc.utilities += Math.round(d.upkeep * L.baseSize(S, k) * (1 + .5 * (L.baseLv(S, k) - 1))); }); return rc; };
  const oldBV = L.buildingValue;
  L.buildingValue = S => { let v = oldBV(S); const b = B(S); if (b.base && b.dug) v += Math.round(b.dug * .6 / 1000) * 1000; if (b.base) b.base.rooms.forEach(k => { const d = L.BASE_UP[k]; if (d && !d.bup) v += Math.round(L.baseCost(S, k, L.baseSize(S, k)) * .7 / 1000) * 1000; const a = b.base.at && b.base.at[k]; if (a && a.lvPaid) v += Math.round(a.lvPaid * .6 / 1000) * 1000; }); return v; };
  const oldFB = L.finishBase; L.finishBase = function (S, w) { if (w.k === 'dig') B(S).dug = w.cost; return oldFB(S, w); };

  // ---------- perks: each room does its own thing, stronger at higher levels ----------
  // laundry: fewer mess fights · bikes: commuters stay · storage: tenants stay · sauna: neighbours bond
  // gym: active tenants get fitter and happier · party room: fewer noise complaints upstairs · workshop: handy tenants fix small breaks
  const PERK = { laundry: ['sparkle', 'Less mess'], bikes: ['key', 'Commuters stay'], storage: ['home', 'Tenants stay'], sauna: ['people', 'Neighbours bond'], gym: ['heart', 'Fit and happy'], party: ['vol', 'Quieter homes'], workshop: ['wrench', 'Free fixes'] };
  L.BASE_KEYS.forEach(k => { L.BASE_UP[k].perk = PERK[k]; });
  const lvOf = (S, k) => L.baseHas(S, k) ? L.baseLv(S, k) : 0;
  L.baseRoomLv = lvOf;
  const commuter = p => p && !['unemployed', 'retiree', 'rhandyman', 'it', 'bizowner'].includes(p.job);
  const active = p => p && (p.age < 45 || (p.fit || 0) > 0);
  // laundry: mess events (trash, smells, pests, chore fights) happen less
  const MESS = ['trash', 'smell', 'pests', 'chore_war'];
  const oldSO = L.storyOpts;
  if (oldSO) L.storyOpts = function (S, p, opts) {
    oldSO.apply(this, arguments); const lv = lvOf(S, 'laundry');
    if (lv) for (let i = opts.length - 1; i >= 0; i--) if (MESS.includes(opts[i]) && Math.random() < .25 + .2 * lv) opts.splice(i, 1);
  };
  // party room: parties happen downstairs, so fewer noise complaints
  const oldRF = L.ruleFactor;
  if (oldRF) L.ruleFactor = function (S, what, p) { const f = oldRF.apply(this, arguments); const lv = what === 'noise' ? lvOf(S, 'party') : 0; return lv ? f * (1 - .2 * lv) : f; };
  // storage: tenants with their things stored downstairs are slower to give up and easier to keep
  const oldRS = L.renewStart;
  if (oldRS) L.renewStart = function (S, p) { const st = oldRS.apply(this, arguments); const lv = lvOf(S, 'storage') + (commuter(p) ? lvOf(S, 'bikes') : 0); if (st && lv && !st._bs) { st._bs = 1; st.mood = Math.min(100, st.mood + 3 * lv); } return st; };
  const oldTk = L.tick;
  L.tick = function (S) {
    const bs = !S.preview && B(S) && B(S).base; if (!bs || !bs.rooms || !bs.rooms.length) return oldTk.apply(this, arguments);
    const ts = L.tenantsList(S); const st = lvOf(S, 'storage'), bk = lvOf(S, 'bikes');
    // storage and bikes: unhappy days pile up slower, so fewer tenants give up and leave
    ts.forEach(p => { const lv = st + (commuter(p) ? bk : 0); if (lv && p.lowDays > 0 && Math.random() < .15 * lv) p.lowDays--; });
    const r = oldTk.apply(this, arguments); if (S.over) return r;
    // sauna: once a week, two tenants get to know each other a little better
    const sa = lvOf(S, 'sauna'); if (sa && S.day % 7 === 0 && ts.length >= 2) { const a = ts[Math.floor(Math.random() * ts.length)], o = ts.filter(q => q !== a); const b = o[Math.floor(Math.random() * o.length)]; if (a && b) L.addRel(S, a, b, sa); }
    // gym: active tenants get fitter month by month (a mood bonus that grows to 2 per level)
    const gy = lvOf(S, 'gym'); if (gy && S.day % 30 === 0) ts.forEach(p => { if (active(p)) p.fit = Math.min(2 * gy, (p.fit || 0) + 1); });
    // workshop: a handy tenant who likes you fixes a fresh small break for free
    const ws = lvOf(S, 'workshop');
    if (ws) { const hs = ts.filter(q => q.traits.includes('handy') && q.happy >= 50);
      if (hs.length) B(S).units.forEach((u, i) => u.problems.forEach(pr => { if (pr.fix || pr.day !== S.day || pr.wsTry || !['wood', 'appliance', 'balcony'].includes(pr.type)) return; pr.wsTry = 1; if (Math.random() > .25 + .2 * ws) return;
        const h = hs[Math.floor(Math.random() * hs.length)]; pr.fix = { until: S.day + 1, how: 'tenant' }; S.stats.freeFix = (S.stats.freeFix || 0) + 1; h.landMood = (h.landMood || 0) + 1; L.reveal(S, h, 'handy', 'fixed things in the workshop');
        S.events = (S.events || []).filter(e => !(e.kind === 'problem' && e.data && e.data.u === i && e.data.type === pr.type));
        L.mail(S, { cat: 'building', from: h.first, subject: 'Fixed it!', body: `${h.first} fixed the ${L.PROBLEMS[pr.type].name.toLowerCase()} in apartment ${i + 1} with tools from the workshop. No charge.` }); })); }
    return r;
  };
  // gym fitness shows in mood
  const oldHP2 = L.happyParts;
  L.happyParts = function (S, ui) { const pr = oldHP2.apply(this, arguments); if (!pr) return pr; const p = L._hp || L.tenantOf(S, S.building.units[ui]); if (p && p.fit && lvOf(S, 'gym')) pr.extra = (pr.extra || 0) + Math.min(6, p.fit); return pr; };

  // ---------- room events: good ones get likelier with level, bad ones rarer; Deluxe rooms have their own ----------
  const K = L.storyKit; if (!K) return; const { C, all, has: hasT, pick, ts: tl, sens } = K; const R = Math.random;
  const good = (S, k) => { const lv = lvOf(S, k); return lv && R() < [.35, .6, .9][lv - 1]; };
  const bad = (S, k) => { const lv = lvOf(S, k); return lv && R() < [.8, .45, .2][lv - 1]; };
  const lux = (S, k) => lvOf(S, k) === 3;
  const other = (S, p) => { const o = tl(S).filter(q => q !== p); return o.length ? { o: pick(o).id } : null; };
  const bond = (S, list, v) => list.forEach((a, i) => list.slice(i + 1).forEach(b => L.addRel(S, a, b, v)));
  const earn = (S, v) => { S.cash += v; S.ledger.rent += v; };
  L.addStories({
    // laundry
    laundry_queue: { cd: 240, when: (S, p) => tl(S).length >= 2 && bad(S, 'laundry'), data: other, t: 'Laundry room standoff', x: (S, p, d) => `${p.first} left wet laundry in the machine all day. ${K.P(S, d.o).first} had to pile it on the table and is furious.`,
      c: (S, d, p) => { const o = K.P(S, d.o); return [C('Put up a booking board', all(S, 1), () => { bond(S, [p, o], 2); return 'Laundry times on a board. Fewer fights.'; }, { cost: 40 }), C(`Talk to ${p.first}`, [[p, -2], [o, 3]], () => `${p.first} promises to set a timer.`), C('Stay out of it', [[o, -3]], () => { L.addRel(S, p, o, -6); return 'They avoid each other in the laundry room.'; }, { risk: true })]; } },
    laundry_socks: { cd: 300, when: (S, p) => good(S, 'laundry'), t: 'The lost sock board', x: (S, p) => `${p.first} started a lost-and-found board for single socks in the laundry room. It has become the building's favourite joke.`,
      c: (S, d, p) => [C('Add a prize for most socks', all(S, 2), () => { bond(S, tl(S), 1); return 'A tiny trophy and a lot of laughs.'; }, { cost: 20 }), C('Love it', [[p, 3]], () => `${p.first} is quietly proud.`)] },
    laundry_lounge: { cd: 400, when: (S, p) => lux(S, 'laundry') && R() < .5, t: 'Laundry lounge', x: (S, p) => `People have started staying in the deluxe laundry room while their washing runs. ${p.first} asks if there could be a coffee machine.`,
      c: (S, d, p) => [C('Add a coffee machine', all(S, 3), () => { bond(S, tl(S), 3); return 'Laundry day is now coffee day.'; }, { cost: 150 }), C('Keep it simple', [[p, -1]], () => 'Folding, no coffee.')] },
    // bikes
    bike_stolen: { cd: 300, when: (S, p) => commuter(p) && bad(S, 'bikes'), t: 'Bike stolen', x: (S, p) => `${p.first}'s bike was stolen from the bike room overnight. They need it to get to work.`,
      c: (S, d, p) => [C('Fit a better lock system', all(S, 2).concat([[p, 2]]), () => 'New locks and a camera sign. Everyone feels safer.', { cost: 250 }), C('Help pay for a new bike', [[p, 5]], () => `${p.first} rides to work again.`, { cost: 120 }), C('Bad luck, sorry', [[p, -4]], () => `${p.first} takes the bus, grumbling.`)] },
    bike_fixday: { cd: 300, when: (S, p) => (hasT(p, 'handy') || hasT(p, 'social')) && good(S, 'bikes'), t: 'Bike fix day', x: (S, p) => `${p.first} offers to hold a bike fix day in the bike room on Saturday: tyres, brakes and chains for everyone.`,
      c: (S, d, p) => [C('Buy the spare parts', [[p, 3]].concat(all(S, 2, q => q !== p)), () => { bond(S, tl(S), 2); return 'Squeaky brakes no more. Lots of chatting by the pump.'; }, { cost: 60 }), C('Go ahead', [[p, 2]].concat(all(S, 1, q => q !== p)), () => 'A small but cheerful crowd.')] },
    bike_charge: { cd: 400, when: (S, p) => commuter(p) && lux(S, 'bikes') && R() < .5, t: 'E-bike chargers?', x: (S, p) => `${p.first} and a few others have e-bikes and ask for chargers in the bike room.`,
      c: (S, d, p) => [C('Install chargers', all(S, 2, commuter), () => { B(S).ebike = 1; return 'Charging points by the racks. Commuters are thrilled.'; }, { cost: 400, rep: 1 }), C('Not right now', [[p, -2]], () => 'They charge at home.')] },
    // storage
    storage_breakin: { cd: 360, when: (S, p) => bad(S, 'storage'), t: 'Storage break-in', x: (S, p) => `Someone broke into the storage units. ${p.first}'s unit was opened and some things are missing.`,
      c: (S, d, p) => [C('Fit a steel door', all(S, 2), () => 'A heavy new door. Nobody is getting in now.', { cost: 300 }), C(`Pay ${p.first} for the loss`, [[p, 5]], () => `${p.first} is grateful.`, { cost: 150 }), C('Tell them to get insurance', [[p, -4]], () => `${p.first} checks their home insurance, annoyed.`, { risk: true })] },
    storage_treasure: { cd: 400, when: (S, p) => good(S, 'storage'), t: 'Something in the storage', x: (S, p) => `${p.first} found an old crate behind the storage units: vintage posters and a gramophone, left decades ago.`,
      c: (S, d, p) => { const v = 200 + Math.round(R() * 6) * 100; return [C('Sell it', [[p, 1]], () => { earn(S, v); return `A collector pays ${L.fmt(S, v)}.`; }, { gain: v }), C(`Let ${p.first} keep it`, [[p, 6]], () => `${p.first} is over the moon.`), C('Display it in the stairwell', all(S, 2), () => 'The building has a little museum now.', { rep: 1 })]; } },
    storage_swap: { cd: 400, when: (S, p) => lux(S, 'storage') && tl(S).length >= 3 && R() < .5, t: 'Swap day', x: (S, p) => `${p.first} wants to hold a swap day in the storage area: bring what you don't need, take what you like.`,
      c: (S, d, p) => [C('Great idea', [[p, 3]].concat(all(S, 2, q => q !== p)), () => { bond(S, tl(S), 2); return 'Everyone leaves with something. The storage is tidier too.'; }), C('Too much hassle', [[p, -2]], () => 'The junk stays put.')] },
    // sauna
    sauna_heater: { cd: 300, when: (S, p) => bad(S, 'sauna'), t: 'Sauna heater broke', x: (S, p) => `${p.first} reports that the sauna heater won't turn on. The regulars are disappointed.`,
      c: (S, d, p) => [C('Repair it now', all(S, 1), () => 'Warm again by Friday.', { cost: 180 }), C('Wait for the next service', all(S, q => hasT(q, 'quiet') || hasT(q, 'homebody') ? -3 : -1), () => 'A cold sauna for a few weeks.')] },
    sauna_evening: { cd: 240, when: (S, p) => tl(S).length >= 3 && lvOf(S, 'sauna') && (hasT(p, 'social') || good(S, 'sauna')), t: 'Sauna evening', x: (S, p) => `${p.first} suggests a shared sauna evening for the building, with juice and a cold shower after.`,
      c: (S, d, p) => [C('Bring snacks', [[p, 3]].concat(all(S, 2, q => q !== p)), () => { bond(S, tl(S), 4); return 'Red faces and new friendships.'; }, { cost: 40 }), C('Let them organise it', [[p, 2]], () => { bond(S, tl(S), 2); return 'A cosy evening downstairs.'; })] },
    sauna_club: { cd: 400, when: (S, p) => lux(S, 'sauna') && R() < .5, t: 'The sauna club', x: (S, p) => `The deluxe sauna has a fan club. ${p.first} wants to make it a weekly thing and invite friends from the street.`,
      c: (S, d, p) => [C('Open it to the street', [[p, 4]].concat(all(S, q => sens(q) ? -2 : 1, q => q !== p)), () => 'The building is known for its sauna nights.', { rep: 2 }), C('Tenants only', all(S, 2), () => { bond(S, tl(S), 2); return 'A cosy weekly club for the building.'; })] },
    // gym
    gym_broken: { cd: 300, when: (S, p) => active(p) && bad(S, 'gym'), t: 'Treadmill broke', x: (S, p) => `${p.first} says the treadmill in the gym stopped mid-run and smells of burnt rubber.`,
      c: (S, d, p) => [C('Buy a new one', all(S, 1, active).concat([[p, 2]]), () => 'A shiny new treadmill.', { cost: 350 }), C('Repair it', [[p, 1]], () => 'It works again, a bit louder than before.', { cost: 120 }), C('Out of order sign', all(S, -2, active), () => 'The gym is a bit emptier.')] },
    gym_challenge: { cd: 300, when: (S, p) => active(p) && good(S, 'gym'), t: 'Fitness challenge', x: (S, p) => `${p.first} wants to run a month-long fitness challenge in the gym, with a chart on the wall.`,
      c: (S, d, p) => [C('Sponsor a prize', [[p, 3]].concat(all(S, 2, q => q !== p && active(q))), () => { tl(S).filter(active).forEach(q => { q.fit = Math.min(6, (q.fit || 0) + 1); }); bond(S, tl(S).filter(active), 2); return 'Everyone is a little fitter and very competitive.'; }, { cost: 50 }), C('Sure, go for it', [[p, 2]], () => { p.fit = Math.min(6, (p.fit || 0) + 1); return `${p.first} wins their own challenge.`; })] },
    gym_classes: { cd: 400, when: (S, p) => lux(S, 'gym') && (p.age < 45) && R() < .5, t: 'Classes in the gym', x: (S, p) => `${p.first} wants to teach morning classes in the deluxe gym and charge outsiders a small fee.`,
      c: (S, d, p) => [C('Share the fees', [[p, 3]], () => { earn(S, 200); return `Classes fill up. You get ${L.fmt(S, 200)}.`; }, { gain: 200 }), C('Free for tenants only', [[p, 1]].concat(all(S, 2, q => q !== p)), () => { tl(S).forEach(q => { q.fit = Math.min(6, (q.fit || 0) + 1); }); return 'Early yoga, building style.'; }), C('No strangers in the building', [[p, -3]], () => 'The gym stays quiet.')] },
    // party room
    party_mess: { cd: 280, when: (S, p) => (hasT(p, 'party') || hasT(p, 'messy') || hasT(p, 'social')) && bad(S, 'party'), t: 'Party room left messy', x: (S, p) => `After ${p.first}'s party, the party room is full of bottles, confetti and a sticky floor.`,
      c: (S, d, p) => [C('Pay for a cleaner', all(S, 1, q => q !== p), () => 'Spotless again.', { cost: 80 }), C(`Make ${p.first} clean it`, [[p, -3]].concat(all(S, 1, q => q !== p)), () => `${p.first} mops, grumbling.`), C('Start a deposit rule', [[p, -1]], () => { B(S).partyDep = 1; return 'Bookings now need a deposit. Cleaner parties ahead.'; })] },
    party_night: { cd: 260, when: (S, p) => tl(S).length >= 3 && good(S, 'party'), t: 'Building party', x: (S, p) => `${p.first} wants to throw a party for the whole building in the party room.`,
      c: (S, d, p) => [C('Chip in for food', [[p, 3]].concat(all(S, q => sens(q) ? 0 : 2, q => q !== p)), () => { bond(S, tl(S), 3); return 'Dancing downstairs, quiet upstairs. Perfect.'; }, { cost: 80 }), C('Have fun', [[p, 2]], () => { bond(S, tl(S), 1); return 'A good night in the basement.'; })] },
    party_rent: { cd: 400, when: (S, p) => lux(S, 'party') && R() < .5, t: 'A wedding party?', x: (S, p) => `${p.first}'s cousin is getting married and wants to rent the deluxe party room for the reception.`,
      c: (S, d, p) => [C('Rent it out', [[p, 3]].concat(all(S, -1, q => sens(q) && q !== p)), () => { earn(S, 350); return `A lovely wedding. You earn ${L.fmt(S, 350)}.`; }, { gain: 350 }), C('Free, as a gift', [[p, 7]], () => `${p.first}'s family will never forget it.`, { rep: 1 }), C('Tenants only', [[p, -2]], () => 'They find another place.')] },
    // workshop
    workshop_noise: { cd: 280, when: (S, p) => tl(S).length >= 2 && bad(S, 'workshop'), t: 'Drilling at night', x: (S, p) => `Someone has been sawing and drilling in the workshop late at night. ${p.first} can't sleep.`,
      c: (S, d, p) => [C('Workshop hours 8–20', [[p, 3]].concat(all(S, q => hasT(q, 'handy') ? -1 : 0, q => q !== p)), () => 'A sign on the door. Quiet nights again.'), C('Soundproof the door', all(S, 1), () => 'A heavy padded door. Problem solved.', { cost: 200 }), C('Ignore it', [[p, -3]], () => 'The drilling goes on.')] },
    workshop_bench: { cd: 300, when: (S, p) => (hasT(p, 'handy') || K.job(p, 'carpenter') || K.job(p, 'apprentice')) && good(S, 'workshop'), t: 'Made in the workshop', x: (S, p) => `${p.first} built a set of benches and planters in the workshop and wants to put them in the yard.`,
      c: (S, d, p) => [C('Pay for the wood', [[p, 4]].concat(all(S, 2, q => q !== p)), () => { L.reveal(S, p, 'handy', 'built benches'); return 'The yard looks lovely. People sit outside more.'; }, { cost: 70 }), C('Lovely, thank you', [[p, 2]].concat(all(S, 1, q => q !== p)), () => 'New benches in the yard.')] },
    workshop_course: { cd: 400, when: (S, p) => lux(S, 'workshop') && R() < .5, t: 'Repair course', x: (S, p) => `${p.first} wants to teach a weekend repair course in the deluxe workshop for anyone in the building.`,
      c: (S, d, p) => [C('Pay for materials', [[p, 3]].concat(all(S, 2, q => q !== p)), () => { B(S).units.forEach(u => { u.cond = Math.min(100, u.cond + 2); }); bond(S, tl(S), 2); return 'Squeaky doors and loose handles fixed all over the building.'; }, { cost: 100 }), C('Maybe later', [[p, -1]], () => 'The tools wait.')] }
  });
})();
