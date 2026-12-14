// Landlord Simulator — V2 step 3: apartment and building-wide upgrades
(function () {
  const L = LL; const R = Math.random;
  const has = (p, t) => p && p.traits.includes(t);
  const SENS = ['quiet', 'night_shift', 'early_bird', 'homebody', 'complainer'];
  const SIZE = { s: 1, b1: 1.3, b2: 1.6, b3: 1.9, b4: 2.2, room: .8, loft: 1.8 };

  // rent: market rent bump in % after the work is done. empty: the apartment must be empty during the work.
  L.UNIT_UP = {
    kitchen: { name: 'New kitchen', icon: 'box', cost: 4500, days: 10, empty: true, rent: 10, desc: 'Modern kitchen. Raises market rent 10%; good cooks love it.', likes: ['good_cook'] },
    bathroom: { name: 'New bathroom', icon: 'drip', cost: 5500, days: 12, empty: true, rent: 10, desc: 'Fresh tiles and pipes. Raises market rent 10% and halves plumbing breakdowns.', likes: ['neat'] },
    floors: { name: 'New floors', icon: 'home', cost: 2500, days: 5, empty: true, rent: 5, desc: 'Oak parquet. Raises market rent 5% and wears 25% slower.', likes: ['neat'] },
    dishwasher: { name: 'Dishwasher', icon: 'sparkle', cost: 600, days: 1, empty: false, rent: 3, desc: 'Quick install while the tenant lives there. Everyone likes one.', likes: ['good_cook', 'messy'] },
    balcony: { name: 'Balcony', icon: 'sun', cost: 8000, days: 21, empty: false, rent: 8, desc: 'Built from the outside — noisy for the whole floor. Raises market rent 8%.', likes: ['green', 'smoker'], edge: true }
  };
  L.BUILD_UP = {
    elevator: { name: 'Elevator', icon: 'plus', cost: 45000, days: 60, rent: 7, upkeep: 60, desc: 'Upper floors rent for 7% more. Older tenants and top floors love it.', min: 3 },
    laundry: { name: 'Laundry room', icon: 'drip', cost: 8000, days: 14, rent: 3, desc: 'Shared washers and dryers. Everyone is a little happier; fewer laundry fights.' },
    bikes: { name: 'Bike room', icon: 'key', cost: 3000, days: 7, rent: 1, desc: 'Locked bike storage. Students and young tenants like it.' },
    solar: { name: 'Solar panels', icon: 'sun', cost: 25000, days: 30, rent: 0, desc: 'Cuts the power bill by 40%. Green-thumb tenants are proud of it.' },
    secdoor: { name: 'Security door', icon: 'door', cost: 4000, days: 5, rent: 3, desc: 'Entry code and sturdy door. Watchful and older tenants feel safer.' }
  };
  // outdoor areas: limited by the size of the lot
  L.OUT_UP = {
    garden: { name: 'Garden', icon: 'leaf', cost: 4000, days: 14, rent: 2, desc: 'Lawn, hedges and flower beds. Everyone a little happier; green thumbs love it.' },
    bbqarea: { name: 'BBQ area', icon: 'party', cost: 2500, days: 7, rent: 1, desc: 'Table, benches and a grill. Neighbours get to know each other; quiet tenants mind the smoke.' },
    playground: { name: 'Playground', icon: 'star', cost: 5000, days: 14, rent: 2, desc: 'Swings and a slide. Younger tenants like it; quiet ones not so much.' },
    parking: { name: 'Parking', icon: 'key', cost: 6000, days: 10, rent: 4, desc: 'Marked spots for every apartment. No more parking fights; rent +4%.' }
  };
  L.LOT = { small: 1, fixer: 2, town: 2, block: 3, duplex: 1, villa: 2, student: 1, victorian: 2, seniors: 2, loft: 2, walkup: 1, courtyard: 3, tower: 3 };
  L.outSlots = S => L.LOT[S.building.type] || 2;
  L.outList = S => Object.keys(S.building.out || {});
  // extra floors: up to two, copying the top floor's apartments
  L.MAX_FLOORS = 2;
  L.addedFloors = S => S.building.addedFloors || 0;
  L.floorUnits = S => { const B = L.BUILDINGS[S.building.type]; const rows = B.rows || [B.mix.length]; const last = rows[rows.length - 1]; return B.mix.slice(B.mix.length - last); };
  L.floorCost = S => { const B = L.BUILDINGS[S.building.type]; return Math.round(L.floorUnits(S).length * B.price / B.mix.length * .5 / 1000) * 1000; };
  L.topTenants = S => { const g = L.geom(S); return L.tenantsList(S).filter(p => g.cells[p.unit].f === g.floors - 1); };
  const ups = u => u.up || (u.up = {});
  const bup = S => S.building.up || (S.building.up = {});
  L.works = S => S.building.works || (S.building.works = []);
  L.unitCost = (S, k, i) => Math.round(L.UNIT_UP[k].cost * SIZE[S.building.units[i].size] / 50) * 50;
  L.buildCost = (S, k) => Math.round(L.BUILD_UP[k].cost * (k === 'solar' || k === 'elevator' ? 1 : Math.max(1, S.building.units.length / 6)) / 100) * 100;
  L.unitWork = (S, i) => L.works(S).find(w => w.u === i);
  L.buildWork = S => L.works(S).find(w => w.u == null && !w.out);
  L.isEdge = (S, i) => { const g = L.geom(S); return g.fl.some(f => f.ids[0] === i || f.ids[f.ids.length - 1] === i); };
  L.balconyList = S => { const base = L.BUILDINGS[S.building.type].balconies || []; const extra = S.building.units.map((u, i) => (u.up && u.up.balcony ? i : -1)).filter(i => i >= 0 && !base.includes(i)); return base.concat(extra); };
  L.hasBalcony = (S, i) => L.balconyList(S).includes(i);
  L.unitUpState = function (S, k, i) {
    if (S.building.units[i] && S.building.units[i].size === 'room' && ['kitchen', 'bathroom', 'dishwasher'].includes(k)) return { locked: true, why: 'Rooms share the kitchen and bathroom' };
    const u = S.building.units[i]; const d = L.UNIT_UP[k];
    if (ups(u)[k]) return { done: true };
    if (k === 'balcony' && (L.hasBalcony(S, i) || !L.isEdge(S, i) || L.geom(S).stair === 'outside')) return { na: true };
    if (L.unitWork(S, i)) return { busy: true, why: 'Work already going on here' };
    if (d.empty && (u.tenant || S.livesIn === i)) return { locked: true, why: 'Needs it empty' };
    if (d.empty && u.notice) return { locked: true, why: 'Cancel the advert first' };
    const c = L.unitCost(S, k, i); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c };
  };
  L.buildUpState = function (S, k) {
    const d = L.BUILD_UP[k]; if (bup(S)[k]) return { done: true };
    if (k === 'elevator' && (L.geom(S).floors < d.min || L.geom(S).stair !== 'inside')) return { na: true };
    if ((k === 'laundry' || k === 'bikes' || k === 'secdoor') && L.geom(S).stair !== 'inside' && S.building.units.length < 3) return { na: true };
    if (L.buildWork(S)) return { busy: true, why: 'Another building project is under way' };
    const c = L.buildCost(S, k); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c };
  };
  L.outUpState = function (S, k) {
    if ((S.building.out || {})[k]) return { done: true };
    if (L.works(S).some(w => w.k === k)) return { busy: true, why: 'Being built' };
    if (L.outList(S).length + L.works(S).filter(w => L.OUT_UP[w.k]).length >= L.outSlots(S)) return { locked: true, why: 'No space left on the lot' };
    const c = Math.round(L.OUT_UP[k].cost * (S.building.units.length > 6 ? 1.3 : 1) / 100) * 100; if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c };
  };
  L.floorState = function (S) {
    if (L.addedFloors(S) >= L.MAX_FLOORS) return { done: true, why: 'Maximum height reached' };
    if (L.works(S).some(w => w.k === 'floor')) return { busy: true, why: 'A floor is being built' };
    if (L.buildWork(S)) return { busy: true, why: 'Another building project is under way' };
    const c = L.floorCost(S); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c };
  };
  L.startOutUp = function (S, k) { const st = L.outUpState(S, k); if (!st.ok) return st.why; S.cash -= st.cost; S.ledger.other += st.cost; L.works(S).push({ k, out: true, start: S.day, until: S.day + L.OUT_UP[k].days, cost: st.cost }); return null; };
  // how: 'discount' (top floor stays at 20% off), 'notice' (top floor moves out), 'stay' (they just put up with it)
  L.startFloor = function (S, how) {
    const st = L.floorState(S); if (!st.ok) return st.why; S.cash -= st.cost; S.ledger.other += st.cost;
    const until = S.day + 180; L.works(S).push({ k: 'floor', start: S.day, until, cost: st.cost, how });
    L.topTenants(S).forEach(p => { if (how === 'discount') { p.discount = { pct: 20, until }; p.landMood = (p.landMood || 0) + 2; } else if (how === 'notice' && !p.leaving && S.building.units[p.unit].tenant === p.id) L.giveNotice(S, p.unit); });
    return null;
  };
  L.startUnitUp = function (S, k, i) {
    const st = L.unitUpState(S, k, i); if (!st.ok) return st.why || 'Not possible';
    S.cash -= st.cost; S.ledger.other += st.cost; (S.stats.upgrades = (S.stats.upgrades || 0) + 1);
    L.works(S).push({ k, u: i, start: S.day, until: S.day + L.UNIT_UP[k].days, cost: st.cost });
    const p = L.tenantOf(S, S.building.units[i]); if (p && k === 'balcony') p.landMood = (p.landMood || 0) + 2;
    return null;
  };
  L.startBuildUp = function (S, k) {
    const st = L.buildUpState(S, k); if (!st.ok) return st.why || 'Not possible';
    S.cash -= st.cost; S.ledger.other += st.cost; (S.stats.upgrades = (S.stats.upgrades || 0) + 1);
    L.works(S).push({ k, start: S.day, until: S.day + L.BUILD_UP[k].days, cost: st.cost });
    return null;
  };

  // ---------- effects ----------
  // market rent: base rent from the listing, plus the upgrades
  L.upRent = function (S, i) {
    const u = S.building.units[i]; let pct = 0; Object.keys(ups(u)).forEach(k => { if (L.UNIT_UP[k]) pct += L.UNIT_UP[k].rent; });
    Object.keys(S.building.out || {}).forEach(k => { if (L.OUT_UP[k]) pct += L.OUT_UP[k].rent; });
    const b = bup(S); Object.keys(b).forEach(k => { const d = L.BUILD_UP[k]; if (!d) return; if (k === 'elevator') { if (L.geom(S).cells[i].f >= 1) pct += d.rent; } else pct += d.rent; });
    return pct;
  };
  function refreshRents(S) {
    S.building.units.forEach((u, i) => { if (u.baseRent == null) u.baseRent = u.rent; u.rent = Math.round(u.baseRent * (1 + L.upRent(S, i) / 100) / 10) * 10; if (!u.tenant && !u.notice) u.setRent = u.rent; });
  }
  L.refreshRents = refreshRents;
  const oldParts = L.happyParts;
  L.happyParts = function (S, ui) {
    const pr = oldParts(S, ui); if (!pr) return pr; const u = S.building.units[ui]; const p = L._hp || L.tenantOf(S, u); const up = ups(u), b = bup(S);
    let x = 0;
    Object.keys(up).forEach(k => { const d = L.UNIT_UP[k]; if (!d) return; x += 1 + (d.likes.some(t => has(p, t)) ? 3 : 0); });
    if (b.elevator) { const f = L.geom(S).cells[ui].f; x += (p.age >= 60 ? 5 : 0) + (f >= 2 ? 3 : f >= 1 ? 1 : 0); }
    const O = S.building.out || {};
    if (O.garden) x += 1 + (has(p, 'green') ? 3 : 0); if (O.bbqarea) x += has(p, 'social') || has(p, 'good_cook') ? 3 : p.traits.some(t => t === 'quiet' || t === 'allergic') ? -1 : 0;
    if (O.playground) x += p.age < 40 ? 2 : p.traits.includes('quiet') ? -1 : 0; if (O.parking) x += 2;
    if (b.laundry) x += 2; if (b.bikes && (has(p, 'student') || p.age < 35)) x += 2; if (b.solar && has(p, 'green')) x += 3; if (b.secdoor && (has(p, 'watchful') || p.age >= 60)) x += 3;
    // noise and dust from work in the building
    L.works(S).forEach(w => { const sens = p.traits.some(t => SENS.includes(t)) ? 2 : 1;
      if (w.out) x -= 1; else if (w.k === 'floor') { const g = L.geom(S); x -= g.cells[ui].f === g.floors - 1 ? (w.how === 'discount' ? 3 : 8) : 2 * sens; } else if (w.u == null) x -= 3 * sens; else if (w.u === ui) x -= 6; else if (L.neighbours(S, ui).includes(w.u) || (w.k === 'balcony' && L.geom(S).cells[w.u].f === L.geom(S).cells[ui].f)) x -= 4 * sens; });
    pr.extra = (pr.extra || 0) + Math.max(-12, Math.min(12, x)); return pr;
  };
  const oldRC = L.runningCosts;
  L.runningCosts = function (S) { const rc = oldRC(S); const b = bup(S); if (b.solar) rc.utilities *= .6; if (b.elevator) rc.utilities += L.BUILD_UP.elevator.upkeep; return rc; };
  const oldBV = L.buildingValue;
  L.buildingValue = S => oldBV(S) + Math.round(upValue(S) * .7 / 1000) * 1000;
  function upValue(S) { let v = 0; Object.keys(S.building.out || {}).forEach(k => { if (L.OUT_UP[k]) v += L.OUT_UP[k].cost; }); S.building.units.forEach((u, i) => Object.keys(ups(u)).forEach(k => { if (L.UNIT_UP[k]) v += L.unitCost(S, k, i); })); Object.keys(bup(S)).forEach(k => { if (L.BUILD_UP[k]) v += L.buildCost(S, k); }); return v; }
  // adverts can't go up while an apartment is being renovated
  const oldPost = L.postNotice;
  L.postNotice = function (S, ui) { const w = L.unitWork(S, ui); if (w && (L.UNIT_UP[w.k] || (L.RESHAPE || {})[w.k] || {}).empty) return; return oldPost.apply(this, arguments); };

  // ---------- daily: finish work ----------
  function finish(S, w) {
    if (L.RESHAPE && L.RESHAPE[w.k]) { L.finishReshape(S, w); return; }
    if (L.finishBase && (w.bas || w.k === 'dig')) { L.finishBase(S, w); return; }
    if (w.k === 'floor') {
      const B = L.BUILDINGS[S.building.type]; const rows = (S.building.rows || B.rows || [B.mix.length]).slice(); const sizes = L.floorUnits(S); const area = L.AREAS[S.building.area].mult;
      sizes.forEach(sz => { const rent = Math.round(L.SIZES[sz].rent * area * (B.rentMult || 1) / 10) * 10; S.building.units.push({ i: S.building.units.length, size: sz, rent, baseRent: rent, setRent: rent, cond: 100, tenant: null, notice: null, problems: [], cleanUntil: -1, up: {}, co: [] }); });
      rows.push(sizes.length); S.building.rows = rows; S.building.addedFloors = L.addedFloors(S) + 1;
      S.building.price = Math.round((S.building.price + w.cost * .8) / 1000) * 1000;
      L.mail(S, { cat: 'building', from: 'Builders', subject: 'New floor finished!', body: `The new floor is done: ${sizes.length} brand-new apartment${sizes.length > 1 ? 's' : ''} waiting for tenants. Tap them to set the rent and advertise.` });
      (S.toasts = S.toasts || []).push('New floor finished'); refreshRents(S); return;
    }
    if (w.out) { (S.building.out = S.building.out || {})[w.k] = 1; L.tenantsList(S).forEach(p => { p.landMood = (p.landMood || 0) + 1; }); L.mail(S, { cat: 'building', from: 'Builders', subject: `${L.OUT_UP[w.k].name} done`, body: `The ${L.OUT_UP[w.k].name.toLowerCase()} is ready.` }); (S.toasts = S.toasts || []).push(`${L.OUT_UP[w.k].name} finished`); refreshRents(S); return; }
    if (w.u != null) {
      const u = S.building.units[w.u]; ups(u)[w.k] = 1; if (w.k === 'kitchen') u.up.kitchen = 1;
      if (w.k === 'floors' || w.k === 'bathroom' || w.k === 'kitchen') u.cond = Math.min(100, u.cond + 6);
      const p = L.tenantOf(S, u); if (p) { p.landMood = (p.landMood || 0) + 4; L.react(S, p.id, 1); }
      L.mail(S, { cat: 'building', from: 'Builders', subject: `${L.UNIT_UP[w.k].name} done`, body: `The ${L.UNIT_UP[w.k].name.toLowerCase()} in apartment ${w.u + 1} is finished. Market rent there is now ${L.fmt(S, u.rent)} — it applies to new tenants and lease renewals.` });
    } else {
      bup(S)[w.k] = 1;
      L.tenantsList(S).forEach(p => { p.landMood = (p.landMood || 0) + 2; L.react(S, p.id, 1); });
      L.mail(S, { cat: 'building', from: 'Builders', subject: `${L.BUILD_UP[w.k].name} done`, body: `The ${L.BUILD_UP[w.k].name.toLowerCase()} is finished. The whole building got a little nicer.` });
    }
    (S.toasts = S.toasts || []).push(`${(L.UNIT_UP[w.k] || L.BUILD_UP[w.k]).name} finished`);
    refreshRents(S);
  }
  const oldTick = L.tick;
  L.tick = function (S) {
    const r = oldTick(S); if (S.over) return r;
    const ws = L.works(S); if (ws.length) S.building.works = ws.filter(w => { if (w.until > S.day) return true; finish(S, w); return false; });
    if (S.building.units.some(u => u.baseRent == null)) refreshRents(S);
    return r;
  };
  // ---------- condition: a quick fix (+15% at once) or a full refurbish (to 95%) ----------
  // a full refurbish is faster and 30% cheaper in an empty apartment; with a tenant inside you can offer 20% off the rent while the work goes on
  L.FIX = { quick: { name: 'Quick fix', add: 15, days: 0, per: 14, mood: -1 }, full: { name: 'Full refurbish', to: 95, days: 7, emptyDays: 4, per: 22, mood: -4 } };
  L.COND_BANDS = [{ min: 80, n: 'Excellent', c: '#2fcf8f' }, { min: 60, n: 'Good', c: '#8fd860' }, { min: 35, n: 'Worn', c: '#ffc23d' }, { min: 0, n: 'Run down', c: '#ff6a80' }];
  L.condBand = c => L.COND_BANDS.find(b => c >= b.min);
  L.fixState = function (S, i, k) {
    const u = S.building.units[i]; const F = L.FIX[k]; if (!u || u.biz || u.bizConv) return { na: true };
    if (u.refurb) return { busy: true, why: 'Being refurbished' };
    const gain = k === 'quick' ? Math.min(F.add, 100 - u.cond) : F.to - u.cond; if (gain < 3) return { done: true, why: 'In good shape' };
    const p = L.tenantOf(S, u); const empty = !p && S.livesIn !== i;
    const cost = Math.max(100, Math.round(gain * F.per * (SIZE[u.size] || 1) * (L.hasLT && L.hasLT(S, 'handy') ? .85 : 1) * (k === 'full' && empty ? .7 : 1) / 10) * 10);
    const days = k === 'quick' ? 0 : empty ? F.emptyDays : F.days;
    const disc = k === 'full' && p ? Math.round((u.tenantRent || u.rent) * .2 * days / 30 / 10) * 10 : 0;
    const st = { ok: true, cost, gain: Math.round(gain), to: Math.round(Math.min(100, u.cond + gain)), days, empty, disc, p };
    if (S.cash < cost) return Object.assign(st, { ok: false, locked: true, why: 'Not enough savings' });
    return st;
  };
  // opt.disc: give the tenant 20% off the rent during the work instead of annoying them
  L.startFix = function (S, i, k, opt) {
    const st = L.fixState(S, i, k); if (!st.ok) return st.why || 'Not possible'; const u = S.building.units[i]; const F = L.FIX[k]; const disc = opt && opt.disc && st.disc;
    if (disc && S.cash < st.cost + st.disc) return 'Not enough savings';
    S.cash -= st.cost + (disc || 0); S.ledger.repairs += st.cost; if (disc) S.ledger.other += disc;
    const p = st.p; if (p && !disc) p.landMood = (p.landMood || 0) + F.mood; if (p && disc) p.landMood = (p.landMood || 0) + 1;
    if (k === 'quick') u.cond = Math.min(100, u.cond + F.add); else u.refurb = { until: S.day + st.days };
    return null;
  };
  // what condition changes, at a given %
  L.condEffects = function (S, i, c) {
    const u = S.building.units[i]; const B = L.BUILDINGS[S.building.type];
    const brk = 1.6 - c / 100; return { happy: Math.round((c - 60) / 4), breaks: brk > 1.15 ? 'Often' : brk > .85 ? 'Sometimes' : 'Rarely', moveOut: Math.round(100 + (100 - c) * 12), insp: c >= 35, value: c };
  };
  // why it is wearing down: what speeds it up or slows it
  L.condWhy = function (S, i) {
    const u = S.building.units[i]; const p = L.tenantOf(S, u); const out = []; const B = L.BUILDINGS[S.building.type];
    if (B.wear > 1.05) out.push({ icon: 'home', t: 'An older building wears faster', bad: 1 }); else if (B.wear < .95) out.push({ icon: 'home', t: 'A newer building wears slowly' });
    if (p) {
      const tr = { messy: ['trash', 'A messy tenant'], party: ['party', 'Parties'], dog: ['paw', 'A dog'], cat: ['paw', 'A cat'], smoker: ['smoke', 'Smoking indoors'] };
      Object.keys(tr).forEach(k => { if (p.traits.includes(k) && p.known.includes(k)) out.push({ icon: tr[k][0], t: tr[k][1], bad: 1 }); });
      if (p.traits.includes('neat') && p.known.includes('neat')) out.push({ icon: 'sparkle', t: 'A neat tenant keeps it nice' });
      if (p.traits.some(t => !p.known.includes(t))) out.push({ icon: 'q', t: 'Maybe something about the tenant you don\'t know yet', bad: 1 });
    } else if (S.livesIn !== i) out.push({ icon: 'door', t: 'Empty: it isn\'t wearing down' });
    if (u.problems.some(x => !x.fix)) out.push({ icon: 'wrench', t: 'Broken things left unfixed', bad: 1 });
    if (L.cleanWear && L.cleanWear(S) > 1.02) out.push({ icon: 'sparkle', t: 'No stairwell cleaning', bad: 1 }); else if (L.cleanWear && L.cleanWear(S) < .98) out.push({ icon: 'sparkle', t: 'Premium cleaning slows wear' });
    if (u.up && u.up.floors) out.push({ icon: 'home', t: 'New floors wear slower' });
    return out;
  };
  const oldTick2 = L.tick;
  L.tick = function (S) {
    const r = oldTick2(S); if (S.over) return r;
    S.building.units.forEach((u, i) => { if (u.refurb && S.day >= u.refurb.until) { u.refurb = null; u.cond = Math.max(u.cond, L.FIX.full.to); const p = L.tenantOf(S, u); if (p) { p.landMood = (p.landMood || 0) + 5; L.react(S, p.id, 1); } (S.toasts = S.toasts || []).push(`Apartment ${i + 1} refurbished`); } });
    return r;
  };
  // new floors wear slower (bathrooms halve plumbing breakdowns in logic.js)
  L.wearMult = u => (u.up && u.up.floors ? .75 : 1);
})();
