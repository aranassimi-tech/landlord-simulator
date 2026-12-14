// Landlord Simulator — V5: leases for business renters, and running your own business
// Renters sign a lease, ask before upgrading (and pay for it), can pay late, renew or give notice.
// Your own business: you pick the type, name and logo, then set staff, prices, hours, stock and specials.
// Money comes in as daily takings; stock is paid daily, wages and running costs at the end of the month.
(function () {
  const L = LL; const R = Math.random; const K = L.storyKit; const { C, has, pick } = K;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const base = (S, u) => u.baseRent != null ? u.baseRent : u.rent;
  const ts = S => L.tenantsList(S);
  const unit = (S, i) => S.building.units[i];
  const E = (q, v) => (q ? [[q, v]] : []);
  const bump = (b, v) => { b.h = clamp(b.h + v, 0, 100); };

  // =====================================================================
  // LEASES (renters)
  // =====================================================================
  L.leaseDay = function (S, i) {
    const u = unit(S, i); const b = u.biz; const p = L.bizOwner(S, u); if (!p) return;
    if (b.leaseEnd == null) { b.lease = b.lease || 24; b.leaseEnd = b.since + b.lease * 30; }
    const pend = k => S.events.some(e => e.kind === k && e.data.bu === i) || (S.waiting || []).some(e => e.kind === k && e.data && e.data.bu === i);
    // renewal talk a month before the lease ends
    if (!b.leaving && S.day >= b.leaseEnd - 30 && b.renewAsked !== b.leaseEnd && !pend('biz_renew')) {
      b.renewAsked = b.leaseEnd;
      L._ev(S, 'biz_renew', `${L.bizName(b)}: lease ends soon`, `${p.first}'s ${b.lease / 12}-year lease for ${L.bizName(b)} ends on ${L.dateStr(b.leaseEnd)}. Rent is ${L.fmt(S, b.rent)} a month plus ${Math.round((b.share || L.BIZ_SHARE) * 100)}% of sales.`, ['a', 'b', 'c'], { o: p.id, bu: i });
    }
    // nobody answered in time: they stay on a month at a time
    if (!b.leaving && S.day >= b.leaseEnd) b.leaseEnd = S.day + 30;
    // asking to upgrade: they pay, but you decide
    if (!b.upW && !b.leaving && p.happy > 40 && b.h > 35 && S.day - b.since > 30 && !(b.upAskCd > S.day) && R() < .006 && !pend('biz_upask')) {
      const left = L.bizUps(b).filter(k => !(b.up || {})[k]); if (left.length) {
        const k = pick(left); b.upAskCd = S.day + 120;
        const why = { terrace: 'put tables and chairs outside', oven: 'put in a proper bakery oven', sign: 'put up a big sign', soundproof: 'soundproof the place', neon: 'hang a neon sign in the window', bay: 'paint a loading zone outside', fridge: 'install bigger fridges and freezers', aircon: 'install air conditioning', espresso: 'buy a big espresso machine', woodoven: 'build a wood-fired oven', scooter: 'get a delivery scooter', tank: 'put in a big fish tank', freezer: 'add a long freezer counter', cone: 'put a giant ice-cream cone outside', garden: 'set up a beer garden outside', tv: 'hang a big TV for the matches', winewall: 'build a wine wall', display: 'put flower displays on the pavement', coolroom: 'add a cool room for flowers', reading: 'make a reading corner', coffee: 'add a coffee corner', grooming: 'add a grooming table', chair2: 'add a second chair', pole: 'put up a barber pole', machines: 'add more machines' }[k] || 'upgrade the place';
        L._ev(S, 'biz_upask', `${L.bizName(b)} wants to upgrade`, `${p.first} would like to ${why}. They'll pay for it themselves, but it's your building, so they ask first.`, ['a', 'b', 'c'], { o: p.id, bu: i, k });
      }
    }
  };
  // month end: late payers pay nothing now and owe it; owed rent comes back when things pick up
  L.leaseRent = function (S, i, amt) {
    const b = unit(S, i).biz; const p = L.bizOwner(S, unit(S, i)); if (!p || amt <= 0) return amt;
    if (b.owed > 0 && b.h >= 30) { amt += b.owed; L.mail(S, { cat: 'bank', from: p.first + ' ' + p.last, ref: p.id, subject: `${L.bizName(b)} paid what it owed`, body: `${L.fmt(S, b.owed)} in late rent is paid. Thank you for your patience.` }); b.owed = 0; return amt; }
    const late = b.h < 30 ? .35 : has(p, 'forgetful') ? .12 : has(p, 'pinch') ? .06 : .02;
    if (R() < late && !S.events.some(e => e.kind === 'biz_late' && e.data.bu === i)) {
      b.owed = (b.owed || 0) + amt; L._ev(S, 'biz_late', `${L.bizName(b)} is late with rent`, `${p.first} hasn't paid this month's ${L.fmt(S, amt)} for ${L.bizName(b)}. "Business is slow. Can I pay next month?"`, ['a', 'b', 'c'], { o: p.id, bu: i, amt });
      return 0;
    }
    return amt;
  };
  const owner = (S, d) => L.person(S, d.o);
  L.EV_EXTRA.biz_renew = (S, d) => {
    const u = unit(S, d.bu); const p = owner(S, d); if (!u || !u.biz || !p) return null; const b = u.biz;
    const renew = () => { b.leaseEnd = Math.max(b.leaseEnd, S.day) + b.lease * 30; };
    return [C('Renew, same rent', [[p, 4]], () => { renew(); return `${p.first} signs for another ${b.lease / 12} year${b.lease > 12 ? 's' : ''}.`; }),
      C('Renew with 5% more rent', [[p, -2]], () => { if (p.happy > 55 || b.h > 60 || R() < .4) { renew(); b.rent = Math.round(b.rent * 1.05 / 10) * 10; return `${p.first} agrees. Rent is now ${L.fmt(S, b.rent)}.`; } b.leaving = b.leaseEnd; return `${p.first} says no and will move out when the lease ends.`; }, { risk: true }),
      C('Let the lease run out', [[p, -8]], () => { b.leaving = b.leaseEnd; return `${L.bizName(b)} moves out on ${L.dateStr(b.leaseEnd)}.`; })];
  };
  L.EV_EXTRA.biz_late = (S, d) => {
    const u = unit(S, d.bu); const p = owner(S, d); if (!u || !u.biz || !p) return null; const b = u.biz;
    return [C('Next month is fine', [[p, 4]], () => `${p.first} is relieved. ${L.fmt(S, b.owed)} is owed.`),
      C('Pay now, please', [[p, -5]], () => { if (R() < .6) { S.cash += b.owed; S.ledger.rent += b.owed; b.owed = 0; return `${p.first} scrapes it together and pays.`; } return `${p.first} simply can't. It will come next month.`; }, { risk: true }),
      C('Add a 10% late fee', [[p, -3]], () => { b.owed = Math.round(b.owed * 1.1); return `They owe ${L.fmt(S, b.owed)} now.`; })];
  };
  L.EV_EXTRA.biz_upask = (S, d) => {
    const u = unit(S, d.bu); const p = owner(S, d); if (!u || !u.biz || !p) return null; const b = u.biz; const U = L.BIZ_UP[d.k];
    const go = () => { b.upW = { k: d.k, until: S.day + U.days, them: 1 }; };
    return [C('Yes, go ahead', [[p, 5]], () => { go(); return `${p.first} books the builders. ${U.name} in ${U.days} days.`; }),
      C('Yes, if rent goes up 5%', [[p, -1]], () => { if (p.happy > 50 || R() < .5) { go(); b.rent = Math.round(b.rent * 1.05 / 10) * 10; return `Deal. Rent is now ${L.fmt(S, b.rent)}, and the work starts.`; } p.landMood = (p.landMood || 0) - 3; return `${p.first} decides it isn't worth it.`; }, { risk: true }),
      C('No', [[p, -5]], () => `${p.first} is disappointed.`)];
  };

  // =====================================================================
  // YOUR OWN BUSINESS
  // =====================================================================
  // per type: cost of stock as a share of sales, staff wage and running costs in apartment rents a month
  L.OWN = { cogs: { cafe: .35, bar: .35, shop: .45, studio: .1 }, wage: { cafe: 1.8, bar: 2.2, shop: 1, studio: .7 }, run: .35, setup: 2.5 };
  L.OWN_SET = {
    price: [{ n: 'Low', t: .92, g: 1.1, h: 7 }, { n: 'Normal', t: 1, g: 1, h: 0 }, { n: 'High', t: 1.12, g: .9, h: -7 }],
    hours: [{ n: 'Short', t: .8, g: .8, w: .8, h: -2, o: [1, -2] }, { n: 'Normal', t: 1, g: 1, w: 1, h: 0, o: [0, 0] }, { n: 'Long', t: 1.15, g: 1.15, w: 1.3, h: 2, o: [-1, 2] }],
    stock: [{ n: 'Basic', t: 1, g: .85, h: -5 }, { n: 'Quality', t: 1, g: 1, h: 0 }, { n: 'Premium', t: 1.05, g: 1.2, h: 6 }]
  };
  L.OWN_SPECIAL = {
    ads: { name: 'Ad campaign', icon: 'mega', cost: .8, days: 21, h: 12 },
    loyalty: { name: 'Loyalty cards', icon: 'heart', cost: .25, days: 45, h: 6 },
    event: { name: { cafe: 'Tasting day', bar: 'Live music', shop: 'Big sale', studio: 'Open day' }, icon: 'party', cost: .35, days: 7, h: 9, tenants: 2 }
  };
  L.LOGO = { icons: ['cup', 'glass', 'bag', 'scissors', 'star', 'heart', 'leaf', 'sun', 'moon', 'music', 'sparkle', 'paw'], shapes: ['round', 'square', 'diamond'], cols: ['#ff7a59', '#ffd040', '#2fcf8f', '#29adff', '#7a5af0', '#ff5aa8', '#2a2040', '#ffffff'] };
  L.bizHours = b => { const o = L.bizDef(b).open; if (!b.mine) return o; const x = L.OWN_SET.hours[b.mine.hours].o; return [o[0] + x[0], o[1] + x[1]]; };
  L.ownSetupCost = (S, i, v) => Math.round(base(S, unit(S, i)) * L.OWN.setup * (v ? L.bizDef(v).setup : 1) / 100) * 100;
  L.ownStaff = (S, b) => b && b.mine && b.mine.staff ? L.person(S, b.mine.staff) : null;
  L.ownStaff2 = (S, b) => b && b.mine && b.mine.staff2 ? L.person(S, b.mine.staff2) : null;
  L.ownCrew = (S, b) => [L.ownStaff(S, b), L.ownStaff2(S, b)].filter(Boolean);
  L.ownStart = function (S, i, o) {
    const u = unit(S, i); const b = u.biz; if (!b || b.t || u.bizConv) return 'Not possible'; if (b.ad) return 'Cancel the advert first';
    if (!L.BIZD[o.v] || !L.bizUnlockedV(S, o.v)) return 'Locked'; o.t = L.BIZD[o.v].f; const c = L.ownSetupCost(S, i, o.v); if (S.cash < c) return 'Not enough savings';
    S.cash -= c; S.ledger.other += c;
    Object.assign(b, { t: o.t, v: o.v, name: (o.name || '').trim().slice(0, 24) || L.BIZD[o.v].n, owner: null, rent: 0, share: 0, skill: 0, since: S.day, low: 0, help: null, patch: null, leaving: null, owed: 0, lease: null, leaseEnd: null });
    b.mine = { staff: null, price: 1, hours: 1, stock: 1, special: null, disc: false, logo: o.logo || { icon: L.BIZD[o.v].icon, shape: 'round', c1: L.BIZD[o.v].col, c2: '#ffffff' }, mT: 0, mG: 0, today: 0, cogsK: 1, cogsUntil: 0, boost: 0, closed: 0, hist: [], cands: null, offer: null };
    b.h = clamp(52 + (L.bizDef(o.v).area[S.building.area] || 0) * .5, 25, 80);
    L.note(S, `You opened ${b.name} in unit ${i + 1}.`, 'good'); (S.toasts = S.toasts || []).push(`${b.name} is open!`); L.xp && L.xp(S, 40, 'business');
    return null;
  };
  // the money for one day, before wages: takings in, stock out
  L.ownDayMoney = function (S, i) {
    const u = unit(S, i); const b = u.biz; const m = b.mine; if (!m || !b.t || m.closed > S.day) return { t: 0, g: 0 };
    const P = L.OWN_SET.price[m.price], H = L.OWN_SET.hours[m.hours], St = L.OWN_SET.stock[m.stock];
    const vol = L.bizSales(S, i) * H.t * (m.boost > S.day ? 1.25 : 1) / 30;
    const t = vol * P.t * St.t * (m.disc ? .97 : 1);
    const g = vol * Math.max(.05, L.OWN.cogs[b.t] + L.bizDef(b).cogs) * P.g * St.g * (m.cogsUntil > S.day ? m.cogsK : 1) * (L.hasLT && L.hasLT(S, 'negotiator') ? .92 : 1);
    return { t: Math.round(t), g: Math.round(g) };
  };
  L.ownWage = (S, b) => L.ownCrew(S, b).reduce((a, q) => a + Math.round((q.wage || 0) * L.OWN_SET.hours[b.mine.hours].w / 10) * 10, 0);
  L.ownWage1 = (S, b, q) => Math.round((q.wage || 0) * L.OWN_SET.hours[b.mine.hours].w / 10) * 10;
  L.ownRun = (S, i) => Math.round(base(S, unit(S, i)) * L.OWN.run / 10) * 10;
  // a whole month at today's health, for the overview
  L.ownForecast = function (S, i) { const b = unit(S, i).biz; const d = L.ownDayMoney(S, i); const t = d.t * 30, g = d.g * 30, w = L.ownWage(S, b), r = L.ownRun(S, i); return { t, g, w, r, p: t - g - w - r }; };
  // health: your choices, your staff (or you), specials
  L.ownTarget = function (S, i, b) {
    const m = b.mine; let t = L.OWN_SET.price[m.price].h + L.OWN_SET.hours[m.hours].h + L.OWN_SET.stock[m.stock].h;
    if (m.special && m.special.until > S.day) t += L.OWN_SPECIAL[m.special.k].h;
    const q = L.ownStaff(S, b);
    const q2 = L.ownStaff2(S, b); if (q2) t += 3 + (q2.skill || 0) * .3;
    if (q) t += (q.skill || 0) * .6; else { t -= 3; if (L.hasLT) { if (L.hasLT(S, 'charming')) t += 5; if (L.hasLT(S, 'easygoing')) t += 2; if (L.hasLT(S, 'strict')) t -= 2; } t -= Math.min(8, (m.tired || 0) / 10); }
    return t;
  };
  function makeCand(S, b) {
    const p = L.makePerson(S.country, { age: ri(19, 58) }); p.job = 'bizstaff'; p.status = 'cand'; p.unit = -1; p.known = [p.traits[0]];
    p.skill = ri(-6, 10); p.wage = Math.round(base(S, S.building.units[b]) * L.OWN.wage[S.building.units[b].biz.t] * (1 + p.skill / 40) / 10) * 10;
    S.pool.push(p); return p.id;
  }
  L.ownCands = function (S, i) {
    const m = unit(S, i).biz.mine; if (!m) return [];
    if (!m.cands || (m.candDay || 0) < S.day - 30) { (m.cands || []).forEach(id => { const q = L.person(S, id); if (q && q.status === 'cand') S.pool = S.pool.filter(z => z !== q); }); m.cands = [makeCand(S, i), makeCand(S, i), makeCand(S, i)]; m.candDay = S.day; }
    return m.cands.map(id => L.person(S, id)).filter(Boolean);
  };
  L.ownHire = function (S, i, id, slot) {
    const b = unit(S, i).biz; const m = b.mine; const q = L.person(S, id); if (!m || !q || q.status !== 'cand') return 'Not possible';
    const key = slot === 2 ? 'staff2' : 'staff'; if (m[key]) L.ownFire(S, i, true, slot);
    m.cands.filter(x => x !== id).forEach(x => { const z = L.person(S, x); if (z && z.status === 'cand') S.pool = S.pool.filter(y => y !== z); }); m.cands = null;
    q.status = 'staff'; q.biz = i; q.moveIn = S.day; q.landMood = 4; q.happy = 65; q.hist = q.hist || []; q.hist.push({ d: S.day, t: `Started at ${b.name}` }); m[key] = q.id; if (key === 'staff') m.tired = 0;
    return null;
  };
  L.ownFire = function (S, i, quiet, slot) {
    const key = slot === 2 ? 'staff2' : 'staff'; const m = unit(S, i).biz.mine; const q = L.person(S, m && m[key]); if (!q) return; q.status = 'free'; q.unit = -1; q.biz = null; q.hist.push({ d: S.day, t: 'Left the job' }); m[key] = null;
    if (key === 'staff' && m.staff2) { m.staff = m.staff2; m.staff2 = null; }
    if (m.hours === 2 && !m.staff) m.hours = 1; if (!quiet) L.note(S, `${q.first} no longer works at ${unit(S, i).biz.name}.`, 'info');
  };
  L.ownSet = function (S, i, k, v) {
    const b = unit(S, i).biz; const m = b.mine; if (!m) return 'Not possible';
    if (k === 'hours' && v === 2 && !m.staff) return 'Hire staff for long hours';
    if (k === 'disc') { m.disc = !!v; return null; } m[k] = v; return null;
  };
  L.ownSpecialCost = (S, i, k) => Math.round(base(S, unit(S, i)) * L.OWN_SPECIAL[k].cost / 50) * 50;
  L.ownSpecialName = (b, k) => { const n = L.OWN_SPECIAL[k].name; return typeof n === 'string' ? n : n[b.t]; };
  L.ownSpecial = function (S, i, k) {
    const b = unit(S, i).biz; const m = b.mine; if (!m) return 'Not possible'; if (m.special && m.special.until > S.day) return 'One special at a time';
    const c = L.ownSpecialCost(S, i, k); if (S.cash < c) return 'Not enough savings'; S.cash -= c; S.ledger.other += c;
    const D = L.OWN_SPECIAL[k]; m.special = { k, until: S.day + D.days }; if (D.tenants) ts(S).forEach(q => { q.landMood = (q.landMood || 0) + D.tenants; }); return null;
  };
  // selling: roughly ten months of profit plus the fit-out; the buyer rents the space from you afterwards
  L.ownOffer = function (S, i) {
    const u = unit(S, i); const b = u.biz; const m = b.mine; if (!m) return 0;
    if (m.offer && m.offer.until > S.day) return m.offer.amt;
    const hs = m.hist.slice(-6); const avg = hs.length ? hs.reduce((a, x) => a + x.p, 0) / hs.length : L.ownForecast(S, i).p * .6;
    const ups = Object.keys(b.up || {}).filter(k => L.bizUps(b).includes(k)).reduce((a, k) => a + L.bizUpCost(S, k, i) * .5, 0);
    const amt = Math.max(Math.round(base(S, u) * 1.5), Math.round((Math.max(0, avg) * 10 * (.85 + R() * .3) + base(S, u) * 2 + ups) / 500) * 500);
    m.offer = { amt, until: S.day + 30 }; return amt;
  };
  L.ownSell = function (S, i) {
    const u = unit(S, i); const b = u.biz; const m = b.mine; if (!m) return 'Not possible'; const amt = L.ownOffer(S, i);
    const x = L.makePitch(S, i, b.t, b.v); const p = L.person(S, x.id); L.ownFire(S, i, true, 2); L.ownFire(S, i, true);
    S.cash += amt; S.ledger.rent += amt; S.stats.bizSold = (S.stats.bizSold || 0) + 1;
    const name = b.name; b.mine = null;
    Object.assign(b, { owner: p.id, rent: Math.round(base(S, u) * L.bizDef(b).fixed / 10) * 10, share: L.BIZ_SHARE, skill: x.skill, lease: 24, leaseEnd: S.day + 720, owed: 0, since: S.day, low: 0 });
    p.status = 'owner'; p.biz = i; p.moveIn = S.day; p.landMood = 6; p.happy = 70; p.hist.push({ d: S.day, t: `Bought ${name}` });
    L.mail(S, { cat: 'building', from: p.first + ' ' + p.last, ref: p.id, subject: `You sold ${name}`, body: `${p.first} bought ${name} for ${L.fmt(S, amt)} and now rents the space from you: ${L.fmt(S, b.rent)} a month plus ${Math.round(b.share * 100)}% of sales, on a 2-year lease.` });
    L.xp && L.xp(S, 60, 'business'); return null;
  };
  L.ownClose = function (S, i) { const b = unit(S, i).biz; if (!b || !b.mine) return; L.ownFire(S, i, true, 2); L.ownFire(S, i, true); const n = b.name; L.bizClose(S, i, 'quiet'); L.note(S, `You closed ${n}.`, 'info'); };

  L.ownDay = function (S, i) {
    const u = unit(S, i); const b = u.biz; const m = b.mine; const T = L.bizDef(b);
    if (!b.patch || b.patch.until <= S.day) { b.patch = null; if (R() < .006 * T.swing) b.patch = { until: S.day + ri(30, 60), amt: ri(15, 28) }; }
    b.h = clamp(b.h + (L.bizTarget(S, i) - b.h) * .04 + (R() - .5) * 2.4 * T.swing, 0, 100);
    const d = L.ownDayMoney(S, i); S.cash += d.t - d.g; m.mT += d.t; m.mG += d.g; m.today = d.t; S.stats.bizTake = (S.stats.bizTake || 0) + d.t;
    if (m.special && m.special.until <= S.day) m.special = null;
    const q = L.ownStaff(S, b);
    L.ownCrew(S, b).forEach(q => { q.landMood = (q.landMood || 0) * .985; q.happy = clamp(Math.round(60 + clamp(q.landMood || 0, -30, 20) + (b.h - 50) / 5 + (has(q, 'easygoing') ? 6 : 0) - (has(q, 'complainer') ? 6 : 0) + (L.ownPerk && L.ownPerk(q, 'steady') ? 10 : 0)), 0, 100);
      if (q.happy < 20 && R() < .03 && !S.events.some(e => e.kind === 'own_quit')) L._ev(S, 'own_quit', `${q.first} quits`, `${q.first} hands in their apron. "I can't keep doing this. I'm leaving ${b.name}."`, ['a', 'b'], { bu: i, own: 1, s: q.id }); });
    if (q) m.tired = 0; else m.tired = (m.tired || 0) + (m.hours === 0 ? .3 : 1);
    if (b.h < 25 && !(m.warnCd > S.day)) { m.warnCd = S.day + 45; L.mail(S, { cat: 'building', from: b.name, subject: `${b.name} is struggling`, body: `Customers are staying away and the takings are low. Try a special, better stock, lower prices or new staff.` }); (S.toasts = S.toasts || []).push(`${b.name} is struggling`); }
    u.cond = clamp(u.cond - .02, 5, 100);
  };
  // month end: wages and running costs; two lines on the statement
  L.ownMonth = function (S) {
    let rows = [], income = 0, profit = 0;
    L.bizList(S).forEach(i => { const b = unit(S, i).biz; const m = b.mine; if (!m || !b.t) return;
      const frac = Math.min(1, (S.day - b.since) / 30); const w = Math.round(L.ownWage(S, b) * frac), r = Math.round(L.ownRun(S, i) * frac);
      S.cash -= w + r; const p = m.mT - m.mG - w - r; m.hist.push({ d: S.day, t: m.mT, g: m.mG, w, r, p }); if (m.hist.length > 12) m.hist.shift(); m.last = m.hist[m.hist.length - 1];
      rows.push([`${b.name} takings`, m.mT], [`${b.name} costs`, -(m.mG + w + r)]); income += m.mT; profit += p; m.mT = 0; m.mG = 0; });
    return rows.length ? { rows, income, profit } : null;
  };
  // tenants like a discount
  const oldMood = L.bizMood;
  L.bizMood = function (S, ui, p, only) { let x = oldMood.apply(this, arguments); L.bizList(S).forEach(i => { if (only != null && i !== only) return; const b = unit(S, i).biz; if (b.mine && b.t && b.mine.disc) x += 2; }); return clamp(x, -10, 8); };
  const oldStale = L.eventStale;
  L.eventStale = function (S, e) { const d = e.data || {}; if (d.own) { const u = unit(S, d.bu); if (!u || !u.biz || !u.biz.mine || !u.biz.t) return true; if (d.s && (!L.person(S, d.s) || L.person(S, d.s).status !== 'staff')) return true; if (d.q && (!L.person(S, d.q) || L.person(S, d.q).status !== 'tenant')) return true; return false; } return oldStale(S, e); };

  // ---------- events for your own business ----------
  const staffOf = (S, b) => L.ownStaff(S, b);
  const DEFS = {
    // staff
    own_raise: { cd: 240, when: (S, b) => staffOf(S, b) && S.day - b.since > 90, t: 'A raise?', x: (S, b) => `${staffOf(S, b).first} asks for a raise. "I've been working hard at ${b.name}."`,
      c: (S, d, b, s) => [C('10% raise', E(s, 8), () => { s.wage = Math.round(s.wage * 1.1 / 10) * 10; return `${s.first} now earns ${L.fmt(S, s.wage)} a month.`; }), C('A one-off bonus', E(s, 4), () => `${s.first} is pleased.`, { cost: Math.round(s.wage * .3 / 10) * 10 }), C('Not now', E(s, -8), () => `${s.first} looks disappointed.`, { risk: true })] },
    own_sick: { cd: 150, when: (S, b) => staffOf(S, b), t: 'Off sick', x: (S, b) => `${staffOf(S, b).first} is ill and can't work for three days.`,
      c: (S, d, b, s) => [C('Work there yourself', E(s, 3), () => { b.mine.tired = (b.mine.tired || 0) + 10; return 'You run the counter for three days. Exhausting, but open.'; }), C('Close for three days', E(s, 2), () => { b.mine.closed = S.day + 3; return 'A note on the door: back on Monday.'; }), C('Call in a temp', E(s, 2), () => 'A temp covers. Customers barely notice.', { cost: 200 })] },
    own_star: { cd: 200, when: (S, b) => staffOf(S, b) && b.h > 60, t: 'Employee of the month', x: (S, b) => `Customers keep praising ${staffOf(S, b).first}. Several reviews mention them by name.`,
      c: (S, d, b, s) => [C('Give them a bonus', E(s, 8), () => { bump(b, 3); return `${s.first} beams.`; }, { cost: Math.round(s.wage * .2 / 10) * 10 }), C('Say thank you', E(s, 3), () => 'A heartfelt thank you goes a long way.')] },
    own_tired: { cd: 120, when: (S, b) => !staffOf(S, b) && (b.mine.tired || 0) > 60, t: 'You are exhausted', x: (S, b) => `Running ${b.name} yourself every day is wearing you out. Customers notice the slow service.`,
      c: (S, d, b) => [C('Shorter opening hours', [], () => { b.mine.hours = 0; b.mine.tired = 30; return 'You close a bit earlier and get some rest.'; }), C('Take a week off', [], () => { b.mine.closed = S.day + 7; b.mine.tired = 0; return `${b.name} closes for a week. You sleep a lot.`; }), C('Push on', [], () => { bump(b, -5); return 'Coffee. More coffee.'; })] },
    // customers and reviews
    own_critic: { cd: 300, when: (S, b) => b.t === 'cafe' || b.t === 'bar', t: 'A critic at the door', x: (S, b) => `Word is a well-known food critic is coming to ${b.name} tonight.`,
      c: (S, d, b) => [C('Best table and free dessert', [], () => { if (R() < (b.mine.stock === 2 ? .8 : .55)) { bump(b, 15); b.mine.boost = S.day + 30; return 'A glowing review! The phone keeps ringing.'; } bump(b, 2); return 'A polite, forgettable review.'; }, { cost: 80, risk: true }), C('Treat them like anyone else', [], () => { if (R() < (b.mine.stock === 2 ? .55 : .35)) { bump(b, 10); return 'They loved the honesty. A good review.'; } bump(b, -6); return '"Fine, if you\'re passing." Ouch.'; }, { risk: true })] },
    own_viral: { cd: 300, when: (S, b) => b.h > 50, t: 'Going viral', x: (S, b) => `A video filmed at ${b.name} is going viral. People are lining up to see it for themselves.`,
      c: (S, d, b) => [C('Lean into it', [], () => { b.mine.boost = S.day + 21; bump(b, 8); return 'Busy, busy, busy.'; }), C('Keep things normal', [], () => { bump(b, 4); return 'A few new regulars stick around.'; })] },
    own_angry: { cd: 150, when: () => true, t: 'An angry customer', x: (S, b) => `A customer is shouting at the counter of ${b.name} and threatening a one-star review.`,
      c: (S, d, b, s) => [C('Refund and apologise', E(s, 2), () => { bump(b, 2); return 'They leave calmer, with a voucher.'; }, { cost: 60 }), C('Stand your ground', E(s, -1), () => { if (R() < .5) { bump(b, -6); return 'The review is brutal.'; } return 'Other customers back you up.'; }, { risk: true })] },
    own_regular: { cd: 200, when: (S, b) => b.t !== 'studio' && ts(S).length, data: S => { const q = pick(ts(S)); return q ? { q: q.id } : null; }, t: 'A regular from upstairs', x: (S, b, d) => `${L.person(S, d.q).first} from the building comes to ${b.name} every day and asks if neighbours could get a little discount.`,
      c: (S, d, b) => { const q = L.person(S, d.q); return [C('Neighbours get 10% off', ts(S).map(z => [z, z === q ? 5 : 2]), () => { b.mine.disc = true; return 'A sign on the counter: residents 10% off.'; }), C('Just for them', [[q, 4]], () => 'A wink and a smaller bill.'), C('No discounts', [[q, -3]], () => `${q.first} still comes. Less often.`)]; } },
    // suppliers and stock
    own_late: { cd: 120, when: (S, b) => b.t !== 'studio', t: 'Delivery is late', x: (S, b) => `The supplier for ${b.name} is a day late. Shelves are looking empty.`,
      c: (S, d, b) => [C('Pay for an express run', [], () => 'Stock arrives by lunchtime.', { cost: 150 }), C('Make do', [], () => { bump(b, -6); return 'Sold out of half the menu.'; })] },
    own_deal: { cd: 200, when: (S, b) => b.t !== 'studio', t: 'A bulk deal', x: (S, b) => `A supplier offers ${b.name} a bulk deal: pay now, and your stock is 15% cheaper for two months.`,
      c: (S, d, b) => [C('Take the deal', [], () => { b.mine.cogsK = .85; b.mine.cogsUntil = S.day + 60; return 'The storeroom is full.'; }, { cost: Math.round(base(S, unit(S, d.bu)) * .6 / 50) * 50 }), C('No thanks', [], () => 'You stick with weekly orders.')] },
    own_price: { cd: 240, when: (S, b) => b.t !== 'studio', t: 'Prices are going up', x: (S, b) => `Your main supplier is raising prices by 10%.`,
      c: (S, d, b) => [C('Accept it', [], () => { b.mine.cogsK = 1.1; b.mine.cogsUntil = S.day + 120; return 'Stock costs a bit more for a while.'; }), C('Find a new supplier', [], () => { if (R() < .5) return 'The new one is just as good, and cheaper!'; bump(b, -6); b.mine.cogsK = .95; b.mine.cogsUntil = S.day + 90; return 'Cheaper, but customers notice the difference.'; }, { risk: true }), C('Raise your prices', [], () => { b.mine.price = 2; return 'Prices go up on the board.'; })] },
    own_spoil: { cd: 200, when: (S, b) => (b.t === 'cafe' || b.t === 'shop') && !(b.up || {}).fridge, t: 'Spoiled stock', x: (S, b) => `The old fridge at ${b.name} gave up overnight. Some stock is ruined.`,
      c: (S, d, b) => [C('Replace the stock', [], () => 'Restocked by noon.', { cost: Math.round(base(S, unit(S, d.bu)) * .3 / 10) * 10 }), C('Sell what\'s left', [], () => { bump(b, -5); return 'A thin menu today.'; })] },
    // competition and the city
    own_rival: { cd: 300, when: (S, b) => S.day - b.since > 60, t: 'A rival opens', x: (S, b) => `A new ${L.bizKind(b).toLowerCase()} has opened around the corner from ${b.name}.`,
      c: (S, d, b) => [C('Run a campaign', [], () => { b.mine.special = { k: 'ads', until: S.day + 21 }; return 'Posters all over the street.'; }, { cost: L.ownSpecialCost(S, d.bu, 'ads') }), C('Lower your prices', [], () => { b.mine.price = 0; return 'Cheaper than the newcomer.'; }), C('Ignore them', [], () => { b.patch = { until: S.day + 40, amt: 12 }; return 'Some customers drift away.'; })] },
    own_inspect: { cd: 300, when: (S, b) => b.t !== 'studio', t: 'Health inspection', x: (S, b) => `A health inspector is visiting ${b.name} next week.`,
      c: (S, d, b) => { const u = unit(S, d.bu); const ok = () => R() < (u.cond > 60 ? .8 : .5) + (b.mine.stock === 0 ? -.15 : 0); return [C('Deep clean first', [], () => { bump(b, 3); return 'Spotless. Full marks.'; }, { cost: 250 }), C('Let them come', [], () => { if (ok()) return 'A pass, with a few notes.'; S.cash -= 500; S.ledger.other += 500; bump(b, -8); return `A fine of ${L.fmt(S, 500)}, and the score is on the door.`; }, { risk: true })]; } },
    own_festival: { cd: 300, when: () => true, t: 'Street festival', x: (S, b) => `There's a street festival this weekend, right outside ${b.name}.`,
      c: (S, d, b) => [C('Set up a stand outside', [], () => { b.mine.boost = S.day + 7; bump(b, 5); return 'Queues all weekend.'; }, { cost: 200 }), C('Stay as normal', [], () => { bump(b, 2); return 'A few extra customers wander in.'; })] }
  };
  Object.keys(DEFS).forEach(k => { L.EV_EXTRA[k] = (S, d) => { const u = unit(S, d.bu); if (!u || !u.biz || !u.biz.mine) return null; return DEFS[k].c(S, d, u.biz, L.ownStaff(S, u.biz)); }; });
  L.EV_EXTRA.own_quit = (S, d) => { const u = unit(S, d.bu); if (!u || !u.biz || !u.biz.mine) return null; const b = u.biz; const s = L.person(S, d.s);
    const sl = b.mine.staff2 === d.s ? 2 : 1;
    return [C(sl === 2 ? 'Let them go' : 'Work there yourself for now', [], () => { L.ownFire(S, d.bu, true, sl); return sl === 2 ? `${s.first} leaves ${b.name}.` : `You take over the counter at ${b.name}.`; }), C('Offer a 15% raise to stay', E(s, 15), () => { if (R() < .6) { s.wage = Math.round(s.wage * 1.15 / 10) * 10; return `${s.first} stays.`; } L.ownFire(S, d.bu, true, sl); return `${s.first} leaves anyway.`; }, { risk: true })]; };
  L.ownEvent = function (S, i) {
    const b = unit(S, i).biz; S.ownCd = S.ownCd || {};
    const opts = Object.keys(DEFS).filter(k => !(S.ownCd[k + i] > S.day) && (() => { try { return DEFS[k].when(S, b); } catch (e) { return false; } })()); if (!opts.length) return;
    const k = pick(opts); const extra = DEFS[k].data ? DEFS[k].data(S, b) : {}; if (!extra) return; S.ownCd[k + i] = S.day + (DEFS[k].cd || 150); S.lastBizEv = S.day;
    const s = L.ownStaff(S, b); const data = Object.assign({ bu: i, own: 1 }, s ? { s: s.id } : {}, extra);
    L._ev(S, k, DEFS[k].t, DEFS[k].x(S, b, data), ['a', 'b', 'c'], data);
  };
  L.ownDefs = DEFS;
})();
