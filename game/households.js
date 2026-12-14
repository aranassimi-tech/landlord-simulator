// Landlord Simulator — households: couples moving in together, roommates, break-ups and split rent
(function () {
  const L = LL; const R = Math.random;
  const P = (S, id) => L.person(S, id);
  const has = (p, t) => p && p.traits.includes(t);
  const SIZES = ['room', 's', 'b1', 'b2', 'loft', 'b3', 'b4'];
  const key = (a, b) => L.relKey(a.id || a, b.id || b);

  // ---------- who lives where ----------
  L.coOf = (S, u) => (u.co || []).map(id => P(S, id)).filter(q => q && q.status === 'tenant');
  L.occupants = (S, u) => { const p = L.tenantOf(S, u); return p ? [p].concat(L.coOf(S, u)) : []; };
  L.tenantsList = S => S.building.units.flatMap(u => L.occupants(S, u));
  L.householdOf = (S, p) => p && p.unit >= 0 ? L.occupants(S, S.building.units[p.unit]) : [];
  L.calcHappyP = (S, p) => { L._hp = p; try { return L.calcHappy(S, p.unit); } finally { L._hp = null; } };
  L.happyPartsP = (S, p) => { L._hp = p; try { return L.happyParts(S, p.unit); } finally { L._hp = null; } };
  const copyLease = (S, from, to, u) => { Object.assign(to, { status: 'tenant', unit: from.unit, lease: from.lease, leaseStart: from.leaseStart, leaseEnd: from.leaseEnd, notice: from.notice, clauses: from.clauses ? Object.assign({}, from.clauses) : undefined, owed: 0, slid: 0, late: 0, discount: null, leaving: null, lowDays: 0 }); if (to.moveIn == null || to.unit !== from.unit) to.moveIn = S.day; if (to.revealIn == null) to.revealIn = S.day + 60; to.landMood = to.landMood || 0; };

  // add a person to an apartment's household
  L.addCo = function (S, ui, q, note) {
    if (S.building.units[ui] && S.building.units[ui].size === 'room') return;
    const u = S.building.units[ui]; const head = L.tenantOf(S, u); u.co = (u.co || []).filter(id => id !== q.id); u.co.push(q.id);
    copyLease(S, head, q, u); q.unit = ui; q.moveIn = S.day; q.hist.push({ d: S.day, t: note || `Moved in with ${head.first}` });
    if (!q.decor && L.makeDecor) q.decor = L.makeDecor(q); q.happy = L.calcHappyP(S, q); q.hLast = null;
  };
  // remove one person from a household without ending the lease for the others
  L.leaveHousehold = function (S, p, why) {
    const u = S.building.units[p.unit]; if (!u) return;
    if (u.tenant === p.id) {
      const co = L.coOf(S, u); if (!co.length) return L.moveOut(S, p.unit, why || 'moved out');
      const heir = co[0]; u.co = (u.co || []).filter(id => id !== heir.id); u.tenant = heir.id; heir.owed = (heir.owed || 0) + (p.owed || 0);
    } else u.co = (u.co || []).filter(id => id !== p.id);
    p.status = 'free'; p.unit = -1; p.leaving = null; p.owed = 0; p.mem.left = S.day; p.hist.push({ d: S.day, t: 'Moved out: ' + (why || 'left the household') });
  };
  // the whole household leaves when the lease ends
  const oldMove = L.moveOut;
  L.moveOut = function (S, ui, reason) {
    const u = S.building.units[ui]; const co = L.coOf(S, u);
    const r = oldMove.apply(this, arguments);
    co.forEach(q => { q.status = 'free'; q.unit = -1; q.leaving = null; q.owed = 0; q.mem.left = S.day; q.hist.push({ d: S.day, t: 'Moved out: ' + reason }); });
    u.co = [];
    return r;
  };
  // one person moves from their own apartment into someone else's
  L.moveInWith = function (S, mover, ui) {
    const from = mover.unit; const fu = S.building.units[from]; const wasHead = fu.tenant === mover.id; const others = L.coOf(S, fu);
    if (wasHead && !others.length) { fu.tenant = null; fu.tenantRent = null; fu.cleanUntil = S.day + 3; fu.co = []; }
    else if (wasHead) { const heir = others[0]; fu.co = (fu.co || []).filter(id => id !== heir.id); fu.tenant = heir.id; }
    else fu.co = (fu.co || []).filter(id => id !== mover.id);
    L.addCo(S, ui, mover, `Moved in with ${L.tenantOf(S, S.building.units[ui]).first}`);
  };

  // ---------- split rent: each pays a share; if one can't, the other may cover ----------
  const ownChance = (S, q, share) => { let c = .02; if (has(q, 'forgetful')) c += .3; if (q.job === 'student') c += .12; if (share > L.budget(q)) c += .18; if (q.happy < 35) c += .2; if (has(q, 'pinch') && q.happy >= 35) c = 0; return c; };
  L.splitRent = function (S, u, p, ch, amt) {
    const co = L.coOf(S, u); if (!co.length) return R() < ch;
    const all = [p].concat(co); const share = amt / all.length;
    const late = all.filter((q, i) => R() < (i === 0 ? ch : ownChance(S, q, share)) * .8); if (!late.length) return false;
    let unpaid = false;
    late.forEach(q => { const o = all.find(x => !late.includes(x) && (!has(x, 'pinch') || L.rel(S, x, q) > 20)); if (o && R() < .65) { L.addRel(S, o, q, L.rel(S, o, q) > 15 ? 1 : -3); L.mail(S, { cat: 'tenants', from: o.first, subject: 'Rent covered', body: `${q.first} couldn't pay their share this month, so ${o.first} covered it.` }); } else unpaid = true; });
    return unpaid;
  };

  // ---------- events: moving in together, break-ups, roommates falling out ----------
  L.EV_EXTRA = L.EV_EXTRA || {};
  L.EV_EXTRA.movein = function (S, d) {
    const a = P(S, d.a), b = P(S, d.b); if (!a || !b || a.status !== 'tenant' || b.status !== 'tenant' || a.unit === b.unit) return null;
    const ua = S.building.units[a.unit], ub = S.building.units[b.unit];
    const [host, mover] = SIZES.indexOf(ua.size) >= SIZES.indexOf(ub.size) ? [a, b] : [b, a]; const hu = S.building.units[host.unit];
    return [
      { label: `Yes — ${mover.first} moves into apt ${host.unit + 1}`, eff: [[a, 8], [b, 8]], risk: true, go(S) { this.apply(S); const old = mover.unit; L.moveInWith(S, mover, host.unit); return `${mover.first} moved in with ${host.first}. Apartment ${old + 1} is now empty — time to find a new tenant.`; } },
      { label: 'Yes, but the rent goes up 10%', eff: [[a, 3], [b, 3]], gain: Math.round(hu.tenantRent * .1), go(S) { this.apply(S); L.moveInWith(S, mover, host.unit); hu.tenantRent = Math.round(hu.tenantRent * 1.1 / 10) * 10; return `${mover.first} moved in. With two people sharing, the rent for apartment ${host.unit + 1} is now ${L.fmt(S, hu.tenantRent)}.`; } },
      { label: 'No, one tenant per lease', eff: [[a, -6], [b, -6]], risk: true, go(S) { this.apply(S); if (R() < .3) [a, b].forEach(q => { if (!q.leaving) q.leaving = { day: S.day + L.noticeDays(S, q), reason: `moving in with ${q === a ? b.first : a.first} somewhere else` }; }); return R() < .3 ? 'They are disappointed and start looking at other places together.' : 'They are disappointed, but stay in their own apartments for now.'; } }
    ];
  };
  L.EV_EXTRA.split = function (S, d) {
    const a = P(S, d.a), b = P(S, d.b); if (!a || !b || a.status !== 'tenant' || b.status !== 'tenant' || a.unit !== b.unit) return null;
    const empty = L.emptyUnits ? L.emptyUnits(S) : []; const list = [];
    if (empty.length) list.push({ label: `Offer ${b.first} apartment ${empty[0] + 1}`, eff: [[a, 3], [b, 4]], go(S) { this.apply(S); const u = S.building.units[a.unit]; const rent = S.building.units[empty[0]].setRent || S.building.units[empty[0]].rent; L.leaveHousehold(S, b, 'moved to another apartment'); const tu = S.building.units[empty[0]]; if (tu.notice) L.cancelNotice(S, empty[0]); tu.tenant = b.id; tu.tenantRent = rent; tu.co = []; b.status = 'tenant'; b.unit = empty[0]; b.moveIn = S.day; b.leaseStart = S.day; b.leaseEnd = S.day + (b.lease || 12) * 30; b.hist.push({ d: S.day, t: `Moved into apartment ${empty[0] + 1}` }); return `${b.first} moved into apartment ${empty[0] + 1} and pays ${L.fmt(S, rent)}. Two leases instead of one.`; } });
    list.push({ label: `${b.first} moves out`, eff: [[a, 2], [b, -4]], go(S) { this.apply(S); b.leaving = { day: S.day + 30, reason: d.why === 'breakup' ? 'break-up' : 'roommate fell out', solo: true }; return `${b.first} leaves in a month. ${a.first} keeps the apartment — and the whole rent.`; } });
    list.push({ label: `${a.first} moves out`, eff: [[b, 2], [a, -4]], go(S) { this.apply(S); a.leaving = { day: S.day + 30, reason: d.why === 'breakup' ? 'break-up' : 'roommate fell out', solo: true }; return `${a.first} leaves in a month. ${b.first} keeps the apartment — and the whole rent.`; } });
    return list;
  };

  // ---------- roommates: friends applying together for bigger apartments ----------
  function roommates(S) {
    S.building.units.forEach((u, i) => {
      if (!u.notice || !['b2', 'b3', 'b4'].includes(u.size)) return;
      u.notice.apps.forEach(a => {
        if (a.day !== S.day || a.co !== undefined) return; a.co = null; if (R() > .35) return;
        const p = P(S, a.id); const taken = new Set(L.tenantsList(S).map(q => q.id)); S.building.units.forEach(x => x.notice && x.notice.apps.forEach(y => { taken.add(y.id); if (y.co) taken.add(y.co); }));
        const cand = S.pool.filter(q => q.status === 'free' && !taken.has(q.id) && q.id !== p.id && Math.abs(q.age - p.age) <= 8 && q.age >= 18 && !q.mem.evicted);
        if (!cand.length) return; const q = cand[Math.floor(R() * cand.length)];
        a.co = q.id; S.rel[key(p, q)] = Math.max(S.rel[key(p, q)] || 0, 16);
        const add = ` I'd share the apartment with my friend ${q.first} ${q.last} (${q.age}, ${L.JOBS[q.job].name.toLowerCase()}). We'd split the rent.`;
        a.letter += add; const m = (S.inbox || []).find(x => x.ref === p.id && x.unit === i); if (m) m.body += add;
      });
    });
  }
  const oldAccept = L.acceptApplicant;
  L.acceptApplicant = function (S, ui, pid, lease, terms) {
    const u = S.building.units[ui]; const app = u.notice && u.notice.apps.find(a => a.id === pid); const coId = app && app.co;
    const r = oldAccept.apply(this, arguments);
    u.co = [];
    // anyone accepted here can't also move in as someone else's roommate
    S.building.units.forEach(x => x.notice && x.notice.apps.forEach(a => { if (a.co === pid || (coId && a.co === coId)) a.co = null; }));
    if (coId) { const q = P(S, coId); if (q && q.status === 'free') L.addCo(S, ui, q, `Moved in with ${P(S, pid).first} as roommates`); }
    return r;
  };

  // ---------- daily ----------
  const oldTick = L.tick;
  L.tick = function (S) {
    const r = oldTick(S); if (S.over) return r;
    S.building.units.forEach((u, i) => {
      L.coOf(S, u).forEach(q => {
        q.landMood = (q.landMood || 0) * .985; q.happy = L.calcHappyP(S, q);
        (q.hTr = q.hTr || []).push(Math.round(q.happy)); if (q.hTr.length > 8) q.hTr.shift();
        if (q.leaving && q.leaving.day <= S.day) L.leaveHousehold(S, q, q.leaving.reason);
      });
      const h = L.tenantOf(S, u); if (h && h.leaving && h.leaving.solo && h.leaving.day <= S.day + 1 && L.coOf(S, u).length) L.leaveHousehold(S, h, h.leaving.reason);
    });
    roommates(S);
    // couples dating for two months ask to move in together
    S.mvAsk = S.mvAsk || {};
    Object.keys(S.couples || {}).forEach(k => {
      const [x, y] = k.split('|'); const a = P(S, x), b = P(S, y); if (!a || !b || a.status !== 'tenant' || b.status !== 'tenant') return;
      if (a.unit === b.unit || S.day - S.couples[k] < 60 || (S.mvAsk[k] || 0) > S.day || S.events.some(e => e.kind === 'movein')) return;
      if (L.householdOf(S, a).length > 1 || L.householdOf(S, b).length > 1) return;
      // a single room is too small for two
      if (S.building.units[a.unit].size === 'room' && S.building.units[b.unit].size === 'room') return;
      S.mvAsk[k] = S.day + 120;
      L._ev(S, 'movein', 'Moving in together?', `${a.first} and ${b.first} have been together for two months and want to share an apartment. One of them would move out of their own place.`, ['Yes', 'Yes, +10% rent', 'No'], { a: a.id, b: b.id });
    });
    // couples who live together and break up, or roommates who fall out
    S.building.units.forEach(u => {
      const occ = L.occupants(S, u); if (occ.length < 2 || S.events.some(e => e.kind === 'split')) return;
      const [a, b] = occ; const k = key(a, b); const st = L.relStatus(S, a, b);
      if ((S.splitCd || {})[k] > S.day || a.leaving || b.leaving) return;
      if (st === 'feud' || st === 'disliked') { (S.splitCd = S.splitCd || {})[k] = S.day + 60; L._ev(S, 'split', S.couples && S.couples[k] != null ? 'Trouble at home' : 'Roommates fall out', `${a.first} and ${b.first} can't live together anymore. One of them has to go.`, ['a', 'b', 'c'], { a: a.id, b: b.id, why: 'fallout' }); }
    });
    return r;
  };
  // break-ups between people sharing an apartment
  const oldSoc = L.socialTick;
  if (oldSoc) L.socialTick = function (S) {
    const before = Object.assign({}, S.couples || {}); oldSoc(S);
    Object.keys(before).forEach(k => { if ((S.couples || {})[k] != null) return; const [x, y] = k.split('|'); const a = P(S, x), b = P(S, y); if (a && b && a.status === 'tenant' && b.status === 'tenant' && a.unit === b.unit && !S.events.some(e => e.kind === 'split')) { (S.splitCd = S.splitCd || {})[k] = S.day + 60; L._ev(S, 'split', 'A break-up at home', `${a.first} and ${b.first} broke up, but they still share apartment ${a.unit + 1}. One of them needs to move.`, ['a', 'b', 'c'], { a: a.id, b: b.id, why: 'breakup' }); } });
  };
})();
