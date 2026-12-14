// Landlord Simulator — V2 step 2: house rules, notice periods and service providers
(function () {
  const L = LL; const R = Math.random;
  const has = (p, t) => p && p.traits.includes(t);
  const pick = a => a[Math.floor(R() * a.length)];
  const mood = (S, p, v) => { p.landMood = (p.landMood || 0) + v; L.react(S, p.id, v > 1 ? 1 : v < -1 ? -1 : 0); };
  const SENS = ['quiet', 'night_shift', 'early_bird', 'homebody'];

  // ---------- house rules ----------
  // Each rule: options (first = V1 default), which tenants clash with a strict setting, and who likes it strict.
  L.RULES = {
    pets: { name: 'Pets', icon: 'paw', opts: [['allowed', 'Allowed'], ['no', 'No pets']], strict: { no: 1 }, clash: ['dog', 'cat'], fans: ['allergic', 'neat'],
      pro: { allowed: 'Pet owners are happy to live here', no: 'No lost cats, scratched doors or barking dogs' }, con: { allowed: 'Pets bring lost-cat drama and scratches', no: 'Pet owners may keep one secretly' } },
    smoking: { name: 'Smoking', icon: 'smoke', opts: [['allowed', 'Allowed'], ['outside', 'Outside only'], ['no', 'Not on the property']], strict: { outside: 1, no: 2 }, clash: ['smoker'], fans: ['allergic', 'neat'],
      pro: { allowed: 'Smokers feel welcome', outside: 'Half as many smoke complaints', no: 'No smoke complaints or smoke damage' }, con: { allowed: 'Smoke drifts to neighbours and stains walls', outside: 'Smokers sometimes light up on the stairs', no: 'Smokers may break the rule' } },
    parties: { name: 'Parties', icon: 'party', opts: [['ask', 'Ask me first'], ['allowed', 'Allowed'], ['no', 'No parties']], strict: { no: 1 }, clash: ['party', 'social'], fans: SENS,
      pro: { ask: 'You decide each party', allowed: 'No party requests to answer', no: 'Fewer party noise complaints' }, con: { ask: 'Party requests pop up now and then', allowed: 'Parties happen whenever tenants feel like it', no: 'Party people may throw one anyway' } },
    quiet: { name: 'Quiet hours', icon: 'moon', opts: [['none', 'None'], ['22', 'After 22:00']], strict: { 22: 1 }, clash: ['loud_music', 'party', 'night_owl'], fans: SENS,
      pro: { none: 'Night owls and music lovers feel free', 22: 'About 40% fewer noise complaints' }, con: { none: 'More noise complaints at night', 22: 'Loud tenants may break the rule' } }
  };
  L.CLAUSE_DEF = { pets: 'allowed', smoking: 'allowed', parties: 'ask', quiet: 'none' };
  // house rules are clauses in each tenant's lease, picked when signing
  L.clauses = p => Object.assign({}, L.CLAUSE_DEF, (p && p.clauses) || {});
  L.rules = S => Object.assign({}, L.CLAUSE_DEF, S.lastClauses || {});
  const lvl = (r, v) => L.RULES[r].strict[v] || 0;
  // used by logic.js to scale or skip events
  L.ruleFactor = function (S, what, p) {
    const ru = L.clauses(p);
    if (what === 'noise') return (ru.quiet === '22' ? .6 : 1) * (ru.parties === 'no' && p && has(p, 'party') ? .6 : 1);
    if (what === 'partyask') return ru.parties === 'ask' ? 1 : 0;
    if (what === 'party_free') return ru.parties === 'allowed' ? 1 : 0;
    if (what === 'lostcat') return ru.pets === 'no' ? 0 : 1;
    if (what === 'smoke') return ru.smoking === 'no' ? 0 : ru.smoking === 'outside' ? .5 : 1;
    return 1;
  };
  // ---------- notice periods ----------
  L.contract = S => Object.assign({ notice: 1 }, S.contract || {});
  L.noticeFor = (S, lease, months) => ((months || L.contract(S).notice) === 3 && lease >= 12) ? 90 : 30;

  // ---------- providers: contracts with electricity, water, cleaning, insurance and repair companies ----------
  // tiers: cost multiplier and quality. Contracts run 1-3 years; when one ends you compare offers and haggle, or drift onto a pricey flexible rate.
  L.PROVIDERS = {
    power: { name: 'Electricity', icon: 'bolt', base: 25, tiers: [{ cost: .8, outage: .004 }, { cost: 1, outage: .0012 }, { cost: 1.25, outage: 0, green: true }] },
    water: { name: 'Water', icon: 'drip', base: 15, tiers: [{ cost: .85, outage: .003 }, { cost: 1, outage: .001 }, { cost: 1.2, outage: 0, pure: true }] },
    cleaning: { name: 'Stairwell cleaning', icon: 'sparkle', base: 10, none: { cost: 0, clean: -1 }, tiers: [{ cost: .7, clean: -1 }, { cost: 1, clean: 0 }, { cost: 1.4, clean: 1 }] },
    insurance: { name: 'Insurance', icon: 'key', none: { cost: 0, cover: 0 }, tiers: [{ cost: .6, cover: .1 }, { cost: 1, cover: .25 }, { cost: 1.7, cover: .5 }] },
    repairs: { name: 'Repair company', icon: 'wrench', none: { cost: 1.5, days: 2, redo: .25 }, tiers: [{ cost: .8, days: 2, redo: .18 }, { cost: 1, days: 0, redo: .05 }, { cost: 1.35, days: -1, redo: 0, bonus: 2 }] },
    // pest control: with a contract, bugs and mice are rarer and treated for free
    pests: { name: 'Pest control', icon: 'bug', base: 5, none: { cost: 0, rare: 1, back: 1 }, tiers: [{ cost: .7, rare: .5, back: .3 }, { cost: 1, rare: .3, back: .1 }, { cost: 1.4, rare: .15, back: 0 }] }
  };
  L.COMPANIES = {
    usa: {
      insurance: [['Budget Shield', 'Cheapest premium: pays a tenth of every repair bill.'], ['HomeSafe Mutual', 'Solid cover: pays a quarter of every repair bill.'], ['Granite Premier', 'Expensive, but pays half of every repair bill.']],
      power: [['ValueVolt', 'Cheap power, but outages are common.'], ['MetroGrid', 'Reliable and fairly priced.'], ['GreenSpark Energy', 'Pricier, 100% green and never cuts out. Green-thumb tenants love it.']],
      water: [['AquaBasic', 'Cheap, but the pressure drops now and then.'], ['CityWater Co.', 'Steady supply at a normal price.'], ['ClearSpring Utilities', 'Filtered and always on. Tenants notice the difference.']],
      cleaning: [['QuickMop', 'Cheap, but the stairwell is often a bit grubby. Neat tenants notice.'], ['Shine & Co.', 'Clean stairs every week.'], ['Sparkle Premium', 'Spotless stairwell, slower wear. Everyone appreciates it.']],
      repairs: [["Handy Hank's", 'Cheap, but slow — and the fix doesn\'t always hold.'], ['FixRight Co.', 'Fair prices and decent work.'], ['Apex Property Care', 'Premium: a day faster, spotless work, tenants are impressed.']],
      pests: [['BugBusters', 'Cheap. Pests are rarer and treated free, but they sometimes come back.'], ['PestAway', 'Regular checks. Pests are rare, treated free and rarely return.'], ['Guardian Pest Pro', 'Premium: checks the whole building. Pests almost never show up.']]
    },
    sweden: {
      insurance: [['Sparskydd', 'Cheapest premium: pays a tenth of every repair bill.'], ['Trygghem', 'Solid cover: pays a quarter of every repair bill.'], ['Granit Försäkring', 'Expensive, but pays half of every repair bill.']],
      power: [['Billigström', 'Cheap power, but outages are common.'], ['Nordkraft', 'Reliable and fairly priced.'], ['Grönvind Energi', 'Pricier, 100% green and never cuts out. Green-thumb tenants love it.']],
      water: [['Vattenbas', 'Cheap, but the pressure drops now and then.'], ['Kommunvatten', 'Steady supply at a normal price.'], ['Källklar', 'Filtered and always on. Tenants notice the difference.']],
      cleaning: [['Snabbstäd', 'Cheap, but the stairwell is often a bit grubby. Neat tenants notice.'], ['Rent & Fint', 'Clean stairs every week.'], ['Glans Premium', 'Spotless stairwell, slower wear. Everyone appreciates it.']],
      repairs: [['Fixarn', 'Cheap, but slow — and the fix doesn\'t always hold.'], ['Hemservice Norr', 'Fair prices and decent work.'], ['Premiumbygg', 'Premium: a day faster, spotless work, tenants are impressed.']],
      pests: [['Krypkollen', 'Cheap. Pests are rarer and treated free, but they sometimes come back.'], ['Skadedjursväktarna', 'Regular checks. Pests are rare, treated free and rarely return.'], ['Husskydd Premium', 'Premium: checks the whole building. Pests almost never show up.']]
    }
  };
  L.PROV_KEYS = ['power', 'water', 'cleaning', 'insurance', 'repairs', 'pests'];
  // the contract for a provider type; buildings come with the previous owner's contracts, ending within the first year
  L.pcontract = function (S, k) {
    S.pc = S.pc || {};
    if (!S.pc[k] && k === 'pests') S.pc[k] = L.noneContract(S); // a new service: nobody starts with one
    if (!S.pc[k]) { const old = (S.providers || {})[k]; let h = 0; for (const ch of k + (S.landlord ? S.landlord.name : '')) h = (h * 31 + ch.charCodeAt(0)) | 0; S.pc[k] = { t: old != null ? old : 1, price: 1, start: S.day, end: S.day + 150 + Math.abs(h) % 200, len: 1 }; }
    return S.pc[k];
  };
  L.provider = (S, k) => L.pcontract(S, k).t;
  // optional services: cleaning, insurance and repairs can be dropped (tier -1)
  L.PROV_OPT = { cleaning: 1, insurance: 1, repairs: 1, pests: 1 };
  const NONE = { cleaning: ['No cleaning', 'The stairwell gets dirty unless you clean it yourself.'], insurance: ['No insurance', 'You pay every repair bill in full.'], repairs: ['Handyman per job', 'No contract: every job costs more, takes longer and fails more often.'], pests: ['No pest control', 'You pay for every treatment yourself, and pests come more often.'] };
  L.provNone = (S, k) => L.pcontract(S, k).t < 0;
  L.pestRate = S => L.providerInfo(S, 'pests').rare;
  // with a contract the company comes for free; returns true when it handled the pests. p: the tenant whose place has bugs, or null for the stairwell
  L.pestTreat = function (S, p) {
    if (L.provNone(S, 'pests')) return false; const info = L.providerInfo(S, 'pests'); const U = S.building.units;
    if (p) { const u = U[p.unit]; u.fx = Object.assign(u.fx || {}, { pests: S.day + 1 }); if (L.reveal && p.traits.includes('messy')) L.reveal(S, p, 'messy', 'pests');
      if (R() < info.back * (p.traits.includes('messy') ? 1 : .5)) { u.fx.pests = S.day + 8; L.neighbours(S, p.unit).forEach(n => { const q = L.tenantOf(S, U[n]); if (q) q.landMood = (q.landMood || 0) - 1; }); } }
    L.mail(S, { cat: 'building', from: info.name, subject: 'Pest control visit', body: p ? `Bugs were reported in ${p.first}'s apartment (${p.unit + 1}). We treated it. Covered by your contract.` : 'Mice were seen in the stairwell. We set traps and sealed the holes. Covered by your contract.' });
    return true;
  };
  L.canDrop = (S, k) => !!L.PROV_OPT[k] && !L.provNone(S, k) && L.pcontract(S, k).end - S.day <= 0;
  L.noneContract = S => ({ t: -1, price: 1, start: S.day, end: 1e9, len: 0 });
  L.dropProvider = (S, k) => { if (!L.canDrop(S, k)) return false; S.pc[k] = L.noneContract(S); return true; };
  L.providerInfo = (S, k, tier) => { const t = tier == null ? L.provider(S, k) : tier; if (t < 0) return Object.assign({ name: NONE[k][0], desc: NONE[k][1], tier: -1, none: true }, L.PROVIDERS[k].none); const c = (L.COMPANIES[S.country] || L.COMPANIES.usa)[k][t]; return Object.assign({ name: c[0], desc: c[1], tier: t }, L.PROVIDERS[k].tiers[t]); };
  L.flex = (S, k) => !L.provNone(S, k) && S.day > L.pcontract(S, k).end;
  L.priceMult = (S, k) => { const c = L.pcontract(S, k); return L.providerInfo(S, k).cost * c.price * (L.flex(S, k) ? 1.3 : 1); };
  L.provCost = function (S, k, t, price) { // monthly cost of a type at a tier and price factor
    if (t < 0) return 0; const B = S.building; const neg = L.hasLT(S, 'negotiator') ? .85 : 1; const m = L.PROVIDERS[k].tiers[t].cost * price;
    if (k === 'insurance') return B.price * .0003 * neg * m;
    if (k === 'repairs') return 0;
    return L.PROVIDERS[k].base * B.units.length * neg * m;
  };
  L.setProvider = (S, k, t) => { const c = L.pcontract(S, k); c.t = t; };
  L.earlyFee = (S, k) => { if (L.provNone(S, k)) return 0; const left = L.pcontract(S, k).end - S.day; return left > 60 ? Math.round(Math.max(150, L.provCost(S, k, L.provider(S, k), L.pcontract(S, k).price) * 2) / 10) * 10 : 0; };
  // offers change every month: three companies, prices drift ±12%
  L.offers = function (S, k) {
    const m = Math.floor(S.day / 30); return [0, 1, 2].map(t => { let h = 7 + t; const sd = k + ':' + m + ':' + t + (S.landlord ? S.landlord.name : ''); for (const ch of sd) h = (h * 31 + ch.charCodeAt(0)) | 0; const price = Math.round((.88 + (Math.abs(h) % 1000) / 1000 * .24) * 100) / 100; return Object.assign(L.providerInfo(S, k, t), { t, price }); });
  };
  L.LEN_DISC = { 1: 1, 2: .95, 3: .9 };
  // haggling: ask for 5% or 10% off. Returns the new price factor, or null if they won't budge; they may also withdraw after a hard push.
  // haggling: every offer has a hidden floor. Companies give a little, get annoyed when you push, and walk away if you keep pushing.
  const MARGIN = [.05, .08, .11]; // cheap, standard, premium tiers have more room to move
  L.haggleState = function (S, k, t, price) {
    const key = k + ':' + t + ':' + Math.floor(S.day / 30); S.haggle = S.haggle || {}; Object.keys(S.haggle).forEach(x => { if (!x.endsWith(':' + Math.floor(S.day / 30))) delete S.haggle[x]; });
    if (!S.haggle[key]) { const sk = L.sk ? L.sk(S, 'haggler') : 0; const m = (MARGIN[t] || .08) + (L.hasLT(S, 'negotiator') ? .03 : 0) + .02 * sk; S.haggle[key] = { price, base: price, floor: Math.round(price * (1 - m * (.6 + R() * .5)) * 100) / 100, rounds: 0, fails: 0 }; }
    return S.haggle[key];
  };
  L.haggle = function (S, st, pct) {
    st.rounds = (st.rounds || 0) + 1; const want = Math.round(st.price * (1 - pct / 100) * 100) / 100;
    const room = st.base - st.floor; const left = Math.max(0, (st.price - st.floor) / Math.max(.01, room)); // 1 = untouched, 0 = at the floor
    let ch = .15 + left * .55 - (pct >= 10 ? .2 : 0) - st.fails * .15; if (L.hasLT(S, 'charming')) ch += .06; if (L.hasLT(S, 'negotiator')) ch += .08; if (L.sk) ch += .04 * L.sk(S, 'haggler');
    if (want < st.floor) ch = Math.min(ch, .05); // below what they can do: almost never
    if (R() < Math.max(0, ch)) { st.price = Math.max(st.floor, want); return { ok: true }; }
    st.fails++;
    if (st.fails >= 2 && R() < (pct >= 10 ? .7 : .4)) { st.gone = true; return { ok: false, gone: true }; }
    if (st.fails >= 1 && pct >= 10 && R() < .35) { st.price = Math.min(st.base, Math.round(st.price * 1.03 * 100) / 100); return { ok: false, up: true }; }
    return { ok: false };
  };
  L.signProvider = function (S, k, t, price, years) {
    const fee = L.provider(S, k) !== t || L.pcontract(S, k).end - S.day > 60 ? L.earlyFee(S, k) : 0;
    if (fee) { S.cash -= fee; S.ledger.fees += fee; }
    S.pc[k] = { t, price: Math.round(price * L.LEN_DISC[years] * 100) / 100, start: S.day, end: S.day + years * 365, len: years };
    return fee;
  };

  const oldRC = L.runningCosts;
  L.runningCosts = function (S) {
    const rc = oldRC(S); const pm = k => L.provCost(S, k, L.provider(S, k), L.pcontract(S, k).price) * (L.flex(S, k) ? 1.3 : 1);
    rc.parts = { power: pm('power'), water: pm('water'), cleaning: pm('cleaning'), pests: pm('pests') }; rc.utilities = rc.parts.power + rc.parts.water + rc.parts.cleaning + rc.parts.pests; rc.insurance = pm('insurance'); return rc;
  };
  L.cleanWear = S => L.provNone(S, 'cleaning') ? 1.1 + (S.dirt || 0) * .003 : 1 - L.providerInfo(S, 'cleaning').clean * .1;
  const oldOF = L.oldFactor;
  L.oldFactor = S => oldOF(S) * L.priceMult(S, 'repairs') * (1 - L.providerInfo(S, 'insurance').cover);
  L.repairDays = (S, how) => Math.max(1, L.REPAIR[how].days + (how === 'slow' ? L.providerInfo(S, 'repairs').days : how === 'fast' ? (L.provNone(S, 'repairs') ? 1 : Math.min(0, L.providerInfo(S, 'repairs').days)) : 0));
  const oldRepair = L.repair;
  L.repair = function (S, ui, pi, how) {
    const pr = S.building.units[ui].problems[pi]; const type = pr && pr.type;
    const out = oldRepair.apply(this, arguments);
    if ((how === 'slow' || how === 'fast') && pr && pr.fix) {
      const info = L.providerInfo(S, 'repairs'); const p = L.tenantOf(S, S.building.units[ui]);
      if (info.bonus && p) p.landMood = (p.landMood || 0) + info.bonus;
      if (R() < info.redo) (S.rulLater = S.rulLater || []).push({ day: pr.fix.until + 4 + Math.floor(R() * 8), kind: 'redo', u: ui, type });
    }
    return out;
  };

  // ---------- happiness extras: notice security and green power ----------
  const oldParts = L.happyParts;
  L.happyParts = function (S, ui) {
    const pr = oldParts(S, ui); if (!pr) return pr; const p = L._hp || L.tenantOf(S, S.building.units[ui]);
    const cl = L.providerInfo(S, 'cleaning').clean; const dirt = L.provNone(S, 'cleaning') ? S.dirt || 0 : 0;
    pr.extra = (p.notice === 90 ? 3 : 0) + (L.providerInfo(S, 'power').green && has(p, 'green') ? 3 : 0) + (L.providerInfo(S, 'water').pure ? 1 : 0) + (dirt ? -Math.round(dirt / 30) - (has(p, 'neat') ? Math.round(dirt / 15) : 0) : cl < 0 && has(p, 'neat') ? -4 : cl > 0 ? 2 + (has(p, 'neat') ? 2 : 0) : 0); return pr;
  };

  // ---------- rule breaking ----------
  const BREAK = {
    pets: { no: p => has(p, 'dog') || has(p, 'cat') ? { what: `is secretly keeping a ${has(p, 'dog') ? 'dog' : 'cat'}`, title: 'A secret pet' } : null },
    smoking: { no: p => has(p, 'smoker') ? { what: 'has been smoking inside the apartment', title: 'Smoking indoors', cond: 2 } : null, outside: p => has(p, 'smoker') && R() < .5 ? { what: 'keeps smoking on the stairs', title: 'Smoking on the stairs' } : null },
    parties: { no: p => has(p, 'party') || (has(p, 'social') && R() < .4) ? { what: 'threw a party despite the no-party rule', title: 'A forbidden party', party: true } : null },
    quiet: { 22: p => p.traits.some(t => ['loud_music', 'party', 'night_owl'].includes(t)) ? { what: 'keeps making noise after 22:00', title: 'Quiet hours broken' } : null }
  };
  function rollBreaks(S) {
    if (S.events.some(e => e.kind === 'rulebreak')) return;
    const slack = 1 + Math.min(3, S.ruleSlack || 0) * .35;
    for (const p of L.tenantsList(S)) { const ru = L.clauses(p); for (const r of Object.keys(BREAK)) {
      const f = BREAK[r][ru[r]]; if (!f || R() > .0035 * slack) continue; const b = f(p); if (!b) continue;
      if (b.cond) S.building.units[p.unit].cond -= b.cond;
      if (b.party) { const u = S.building.units[p.unit]; u.fx = Object.assign(u.fx || {}, { party: S.day, loud: true }); }
      L._ev(S, 'rulebreak', b.title, `${p.first} (apt ${p.unit + 1}) ${b.what} — against their lease. The neighbours have noticed.`, ['Warn', 'Fine', 'Let it go'], { p: p.id, r }); return;
    } }
  }
  L.EV_EXTRA = L.EV_EXTRA || {};
  L.EV_EXTRA.rulebreak = function (S, d) {
    const p = L.person(S, d.p); if (!p || p.status !== 'tenant') return null; const def = L.RULES[d.r];
    const fans = L.tenantsList(S).filter(q => q !== p && def.fans.some(t => has(q, t)));
    return [
      { label: `Give ${p.first} a warning`, eff: [[p, -5]].concat(fans.map(q => [q, 2])), risk: true, go(S) { this.apply(S); S.ruleSlack = Math.max(0, (S.ruleSlack || 0) - 1); if (R() < .3) (S.rulLater = S.rulLater || []).push({ day: S.day + 20, kind: 'again', p: p.id, r: d.r }); return `${p.first} promises to follow the rules. We'll see.`; } },
      { label: 'Fine them', gain: 75, eff: [[p, -10]].concat(fans.map(q => [q, 3])), risk: has(p, 'rights'), go(S) { this.apply(S); S.cash += 75; S.ledger.rent += 75; S.ruleSlack = 0; if (has(p, 'rights') && R() < .5) (S.rulLater = S.rulLater || []).push({ day: S.day + 10, kind: 'dispute', p: p.id }); return `${p.first} paid the fine, sourly. Everyone knows the rules are real now.`; } },
      { label: 'Let it go', eff: [[p, 3]].concat(fans.map(q => [q, -3])), risk: true, go(S) { this.apply(S); S.ruleSlack = (S.ruleSlack || 0) + 1; return 'You look the other way. Others may start bending the rules too.'; } }
    ];
  };
  const LATER = {
    redo(S, x) { const u = S.building.units[x.u]; if (!u || u.problems.some(q => q.type === x.type && !q.fix)) return; u.problems.push({ type: x.type, day: S.day }); L.mail(S, { cat: 'building', from: 'Building', subject: 'The fix didn\'t hold', body: `${L.providerInfo(S, 'repairs').name} repaired the ${L.PROBLEMS[x.type].name.toLowerCase()} in apartment ${x.u + 1}, but it broke again.` }); },
    again(S, x) { const p = L.person(S, x.p); if (p && p.status === 'tenant' && !S.events.some(e => e.kind === 'rulebreak')) { const f = BREAK[x.r][L.clauses(p)[x.r]]; const b = f && f(p); if (b) L._ev(S, 'rulebreak', b.title + ' — again', `${p.first} (apt ${p.unit + 1}) ${b.what}. Again.`, ['Warn', 'Fine', 'Let it go'], { p: p.id, r: x.r }); } },
    dispute(S, x) { const p = L.person(S, x.p); if (!p || S.legalShield > S.day) return; S.cash -= 75; S.ledger.fees += 75; L.mail(S, { cat: 'bank', from: 'Tenant board', subject: 'Fine disputed', body: `${p.first} took the fine to the tenant board and won. You paid back ${L.fmt(S, 75)}.` }); L.reveal(S, p, 'rights', 'disputed a fine'); }
  };
  function contracts(S) {
    L.PROV_KEYS.forEach(k => { const c = L.pcontract(S, k); const left = c.end - S.day; const nm = L.PROVIDERS[k].name.toLowerCase();
      if (left === 30) { L.mail(S, { cat: 'bank', from: L.providerInfo(S, k).name, subject: `Your ${nm} contract ends soon`, body: `Your ${nm} contract ends on ${L.dateStr(c.end)}. Compare new offers under Money → Providers. If you do nothing, you move to a flexible rate that costs 30% more.` }); (S.toasts = S.toasts || []).push(L.PROVIDERS[k].name + ' contract ends in 30 days'); }
      if (left === -1) L.mail(S, { cat: 'bank', from: L.providerInfo(S, k).name, subject: `Now on a flexible ${nm} rate`, body: `Your ${nm} contract ended, so you now pay a flexible rate (+30%). Sign a new contract under Money → Providers.` });
    });
  }
  function waterOut(S) { const info = L.providerInfo(S, 'water'); if (!info.outage || R() > info.outage) return; L.tenantsList(S).forEach(p => mood(S, p, -2)); L.mail(S, { cat: 'building', from: info.name, subject: 'No water this morning', body: 'The water was off for a few hours. Tenants had to skip their showers and are grumbling.' }); (S.toasts = S.toasts || []).push('Water outage'); }
  // no power: a building-wide outage today, or the apartment's own electrical fault
  L.noPower = (S, i) => S.powerOut === S.day || (S.building.units[i] && S.building.units[i].problems.some(q => q.type === 'electrical' && !q.fix));
  function outages(S) {
    const info = L.providerInfo(S, 'power'); if (!info.outage || R() > info.outage) return;
    S.powerOut = S.day; // the whole building is dark for the day
    const ts = L.tenantsList(S); ts.forEach(p => mood(S, p, has(p, 'online') || has(p, 'homebody') ? -4 : -2));
    L.mail(S, { cat: 'building', from: info.name, subject: 'Power outage', body: `The power was out for several hours. ${ts.length ? 'Tenants are grumbling' : 'Luckily no one was home'}.` }); (S.toasts = S.toasts || []).push('Power outage');
  }
  // ---------- no cleaning service: the stairwell gets dirty ----------
  function dirtDay(S) {
    if (!L.provNone(S, 'cleaning')) { if (S.dirt) S.dirt = Math.max(0, S.dirt - 10); return; }
    const was = S.dirt || 0; const messy = L.tenantsList(S).filter(p => has(p, 'messy')).length;
    S.dirt = Math.min(100, was + 1 + messy * .25);
    if (was < 50 && S.dirt >= 50) { L.mail(S, { cat: 'building', from: 'Building', subject: 'A dirty stairwell', body: 'Dust, muddy footprints and a sticky handrail. Tenants are starting to notice.' }); (S.toasts = S.toasts || []).push('The stairwell is getting dirty'); }
    if (S.dirt >= 60 && !(S.pestsCd > S.day) && R() < .004 * S.dirt / 100 * L.pestRate(S) && !S.events.some(e => e.kind === 'stairpests')) { S.pestsCd = S.day + 60; if (L.pestTreat(S, null)) return; L._ev(S, 'stairpests', 'Mice in the stairwell', 'Crumbs and dust have attracted mice. Tenants have seen them by the bins and on the stairs.', ['a', 'b', 'c'], {}); }
  }
  L.cleanStairs = function (S) {
    if (!L.provNone(S, 'cleaning') || !(S.dirt > 0)) return null;
    if (S.landlordTired > S.day) return 'You are too tired today. Try again tomorrow.';
    S.dirt = 0; S.landlordTired = S.day + 2; L.tenantsList(S).forEach(p => { if (has(p, 'neat')) mood(S, p, 2); }); if (L.xp) L.xp(S, 5, 'cleaning');
    return 'You scrubbed the stairwell top to bottom. It shines — and you are exhausted.';
  };
  L.EV_EXTRA = L.EV_EXTRA || {};
  L.EV_EXTRA.stairpests = function (S) {
    const ts = L.tenantsList(S);
    return [
      { label: 'Call pest control', cost: 300, eff: ts.map(q => [q, 1]), go(S) { this.apply(S); S.dirt = Math.min(S.dirt || 0, 40); return 'The mice are gone. For now.'; } },
      { label: 'Set traps and clean up yourself', cost: 40, eff: ts.map(q => [q, has(q, 'neat') ? 1 : 0]), go(S) { this.apply(S); S.dirt = 0; S.landlordTired = S.day + 2; return 'A long evening with a mop and a bag of traps.'; } },
      { label: 'Ignore it', eff: ts.map(q => [q, has(q, 'neat') || has(q, 'allergic') ? -5 : -3]), risk: true, go(S) { this.apply(S); S.building.units.forEach(u => { u.cond = Math.max(0, u.cond - 2); }); return 'The mice are making themselves at home.'; } }
    ];
  };
  // parties allowed: party people just throw one now and then
  function freeParties(S) {
    L.tenantsList(S).forEach(p => { if (!L.ruleFactor(S, 'party_free', p) || !has(p, 'party') || R() > .006) return; const u = S.building.units[p.unit]; if (u.fx && u.fx.party > S.day - 7) return; u.fx = Object.assign(u.fx || {}, { party: S.day + ((5 - L.weekday(S.day) + 7) % 7 || 7), loud: R() < .5 }); L.mail(S, { cat: 'tenants', from: p.first, subject: 'Party this weekend', body: `${p.first} is throwing a party this weekend. Their lease allows parties, so they didn't ask.` }); });
  }
  const oldTick = L.tick;
  L.tick = function (S) {
    const r = oldTick(S); if (S.over) return r;
    if (S.rulLater && S.rulLater.length) S.rulLater = S.rulLater.filter(x => { if (x.day > S.day) return true; if (LATER[x.kind]) LATER[x.kind](S, x); return false; });
    rollBreaks(S); outages(S); waterOut(S); contracts(S); freeParties(S); dirtDay(S); return r;
  };

  // ---------- lease negotiation: after you set the terms, the applicant may come back with 0-3 requests ----------
  const ASK_LOOSE = {
    pets: { to: () => 'allowed', q: p => has(p, 'dog') ? 'Could I bring my dog?' : has(p, 'cat') ? 'Could I bring my cat?' : 'Could pets be allowed?', t: p => has(p, 'dog') ? 'dog' : has(p, 'cat') ? 'cat' : null },
    smoking: { to: v => v === 'no' ? 'outside' : 'allowed', q: (p, v) => v === 'no' ? 'Could I smoke outside, at least?' : 'Could I smoke on my balcony?', t: () => 'smoker' },
    parties: { to: () => 'ask', q: () => 'Could I have a party now and then, if I ask first?', t: p => has(p, 'party') ? 'party' : 'social' },
    quiet: { to: () => 'none', q: p => has(p, 'night_owl') ? 'I\'m up late. Could we skip the quiet hours?' : 'I play music sometimes. Could we skip the quiet hours?', t: p => has(p, 'night_owl') ? 'night_owl' : has(p, 'loud_music') ? 'loud_music' : 'party' }
  };
  const ASK_STRICT = {
    pets: { to: 'no', q: p => has(p, 'allergic') ? 'I\'m allergic. Could the lease say no pets?' : 'Could the lease say no pets?', t: p => has(p, 'allergic') ? 'allergic' : null },
    smoking: { to: 'no', q: () => 'Could the building be smoke-free?', t: p => has(p, 'allergic') ? 'allergic' : null },
    quiet: { to: '22', q: () => 'I sleep early. Could there be quiet hours after 22:00?', t: p => has(p, 'early_bird') ? 'early_bird' : has(p, 'quiet') ? 'quiet' : null }
  };
  L.leaseRequests = function (S, ui, p, st) {
    const u = S.building.units[ui]; const out = [];
    Object.keys(L.RULES).forEach(r => {
      const d = L.RULES[r], v = st.clauses[r];
      if ((d.strict[v] || 0) > 0 && d.clash.some(t => has(p, t)) && R() < .75) { const a = ASK_LOOSE[r]; out.push({ k: 'rule', r, to: a.to(v), q: a.q(p, v), t: a.t(p), w: 2 }); }
      else if (ASK_STRICT[r] && !(d.strict[v] || 0) && d.fans.some(t => has(p, t)) && R() < .4) { const a = ASK_STRICT[r]; out.push({ k: 'rule', r, to: a.to, q: a.q(p), t: a.t(p), w: 1 }); }
    });
    const rent = u.setRent, ratio = rent / Math.max(1, u.rent);
    let ch = ratio > 1.05 ? .35 + (ratio - 1.05) * 2.5 : .1; if (has(p, 'pinch')) ch += .3; if (rent > L.budget(p) * .9) ch += .2; if (has(p, 'easygoing')) ch -= .1;
    if (R() < ch) { const pct = ratio > 1.2 || has(p, 'pinch') ? .1 : .05; const to = Math.max(10, Math.round(rent * (1 - pct) / 10) * 10); out.push({ k: 'rent', to, q: ratio > 1.15 ? 'That\'s a lot for this place. Could you go a little lower?' : 'Is there any room on the rent?', t: has(p, 'pinch') ? 'pinch' : null, w: 1.5 + (ratio > 1.15 ? 1 : 0) }); }
    const wish = L.leaseWish(p);
    if (st.lease !== wish && R() < .7) out.push({ k: 'lease', to: wish, q: wish < st.lease ? `Could we make it ${wish} months? I\'m not sure I\'ll stay that long.` : `Could we make it ${wish} months? I\'d like to settle in.`, w: 1.5 });
    if (st.lease >= 12 && st.notice === 1 && (p.age >= 55 || has(p, 'homebody')) && R() < .35) out.push({ k: 'notice', to: 3, q: 'Could we have three months\' notice? I\'d feel safer.', t: has(p, 'homebody') ? 'homebody' : null, w: 1 });
    else if (st.notice === 3 && (p.job === 'student' || (L.JOBS[p.job] || {}).unstable) && R() < .4) out.push({ k: 'notice', to: 1, q: 'Could it be one month\'s notice? My plans change a lot.', w: 1 });
    return out.sort((a, b) => b.w - a.w + (R() - .5)).slice(0, 3);
  };
  // the applicant's reaction to your answers: accepted requests please them, refused ones may make them walk away
  L.leaseAnswer = function (S, ui, p, st, reqs, acc) {
    let refused = 0, ok = 0; const terms = { lease: st.lease, notice: st.notice, clauses: Object.assign({}, st.clauses) };
    reqs.forEach((q, k) => {
      if (q.t && L.reveal) L.reveal(S, p, q.t, 'asked about the lease');
      if (acc[k]) { ok++; if (q.k === 'rule') terms.clauses[q.r] = q.to; else if (q.k === 'rent') terms.rent = q.to; else if (q.k === 'lease') terms.lease = q.to; else if (q.k === 'notice') terms.notice = q.to; }
      else refused += q.w;
    });
    if (terms.lease < 12) terms.notice = 1;
    let walk = Math.min(.7, refused * .12); if (has(p, 'easygoing')) walk *= .5; if (has(p, 'pinch') && reqs.some((q, k) => q.k === 'rent' && !acc[k])) walk += .1; if (!refused) walk = 0;
    terms.mood = ok * 2 - Math.round(refused * 2.5);
    return { walk: R() < walk, terms };
  };
  const oldAcc = L.acceptApplicant;
  L.acceptApplicant = function (S, ui, pid, lease, terms) {
    const r = oldAcc.apply(this, arguments); const u = S.building.units[ui]; const p = L.person(S, pid);
    if (terms && terms.rent) { u.tenantRent = terms.rent; }
    if (terms && terms.mood && p) { p.landMood0 = (p.landMood0 || 0) + terms.mood; p.landMood = (p.landMood || 0) + terms.mood; }
    if (p && u.tenant === pid) p.happy = L.calcHappy(S, ui);
    return r;
  };
  L.walkAway = function (S, ui, pid) { const p = L.person(S, pid); L.rejectApplicant(S, ui, pid, true); if (p) { p.mem.offended = false; L.note(S, `${p.first} ${p.last} turned down the lease for apartment ${ui + 1}.`, 'bad'); } };
})();
