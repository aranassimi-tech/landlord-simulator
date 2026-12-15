// Landlord Simulator — game logic (no DOM)
(function () {
  const L = LL;
  const R = Math.random;
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = a => a[Math.floor(R() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wpick = obj => { let t = 0; for (const k in obj) t += obj[k]; let r = R() * t; for (const k in obj) { r -= obj[k]; if (r <= 0) return k; } return Object.keys(obj)[0]; };
  L.util = { ri, pick, clamp, wpick };

  // ---------- avatars ----------
  L.SKIN = ['#ffd8b8', '#f3c39a', '#d9a066', '#b97a4a', '#8a5432', '#5e3a22'];
  L.HAIRC = ['#1a1414', '#4a2c1a', '#7a4a24', '#c48a3c', '#e8d080', '#d8d8d8', '#b8442c', '#5a5a6a', '#2b6cc4', '#c45a9a'];
  L.OUTFIT = ['#29adff', '#ff004d', '#00a85a', '#ffa300', '#7e2553', '#83769c', '#1d2b53', '#ab5236', '#ff77a8', '#5f574f', '#e8e8d0', '#ffec27'];
  L.AV = { hair: ['bald', 'short', 'long', 'curly', 'bun', 'mohawk', 'side', 'afro'], face: ['round', 'square', 'long'], eyes: ['dot', 'wide', 'sleepy'], beard: ['none', 'stubble', 'full', 'mustache'], glasses: ['none', 'round', 'shades'], hat: ['none', 'cap', 'beanie'], acc: ['none', 'headphones', 'toolbelt', 'scarf', 'necklace'] };
  L.randomAvatar = function (age, traits) {
    const t = traits || [];
    const old = age >= 60;
    const a = {
      skin: ri(0, 5), hair: pick(L.AV.hair), hairc: old && R() < .7 ? 5 : ri(0, R() < .15 ? 9 : 6),
      face: pick(L.AV.face), eyes: pick(L.AV.eyes), beard: R() < .35 ? pick(['stubble', 'full', 'mustache']) : 'none',
      glasses: R() < (old ? .6 : .2) ? (R() < .8 ? 'round' : 'shades') : 'none', hat: R() < .15 ? pick(['cap', 'beanie']) : 'none',
      outfit: ri(0, 11), acc: 'none'
    };
    if ((t.includes('loud_music') || t.includes('night_owl')) && R() < .5) a.acc = 'headphones';
    else if (t.includes('handy') && R() < .6) a.acc = 'toolbelt';
    else if (R() < .12) a.acc = pick(['scarf', 'necklace']);
    if (old && a.hair === 'mohawk') a.hair = 'short';
    return a;
  };

  // ---------- people ----------
  function group(age) { return age <= 25 ? 'young' : age <= 64 ? 'adult' : 'senior'; }
  L.group = group;
  function rollTraits(job, age) {
    const J = L.JOBS[job];
    const res = [J.fixed];
    const g = group(age);
    while (res.length < 3) {
      const w = {};
      for (const id in L.TRAITS) {
        if (res.includes(id)) continue;
        if (L.OPPOSITES.some(p => p.includes(id) && res.includes(p[0] === id ? p[1] : p[0]))) continue;
        w[id] = L.TRAITS[id].base * ((L.AGE_MODS[g] || {})[id] || 1) * (J.mods[id] || 1);
      }
      res.push(wpick(w));
    }
    return res;
  }
  L.rollTraits = rollTraits;
  L.jobsFor = function (age) {
    const g = group(age); const w = {};
    for (const id in L.JOBS) if (L.JOBS[id].groups[g]) w[id] = L.JOBS[id].groups[g];
    return w;
  };
  let pid = 1;
  L.makePerson = function (country, opts) {
    opts = opts || {};
    const C = L.COUNTRIES[country];
    const gr = R(); const age = opts.age || (gr < .28 ? ri(18, 25) : gr < .86 ? ri(26, 64) : ri(65, 84));
    const job = opts.job || wpick(L.jobsFor(age));
    const J = L.JOBS[job];
    const traits = opts.traits || rollTraits(job, age);
    const wage = Math.round((J.wage[0] + J.wage[1]) / 2 * (J.unstable ? 1 : (0.9 + R() * .2)) / 10) * 10;
    return {
      id: 'p' + (pid++) + '_' + Math.floor(R() * 1e6).toString(36), first: opts.first || pick(C.first), last: opts.last || pick(C.last), age, job, wage, traits,
      avatar: opts.avatar || L.randomAvatar(age, traits), known: [traits[0]], custom: !!opts.custom,
      status: 'free', unit: -1, mem: {}, hist: [], happy: 60, wantLease: L.wantLease(job, age)
    };
  };
  L.wantLease = function (job, age) { const r = R(); if (job === 'student' || job === 'influencer' || job === 'dj') return r < .6 ? 6 : 12; if (age >= 60 || job === 'retiree' || job === 'rhandyman') return r < .7 ? 24 : 12; if (age <= 25) return r < .45 ? 6 : 12; return r < .25 ? 6 : r < .65 ? 12 : 24; };
  L.leaseWish = p => p.wantLease || (p.wantLease = L.wantLease(p.job, p.age));
  L.budget = p => L.JOBS[p.job].unstable ? (L.JOBS[p.job].wage[0] + L.JOBS[p.job].wage[1]) / 2 * .35 : p.wage * .35;
  L.makePool = function (country, customs) {
    const pool = (customs || []).map(c => { const job = c.job && L.JOBS[c.job] ? c.job : undefined; let traits; if (c.traits && c.traits.length) { traits = c.traits.filter(t => L.TRAITS[t]); if (job && !traits.includes(L.JOBS[job].fixed)) traits.unshift(L.JOBS[job].fixed); } const p = L.makePerson(country, { first: c.first, last: c.last, age: c.age, avatar: c.avatar, job, traits, custom: true }); return p; });
    while (pool.length < 150) pool.push(L.makePerson(country));
    const rel = {};
    const n = pool.length;
    for (let i = 0; i < 26; i++) { const a = pool[ri(0, n - 1)], b = pool[ri(0, n - 1)]; if (a !== b) rel[relKey(a.id, b.id)] = 20; }
    for (let i = 0; i < 12; i++) { const a = pool[ri(0, n - 1)], b = pool[ri(0, n - 1)]; if (a !== b) rel[relKey(a.id, b.id)] = -20; }
    return { pool, rel };
  };
  L.noticeDays = (S, p) => (p && p.notice) || 30; L.noticeFor = () => 30;
  L.noticeText = (S, p) => L.noticeDays(S, p) > 30 ? 'three months' : 'one month';
  function relKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  L.relKey = relKey;

  // affinity of a toward b (a's feeling from living next to b)
  L.affinity = function (S, aTraits, bTraits, aId, bId) {
    let v = 0;
    for (const t of aTraits) {
      const T = L.TRAITS[t]; if (!T) continue;
      for (const l of T.likes) { if (l === '*') v += 2; else if (l === 'NOISY' ? bTraits.some(x => L.NOISY.includes(x)) : bTraits.includes(l)) v += 6; }
      for (const d of T.dislikes) { if (d === '*') v -= 3; else if (d === 'NOISY' ? bTraits.some(x => L.NOISY.includes(x)) : bTraits.includes(d)) v -= 10; }
    }
    if (bTraits.includes('social')) v += 3;
    if (bTraits.includes('easygoing')) v += 2;
    if (aId && bId && S.rel[relKey(aId, bId)]) v += S.rel[relKey(aId, bId)];
    return v;
  };

  // ---------- letters ----------
  L.letter = function (p) {
    const J = L.JOBS[p.job]; const V = L.VOICES[J.voice];
    const lines = [pick(V.hi), V.intro(p, J.name)];
    const hidden = p.traits.slice(1);
    let hints = 0;
    for (const t of hidden) if (R() < .6) { lines.push(pick(L.HINTS[t])); hints++; }
    if (!hints) lines.push(J.voice === 'casual' ? 'Your place looks sick, would love to live there.' : 'I would be glad to be considered for the apartment.');
    const w = L.leaseWish(p);
    lines.push(w === 6 ? pick(['I\'m looking for something short, around 6 months.', 'Ideally a short lease, about half a year.']) : w === 24 ? pick(['I\'m hoping to stay for a long time — two years or more.', 'I\'d like a long lease, I want to settle down.']) : pick(['A one-year lease would suit me well.', 'I\'m thinking about a year to start with.']));
    lines.push(pick(V.bye) + (J.voice === 'casual' ? '' : '\n' + p.first));
    return lines.join('\n');
  };

  // ---------- new game ----------
  L.loanPayment = (amt, rate, years) => { const r = rate / 100 / 12, n = years * 12; return amt * r / (1 - Math.pow(1 + r, -n)); };
  L.newGame = function (o) {
    const { pool, rel } = L.makePool(o.country, o.customs);
    return {
      v: 1, slot: o.slot, country: o.country, created: Date.now(),
      landlord: { name: o.name, avatar: o.avatar, traits: o.traits },
      day: 0, cash: L.START_SAVINGS, loan: null, building: null, livesIn: -1,
      pool, rel, reviews: [], rep: 3, log: [], inbox: [], hints: {}, guide: o.guide ? 1 : 0,
      stats: { rent: 0, housed: 0, evictions: 0, months: 0, profitBest: 0 },
      ledger: newLedger(), events: [], speed: 1, over: null, listings: L.makeListings()
    };
  };
  function newLedger() { return { rent: 0, loan: 0, costs: 0, repairs: 0, notices: 0, cleaning: 0, living: 0, other: 0, fees: 0, lateList: [], highlights: [] }; }
  L.makeListings = function (S) {
    const lvl = S && S.prog ? S.prog.lvl : 1; const out = []; const areas = Object.keys(L.AREAS);
    // types unlock by level; now and then a rare find shows up a few levels early
    const types = Object.keys(L.BUILDINGS).filter(t => (L.BUILDINGS[t].unlock || 1) <= lvl); const rare = Object.keys(L.BUILDINGS).filter(t => (L.BUILDINGS[t].unlock || 1) > lvl && L.BUILDINGS[t].unlock <= lvl + 6);
    const n = ri(4, 6); const used = {};
    // always include an affordable starter
    out.push({ type: 'small', area: pick(['suburbs', 'outskirts']), cond: ri(70, 90) }); used[out[0].type + out[0].area] = 1;
    while (out.length < n) { const t = pick(types), a = pick(areas); if (used[t + a]) continue; used[t + a] = 1; out.push({ type: t, area: a, cond: t === 'fixer' ? ri(35, 55) : ri(60, 92) }); }
    if (S && rare.length && R() < .35) out[out.length - 1] = { type: pick(rare), area: pick(areas), cond: ri(55, 85), rare: true };
    return out.map(x => Object.assign(x, { price: Math.round(L.BUILDINGS[x.type].price * L.AREAS[x.area].mult * (0.85 + x.cond / 100 * .2) / 1000) * 1000 }));
  };
  L.takeLoan = function (S, i) {
    const o = L.LOAN_OFFERS[i];
    S.cash += o.amount;
    S.loan = { amount: o.amount, rate: o.rate, years: o.years, payment: L.loanPayment(o.amount, o.rate, o.years), balance: o.amount, missed: 0, good: 0 };
  };
  L.buy = function (S, listing, name) {
    const B = L.BUILDINGS[listing.type];
    S.cash -= listing.price;
    S.building = {
      type: listing.type, area: listing.area, price: listing.price, name: name || B.name, paint: 0,
      units: B.mix.map((sz, i) => ({ i, size: sz, rent: Math.round(L.SIZES[sz].rent * L.AREAS[listing.area].mult * (B.rentMult || 1) / 10) * 10, setRent: null, cond: clamp(listing.cond + ri(-8, 8), 20, 100), tenant: null, notice: null, problems: [], cleanUntil: -1 }))
    };
    S.building.units.forEach(u => u.setRent = u.rent);
  };
  L.dateOf = d => ({ year: 2027 + Math.floor(d / 360), month: Math.floor(d / 30) % 12, day: d % 30 + 1 });
  L.WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  L.weekday = d => (d + 4) % 7; // 1 Jan 2027 is a Friday
  L.dateStr = d => { const x = L.dateOf(d); return `${x.day} ${L.MONTHS[x.month].slice(0, 3)} ${x.year}`; };
  L.person = (S, id) => S.pool.find(p => p.id === id);
  L.tenantOf = (S, u) => u.tenant ? L.person(S, u.tenant) : null;
  // ---------- building geometry (shared by logic and art) ----------
  L.GEO = { CH: 50, WALL: 5, STAIR: 34, UW: { s: 56, b1: 96, b2: 138, b3: 180, b4: 222, room: 44, loft: 150 }, ROOMS: { s: 1, b1: 2, b2: 3, b3: 4, b4: 5, room: 1, loft: 1 } };
  L.geom = function (S) {
    const B = L.BUILDINGS[S.building.type]; const units = S.building.units; const G = L.GEO;
    const rows = S.building.rows || B.rows || [units.length]; const inside = B.stair === 'inside';
    let idx = 0; const fl = [];
    rows.forEach((n, f) => { const ids = []; for (let k = 0; k < n && idx < units.length; k++) ids.push(idx++); fl.push({ f, ids, ws: ids.map(i => G.UW[units[i].size]) }); });
    const cells = [];
    if (!inside) {
      const half = Math.max(...fl.map(x => x.ws.reduce((a, b) => a + b, 0) / 2));
      // shorter floors stretch their apartments so every floor is full
      fl.forEach(({ f, ids, ws }) => { const sum = ws.reduce((a, b) => a + b, 0); const k0 = sum ? half * 2 / sum : 1; let x = -half; ids.forEach((i, k) => { const w = ws[k] * k0; cells[i] = { i, f, x, w }; x += w; }); });
      return { cells, floors: rows.length, maxL: half, maxR: half, stair: 'outside', fl };
    }
    // choose where each floor splits around the stairwell so the building is as narrow as possible
    const opts = fl.map(x => { const o = []; for (let k = 0; k <= x.ids.length; k++) { if (x.ids.length > 1 && (k === 0 || k === x.ids.length)) continue; o.push(k); } return o; });
    let best = null;
    const rec = (f, pick) => {
      if (f === fl.length) { let L = 0, Rr = 0; fl.forEach((x, j) => { const l = x.ws.slice(0, pick[j]).reduce((a, b) => a + b, 0); L = Math.max(L, l); Rr = Math.max(Rr, x.ws.reduce((a, b) => a + b, 0) - l); }); const tot = L + Rr + Math.abs(L - Rr) * .01; if (!best || tot < best.tot) best = { tot, L, R: Rr, pick: pick.slice() }; return; }
      for (const k of opts[f]) { pick.push(k); rec(f + 1, pick); pick.pop(); }
    };
    rec(0, []);
    const hs = G.STAIR / 2;
    fl.forEach((x, j) => {
      const nl = best.pick[j]; let p = -hs;
      // stretch each side of the stairwell to the widest floor, so no floor has empty space
      const lw = x.ws.slice(0, nl).reduce((a, b) => a + b, 0), rw = x.ws.slice(nl).reduce((a, b) => a + b, 0);
      const kl = lw ? best.L / lw : 1, kr = rw ? best.R / rw : 1;
      for (let k = nl - 1; k >= 0; k--) { const w = x.ws[k] * kl; p -= w; cells[x.ids[k]] = { i: x.ids[k], f: x.f, x: p, w }; }
      p = hs; for (let k = nl; k < x.ids.length; k++) { const w = x.ws[k] * kr; cells[x.ids[k]] = { i: x.ids[k], f: x.f, x: p, w }; p += w; }
    });
    return { cells, floors: rows.length, maxL: best.L + hs, maxR: best.R + hs, stair: 'inside', fl };
  };
  L.hasBalcony = (S, i) => (L.BUILDINGS[S.building.type].balconies || []).includes(i);
  L.neighbours = function (S, i) {
    const g = L.geom(S); const c = g.cells[i]; const out = [];
    g.cells.forEach(o => {
      if (!o || o.i === i) return;
      if (o.f === c.f && Math.abs(o.i - i) === 1) out.push(o.i);
      else if (Math.abs(o.f - c.f) === 1 && Math.min(c.x + c.w, o.x + o.w) - Math.max(c.x, o.x) >= 16) out.push(o.i);
    });
    return out;
  };
  function occTraits(S, ui) {
    if (S.livesIn === ui) return { traits: S.landlord.traits.map(t => L.LANDLORD_TRAITS[t].asTrait).filter(Boolean), id: 'landlord' };
    const p = L.tenantOf(S, S.building.units[ui]); return p ? { traits: p.traits, id: p.id, p } : null;
  }
  L.hasLT = (S, t) => S.landlord.traits.includes(t);
  L.fmt = (S, n) => L.COUNTRIES[S.country].fmt(n);
  L._ev = (...a) => ev(...a);
  L.trend = p => { const h = p.hTr; if (!h || h.length < 2) return 0; const d = h[h.length - 1] - h[0]; return d >= 2 ? 1 : d <= -2 ? -1 : 0; };
  L.react = function (S, id, v, auto) { if (!id) return; if (!auto) { const p = L.person(S, id); if (p) p.hQuiet = S.day + 1; } (S.reacts = S.reacts || []).push({ id, v }); if (S.reacts.length > 30) S.reacts.shift(); };
  L.mail = function (S, m) { S.inbox = S.inbox || []; S.inbox.unshift(Object.assign({ id: 'm' + S.day + '_' + Math.floor(R() * 1e6).toString(36), d: S.day, read: false, b: 0 }, m)); if (S.inbox.length > 200) { let k = S.inbox.length - 1; while (k > 0 && (S.inbox[k].act || S.inbox[k].cat === 'applications')) k--; S.inbox.splice(k, 1); } return S.inbox[0].id; };
  L.removeMail = function (S, f) { if (!S.inbox) return; S.inbox = S.inbox.filter(m => !f(m)); };
  L.dropAppMail = (S, ui, pid) => L.removeMail(S, m => m.cat === 'applications' && m.ref === pid && m.unit === ui);
  L.note = function (S, text, kind) { S.log.unshift({ d: S.day, t: text, k: kind || 'info' }); if (S.log.length > 80) S.log.pop(); };
  L.reveal = function (S, p, t, why) {
    if (!p || p.known.includes(t)) return false;
    p.known.push(t);
    L.note(S, `Discovered: ${p.first} is ${L.TRAITS[t].name.toLowerCase()}${why ? ' (' + why + ')' : ''}.`, 'reveal');
    S.ledger.highlights.push(`${p.first}: ${L.TRAITS[t].name} revealed`);
    return true;
  };

  // ---------- happiness ----------
  L.happyParts = function (S, ui) {
    const u = S.building.units[ui]; const p = L._hp || L.tenantOf(S, u); if (!p) return null;
    const parts = {};
    let nb = 0;
    for (const n of L.neighbours(S, ui)) { const o = occTraits(S, n); if (o) nb += L.affinity(S, p.traits, o.traits, p.id, o.id === 'landlord' ? null : o.id); }
    parts.neighbours = clamp(nb, -30, 25);
    parts.condition = (L.hasBalcony(S, ui) ? 3 + (p.traits.includes('smoker') || p.traits.includes('green') ? 3 : 0) : 0) + Math.round((u.cond - 60) / 4) - u.problems.reduce((s, pr) => s + Math.min(15, (S.day - pr.day + 1) * L.PROBLEMS[pr.type].mood * .6), 0);
    parts.rent = L.rentMood(S, ui, u.tenantRent, p);
    let land = (p.landMood || 0) + (L.hasLT(S, 'easygoing') ? 4 : 0) - (L.hasLT(S, 'strict') ? 4 : 0);
    parts.landlord = clamp(land, -25, 20);
    let base = 60;
    if (p.traits.includes('easygoing')) base += 10;
    if (p.traits.includes('complainer')) base -= 8;
    if (p.mem.offended) base -= 6;
    parts.base = base;
    return parts;
  };
  // rent vs market rent: cheaper gives a growing bonus, above ~105% the penalty grows fast. Over the tenant's budget adds a little stress.
  L.rentMood = function (S, ui, rent, p) {
    const u = S.building.units[ui]; const r = rent / Math.max(1, u.rent);
    let v = r <= 1 ? Math.min(25, 4 * (Math.exp(3.2 * (1 - r)) - 1)) : r > 1.05 ? -Math.min(60, 5 * (Math.exp(5 * (r - 1.05)) - 1)) : 0;
    if (p && v < 0 && p.traits.includes('pinch')) v *= 1.3;
    if (p && rent > L.budget(p)) v -= 6;
    if (p && !p.rc2 && p.status === 'tenant') v = Math.max(v, -12); // leases signed before the rent curve keep the old cap
    return Math.round(v);
  };
  L.rentWarn = 1.15;
  L.calcHappy = function (S, ui) {
    const pr = L.happyParts(S, ui); if (!pr) return 0;
    return clamp(Math.round(pr.base + pr.neighbours + pr.condition + pr.rent + pr.landlord), 0, 100);
  };

  // ---------- applicants ----------
  L.postNotice = function (S, ui, tier) {
    const u = S.building.units[ui]; const N = L.NOTICES[tier];
    S.cash -= N.cost; S.ledger.notices += N.cost;
    let n = ri(N.n[0], N.n[1]);
    if (S.rep < 2) n = Math.max(1, n - 1); if (S.rep >= 4.2) n += 1;
    const arrivals = [];
    for (let i = 0; i < n; i++) arrivals.push(S.day + ri(2, 9));
    u.notice = { tier, posted: S.day, arrivals: arrivals.sort((a, b) => a - b), apps: [] };
    L.note(S, `${N.name} notice posted for apartment ${ui + 1}.`);
  };
  function chooseApplicant(S, u) {
    const area = L.AREAS[S.building.area].bias;
    const taken = new Set(); S.building.units.forEach(x => { if (x.tenant) taken.add(x.tenant); (x.co || []).forEach(id => taken.add(id)); if (x.notice) x.notice.apps.forEach(a => { taken.add(a.id); if (a.co) taken.add(a.co); }); });
    const w = {};
    for (const p of S.pool) {
      if (p.status !== 'free' || taken.has(p.id) || p.mem.evicted || p.mem.left === S.day) continue;
      if (u.setRent > L.budget(p) * 1.1) continue;
      let x = (area[L.group(p.age)] || 1) * (area[p.job] || 1) * (L.magnet ? L.magnet(S, p, u) : 1);
      if (p.mem.happyEx) x *= 3; if (p.mem.rejected) x *= .5; if (p.custom) x *= 2;
      if (S.rep >= 4 && p.traits.includes('complainer')) x *= .6;
      if (u.setRent < L.budget(p) * .35) x *= .3; // rich people rarely pick cheap flats
      w[p.id] = x;
    }
    // friends applying together
    const ids = Object.keys(w); if (!ids.length) return null;
    return L.person(S, wpick(w));
  }
  L.chooseApplicant = chooseApplicant;
  L.QUESTIONS = {
    free: { q: 'What do you like to do in your free time?', traits: ['party', 'social', 'gossip', 'green', 'good_cook', 'loud_music', 'online', 'homebody'], no: ['Nothing special really, I read and watch series.', 'I keep it simple — walks, a bit of TV.'] },
    routine: { q: 'What does a normal day look like for you?', traits: ['night_owl', 'early_bird', 'night_shift', 'homebody', 'forgetful'], no: ['Pretty normal hours. Work, dinner, sleep.', 'Nothing unusual, regular days.'] },
    pets: { q: 'Any pets? Do you smoke?', traits: ['dog', 'cat', 'allergic', 'smoker'], no: ['No pets and no smoking.', 'Nope, neither.'] },
    neighbours: { q: 'How are you as a neighbour?', traits: ['quiet', 'complainer', 'easygoing', 'neat', 'messy', 'rights', 'watchful'], no: ['I get along with most people.', 'Friendly enough, I think!'] }
  };
  L.askQuestion = function (S, ui, pidv, key) {
    const u = S.building.units[ui]; const a = u.notice.apps.find(x => x.id === pidv); if (!a || a.asked) return;
    a.asked = key; u.notice.qs = (u.notice.qs || []).concat({ id: pidv, key, day: S.day + 1 });
  };
  function answerQuestions(S, u, i) {
    if (!u.notice || !u.notice.qs) return;
    u.notice.qs = u.notice.qs.filter(q => {
      if (q.day > S.day) return true;
      const a = u.notice.apps.find(x => x.id === q.id); const p = L.person(S, q.id); if (!a || !p) return false;
      const Q = L.QUESTIONS[q.key]; const hid = p.traits.slice(1).filter(t => Q.traits.includes(t));
      const ans = hid.length ? pick(L.HINTS[pick(hid)]) : pick(Q.no);
      a.answer = { q: Q.q, a: ans };
      L.mail(S, { cat: 'applications', from: p.first + ' ' + p.last, subject: 'Re: ' + Q.q, body: `"${Q.q}"\n\n${ans}`, unit: i, ref: p.id });
      return false;
    });
  }
  L.acceptApplicant = function (S, ui, pidv, lease, terms) {
    const u = S.building.units[ui]; const p = L.person(S, pidv);
    u.notice.apps.forEach(a => { L.dropAppMail(S, ui, a.id); if (a.id !== pidv) { const o = L.person(S, a.id); if (o) o.mem.rejected = true, o.mem.offended = true; } });
    u.notice = null; u.tenant = p.id; u.tenantRent = u.setRent;
    const wish = L.leaseWish(p); p.landMood0 = lease === wish ? 4 : -Math.abs(LL.LEASES.indexOf(lease) - LL.LEASES.indexOf(wish)) * 5; p.status = 'tenant'; p.rc2 = true; p.unit = ui; p.lease = lease; p.notice = L.noticeFor ? L.noticeFor(S, lease, terms && terms.notice) : 30; if (terms && terms.clauses) p.clauses = Object.assign({}, terms.clauses); p.leaseStart = S.day; p.owed = 0; p.slid = 0; p.discount = null; if (!p.decor && L.makeDecor) p.decor = L.makeDecor(p); p.leaseEnd = S.day + lease * 30; p.moveIn = S.day; p.revealIn = S.day + 60; p.landMood = p.landMood0; p.lowDays = 0; p.late = 0; p.leaving = null;
    p.hist.push({ d: S.day, t: 'Moved in' }); S.stats.housed++;
    L.note(S, `${p.first} ${p.last} moved into apartment ${ui + 1}.`, 'good'); L.react(S, p.id, 1);
    S.ledger.highlights.push(`${p.first} moved in`);
    p.happy = L.calcHappy(S, ui);
    // pre-existing relations reveal a little
    for (const n of L.neighbours(S, ui)) { const o = occTraits(S, n); if (o && o.p && S.rel[relKey(p.id, o.id)]) { const v = S.rel[relKey(p.id, o.id)]; L.note(S, `${p.first} and ${o.p.first} already know each other — ${v > 0 ? 'they are old friends!' : 'and they can\'t stand each other.'}`, v > 0 ? 'good' : 'bad'); } }
  };
  L.rejectApplicant = function (S, ui, pidv, polite) {
    const u = S.building.units[ui]; u.notice.apps = u.notice.apps.filter(a => a.id !== pidv);
    L.dropAppMail(S, ui, pidv);
    const p = L.person(S, pidv); p.mem.rejected = true; if (!polite) p.mem.offended = true; else p.mem.offended = false;
  };

  // ---------- moving out ----------
  L.moveOut = function (S, ui, reason) {
    const u = S.building.units[ui]; const p = L.tenantOf(S, u); if (!p) return;
    const h = p.happy;
    p.status = 'free'; p.unit = -1; p.mem.left = S.day; p.hist.push({ d: S.day, t: 'Moved out: ' + reason });
    if (reason === 'kicked out') { p.mem.evicted = true; addReview(S, p, 1, 'Kicked out with no notice. Avoid this landlord!'); S.stats.evictions++; }
    else if (reason === 'evicted for unpaid rent') { p.mem.evicted = true; addReview(S, p, 2, 'Got evicted over some late rent. Harsh.'); S.stats.evictions++; }
    else if (reason === 'evicted') { p.mem.evicted = true; addReview(S, p, h > 50 ? 3 : 2, h > 50 ? 'Had to leave. Fair enough, I guess.' : 'Got evicted. Not a great experience.'); S.stats.evictions++; }
    else { const st = h >= 75 ? 5 : h >= 60 ? 4 : h >= 45 ? 3 : h >= 30 ? 2 : 1; addReview(S, p, st, reviewText(st)); if (h >= 65) p.mem.happyEx = true; }
    // neighbours react
    for (const q of tenantsList(S)) { if (q.id === p.id) continue; const r = S.rel[relKey(p.id, q.id)] || 0; const aff = L.affinity(S, q.traits, p.traits); if (reason.includes('kick') || reason === 'evicted') { if (r > 0 || aff > 6) q.landMood = (q.landMood || 0) - 8; if (r < 0 || aff < -6) q.landMood = (q.landMood || 0) + 4; } }
    p.owed = 0; p.discount = null;
    u.tenant = null; u.tenantRent = null;
    u.cleanUntil = S.day + 3;
    const cost = Math.round(100 + (100 - u.cond) * 12);
    S.cash -= cost; S.ledger.cleaning += cost; u.cond = Math.max(u.cond, 88);
    L.note(S, `${p.first} moved out of apartment ${ui + 1} (${reason}). Cleaning and repairs: ${L.fmt(S, cost)}.`, reason.includes('kick') ? 'bad' : 'info');
    S.ledger.highlights.push(`${p.first} moved out`);
  };
  function tenantsList(S) { return S.building.units.map(u => L.tenantOf(S, u)).filter(Boolean); }
  L.tenantsList = tenantsList;
  function addReview(S, p, stars, text) {
    S.reviews.unshift({ d: S.day, who: p.first + ' ' + p.last[0] + '.', stars, text });
    if (S.reviews.length > 30) S.reviews.pop();
    const last = S.reviews.slice(0, 10);
    S.rep = Math.round((last.reduce((s, r) => s + r.stars, 0) + 3 * Math.max(0, 3 - last.length)) / (last.length + Math.max(0, 3 - last.length)) * 10) / 10;
    if (p.traits.includes('online')) { S.rep = clamp(S.rep + (stars >= 4 ? .3 : stars <= 2 ? -.4 : 0), 1, 5); }
  }
  L.addReview = addReview;
  function reviewText(st) {
    return pick({ 5: ['Best landlord ever. Fixes things fast!', 'Lovely building, great neighbours.', 'Would rent here again in a heartbeat.'], 4: ['Good place, a few hiccups.', 'Solid landlord, fair rent.'], 3: ['It was fine. Nothing special.', 'Okay place, noisy at times.'], 2: ['Repairs took forever.', 'The neighbours made my life hard.'], 1: ['Terrible. Never again.', 'Avoid. Just avoid.'] }[st]);
  }
  L.giveNotice = function (S, ui) {
    const p = L.tenantOf(S, S.building.units[ui]); if (!p || p.leaving) return;
    const nd = L.noticeDays ? L.noticeDays(S, p) : 30; p.leaving = { day: S.day + nd, reason: 'evicted' }; p.landMood = (p.landMood || 0) - 15;
    p.hist.push({ d: S.day, t: 'Given notice by landlord' });
    L.note(S, `You gave ${p.first} notice. They leave on ${L.dateStr(S.day + nd)}.`);
  };
  // unpaid rent is a valid reason to evict: a month's rent owed, or any debt after a final warning
  L.canEvict = (S, p, u) => (p.owed || 0) > 0 && ((p.owed || 0) >= u.tenantRent || !!p.finalWarn);
  L.kickOut = function (S, ui) {
    const u = S.building.units[ui]; const p = L.tenantOf(S, u); if (!p) return;
    if (L.canEvict(S, p, u)) { L.moveOut(S, ui, 'evicted for unpaid rent'); return; }
    S.rep = clamp(S.rep - .3, 1, 5);
    L.moveOut(S, ui, 'kicked out');
  };

  // ---------- problems ----------
  L.breakChance = function (S, u, p) {
    let c = 0.0045 * L.BUILDINGS[S.building.type].wear * (1.6 - u.cond / 100);
    if (p) { if (p.traits.includes('messy')) c *= 1.4; if (p.traits.includes('party')) c *= 1.3; if (p.traits.includes('neat')) c *= .7; if (p.traits.includes('dog')) c *= 1.2; }
    return c;
  };
  // old buildings need hard-to-find parts: repairs cost more
  L.oldFactor = S => L.BUILDINGS[S.building.type].rickety ? (L.BUILDINGS[S.building.type].repairMult || 1.5) : 1;
  L.repairOptions = function (S, ui, pi) {
    const u = S.building.units[ui]; const pr = u.problems[pi]; const kind = L.PROBLEMS[pr.type].kind;
    const neg = (L.hasLT(S, 'negotiator') ? .85 : 1) * L.oldFactor(S);
    const opts = [
      { id: 'slow', label: `Repair company, cheap and slow (${L.fmt(S, L.REPAIR.slow.cost * neg)}, ${L.repairDays ? L.repairDays(S, 'slow') : L.REPAIR.slow.days} days)` },
      { id: 'fast', label: `Repair company, fast (${L.fmt(S, L.REPAIR.fast.cost * neg)}, next day)` }
    ];
    if (S.landlord.traits.some(t => (L.LANDLORD_TRAITS[t].fixes || []).includes(kind))) opts.push({ id: 'self', label: `Fix it yourself (free, ${L.REPAIR.self.days} days)` });
    const handy = tenantsList(S).filter(t => t.known.includes('handy') && t.unit !== ui);
    for (const h of handy.slice(0, 2)) opts.push({ id: 'tenant:' + h.id, label: `Ask ${h.first} (handy) to fix it (${L.fmt(S, L.REPAIR.tenant.cost)}, ${L.REPAIR.tenant.days} days)` });
    opts.push({ id: 'ignore', label: 'Ignore it for now' });
    return opts;
  };
  L.repair = function (S, ui, pi, how) {
    const u = S.building.units[ui]; const pr = u.problems[pi]; const neg = (L.hasLT(S, 'negotiator') ? .85 : 1) * L.oldFactor(S);
    const p = L.tenantOf(S, u);
    if (how === 'ignore') { pr.ignored = true; if (pr.type === 'plumbing') (S.later = S.later || []).push({ day: S.day + 7, kind: 'leak_spread', data: { u: ui } }); if (p) p.landMood = (p.landMood || 0) - 3; return pr.type === 'plumbing' ? 'You left it. Water has a way of finding its way down…' : 'You decided to leave it for now.'; }
    if (how === 'slow' || how === 'fast') { const c = L.REPAIR[how].cost * neg; S.cash -= c; S.ledger.repairs += c; pr.fix = { until: S.day + (L.repairDays ? L.repairDays(S, how) : L.REPAIR[how].days), how }; if (p) p.landMood = (p.landMood || 0) + (how === 'fast' ? 4 : 1); return 'Repair company booked.'; }
    if (how === 'self') { pr.fix = { until: S.day + L.REPAIR.self.days + (S.landlordTired > S.day ? 1 : 0), how }; if (p) p.landMood = (p.landMood || 0) + 3; return 'You will fix it yourself.'; }
    if (how.startsWith('tenant:')) {
      const h = L.person(S, how.slice(7));
      if (h.happy >= 55) { S.cash -= L.REPAIR.tenant.cost; S.ledger.repairs += L.REPAIR.tenant.cost; pr.fix = { until: S.day + 2, how: 'tenant' }; h.landMood = (h.landMood || 0) + 2; return `${h.first} agreed to fix it.`; }
      h.landMood = (h.landMood || 0) - 2; return `${h.first} said no — they aren't happy enough with you right now.`;
    }
  };

  // ---------- events ----------
  // event: {kind, title, text, ids:{}, choices:[labels]}
  function hasT(p, t) { return p && p.traits.includes(t); }
  const QUIET = ['dinner', 'gossip', 'cleaner', 'burglar', 'leaving'];
  function ev(S, kind, title, text, choices, data) {
    if (QUIET.includes(kind)) { const e = { kind, title, text, choices, data: data || {} }; const out = L.resolveEvent(S, e, 0); const who = data && data.p ? (L.person(S, data.p) || {}).first : 'Tenant'; L.mail(S, { cat: 'tenants', from: who || 'Tenant', subject: title, body: text + (out && out !== 'Noted.' ? '\n\n' + out : '') }); if (kind === 'burglar' || kind === 'leaving') (S.toasts = S.toasts || []).push(title); return; }
    const evo = { kind, title, text, choices, data: data || {} }; S.events.push(evo); S.evMonth = (S.evMonth || 0) + 1; const cat = { late: 'bank', missed: 'bank', problem: 'building' }[kind] || 'tenants'; if (kind !== 'renew' && kind !== 'problem') evo.mailId = L.mail(S, { act: true, cat, from: cat === 'bank' ? 'The bank' : (data && (data.p || data.a || data.o) ? (L.person(S, data.p || data.a || data.o) || {}).first : 'Tenant') || 'Tenant', subject: title, body: text }); }
  function noiseMaker(p) { return ['loud_music', 'party', 'night_owl', 'dog'].find(t => p.traits.includes(t)); }
  function sensitive(p) { return ['quiet', 'night_shift', 'early_bird', 'homebody', 'complainer'].find(t => p.traits.includes(t)); }
  function rollEvents(S) {
    const units = S.building.units; const ts = tenantsList(S); if (!ts.length) return;
    // noise complaints between neighbours
    for (const p of ts) {
      const nm = noiseMaker(p); if (!nm) continue;
      for (const n of L.neighbours(S, p.unit)) {
        const q = L.tenantOf(S, units[n]); if (!q) continue; if (units[n].sound || units[p.unit].sound) continue;
        const s = sensitive(q); if (!s) continue; if (L.evCool && L.evCool(S, 'noise', p)) break;
        if (R() < .008 * (q.traits.includes('complainer') ? 1.6 : 1) * (L.ruleFactor ? L.ruleFactor(S, 'noise', p) : 1)) {
          const what = { loud_music: 'blasting music at 2am', party: 'throwing a loud party', night_owl: 'stomping around in the middle of the night', dog: 'letting their dog bark for hours' }[nm];
          S.lastEv = S.day; L.react(S, q.id, -1);
          ev(S, 'noise', 'Noise complaint', `${q.first} (apt ${q.unit + 1}) is fed up: ${p.first} (apt ${p.unit + 1}) keeps ${what}.`, [`Talk to ${p.first}`, `Give ${p.first} a firm warning`, 'Ignore it'], { a: q.id, b: p.id, t: nm, s });
          return;
        }
      }
    }
    const overdue = S.day - (S.lastEv || 0) > 24;
    if (!overdue && R() > .07) return; // a random event roughly every two weeks, and never more than ~25 days without one
    if (L.bigDecorEvent && R() < .06 && L.bigDecorEvent(S, ev)) return;
    const p = pick(ts);
    const opts = [];
    if (hasT(p, 'pinch')) opts.push('lowerrent');
    if (hasT(p, 'party') && (!L.ruleFactor || L.ruleFactor(S, 'partyask', p))) opts.push('partyask');
    if (hasT(p, 'green') && !S.building.plants) opts.push('plants');
    if ((hasT(p, 'forgetful') || hasT(p, 'night_owl')) && !p.mem.spareKey) opts.push('locked');
    if (hasT(p, 'cat') && (!L.ruleFactor || L.ruleFactor(S, 'lostcat', p))) opts.push('lostcat');
    if (hasT(p, 'smoker') && (!L.ruleFactor || R() < L.ruleFactor(S, 'smoke', p))) opts.push('smoke');
    if (hasT(p, 'good_cook')) opts.push('dinner');
    if (hasT(p, 'gossip')) opts.push('gossip');
    if (hasT(p, 'messy') && R() < (L.pestRate ? L.pestRate(S) : 1)) opts.push('pests');
    if (hasT(p, 'neat')) opts.push('cleaner');
    if (hasT(p, 'watchful')) opts.push('burglar');
    if (R() < .35) opts.push('paint');
    if (R() < (L.providerInfo && L.provNone && !L.provNone(S, 'cleaning') && L.providerInfo(S, 'cleaning').clean > 0 ? .1 : .3)) opts.push('trash'); if (!opts.length) opts.push('paint'); if (ts.length >= 2 && !S.building.wifi && S.day - (S.building.wifiAsk || -999) > 300) opts.push('wifi');
    if (L.evCool) { const pend = (S.events || []).concat(S.waiting || []); const o2 = opts.filter(k => !L.evCool(S, k, p) && !pend.some(e => e.kind === k)); opts.length = 0; opts.push(...(o2.length ? o2 : [])); }
    if (!opts.length) return;
    S.lastEv = S.day;
    if (L.storyOpts) L.storyOpts(S, p, opts);
    // avoid repeating the same kind of event: recent kinds are much less likely
    const hist = S.evHist || []; const wts = opts.map(k => hist.includes(k) ? (hist.slice(-4).includes(k) ? .08 : .35) : 1); let tw = wts.reduce((a, b) => a + b, 0), rr = R() * tw, k = opts[opts.length - 1]; for (let q = 0; q < opts.length; q++) { rr -= wts[q]; if (rr <= 0) { k = opts[q]; break; } }
    S.evHist = hist.concat(k).slice(-12);
    if (L.STORIES && L.STORIES[k]) { L.STORIES[k].start(S, p); return; }
    const nbs = L.neighbours(S, p.unit).map(n => L.tenantOf(S, units[n])).filter(Boolean);
    switch (k) {
      case 'lowerrent': ev(S, k, 'Rent request', `${p.first} asks politely: "Could you lower my rent by 10%? I'm watching every penny."`, ['Accept (-10% rent)', 'Decline'], { p: p.id }); break;
      case 'partyask': ev(S, k, 'Party request', `${p.first} wants to throw a big party on Saturday. "It'll be legendary!"`, ['Sure, have fun', 'Only until 22:00', 'No parties'], { p: p.id }); break;
      case 'plants': ev(S, k, 'Plants in the stairwell', `${p.first} asks if they can put plants in the stairwell to brighten it up.`, ['Yes, lovely', 'No, keep it clear'], { p: p.id }); break;
      case 'locked': ev(S, k, 'Locked out at 3am', `Your phone rings at 3am. ${p.first} is locked out — ${hasT(p, 'forgetful') ? 'they forgot their keys again' : 'they were out until late and lost their keys'}.`, ['Drive over with the spare key', 'Tell them to call a locksmith'], { p: p.id, t: hasT(p, 'forgetful') ? 'forgetful' : 'night_owl' }); break;
      case 'lostcat': S.building.fx = Object.assign(S.building.fx || {}, { cat: p.unit }); ev(S, k, 'Cat in the stairwell', `A cat is meowing in the stairwell. It turns out to be ${p.first}'s.${nbs.some(n => hasT(n, 'allergic')) ? ' A neighbour is sneezing loudly.' : ''}`, ['Bring it back to them', 'Ask them to keep it inside'], { p: p.id }); break;
      case 'smoke': ev(S, k, 'Smell of smoke', `There's cigarette smoke drifting from ${p.first}'s balcony into the neighbours' windows.`, ['Ask them to smoke further away', 'Let it be'], { p: p.id }); break;
      case 'dinner': ev(S, k, 'Dinner for the neighbours', `${p.first} cooked far too much and is handing out food to the whole building.`, ['Nice!'], { p: p.id }); break;
      case 'gossip': { const others = ts.filter(o => o.id !== p.id && o.traits.some(t => !o.known.includes(t))); if (!others.length) return; const o = pick(others); const t = pick(o.traits.filter(x => !o.known.includes(x))); ev(S, k, 'Juicy gossip', `${p.first} leans in: "Did you know ${o.first} is ${L.TRAITS[t].name.toLowerCase()}? Don't say I told you."`, ['Thanks for the tip'], { p: p.id, o: o.id, t }); break; }
      case 'pests': if (L.pestTreat && L.pestTreat(S, p)) { S.lastEv = S.day; break; } units[p.unit].fx = Object.assign(units[p.unit].fx || {}, { pests: 99999 }); ev(S, k, 'Pests!', `Neighbours report bugs coming from ${p.first}'s apartment.`, [`Pay pest control (${L.fmt(S, 250)})`, `Ask ${p.first} to clean up`], { p: p.id }); break;
      case 'cleaner': ev(S, k, 'Sparkling stairwell', `${p.first} cleaned the entire stairwell on their own initiative. It shines.`, ['Thank them'], { p: p.id }); break;
      case 'burglar': ev(S, k, 'Attempted break-in', `${p.first} spotted someone trying the front door at night and scared them off.`, ['Thank them'], { p: p.id }); break;
      case 'trash': { const sus = pick(ts); ev(S, k, 'Trash in the stairwell', `Someone keeps leaving trash bags in the stairwell. The neighbours suspect ${sus.first}.`, ['Hire a cleaner', 'Put up a sign', `Confront ${sus.first}`], { p: sus.id, guilty: sus.traits.includes('messy') || R() < .35 }); break; }
      case 'wifi': S.building.wifiAsk = S.day; ev(S, k, 'Shared WiFi?', `Several tenants ask if you could set up fast WiFi for the whole building.`, ['Yes, I pay', 'Split the cost with them', 'No'], { p: p.id }); break;
      case 'paint': { const col = pick([['mint green', '#bfeccf'], ['sunny yellow', '#ffe9a0'], ['sky blue', '#bfe0ff'], ['lilac', '#e2d2ff'], ['peach', '#ffd2bf'], ['deep teal', '#7fc4bc']]); ev(S, k, 'Paint request', `${p.first} asks: "Can I paint my bedroom ${col[0]}?"`, ['Yes, go ahead', 'No'], { p: p.id, col: col[1] }); break; }
    }
  }
  L.cancelNotice = function (S, ui) { const u = S.building.units[ui]; if (u.notice) u.notice.apps.forEach(a => L.dropAppMail(S, ui, a.id)); u.notice = null; };
  L.resolveEvent = function (S, e, c) {
    if (e.mailId) L.removeMail(S, m => m.id === e.mailId);
    const P = id => L.person(S, id); const d = e.data; const ch = L.hasLT(S, 'charming') ? 1.4 : 1;
    const mood = (p, v) => { if (p) p.landMood = (p.landMood || 0) + v; };
    let out = '';
    switch (e.kind) {
      case 'noise': {
        const a = P(d.a), b = P(d.b); L.reveal(S, b, d.t, 'noise complaint'); if (d.s !== a.traits[0]) L.reveal(S, a, d.s, 'complained about noise');
        if (c === 0) { if (R() < .55 * ch) { mood(a, 6); mood(b, -2); out = `${b.first} promised to keep it down.`; } else { mood(a, 2); mood(b, -4); out = `${b.first} shrugged. Not much changed.`; } }
        else if (c === 1) { mood(a, 8); mood(b, -10); out = `${b.first} is annoyed, but things are quieter.`; if (b.traits.includes('rights')) { mood(b, -5); out += ' They mention their rights twice.'; } }
        else { mood(a, -10); out = `${a.first} feels ignored.`; if (a.traits.includes('complainer')) { S.rep = clamp(S.rep - .1, 1, 5); } }
        break;
      }
      case 'lowerrent': { const p = P(d.p); L.reveal(S, p, 'pinch', 'asked for lower rent'); const u = S.building.units[p.unit]; if (c === 0) { u.tenantRent = Math.round(u.tenantRent * .9); mood(p, 12); out = 'Rent lowered. They are delighted.'; } else { mood(p, -6 / ch); out = 'They grumble but accept.'; } break; }
      case 'partyask': { const p = P(d.p); L.reveal(S, p, 'party', 'party request'); const nbs = L.neighbours(S, p.unit).map(n => L.tenantOf(S, S.building.units[n])).filter(Boolean); const pu = S.building.units[p.unit]; if (c < 2) pu.fx = Object.assign(pu.fx || {}, { party: S.day + (((5 - L.weekday(S.day) + 7) % 7) || 7), loud: c === 0 }); if (c === 0) { mood(p, 10); nbs.forEach(n => mood(n, n.traits.some(t => ['quiet', 'night_shift', 'early_bird', 'homebody'].includes(t)) ? -8 : 3)); S.building.units[p.unit].cond -= 4; out = 'The party was legendary. Some neighbours did not sleep.'; } else if (c === 1) { mood(p, 3); nbs.forEach(n => mood(n, -1)); out = 'A reasonable party. Everyone survived.'; } else { mood(p, -8); out = `${p.first} is disappointed.`; } break; }
      case 'plants': { const p = P(d.p); L.reveal(S, p, 'green', 'plant request'); if (c === 0) { mood(p, 8); tenantsList(S).forEach(t => mood(t, 2)); S.building.plants = true; out = 'The stairwell looks lovely now.'; } else { mood(p, -5); out = 'Fine. Plain stairwell it is.'; } break; }
      case 'locked': { const p = P(d.p); L.reveal(S, p, d.t, 'locked out at 3am'); if (c === 0) { mood(p, 10 * ch); out = 'You saved the night. They owe you one.'; } else { S.cash -= 0; mood(p, -4); out = 'They paid a locksmith and grumbled about it.'; } break; }
      case 'lostcat': { const p = P(d.p); if (S.building.fx) S.building.fx.cat = null; L.reveal(S, p, 'cat', 'lost cat'); const nbs = L.neighbours(S, p.unit).map(n => L.tenantOf(S, S.building.units[n])).filter(Boolean); nbs.forEach(n => { if (n.traits.includes('allergic')) L.reveal(S, n, 'allergic', 'sneezing at the cat'); }); mood(p, c === 0 ? 5 : -3); out = c === 0 ? 'Cat and owner happily reunited.' : 'The cat stays inside now.'; break; }
      case 'smoke': { const p = P(d.p); L.reveal(S, p, 'smoker', 'smoke drifting'); if (c === 0) { mood(p, -3); out = 'They agreed, a bit embarrassed.'; } else { L.neighbours(S, p.unit).forEach(n => mood(L.tenantOf(S, S.building.units[n]), -4)); out = 'The neighbours keep their windows shut.'; } break; }
      case 'dinner': { const p = P(d.p); L.reveal(S, p, 'good_cook', 'fed the building'); tenantsList(S).forEach(t => { mood(t, 3); L.react(S, t.id, 1); }); out = 'Everyone is full and happy.'; break; }
      case 'gossip': { const p = P(d.p), o = P(d.o); L.reveal(S, p, 'gossip', 'shared gossip'); L.reveal(S, o, d.t, 'gossip'); out = 'Noted.'; break; }
      case 'pests': { const p = P(d.p); L.reveal(S, p, 'messy', 'pests'); const fx = S.building.units[p.unit].fx || {}; if (c === 0) { S.cash -= 250; S.ledger.repairs += 250; fx.pests = 0; out = 'Pests gone.'; } else { mood(p, -5); S.building.units[p.unit].cond -= 5; fx.pests = S.day + 4; out = `${p.first} is cleaning up. The bugs should be gone in a few days.`; } break; }
      case 'cleaner': { const p = P(d.p); L.reveal(S, p, 'neat', 'cleaned the stairwell'); mood(p, 4); L.react(S, p.id, 1); out = 'They glow with pride.'; break; }
      case 'burglar': { const p = P(d.p); L.reveal(S, p, 'watchful', 'stopped a burglar'); mood(p, 4); L.react(S, p.id, 1); out = 'The building feels safer.'; break; }
      case 'paint': { const p = P(d.p); const u = S.building.units[p.unit]; if (c === 0) { mood(p, 6); u.wall = d.col; if (p.traits.includes('handy')) { L.reveal(S, p, 'handy', 'painted perfectly'); u.cond = Math.min(100, u.cond + 3); u.splat = false; out = 'They did a professional job. The bedroom looks great.'; } else { u.cond -= 2; u.splat = true; out = 'A bold colour choice — and a few drips on the floor.'; } } else { mood(p, -4); out = 'Plain walls it is.'; } break; }
      case 'renew': {
        const p = P(d.p); const u = S.building.units[p.unit];
        if (c === 3) { L.giveNotice(S, p.unit); out = `${p.first} will leave.`; break; }
        const newRent = Math.round(u.tenantRent * [1, 1.05, 1.1][c]);
        const ok = newRent <= L.budget(p) * 1.1 && (p.happy >= 40 + c * 8 || (c === 0 && p.happy >= 30));
        if (ok) { u.tenantRent = newRent; p.leaseEnd = S.day + p.lease * 30; if (c > 0) mood(p, -c * 3); p.hist.push({ d: S.day, t: 'Renewed lease' }); out = `${p.first} renewed the lease${c ? ' at the new rent' : ''}.`; }
        else { p.leaving = { day: S.day + (L.noticeDays ? L.noticeDays(S, p) : 30), reason: c ? 'rent raise' : 'unhappy' }; out = `${p.first} declined and will move out in ${L.noticeText(S, p)}.`; }
        break;
      }
      case 'late': {
        const p = P(d.p); if (!p || p.status !== 'tenant') break;
        if (c === 0) { mood(p, -1); if (R() < .8) { S.cash += d.amt; S.ledger.rent += d.amt; out = `${p.first} paid after the reminder.`; } else out = `${p.first} still hasn't paid.`; }
        else if (c === 1) { mood(p, -6 * (L.hasLT(S, 'charming') ? .7 : 1)); S.cash += d.amt; S.ledger.rent += d.amt; out = `${p.first} paid right away, looking sour.`; }
        else { mood(p, 6); p.late = Math.max(0, p.late - 1); out = `${p.first} is grateful. The rent is written off.`; }
        break;
      }
      case 'leaving': out = 'Noted.'; break;
      case 'missed': out = 'Noted.'; break;
    }
    return out;
  };

  // ---------- day tick ----------
  L.tick = function (S) {
    if (S.over) return;
    S.day++;
    if (L.runLater) L.runLater(S);
    if (L.decorTick && S.building) L.decorTick(S);
    const B = S.building; if (!B) return;
    // yearly ageing
    if (S.day % 360 === 0) S.pool.forEach(p => p.age++);
    B.units.forEach((u, i) => {
      const p = L.tenantOf(S, u);
      // notices
      answerQuestions(S, u, i);
      if (u.notice) {
        while (u.notice.arrivals.length && u.notice.arrivals[0] <= S.day) {
          u.notice.arrivals.shift(); const a = chooseApplicant(S, u);
          if (a) { const lt = L.letter(a); u.notice.apps.push({ id: a.id, letter: lt, day: S.day }); L.mail(S, { cat: 'applications', from: a.first + ' ' + a.last, subject: `Application for apartment ${i + 1}`, body: lt, unit: i, ref: a.id }); }
        }
      }
      // wear
      if (p || S.livesIn === i) {
        let w = .04 * L.BUILDINGS[B.type].wear; if (p) { if (p.traits.includes('messy')) w *= 1.8; if (p.traits.includes('party')) w *= 1.5; if (p.traits.includes('dog') || p.traits.includes('cat')) w *= 1.3; if (p.traits.includes('smoker')) w *= 1.3; if (p.traits.includes('neat')) w *= .5; }
        u.cond = clamp(u.cond - w * (L.wearMult ? L.wearMult(u) : 1) * (L.cleanWear ? L.cleanWear(S) : 1), 5, 100);
        if (R() < L.breakChance(S, u, p) && u.problems.length < 2) {
          let types = Object.keys(L.PROBLEMS).filter(t => !u.problems.some(x => x.type === t) && (!L.PROBLEMS[t].balconyOnly || L.hasBalcony(S, i)));
          if (L.hasBalcony(S, i) && L.BUILDINGS[B.type].rickety && !u.problems.some(x => x.type === 'balcony') && R() < .3) types = ['balcony'];
          if (p && p.job === 'electrician') types = types.filter(t => t !== 'electrical');
          if (u.up && u.up.bathroom && R() < .5) types = types.filter(t => t !== 'plumbing');
          if (L.seasonTypes) types = L.seasonTypes(S, types);
          if (types.length) {
            const t = pick(types); const pr = { type: t, day: S.day };
            // handy tenants fix small things in own apartment
            if (p && p.traits.includes('handy') && (t === 'wood' || t === 'appliance' || (t === 'plumbing' && p.job === 'plumber'))) {
              pr.fix = { until: S.day + (p.job === 'plumber' ? 0 : 2), how: 'own' }; L.reveal(S, p, 'handy', 'fixed their own ' + L.PROBLEMS[t].name.toLowerCase());
            } else if (p || S.livesIn === i) {
              if (p) L.react(S, p.id, -1);
              ev(S, 'problem', L.PROBLEMS[t].name, `${L.PROBLEMS[t].name} in apartment ${i + 1}${p ? ' (' + p.first + ')' : ' (your home)'}.`, null, { u: i, type: t });
            }
            u.problems.push(pr);
          }
        }
      }
      // finish repairs
      u.problems = u.problems.filter(pr => { if (pr.fix && pr.fix.until <= S.day) { L.note(S, `${L.PROBLEMS[pr.type].name} fixed in apartment ${i + 1}.`, 'good'); if (p) L.react(S, p.id, 1); return false; } return true; });
      if (u.fx && u.fx.party === S.day && p) L.neighbours(S, i).forEach(n => { const q = L.tenantOf(S, B.units[n]); if (q && q.traits.some(t => ['quiet', 'night_shift', 'early_bird', 'homebody'].includes(t))) { q.landMood = (q.landMood || 0) - 3; L.react(S, q.id, -1); } });
      if (!p) return;
      // ignored problems escalate
      u.problems.forEach(pr => { if (!pr.fix && S.day - pr.day > 10) u.cond = clamp(u.cond - .2, 5, 100); });
      // landlord mood drifts to 0
      p.landMood = (p.landMood || 0) * .985;
      p.happy = L.calcHappy(S, i);
      // live reaction when happiness moves noticeably (skipped right after a choice that already showed one)
      if (p.hLast == null || (p.hQuiet || 0) >= S.day) p.hLast = p.happy; else if (Math.abs(p.happy - p.hLast) >= 2) { L.react(S, p.id, p.happy > p.hLast ? 1 : -1, true); p.hLast = p.happy; }
      (p.hTr = p.hTr || []).push(Math.round(p.happy)); if (p.hTr.length > 8) p.hTr.shift();
      p.lowDays = p.happy < 22 ? (p.lowDays || 0) + 1 : 0;
      // trait reveal over time
      if (S.day >= p.revealIn) { const hid = p.traits.filter(t => !p.known.includes(t)); if (hid.length) L.reveal(S, p, hid[0], 'over time'); p.revealIn = S.day + 60; }
      // leaving
      if (p.leaving && p.leaving.day <= S.day) { L.moveOut(S, i, p.leaving.reason); return; }
      if (!p.leaving && p.lowDays > 25 && R() < .04 * (L.friendsOf && L.friendsOf(S, p).length ? .5 : 1) * (p.notice === 90 ? .8 : 1)) { p.leaving = { day: S.day + (L.noticeDays ? L.noticeDays(S, p) : 30), reason: 'unhappy' }; ev(S, 'leaving', 'Tenant gives notice', `${p.first} (apt ${i + 1}) has had enough and gives notice. They leave in ${L.noticeText(S, p)}.`, ['OK'], { p: p.id }); p.hist.push({ d: S.day, t: 'Gave notice (unhappy)' }); }
      else if (!p.leaving && R() < .0006 * (L.friendsOf && L.friendsOf(S, p).length ? .5 : 1)) { p.leaving = { day: S.day + (L.noticeDays ? L.noticeDays(S, p) : 30), reason: pick(['new job in another city', 'moving closer to family', 'buying their own place']) }; ev(S, 'leaving', 'Tenant gives notice', `${p.first} (apt ${i + 1}) is leaving: ${p.leaving.reason}. They move out in ${L.noticeText(S, p)}.`, ['OK'], { p: p.id }); }
      // lease end
      if (!p.leaving && p.leaseEnd <= S.day) {
        ev(S, 'renew', 'Lease renewal', `${p.first}'s ${p.lease}-month lease in apartment ${i + 1} is up. Rent is ${L.fmt(S, u.tenantRent)}. Their mood is ${Math.round(p.happy)}/100.`, ['Renew, same rent', 'Renew, +5% rent', 'Renew, +10% rent', 'Do not renew'], { p: p.id });
        p.leaseEnd = S.day + 9999;
      }
    });
    if (S.day % 30 !== 0) rollEvents(S);
    if (S.day % 30 === 0) return L.endMonth(S);
  };

  // ---------- month end ----------
  L.runningCosts = function (S) {
    const B = S.building; const neg = L.hasLT(S, 'negotiator') ? .85 : 1;
    return { utilities: 50 * B.units.length * neg, insurance: B.price * .0003 * neg, tax: B.price * .0006 };
  };
  L.endMonth = function (S) {
    const B = S.building; const L2 = S.ledger;
    const late = [];
    for (const u of B.units) {
      const p = L.tenantOf(S, u); if (!p) continue;
      let ch = .02;
      if (p.traits.includes('forgetful')) ch += .3; if (p.job === 'student') ch += .12;
      if (u.tenantRent > L.budget(p)) ch += .18; if (p.happy < 35) ch += .2;
      if (L.JOBS[p.job].unstable) { p.wage = L.util.ri(L.JOBS[p.job].wage[0], L.JOBS[p.job].wage[1]); if (u.tenantRent > p.wage * .5) ch += .4; }
      ch += (p.slid || 0) * .08; if (p.reminded && p.reminded > S.day) ch *= .5;
      if (p.traits.includes('pinch') && p.happy >= 35) ch = 0;
      if (L.hasLT(S, 'strict')) ch *= .7; if (L.hasLT(S, 'easygoing')) ch *= 1.2;
      // partial month for new tenants
      const frac = p.moveIn > S.day - 30 ? (S.day - p.moveIn) / 30 : 1;
      const disc = p.discount && p.discount.until > S.day ? 1 - p.discount.pct / 100 : 1; if (p.discount && p.discount.until <= S.day) p.discount = null;
      const amt = Math.round(u.tenantRent * frac * disc);
      if (amt <= 0) continue;
      if (L.splitRent ? L.splitRent(S, u, p, ch, amt) : R() < ch) { p.late++; L.react(S, p.id, 0); p.owed = (p.owed || 0) + amt; late.push({ id: p.id, amt }); p.hist.push({ d: S.day, t: 'Paid rent late' }); if (p.late >= 2 && p.traits.includes('forgetful')) L.reveal(S, p, 'forgetful', 'keeps forgetting rent'); }
      else { S.cash += amt; L2.rent += amt; S.stats.rent += amt; }
    }
    const rc = L.runningCosts(S); const costs = rc.utilities + rc.insurance + rc.tax;
    S.cash -= costs; L2.costs += costs;
    if (S.livesIn < 0) { S.cash -= L.LIVING_COST; L2.living += L.LIVING_COST; }
    // loan
    const lo = S.loan; let missed = false;
    if (lo && lo.balance > 0) {
      const pay = Math.min(lo.payment, lo.balance * (1 + lo.rate / 1200));
      if (S.cash >= pay) { S.cash -= pay; L2.loan += pay; const interest = lo.balance * lo.rate / 1200; lo.balance = Math.max(0, lo.balance - (pay - interest)); lo.paid = (lo.paid || 0) + 1; lo.good++; if (lo.balance <= 0) L.note(S, 'Your loan is fully paid off!', 'good'); if (lo.good >= 6 && lo.missed > 0) { lo.missed--; lo.good = 0; } }
      else { missed = true; lo.missed++; lo.good = 0; const fee = 250; S.cash -= fee; L2.fees += fee; }
    }
    S.stats.months++;
    const income = L2.rent; const out = L2.loan + L2.costs + L2.repairs + L2.notices + L2.cleaning + L2.living + L2.fees + L2.other;
    const sum = {
      month: L.dateOf(S.day - 1), income, rows: [['Rent collected', L2.rent], ['Loan payment', -L2.loan], ['Running costs', -L2.costs], ['Repairs', -L2.repairs], ['Notices', -L2.notices], ['Cleaning', -L2.cleaning], ['Your living cost', -L2.living], ['Late fees', -L2.fees]].filter(r => r[1]),
      profit: income - out, cash: S.cash,
      late: late.map(l => ({ id: l.id, amt: l.amt })),
      moods: B.units.map((u, i) => { const p = L.tenantOf(S, u); return p ? { id: p.id, apt: i + 1, happy: p.happy, prev: p.prevHappy == null ? p.happy : p.prevHappy } : null; }).filter(Boolean),
      highlights: L2.highlights.slice(0, 6), missed: missed ? lo.missed : 0, events: S.evMonth || 0, rep: S.rep, rep0: S.repPrev == null ? S.rep : S.repPrev
    };
    S.evMonth = 0; S.repPrev = S.rep;
    B.units.forEach(u => { const p = L.tenantOf(S, u); if (p) p.prevHappy = p.happy; });
    if (sum.profit > S.stats.profitBest) S.stats.profitBest = sum.profit;
    late.forEach(l => { const p = L.person(S, l.id); ev(S, 'late', 'Late rent', `${p.first} (apt ${p.unit + 1}) hasn't paid ${L.fmt(S, l.amt)} this month${p.late > 1 ? ` — late ${p.late} times now` : ''}.`, ['Friendly reminder', 'Firm warning', 'Let it slide this time'], { p: p.id, amt: l.amt }); });
    if (missed) {
      if (lo.missed >= 3) { S.over = { reason: 'The bank seized your building after three missed loan payments.', day: S.day }; }
      else ev(S, 'missed', lo.missed === 1 ? 'Missed loan payment' : 'Second missed payment!', lo.missed === 1 ? `You couldn't pay the bank ${L.fmt(S, lo.payment)}. A ${L.fmt(S, 250)} fee was added. This is a warning.` : `Second missed payment. Your credit is damaged. One more and the bank takes the building.`, ['OK'], {});
    }
    // happy tenants occasionally leave reviews
    tenantsList(S).forEach(p => { if (R() < .08) { const h = p.happy; const st = h >= 75 ? 5 : h >= 60 ? 4 : h >= 45 ? 3 : h >= 30 ? 2 : 1; addReview(S, p, st, reviewText(st)); } });
    if (S.day % 90 === 0) S.listings = L.makeListings(S);
    L.mail(S, { cat: 'bank', from: 'The bank', subject: `Statement for ${L.MONTHS[sum.month.month]} ${sum.month.year}`, body: sum.rows.map(r => r[0] + ': ' + L.fmt(S, r[1])).join('\n') + `\nProfit: ${L.fmt(S, sum.profit)}\nCash: ${L.fmt(S, sum.cash)}` });
    S.ledger = newLedger();
    return sum;
  };
  L.payExtra = function (S, amt) {
    const lo = S.loan; amt = Math.min(amt, lo.balance, S.cash); if (amt <= 0) return 0;
    S.cash -= amt; lo.balance -= amt;
    const left = Math.max(1, lo.years * 12 - (lo.paid || 0));
    lo.payment = lo.balance > 0 ? L.loanPayment(lo.balance, lo.rate, left / 12) : 0;
    L.note(S, `You paid ${L.fmt(S, amt)} extra on the loan. New monthly payment: ${L.fmt(S, lo.payment)}.`, 'good');
    return amt;
  };
  L.netWorth = S => S.cash + (S.building ? L.buildingValue(S) : 0) - (S.loan ? S.loan.balance : 0);
  L.buildingValue = S => { const B = S.building; const avg = B.units.reduce((s, u) => s + u.cond, 0) / B.units.length; return Math.round(B.price * (0.8 + avg / 100 * .25) / 1000) * 1000; };
})();
