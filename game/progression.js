// Landlord Simulator — V3 step 1: XP, levels and a deep skill tree (Money, People, Builder)
(function () {
  const L = LL;
  L.MAX_LEVEL = 50;
  // XP needed to go from level n to n+1: quick at first, slower later
  L.xpNeed = n => Math.round(26 * Math.pow(n, 1.3) / 5) * 5;
  L.prog = S => S.prog || (S.prog = { lvl: 1, xp: 0, total: 0, pts: 0, sk: {}, respecs: 0 });
  L.xp = function (S, amt, why) {
    amt = Math.round(amt); if (amt <= 0 || !S.building) return; const P = L.prog(S);
    P.xp += amt; P.total += amt; (S.xpPop = S.xpPop || []).push(amt); if (S.xpPop.length > 6) S.xpPop.shift();
    while (P.lvl < L.MAX_LEVEL && P.xp >= L.xpNeed(P.lvl)) { P.xp -= L.xpNeed(P.lvl); P.lvl++; P.pts++; S.achPop = S.achPop || []; const lp = S.achPop.find(x => x.type === 'level'); if (lp) lp.lvl = P.lvl; else S.achPop.push({ type: 'level', lvl: P.lvl, from: P.lvl }); L.note(S, `Level ${P.lvl}!`, 'good'); }
  };

  // ---------- the skill tree ----------
  // tier t needs TIER[t] points spent in the same branch first. ranks: how many times you can take it.
  const TIER = [0, 3, 7, 12];
  L.SKILLS = {
    money: { name: 'Money', icon: 'coins', color: '#ffb347', list: [
      { k: 'thrifty', name: 'Thrifty', tier: 0, ranks: 3, desc: r => `Repairs cost ${r * 5}% less` },
      { k: 'adsavvy', name: 'Ad savvy', tier: 0, ranks: 2, desc: r => `Adverts cost ${r * 15}% less` },
      { k: 'haggler', name: 'Haggler', tier: 1, ranks: 2, desc: r => `Companies give ${r * 2}% more room and your odds improve when haggling` },
      { k: 'utility', name: 'Utility deals', tier: 1, ranks: 2, desc: r => `Electricity, water and cleaning ${r * 5}% cheaper` },
      { k: 'rentsense', name: 'Rent sense', tier: 2, ranks: 3, desc: r => `Tenants mind high rent ${r * 25}% less` },
      { k: 'banker', name: 'Bank friend', tier: 2, ranks: 2, desc: r => `New loans ${(r * .3).toFixed(1)} percentage points cheaper` },
      { k: 'tax', name: 'Tax wizard', tier: 3, ranks: 2, desc: r => `Property tax ${r * 10}% lower` },
      { k: 'investor', name: 'Investor', tier: 3, ranks: 1, desc: () => 'Your building is worth 5% more' }
    ] },
    people: { name: 'People', icon: 'people', color: '#ff7ab8', list: [
      { k: 'welcome', name: 'Warm welcome', tier: 0, ranks: 2, desc: r => `New tenants start ${r * 3} mood happier` },
      { k: 'listener', name: 'Good listener', tier: 0, ranks: 3, desc: r => `Chats give +${r * 2} more mood` },
      { k: 'peacemaker', name: 'Peacemaker', tier: 1, ranks: 2, desc: r => `+${r * 10}% mediation success` },
      { k: 'planner', name: 'Party planner', tier: 1, ranks: 2, desc: r => `Parties and cleaning days ${r * 20}% cheaper` },
      { k: 'trust', name: 'Trustworthy', tier: 2, ranks: 2, desc: r => `Late rent ${r * 15}% less likely` },
      { k: 'popular', name: 'Popular', tier: 2, ranks: 2, desc: r => `+${r} applicant${r > 1 ? 's' : ''} per advert` },
      { k: 'lifter', name: 'Mood lifter', tier: 3, ranks: 3, desc: r => `Every tenant +${r} happiness` },
      { k: 'matchmaker', name: 'Matchmaker', tier: 3, ranks: 1, desc: () => 'Friendships grow 30% faster' }
    ] },
    builder: { name: 'Builder', icon: 'wrench', color: '#29adff', list: [
      { k: 'bulk', name: 'Bulk buyer', tier: 0, ranks: 3, desc: r => `Upgrades cost ${r * 5}% less` },
      { k: 'maint', name: 'Maintenance', tier: 0, ranks: 3, desc: r => `Apartments wear ${r * 10}% slower` },
      { k: 'fastcrew', name: 'Fast builders', tier: 1, ranks: 3, desc: r => `Building work ${r * 10}% faster` },
      { k: 'handy', name: 'Quick fixes', tier: 1, ranks: 2, desc: r => `Repair companies ${r} day${r > 1 ? 's' : ''} faster` },
      { k: 'quiet', name: 'Quiet crew', tier: 2, ranks: 2, desc: r => `Building work bothers tenants ${r * 30}% less` },
      { k: 'turnover', name: 'Quick turnover', tier: 2, ranks: 2, desc: r => `Cleaning between tenants ${r * 25}% cheaper` },
      { k: 'renovator', name: 'Renovator', tier: 3, ranks: 2, desc: r => `Each upgrade adds +${r}% extra rent` },
      { k: 'architect', name: 'Architect', tier: 3, ranks: 1, desc: () => 'Build a third extra floor' }
    ] }
  };
  L.sk = (S, k) => (S && S.prog && S.prog.sk && S.prog.sk[k]) || 0;
  L.branchPts = (S, b) => L.SKILLS[b].list.reduce((a, s) => a + L.sk(S, s.k), 0);
  L.skillState = function (S, b, s) {
    const r = L.sk(S, s.k); if (r >= s.ranks) return { max: true };
    if (L.branchPts(S, b) < TIER[s.tier]) return { locked: true, why: `Spend ${TIER[s.tier]} points in ${L.SKILLS[b].name} first` };
    if (L.prog(S).pts < 1) return { nopts: true, why: 'No skill points — level up to earn one' };
    return { ok: true };
  };
  L.learn = function (S, b, k) { const s = L.SKILLS[b].list.find(x => x.k === k); const st = L.skillState(S, b, s); if (!st.ok) return st.why || 'Maxed'; const P = L.prog(S); P.pts--; P.sk[k] = (P.sk[k] || 0) + 1; return null; };
  L.respecCost = S => 500 * L.prog(S).lvl * (1 + L.prog(S).respecs);
  L.respec = function (S) { const P = L.prog(S); const c = L.respecCost(S); if (S.cash < c) return 'Not enough savings'; const spent = Object.values(P.sk).reduce((a, b) => a + b, 0); if (!spent) return 'No skills to reset'; S.cash -= c; S.ledger.other += c; P.pts += spent; P.sk = {}; P.respecs++; return null; };

  // ---------- skill effects (hooks into existing systems) ----------
  const wrap = (name, f) => { const old = L[name]; if (!old) return; L[name] = function () { return f.call(this, old, arguments); }; };
  wrap('oldFactor', (old, a) => old(a[0]) * (1 - .05 * L.sk(a[0], 'thrifty')));
  wrap('postNotice', (old, a) => { const S = a[0], ui = a[1], tier = a[2]; const c0 = S.cash; const r = old.apply(null, a); const paid = c0 - S.cash; const back = Math.round(paid * .15 * L.sk(S, 'adsavvy')); if (back > 0) { S.cash += back; S.ledger.notices -= back; } const u = S.building.units[ui]; for (let k = 0; k < L.sk(S, 'popular') && u.notice; k++) u.notice.arrivals.push(S.day + 2 + k * 2); if (u.notice) u.notice.arrivals.sort((x, y) => x - y); return r; });
  // the Haggler skill is built into L.haggle (more room and better odds)
  wrap('runningCosts', (old, a) => { const S = a[0]; const rc = old(S); const u = .05 * L.sk(S, 'utility'); if (rc.parts) ['power', 'water', 'cleaning'].forEach(k => { if (rc.parts[k] != null) { rc.utilities -= rc.parts[k] * u; rc.parts[k] *= 1 - u; } }); rc.tax *= 1 - .1 * L.sk(S, 'tax'); return rc; });
  wrap('newLoan', (old, a) => { const S = a[0]; const lo = old.apply(null, a); const d = .3 * L.sk(S, 'banker'); if (d && lo) { lo.rate = Math.max(.5, Math.round((lo.rate - d) * 10) / 10); lo.payment = L.loanPayment(lo.balance, lo.rate, lo.years); } return lo; });
  wrap('buildingValue', (old, a) => Math.round(old(a[0]) * (1 + .05 * L.sk(a[0], 'investor')) / 1000) * 1000);
  wrap('happyParts', (old, a) => { const S = a[0]; const pr = old.apply(null, a); if (!pr) return pr; if (pr.rent < 0) pr.rent *= 1 - .25 * L.sk(S, 'rentsense'); pr.extra = (pr.extra || 0) + L.sk(S, 'lifter'); if (L.sk(S, 'quiet') && L.works && L.works(S).length) pr.extra += 1.5 * L.sk(S, 'quiet'); return pr; });
  wrap('acceptApplicant', (old, a) => { const S = a[0]; const r = old.apply(null, a); const p = L.person(S, a[2]); if (p) p.landMood = (p.landMood || 0) + 3 * L.sk(S, 'welcome'); L.xp(S, 10, 'new tenant'); return r; });
  wrap('doAction', (old, a) => { const S = a[0], p = a[1], k = a[2]; const r = old.apply(null, a); if (k === 'chat' && L.sk(S, 'listener')) p.landMood = (p.landMood || 0) + 2 * L.sk(S, 'listener'); L.xp(S, 3, 'action'); return r; });
  wrap('mediate', (old, a) => { const S = a[0]; let r = old.apply(null, a); if (!r.ok && Math.random() < .1 * L.sk(S, 'peacemaker')) { L.addRel(S, a[1], a[2], 26); r = { ok: true, text: `It got heated, but you kept calm and found common ground. ${a[1].first} and ${a[2].first} shake hands.` }; } if (r.ok) L.xp(S, 15, 'mediation'); return r; });
  wrap('hostParty', (old, a) => { const S = a[0]; const c0 = S.cash; const r = old.apply(null, a); const back = Math.round((c0 - S.cash) * .2 * L.sk(S, 'planner')); if (back > 0) { S.cash += back; S.ledger.other -= back; } L.xp(S, 10, 'party'); return r; });
  wrap('splitRent', (old, a) => { const S = a[0]; const m = 1 - .15 * L.sk(S, 'trust'); return old(a[0], a[1], a[2], a[3] * m, a[4]); });
  wrap('repairDays', (old, a) => Math.max(1, old.apply(null, a) - (a[1] === 'slow' ? L.sk(a[0], 'handy') : 0)));
  wrap('wearMult', (old, a) => old.apply(null, a) * (1 - .1 * L.sk(LL._curS || {}, 'maint')));
  wrap('unitCost', (old, a) => Math.round(old.apply(null, a) * (1 - .05 * L.sk(a[0], 'bulk')) / 50) * 50);
  wrap('buildCost', (old, a) => Math.round(old.apply(null, a) * (1 - .05 * L.sk(a[0], 'bulk')) / 100) * 100);
  wrap('floorCost', (old, a) => Math.round(old.apply(null, a) * (1 - .05 * L.sk(a[0], 'bulk')) / 1000) * 1000);
  ['startUnitUp', 'startBuildUp', 'startOutUp', 'startFloor'].forEach((n, i) => wrap(n, (old, a) => { const S = a[0]; const r = old.apply(null, a); if (r == null) { const ws = L.works(S); const w = ws[ws.length - 1]; if (w) { const f = .1 * L.sk(S, 'fastcrew'); if (f) w.until = Math.max(S.day + 1, Math.round(w.until - (w.until - w.start) * f)); } L.xp(S, [20, 40, 30, 150][i], 'building'); } return r; }));
  wrap('upRent', (old, a) => { const S = a[0], i = a[1]; const u = S.building.units[i]; const n = Object.keys(u.up || {}).filter(k => L.UNIT_UP && L.UNIT_UP[k]).length; return old.apply(null, a) + n * L.sk(S, 'renovator'); });
  wrap('moveOut', (old, a) => { const S = a[0]; const c0 = S.ledger.cleaning; const r = old.apply(null, a); const back = Math.round((S.ledger.cleaning - c0) * .25 * L.sk(S, 'turnover')); if (back > 0) { S.cash += back; S.ledger.cleaning -= back; } return r; });
  Object.defineProperty(L, 'MAX_FLOORS', { get() { return 2 + (L._curS ? L.sk(L._curS, 'architect') : 0); }, configurable: true });
  // relationships grow faster with Matchmaker
  wrap('addRel', (old, a) => { const S = a[0]; let v = a[3]; if (v > 0 && v < 1 && L.sk(S, 'matchmaker')) v *= 1.3; return old(a[0], a[1], a[2], v); });
  wrap('floorState', (old, a) => { L._curS = a[0]; return old.apply(null, a); });

  // ---------- XP sources ----------
  wrap('endMonth', (old, a) => { const S = a[0]; const r = old.apply(null, a); if (r) { const ts = L.tenantsList(S); const avg = ts.length ? ts.reduce((x, p) => x + p.happy, 0) / ts.length : 0; L.xp(S, 20 + ts.length * 3 + Math.max(0, avg - 50) / 2 + (r.late && !r.late.length ? 10 : 0), 'rent day'); } return r; });
  wrap('repair', (old, a) => { const S = a[0], how = a[3]; const r = old.apply(null, a); L.xp(S, { fast: 4, slow: 2, self: 5 }[how] || (String(how).startsWith('tenant') ? 3 : 0), 'repair'); return r; });
  wrap('doGesture', (old, a) => { const r = old.apply(null, a); L.xp(a[0], 5, 'holiday'); return r; });
  wrap('resolveEvent', (old, a) => {
    const S = a[0], e = a[1], c = a[2]; let gain = 0;
    try { const pv = L.choicePreview(S, e); if (pv && pv[c]) { const ppl = pv[c].people; const pos = ppl.filter(x => x.r > 0).length, neg = ppl.filter(x => x.r < 0).length; gain = 4 + Math.max(0, Math.min(10, (pos - neg) * 2)); } } catch (x) { }
    const r = old.apply(null, a); if (gain) L.xp(S, gain, 'choice'); return r;
  });
  wrap('tick', (old, a) => {
    const S = a[0]; L._curS = S; const nA = Object.keys(S.ach || {}).length, nC = (S.stats && S.stats.chalsWon) || 0;
    const r = old.apply(null, a);
    const dA = Object.keys(S.ach || {}).length - nA, dC = ((S.stats && S.stats.chalsWon) || 0) - nC;
    if (dA > 0) L.xp(S, 150 * dA, 'achievement'); if (dC > 0) L.xp(S, 80 * dC, 'challenge');
    return r;
  });
})();
