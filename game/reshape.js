// Landlord Simulator — combine two empty neighbouring apartments into a bigger one, or split one into two smaller ones.
// Both are building work: paid up front, the apartments stay empty for a few weeks, neighbours hear it.
// When the work is done the apartment list is rebuilt and every stored apartment number is moved to match.
(function () {
  const L = LL;
  // rooms including the living room; a studio or a single room counts as one
  const RM = { room: 1, s: 1, b1: 2, b2: 3, b3: 4, b4: 5, loft: 2 };
  const BY = { 1: 's', 2: 'b1', 3: 'b2', 4: 'b3', 5: 'b4' };
  L.RESHAPE = {
    combine: { name: 'Combine', icon: 'merge', cost: 9000, days: 21, empty: true },
    split: { name: 'Split', icon: 'split', cost: 14000, days: 28, empty: true }
  };
  L.reRooms = sz => RM[sz] || 1;
  const B = S => S.building;
  const geomCell = (S, i) => L.geom(S).cells[i];
  const sizeMult = sz => ({ room: .8, s: 1, b1: 1.15, b2: 1.3, b3: 1.45, b4: 1.6, loft: 1.4 })[sz] || 1;

  // why an apartment can't be rebuilt right now (null = fine)
  function blocked(S, i) {
    const u = B(S).units[i]; if (!u) return 'Not possible';
    if (u.biz || u.bizConv) return 'Business space';
    if (L.unitWork(S, i)) return 'Work going on';
    if (u.tenant || S.livesIn === i) return 'Needs it empty';
    if (u.notice) return 'Cancel the advert first';
    if (u.cleanUntil > S.day) return 'Being cleaned';
    return null;
  }
  // the apartments right next door on the same floor, with no stairwell in between
  L.reNeighbours = function (S, i) {
    const g = L.geom(S); const c = g.cells[i]; if (!c) return [];
    return [i - 1, i + 1].filter(j => { const d = g.cells[j]; return d && d.f === c.f && (Math.abs(d.x + d.w - c.x) < 1 || Math.abs(c.x + c.w - d.x) < 1); });
  };
  L.combineSize = (S, a, b) => BY[RM[B(S).units[a].size] + RM[B(S).units[b].size]] || null;
  L.combineCost = (S, a, b) => Math.round(L.RESHAPE.combine.cost * sizeMult(L.combineSize(S, a, b)) / 100) * 100;
  L.combineState = function (S, a, b) {
    const why = blocked(S, a) || (blocked(S, b) && 'Apt ' + (b + 1) + ': ' + blocked(S, b).toLowerCase()); if (why) return { locked: true, why };
    const sz = L.combineSize(S, a, b); if (!sz) return { locked: true, why: 'Too big' };
    const cost = L.combineCost(S, a, b); if (S.cash < cost) return { locked: true, why: 'Not enough savings', cost, size: sz };
    return { ok: true, cost, size: sz };
  };
  // ways to split: [left, right], smaller first
  L.splitOptions = function (S, i) {
    const r = RM[B(S).units[i].size] || 1; const o = [];
    for (let k = 1; k <= Math.floor(r / 2); k++) o.push([BY[k], BY[r - k]]);
    return o;
  };
  L.splitCost = (S, i) => Math.round(L.RESHAPE.split.cost * sizeMult(B(S).units[i].size) / 100) * 100;
  L.splitState = function (S, i) {
    if (!L.splitOptions(S, i).length) return { na: true };
    const why = blocked(S, i); if (why) return { locked: true, why };
    const cost = L.splitCost(S, i); if (S.cash < cost) return { locked: true, why: 'Not enough savings', cost };
    return { ok: true, cost };
  };
  const pay = (S, c) => { S.cash -= c; S.ledger.other += c; S.stats.upgrades = (S.stats.upgrades || 0) + 1; };
  L.startCombine = function (S, a, b) {
    if (!L.reNeighbours(S, a).includes(b)) return 'Not next door';
    const st = L.combineState(S, a, b); if (!st.ok) return st.why || 'Not possible';
    const [x, y] = a < b ? [a, b] : [b, a]; pay(S, st.cost);
    L.works(S).push({ k: 'combine', u: x, u2: y, size: st.size, start: S.day, until: S.day + L.RESHAPE.combine.days, cost: st.cost }); return null;
  };
  L.startSplit = function (S, i, opt) {
    const st = L.splitState(S, i); if (!st.ok) return st.why || 'Not possible';
    const o = L.splitOptions(S, i)[opt || 0]; if (!o) return 'Not possible'; pay(S, st.cost);
    L.works(S).push({ k: 'split', u: i, sizes: o, start: S.day, until: S.day + L.RESHAPE.split.days, cost: st.cost }); return null;
  };
  // apartments being rebuilt count as busy, both halves of a combine included
  const oldUW = L.unitWork;
  L.unitWork = (S, i) => oldUW(S, i) || L.works(S).find(w => w.u2 === i);

  // ---------- moving every stored apartment number ----------
  // map(old index) -> new index; units = the new apartment list
  function renumber(S, map, units) {
    const m = v => (typeof v === 'number' && v >= 0 ? map(v) : v);
    B(S).units = units; units.forEach((u, k) => { u.i = k; });
    S.pool.forEach(p => { if (p.unit >= 0) p.unit = m(p.unit); });
    if (S.livesIn >= 0) S.livesIn = m(S.livesIn);
    L.works(S).forEach(w => { if (w.u != null) w.u = m(w.u); if (w.u2 != null) w.u2 = m(w.u2); });
    const dat = d => { if (!d || typeof d !== 'object') return; ['u', 'bu', 'ui', 'unit'].forEach(k => { if (typeof d[k] === 'number') d[k] = m(d[k]); }); };
    (S.events || []).forEach(e => dat(e.data)); (S.waiting || []).forEach(e => dat(e.data));
    (S.later || []).forEach(x => dat(x.data)); (S.rulLater || []).forEach(x => dat(x));
    (S.inbox || []).forEach(x => { if (typeof x.unit === 'number') x.unit = m(x.unit); });
    if (B(S).fx && typeof B(S).fx.cat === 'number') B(S).fx.cat = m(B(S).fx.cat);
    // balconies that came with the building are listed by number
    const base = B(S).balc || (L.BUILDINGS[B(S).type].balconies || []);
    B(S).balc = [...new Set(base.map(m).filter(v => v != null && v >= 0))];
  }
  const blank = (S, size, from) => {
    const rent = Math.round(L.SIZES[size].rent * from.k / 10) * 10;
    return { size, rent, baseRent: rent, setRent: rent, cond: Math.max(85, from.cond), tenant: null, notice: null, problems: [], cleanUntil: -1, up: Object.assign({}, from.up), co: [] };
  };
  // how a unit's rent compares to the plain size rent (area, building and luck)
  const rk = u => (u.baseRent || u.rent) / L.SIZES[u.size].rent;
  function rowsOf(S) { const b = B(S); return (b.rows || L.BUILDINGS[b.type].rows || [b.units.length]).slice(); }

  function finishCombine(S, w) {
    const us = B(S).units; const U = w.u, U2 = w.u2; const a = us[U], b = us[U2]; if (!a || !b) return;
    const f = geomCell(S, U).f; const rows = rowsOf(S);
    const up = Object.assign({}, b.up, a.up); delete up.balcony;
    const nu = blank(S, w.size, { k: (rk(a) + rk(b)) / 2, cond: Math.round((a.cond + b.cond) / 2), up });
    if ((a.up || {}).balcony || (b.up || {}).balcony) nu.up.balcony = 1;
    const units = us.slice(0, U).concat([nu], us.slice(U2 + 1));
    renumber(S, v => (v === U2 ? U : v > U2 ? v - 1 : v), units);
    rows[f] -= 1; B(S).rows = rows; done(S, `Apartments ${U + 1} and ${U2 + 1} are now one ${L.SIZES[w.size].name.toLowerCase()}`, U);
  }
  function finishSplit(S, w) {
    const us = B(S).units; const U = w.u; const a = us[U]; if (!a) return;
    const f = geomCell(S, U).f; const rows = rowsOf(S); const g = L.geom(S);
    const up = Object.assign({}, a.up); const bal = !!up.balcony; delete up.balcony;
    const from = { k: rk(a), cond: a.cond, up };
    const x = blank(S, w.sizes[0], from), y = blank(S, w.sizes[1], from);
    // a balcony stays on the half at the outer wall
    const left = g.cells[U].x + g.cells[U].w / 2 < 0; const outer = left ? 0 : 1;
    if (bal) (outer ? y : x).up.balcony = 1;
    const units = us.slice(0, U).concat([x, y], us.slice(U + 1));
    const inBase = (B(S).balc || L.BUILDINGS[B(S).type].balconies || []).includes(U);
    renumber(S, v => (v === U ? U + outer : v > U ? v + 1 : v), units);
    if (inBase && !B(S).balc.includes(U + outer)) B(S).balc.push(U + outer);
    rows[f] += 1; B(S).rows = rows; done(S, `Apartment ${U + 1} is now two: a ${L.SIZES[w.sizes[0]].name.toLowerCase()} and a ${L.SIZES[w.sizes[1]].name.toLowerCase()}`, U);
  }
  function done(S, text, i) {
    L.mail(S, { cat: 'building', from: 'Builders', subject: 'Rebuild finished', body: text + '. Set the rent and advertise when you are ready.' });
    (S.toasts = S.toasts || []).push('Rebuild finished'); if (L.refreshRents) L.refreshRents(S); S.reshaped = (S.reshaped || 0) + 1;
  }
  L.finishReshape = function (S, w) { if (w.k === 'combine') finishCombine(S, w); else finishSplit(S, w); };
  // the building's own balconies follow the renumbering
  const oldBL = L.balconyList;
  L.balconyList = S => { if (!B(S).balc) return oldBL(S); const base = B(S).balc; const extra = B(S).units.map((u, i) => (u.up && u.up.balcony ? i : -1)).filter(i => i >= 0 && !base.includes(i)); return base.concat(extra); };
  L.hasBalcony = (S, i) => L.balconyList(S).includes(i);
})();
