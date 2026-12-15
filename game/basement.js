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
})();
