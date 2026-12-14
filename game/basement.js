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
  // the basement, set up the first time it's needed; null when the building has none
  L.baseOf = function (S) {
    if (!S || S.preview || !B(S)) return null; const b = B(S);
    if (!b.baseInit) { b.baseInit = 1; if (comes(S) && !b.base) b.base = { rooms: [] }; }
    const bs = b.base; if (!bs) return null;
    // a laundry or bike room built in the yard before moves down when there's room
    ['laundry', 'bikes'].forEach(k => { if ((b.up || {})[k] && !bs.rooms.includes(k) && bs.rooms.length < L.baseSlots(S)) bs.rooms.push(k); });
    return bs;
  };
  L.baseHas = (S, k) => { const bs = L.baseOf(S); return !!bs && bs.rooms.includes(k); };
  const scale = S => Math.max(1, B(S).units.length / 6);
  L.baseCost = (S, k) => { const d = L.BASE_UP[k]; if (d.bup) return L.buildCost(S, k); return Math.round(d.cost * scale(S) / 100) * 100; };
  L.digCost = S => Math.round((30000 + 9000 * L.baseSlots(S)) / 1000) * 1000;
  const baseWork = S => L.works(S).find(w => w.bas || w.k === 'dig');
  L.digState = function (S) {
    if (L.baseOf(S)) return { na: true };
    if (baseWork(S)) return { busy: true, why: 'Digging' };
    const c = L.digCost(S); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c, days: L.DIG_DAYS };
  };
  L.baseUpState = function (S, k) {
    const bs = L.baseOf(S); if (!bs) return { na: true };
    if (bs.rooms.includes(k) || (L.BASE_UP[k].bup && (B(S).up || {})[k])) return { done: true };
    const w = baseWork(S); if (w) return { busy: true, why: w.k === k ? 'Being built' : 'Builders busy downstairs' };
    if (bs.rooms.length >= L.baseSlots(S)) return { locked: true, why: 'Basement full' };
    const c = L.baseCost(S, k); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c };
  };
  const pay = (S, c) => { S.cash -= c; S.ledger.other += c; S.stats.upgrades = (S.stats.upgrades || 0) + 1; };
  L.startDig = function (S) { const st = L.digState(S); if (!st.ok) return st.why || 'Not possible'; pay(S, st.cost); L.works(S).push({ k: 'dig', start: S.day, until: S.day + L.DIG_DAYS, cost: st.cost }); return null; };
  L.startBaseUp = function (S, k) { const st = L.baseUpState(S, k); if (!st.ok) return st.why || 'Not possible'; pay(S, st.cost); L.works(S).push({ k, bas: true, start: S.day, until: S.day + L.BASE_UP[k].days, cost: st.cost }); return null; };
  // basement work doesn't block other building projects
  L.buildWork = S => L.works(S).find(w => w.u == null && !w.out && !w.bas && w.k !== 'dig');
  // with a basement, the laundry and bike room are built down there
  const oldBUS = L.buildUpState;
  L.buildUpState = function (S, k) { if ((k === 'laundry' || k === 'bikes') && L.baseOf(S) && (!(B(S).up || {})[k] || L.baseHas(S, k))) return { na: true }; return oldBUS.apply(this, arguments); };
  L.finishBase = function (S, w) {
    const b = B(S);
    if (w.k === 'dig') { b.base = { rooms: [] }; b.baseInit = 1; L.baseOf(S); L.mail(S, { cat: 'building', from: 'Builders', subject: 'Basement finished', body: `The basement is dug and dry, with room for ${L.baseSlots(S)} shared rooms.` }); (S.toasts = S.toasts || []).push('Basement finished'); return; }
    const bs = L.baseOf(S); if (!bs) return; if (!bs.rooms.includes(w.k)) bs.rooms.push(w.k);
    if (L.BASE_UP[w.k].bup) (b.up = b.up || {})[w.k] = 1;
    L.tenantsList(S).forEach(p => { p.landMood = (p.landMood || 0) + 2; L.react(S, p.id, 1); });
    L.mail(S, { cat: 'building', from: 'Builders', subject: `${L.BASE_UP[w.k].name} done`, body: `The ${L.BASE_UP[w.k].name.toLowerCase()} in the basement is ready.` });
    (S.toasts = S.toasts || []).push(`${L.BASE_UP[w.k].name} finished`);
    if (L.refreshRents) L.refreshRents(S);
  };

  // ---------- effects ----------
  const oldUR = L.upRent;
  L.upRent = function (S, i) { let pct = oldUR(S, i); const bs = L.baseOf(S); if (bs) bs.rooms.forEach(k => { const d = L.BASE_UP[k]; if (d && d.rent) pct += d.rent; }); return pct; };
  const oldHP = L.happyParts;
  L.happyParts = function (S, ui) {
    const pr = oldHP(S, ui); if (!pr) return pr; const bs = L.baseOf(S); if (!bs || !bs.rooms.length) return pr;
    const p = L._hp || L.tenantOf(S, S.building.units[ui]); if (!p) return pr; const R = k => bs.rooms.includes(k);
    let x = 0;
    if (R('storage')) x += 1 + (has(p, 'messy') || has(p, 'homebody') ? 2 : 0);
    if (R('sauna')) x += 1 + (S.country === 'sweden' ? 1 : 0) + (has(p, 'quiet') || has(p, 'early_bird') || has(p, 'homebody') ? 2 : 0);
    if (R('gym')) x += p.age < 40 ? 3 : 1;
    if (R('party')) x += has(p, 'party') || has(p, 'social') || has(p, 'loud_music') ? 3 : has(p, 'quiet') ? 1 : 0;
    if (R('workshop')) x += has(p, 'handy') ? 4 : has(p, 'neat') ? 1 : 0;
    pr.extra = (pr.extra || 0) + Math.min(8, x); return pr;
  };
  const oldRC = L.runningCosts;
  L.runningCosts = function (S) { const rc = oldRC(S); const bs = L.baseOf(S); if (bs) bs.rooms.forEach(k => { const d = L.BASE_UP[k]; if (d && d.upkeep) rc.utilities += d.upkeep; }); return rc; };
  const oldBV = L.buildingValue;
  L.buildingValue = S => { let v = oldBV(S); const b = B(S); if (b.base && b.dug) v += Math.round(b.dug * .6 / 1000) * 1000; if (b.base) b.base.rooms.forEach(k => { const d = L.BASE_UP[k]; if (d && !d.bup) v += Math.round(L.baseCost(S, k) * .7 / 1000) * 1000; }); return v; };
  const oldFB = L.finishBase; L.finishBase = function (S, w) { if (w.k === 'dig') B(S).dug = w.cost; return oldFB(S, w); };
})();
