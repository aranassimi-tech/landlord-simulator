// Landlord Simulator — event choices with trade-offs, previews and delayed consequences
(function () {
  const L = LL; const R = Math.random;
  const P = (S, id) => L.person(S, id);
  const nbs = (S, p) => L.neighbours(S, p.unit).map(n => L.tenantOf(S, S.building.units[n])).filter(Boolean);
  const others = (S, p) => L.tenantsList(S).filter(q => q.id !== p.id);
  const has = (p, t) => p && p.traits.includes(t);
  const SENS = ['quiet', 'night_shift', 'early_bird', 'homebody'];
  const later = (S, days, kind, data) => { (S.later = S.later || []).push({ day: S.day + days, kind, data }); };
  const charm = S => L.hasLT(S, 'charming') ? 1.35 : 1;
  // good choices carry a catch: a neighbour may get jealous and want the same
  const envy = (S, p, what, chance) => { if (R() < chance) later(S, 4 + Math.floor(R() * 8), 'envy', { p: p.id, what }); };
  const maybe = (S, chance, days, kind, data) => { if (R() < chance) later(S, days, kind, data); };

  // Each choice: { label, eff: [[person, delta]...], cost (money, > 0 = you pay), rep (+/-), risk (true = may come back later), go(S) -> result text }
  const C = {
    noise(S, d) {
      const a = P(S, d.a), b = P(S, d.b); const bf = nbs(S, b).filter(q => q.id !== a.id && L.affinity(S, q.traits, b.traits) > 3);
      return [
        { label: `Talk to ${b.first}`, eff: [[a, 3], [b, -2]], risk: true, go(S) { L.reveal(S, b, d.t, 'noise complaint'); if (R() < .55 * charm(S)) { this.apply(S); return `${b.first} promised to keep it down.`; } this.apply(S, [[a, 0], [b, -2]]); later(S, 10, 'noise_again', d); return `${b.first} shrugged. It might happen again.`; } },
        { label: `Firm warning to ${b.first}`, eff: [[a, 8], [b, -10]].concat(bf.map(q => [q, -3])), risk: has(b, 'rights'), go(S) { L.reveal(S, b, d.t, 'noise complaint'); this.apply(S); if (has(b, 'rights')) later(S, 12, 'legal_letter', { p: b.id }); return `${b.first} is annoyed, but it's quieter now.${bf.length ? ' Their friends think you were harsh.' : ''}`; } },
        { label: `Pay for soundproofing`, cost: 400, eff: [[a, 7], [b, 2]], risk: true, go(S) { maybe(S, .3, 6, 'botched', { p: b.id, what: 'The soundproofing was done badly. Walls cracked and the noise leaks through again.' }); L.reveal(S, b, d.t, 'noise complaint'); this.apply(S); const u = S.building.units[b.unit]; u.cond = Math.min(100, u.cond + 4); u.sound = 1; return 'New insulation went in. Everyone sleeps better.'; } },
        { label: 'Ignore it', eff: [[a, -10]], rep: -1, risk: true, go(S) { this.apply(S); later(S, 14, 'bad_review', { p: a.id, text: 'Complained about noise for weeks. Nothing happened.' }); return `${a.first} feels ignored.`; } }
      ];
    },
    lowerrent(S, d) {
      const p = P(S, d.p); const u = S.building.units[p.unit]; const ten = Math.round(u.tenantRent * .1), five = Math.round(u.tenantRent * .05);
      return [
        { label: 'Lower it by 10%', cost: ten * 12, costLabel: '/month', eff: [[p, 12]], risk: true, go(S) { envy(S, p, 'rent', .55); L.reveal(S, p, 'pinch', 'asked for lower rent'); u.tenantRent -= ten; this.apply(S); others(S, p).forEach(q => { if (R() < .25) q.landMood = (q.landMood || 0) - 2; }); return `Rent lowered. ${p.first} is delighted — and other tenants might hear about it.`; } },
        { label: 'Meet halfway: 5%', cost: five * 12, costLabel: '/month', eff: [[p, 5]], risk: true, go(S) { envy(S, p, 'rent', .3); L.reveal(S, p, 'pinch', 'asked for lower rent'); u.tenantRent -= five; this.apply(S); return 'A fair compromise.'; } },
        { label: 'Decline', eff: [[p, -7]], risk: true, go(S) { L.reveal(S, p, 'pinch', 'asked for lower rent'); this.apply(S); if (R() < .3) later(S, 20, 'leave_think', { p: p.id }); return `${p.first} grumbles about the price.`; } }
      ];
    },
    partyask(S, d) {
      const p = P(S, d.p); const ns = nbs(S, p); const sens = ns.filter(q => q.traits.some(t => SENS.includes(t))); const fun = ns.filter(q => !sens.includes(q));
      return [
        { label: 'Sure, have fun', eff: [[p, 10]].concat(sens.map(q => [q, -8]), fun.map(q => [q, 3])), risk: true, go(S) { L.reveal(S, p, 'party', 'party request'); this.apply(S); setParty(S, p, true); S.building.units[p.unit].cond -= 4; if (R() < .35) later(S, 3, 'party_damage', { p: p.id }); return 'Party is on for Saturday night.'; } },
        { label: 'OK, but quiet after 22:00', eff: [[p, 3]].concat(sens.map(q => [q, -2])), risk: true, go(S) { maybe(S, .3, 4, 'party_late', { p: p.id }); L.reveal(S, p, 'party', 'party request'); this.apply(S); setParty(S, p, false); return 'A sensible party. Everyone survives.'; } },
        { label: 'No parties', eff: [[p, -9]].concat(sens.map(q => [q, 3])), risk: true, go(S) { L.reveal(S, p, 'party', 'party request'); this.apply(S); if (R() < .3) later(S, 5, 'secret_party', { p: p.id }); return `${p.first} is disappointed.`; } }
      ];
    },
    plants(S, d) {
      const p = P(S, d.p); const all = others(S, p); const allergic = all.filter(q => has(q, 'allergic'));
      return [
        { label: 'Yes, and I pay for the pots', cost: 80, risk: true, eff: [[p, 9]].concat(all.filter(q => !has(q, 'allergic')).map(q => [q, 2]), allergic.map(q => [q, -4])), go(S) { L.reveal(S, p, 'green', 'plant request'); this.apply(S); S.building.plants = true; maybe(S, .4, 20, 'plants_wilt', { p: p.id }); return 'The stairwell looks lovely now.'; } },
        { label: 'Yes, at their own cost', eff: [[p, 4]].concat(allergic.map(q => [q, -4])), risk: true, go(S) { maybe(S, .4, 20, 'plants_wilt', { p: p.id }); L.reveal(S, p, 'green', 'plant request'); this.apply(S); S.building.plants = true; return 'They bought the pots themselves.'; } },
        { label: 'No, keep it clear', eff: [[p, -6]], go(S) { L.reveal(S, p, 'green', 'plant request'); this.apply(S); return 'Plain stairwell it is.'; } }
      ];
    },
    locked(S, d) {
      const p = P(S, d.p);
      return [
        { label: 'Drive over with the spare key', eff: [[p, 10]], rep: 1, risk: true, go(S) { maybe(S, .3, 12, 'locked_again', { p: p.id }); L.reveal(S, p, d.t, 'locked out at 3am'); this.apply(S); S.landlordTired = S.day + 1; return 'You saved the night. You are exhausted tomorrow — repairs you do yourself take a day longer.'; } },
        { label: 'Call a locksmith for them', cost: 120, eff: [[p, 3]], go(S) { L.reveal(S, p, d.t, 'locked out at 3am'); this.apply(S); return 'The locksmith came within the hour. They promise to be more careful.'; } },
        { label: 'Tell them to sort it out', eff: [[p, -10]], rep: -1, risk: true, go(S) { p.mem.spareKey = true; L.reveal(S, p, d.t, 'locked out at 3am'); this.apply(S); later(S, 7, 'bad_review', { p: p.id, text: 'Locked out at night, landlord did not care.' }); return 'They spent the night at a friend\'s — and now keep a spare key there. They won\'t call you about this again.'; } }
      ];
    },
    lostcat(S, d) {
      const p = P(S, d.p); const allergic = nbs(S, p).filter(q => has(q, 'allergic'));
      return [
        { label: 'Bring it back to them', eff: [[p, 5]].concat(allergic.map(q => [q, -2])), risk: true, go(S) { maybe(S, .35, 8, 'cat_scratch', { p: p.id }); finishCat(S, p, allergic); this.apply(S); return 'Cat and owner happily reunited.'; } },
        { label: 'Bring it back + "keep it inside"', eff: [[p, -2]].concat(allergic.map(q => [q, 4])), go(S) { finishCat(S, p, allergic); this.apply(S); return 'The cat stays inside now.'; } },
        { label: 'Leave it, the owner will find it', eff: [[p, -4]], risk: true, go(S) { finishCat(S, p, allergic); this.apply(S); if (R() < .4) later(S, 2, 'cat_scratch', { p: p.id }); return 'The cat roamed the building all day.'; } }
      ];
    },
    smoke(S, d) {
      const p = P(S, d.p); const ns = nbs(S, p); const al = ns.filter(q => has(q, 'allergic') || has(q, 'neat'));
      return [
        { label: 'Ask them to smoke further away', eff: [[p, -4]].concat(ns.map(q => [q, 3])), go(S) { L.reveal(S, p, 'smoker', 'smoke drifting'); this.apply(S); return 'They agreed, a bit embarrassed.'; } },
        { label: 'Ban smoking on the property', eff: [[p, -12]].concat(ns.map(q => [q, 5])), risk: true, go(S) { L.reveal(S, p, 'smoker', 'smoke drifting'); this.apply(S); if (R() < .35) later(S, 15, 'leave_think', { p: p.id }); return 'No more smoke. The smoker is not amused.'; } },
        { label: 'Let it be', eff: ns.map(q => [q, -4]).concat(al.map(q => [q, -4])), risk: true, go(S) { L.reveal(S, p, 'smoker', 'smoke drifting'); this.apply(S); S.building.units[p.unit].cond -= 3; return 'The neighbours keep their windows shut.'; } }
      ];
    },
    pests(S, d) {
      const p = P(S, d.p); const ns = nbs(S, p);
      return [
        { label: 'Pay pest control', cost: 250, eff: ns.map(q => [q, 3]), risk: has(p, 'messy'), go(S) { if (has(p, 'messy')) maybe(S, .6, 25, 'pests_back', { p: p.id }); L.reveal(S, p, 'messy', 'pests'); this.apply(S); fx(S, p).pests = 0; return 'Pests gone.'; } },
        { label: 'Split the cost with them', cost: 125, eff: [[p, -4]].concat(ns.map(q => [q, 2])), go(S) { L.reveal(S, p, 'messy', 'pests'); this.apply(S); fx(S, p).pests = 0; return 'Pests gone. They paid half, a little sourly.'; } },
        { label: `Tell ${p.first} to clean up`, eff: [[p, -6]].concat(ns.map(q => [q, -3])), risk: true, go(S) { L.reveal(S, p, 'messy', 'pests'); this.apply(S); S.building.units[p.unit].cond -= 4; fx(S, p).pests = S.day + 5; if (R() < .4) later(S, 6, 'pests_spread', { p: p.id }); return 'They are cleaning. The bugs may spread meanwhile.'; } }
      ];
    },
    paint(S, d) {
      const p = P(S, d.p); const u = S.building.units[p.unit]; const handy = has(p, 'handy');
      return [
        { label: 'Yes, go ahead', eff: [[p, 6]], risk: !handy, go(S) { this.apply(S); if (!handy && R() < .5) later(S, 20 + Math.floor(R() * 40), 'paint_fix', { p: p.id, u: p.unit }); u.wall = d.col; if (handy) { L.reveal(S, p, 'handy', 'painted perfectly'); u.cond = Math.min(100, u.cond + 3); u.splat = false; return 'A professional job. The bedroom looks great.'; } u.cond -= 2; u.splat = true; return 'A bold colour choice — and a few drips on the floor.'; } },
        { label: 'Yes, but I hire a painter', cost: 300, eff: [[p, 8]], go(S) { this.apply(S); u.wall = d.col; u.splat = false; u.cond = Math.min(100, u.cond + 4); return 'A painter did a perfect job.'; } },
        { label: 'No', eff: [[p, -4]], go(S) { this.apply(S); return 'Plain walls it is.'; } }
      ];
    },
    redecorate(S, d) {
      const p = P(S, d.p); const u = S.building.units[p.unit]; const ns = nbs(S, p);
      return [
        { label: 'Yes', eff: [[p, 8]].concat(ns.map(q => [q, -2])), risk: !has(p, 'handy'), go(S) { this.apply(S); L.applyDecor(S, p, d.what); if (!has(p, 'handy') && R() < .4) { u.cond -= 4; return 'Done — though the neighbours heard drilling for days and a wall got scratched.'; } u.cond = Math.min(100, u.cond + 2); return 'Done. It looks great.'; } },
        { label: 'Yes, if they pay for any damage', eff: [[p, 3]].concat(ns.map(q => [q, -2])), risk: true, go(S) { this.apply(S); L.applyDecor(S, p, d.what); if (R() < .3) later(S, 30, 'paint_fix', { p: p.id, u: p.unit, decor: true }); return 'Done, on their own responsibility.'; } },
        { label: 'No', eff: [[p, -6]], go(S) { this.apply(S); return `${p.first} keeps the old look, unhappily.`; } }
      ];
    },
    trash(S, d) {
      const p = P(S, d.p); const all = L.tenantsList(S); const rest = all.filter(q => q.id !== p.id);
      return [
        { label: L.provNone && !L.provNone(S, 'cleaning') ? 'Extra visit from the cleaners' : 'Hire a cleaner', cost: L.provNone && !L.provNone(S, 'cleaning') ? 40 : 80, eff: all.map(q => [q, 2]), risk: true, go(S) { maybe(S, .45, 10, 'trash_again', { p: p.id }); this.apply(S); return 'The stairwell is spotless again.'; } },
        { label: 'Put up a sign', eff: rest.map(q => [q, -1]), risk: true, go(S) { this.apply(S); if (R() < .5) later(S, 9, 'trash_again', { p: p.id }); return 'A polite sign is up. Will it work?'; } },
        { label: `Confront ${p.first}`, eff: [[p, -8]].concat(rest.map(q => [q, 2])), risk: !d.guilty, go(S) { if (d.guilty) { this.apply(S); if (has(p, 'messy')) L.reveal(S, p, 'messy', 'left trash in the stairwell'); return `${p.first} admits it and promises to stop.`; } this.apply(S, [[p, -14]].concat(rest.map(q => [q, -1]))); later(S, 8, 'bad_review', { p: p.id, text: 'Accused me of something I did not do.' }); return `It wasn't ${p.first}! They are deeply offended.`; } }
      ];
    },
    wifi(S, d) {
      const all = L.tenantsList(S);
      return [
        { label: 'Yes, I pay for it', cost: 300, risk: true, eff: all.map(q => [q, has(q, 'homebody') || has(q, 'online') ? 8 : 4]), go(S) { this.apply(S); S.building.wifi = true; maybe(S, .5, 15, 'wifi_slow', {}); return 'Fast WiFi for everyone. The homebodies are thrilled.'; } },
        { label: 'Split the cost with them', cost: 120, risk: true, eff: all.map(q => [q, has(q, 'pinch') ? -3 : 2]), go(S) { this.apply(S); S.building.wifi = true; maybe(S, .5, 15, 'wifi_slow', {}); return 'WiFi is up. Not everyone loved paying for it.'; } },
        { label: 'No', eff: all.map(q => [q, has(q, 'homebody') || has(q, 'online') ? -5 : -1]), go(S) { this.apply(S); return 'Everyone keeps their own slow internet.'; } }
      ];
    },
    late(S, d) {
      const p = P(S, d.p); if (!p || p.status !== 'tenant') return null;
      return [
        { label: 'Friendly reminder', eff: [[p, -1]], go(S) { this.apply(S); if (R() < .75) { payOwed(S, p, d.amt); return `${p.first} paid after the reminder.`; } return `${p.first} still hasn't paid. It stays on their account.`; } },
        { label: 'Firm warning + late fee', eff: [[p, -8]], gain: 50, go(S) { this.apply(S); payOwed(S, p, d.amt); S.cash += 50; S.ledger.rent += 50; return `${p.first} paid right away, plus a late fee. They look sour.`; } },
        { label: 'Let it slide this time', cost: d.amt, eff: [[p, 6]], risk: true, go(S) { this.apply(S); p.owed = Math.max(0, (p.owed || 0) - d.amt); p.slid = (p.slid || 0) + 1; envy(S, p, 'late', .3); return `${p.first} is grateful. The rent is written off — but they may expect it again.`; } }
      ];
    }
  };
  function fx(S, p) { const u = S.building.units[p.unit]; return u.fx = u.fx || {}; }
  function setParty(S, p, loud) { const u = S.building.units[p.unit]; u.fx = Object.assign(u.fx || {}, { party: S.day + (((5 - L.weekday(S.day) + 7) % 7) || 7), loud }); }
  function finishCat(S, p, allergic) { if (S.building.fx) S.building.fx.cat = null; L.reveal(S, p, 'cat', 'lost cat'); allergic.forEach(n => L.reveal(S, n, 'allergic', 'sneezing at the cat')); }
  function payOwed(S, p, amt) { S.cash += amt; S.ledger.rent += amt; S.stats.rent += amt; p.owed = Math.max(0, (p.owed || 0) - amt); }

  // an event about someone who has moved out since it was raised is no longer relevant
  L.eventStale = function (S, e) { const d = e.data || {}; if (!(C[e.kind] || (L.EV_EXTRA || {})[e.kind]) || e.kind === 'wifi' || e.kind === 'trash') return false; return [d.p, d.a, d.b].filter(Boolean).some(id => { const q = L.person(S, id); return !q || q.status !== 'tenant' || q.unit < 0; }); };
  function build(S, e) {
    const f = C[e.kind] || (L.EV_EXTRA || {})[e.kind]; if (!f) return null; if (L.eventStale(S, e)) return null; const list = f(S, e.data || {}); if (!list) return null;
    list.forEach(ch => { ch.apply = function (S2, override) { (override || this.eff).forEach(([q, v]) => { if (q) q.landMood = (q.landMood || 0) + v * (v > 0 ? charm(S2) : 1); }); if (this.cost) { const c = this.cost / (this.costLabel ? 12 : 1); if (!this.costLabel) { S2.cash -= c; S2.ledger.repairs += c; } } if (this.rep) S2.rep = Math.max(1, Math.min(5, Math.round((S2.rep + this.rep * .1) * 10) / 10)); }; });
    return list;
  }
  L.eventChoices = build;
  // preview for the UI: per choice, the people involved and whether they get happier (1), stay (0) or get angrier (-1)
  L.choicePreview = function (S, e) {
    const list = build(S, e); if (!list) return null;
    return list.map(ch => { const m = new Map(); ch.eff.forEach(([q, v]) => { if (!q) return; m.set(q.id, (m.get(q.id) || 0) + v); }); return { label: ch.label, people: [...m].map(([id, v]) => ({ id, r: v > 1 ? 1 : v < -1 ? -1 : 0 })), cost: ch.cost ? (ch.costLabel ? Math.round(ch.cost / 12) + '/mo' : ch.cost) : 0, gain: ch.gain || 0, rep: ch.rep || 0, risk: !!ch.risk }; });
  };
  const oldResolve = L.resolveEvent;
  // after an event is handled it doesn't come back for a while
  const COOL = { noise: [20, 'p'], trash: [75, 'b'], wifi: [300, 'b'], plants: [120, 'b'], paint: [60, 'p'], redecorate: [90, 'p'], lowerrent: [90, 'p'], partyask: [30, 'p'], smoke: [45, 'p'], pests: [45, 'p'], locked: [30, 'p'], lostcat: [45, 'p'], argue: [30, 'b'], partysuggest: [60, 'b'], cleaningsuggest: [45, 'b'], rulebreak: [30, 'p'] };
  // what you choose decides how soon the same thing comes back (days, per choice)
  const CHOICE_CD = { locked: [25, 90, 360], noise: [30, 75, 180, 10], lowerrent: [360, 180, 120], partyask: [30, 45, 90], paint: [360, 360, 120], redecorate: [180, 180, 90], smoke: [90, 365, 30], pests: [60, 90, 45], lostcat: [45, 365, 30], trash: [60, 90, 365] };
  L.setEvCool = function (S, e, c0) { const c = COOL[e.kind]; if (!c) return; const d = e.data || {}; const days = (CHOICE_CD[e.kind] && c0 != null && CHOICE_CD[e.kind][c0] != null) ? CHOICE_CD[e.kind][c0] : c[0]; (S.evCd = S.evCd || {})[e.kind + (c[1] === 'p' ? ':' + (e.kind === 'noise' ? d.b : (d.p || d.a || '')) : '')] = S.day + days; };
  L.evCool = function (S, kind, p) { const c = COOL[kind]; if (!c || !S.evCd) return false; const k = kind + (c[1] === 'p' ? ':' + (p ? p.id : '') : ''); return (S.evCd[k] || 0) > S.day; };
  L.resolveEvent = function (S, e, c) {
    if (L.eventStale(S, e)) { if (e.mailId) L.removeMail(S, m => m.id === e.mailId); return 'Noted.'; }
    const list = build(S, e);
    if (!list) return oldResolve(S, e, c);
    if (e.mailId) L.removeMail(S, m => m.id === e.mailId);
    const ch = list[c]; L.setEvCool(S, e, c); const out = ch.go(S); const m = new Map(); ch.eff.forEach(([q, v]) => { if (q) m.set(q.id, (m.get(q.id) || 0) + v); }); m.forEach((v, id) => L.react(S, id, v > 1 ? 1 : v < -1 ? -1 : 0)); return out;
  };

  // ---------- delayed consequences ----------
  L.runLater = function (S) {
    if (!S.later || !S.later.length) return;
    S.later = S.later.filter(x => {
      if (x.day > S.day) return true;
      const p = x.data && x.data.p ? P(S, x.data.p) : null;
      const here = p && p.status === 'tenant';
      switch (x.kind) {
        case 'bad_review': if (p && R() < (has(p, 'complainer') ? .9 : .55)) { L.addReview(S, p, 1, x.data.text); L.mail(S, { cat: 'tenants', from: p.first, subject: 'A bad review appeared', body: `${p.first} wrote: "${x.data.text}"` }); } break;
        case 'legal_letter': if (p) { S.cash -= 300; S.ledger.fees += 300; L.mail(S, { cat: 'bank', from: 'A law firm', subject: 'Letter on behalf of ' + p.first, body: `${p.first} challenged your warning with a lawyer. Your legal advice cost ${L.fmt(S, 300)}.` }); L.reveal(S, p, 'rights', 'sent a lawyer\'s letter'); } break;
        case 'noise_again': { const b = P(S, x.data.b), a = P(S, x.data.a); if (a && b && a.status === 'tenant' && b.status === 'tenant') { a.landMood = (a.landMood || 0) - 4; L.mail(S, { cat: 'tenants', from: a.first, subject: 'The noise is back', body: `${a.first}: "${b.first} is at it again. I thought you talked to them?"` }); } break; }
        case 'leave_think': if (here && !p.leaving && p.happy < 55) { p.leaving = { day: S.day + L.noticeDays(S, p), reason: 'found a cheaper place' }; L.mail(S, { cat: 'tenants', from: p.first, subject: 'Giving notice', body: `${p.first} found a place that suits them better and moves out in ${L.noticeText(S, p)}.` }); } break;
        case 'party_damage': if (here) { const u = S.building.units[p.unit]; u.cond -= 6; L.mail(S, { cat: 'building', from: 'Building', subject: 'After the party', body: `${p.first}'s party left a broken door and stains. The apartment's condition dropped.` }); if (!u.problems.some(q => q.type === 'wood')) u.problems.push({ type: 'wood', day: S.day }); } break;
        case 'secret_party': if (here) { nbs(S, p).forEach(q => { if (q.traits.some(t => SENS.includes(t))) q.landMood = (q.landMood || 0) - 5; }); L.mail(S, { cat: 'tenants', from: 'Neighbours', subject: 'A party anyway', body: `${p.first} threw a party anyway while you weren't looking. The neighbours are not happy with either of you.` }); } break;
        case 'envy': if (here) { const pool = L.tenantsList(S).filter(q => q.id !== p.id); if (!pool.length) break; const close = nbs(S, p).filter(q => pool.includes(q)); const w = q => (has(q, 'pinch') || has(q, 'complainer') || has(q, 'gossip') ? 3 : 1) + (close.includes(q) ? 2 : 0); let tot = pool.reduce((a, q) => a + w(q), 0), r = R() * tot, q = pool[0]; for (const c of pool) { r -= w(c); if (r <= 0) { q = c; break; } }
            const what = { rent: 'got a better rent deal', paint: 'got their bedroom painted', upgrade: 'got their apartment upgraded', gift: 'got a gift from you', late: 'got away with paying late' }[x.data.what] || 'got special treatment';
            q.landMood = (q.landMood || 0) - 4; L.react(S, q.id, -1);
            if (x.data.what === 'rent' && R() < .5 && !S.events.some(e => e.kind === 'lowerrent')) L._ev(S, 'lowerrent', 'Rent request', `${q.first} heard that ${p.first} ${what}: "Could I get lower rent too?"`, ['Accept', 'Decline'], { p: q.id });
            else if (x.data.what === 'paint' && R() < .5 && !S.events.some(e => e.kind === 'paint')) L._ev(S, 'paint', 'Paint request', `${q.first} saw ${p.first}'s new walls: "Can I paint my bedroom too?"`, ['Yes', 'No'], { p: q.id, col: LL.util.pick(['#bfeccf', '#ffe9a0', '#bfe0ff', '#e2d2ff', '#ffd2bf']) });
            else if (x.data.what === 'late') { q.slid = (q.slid || 0) + 1; L.mail(S, { cat: 'tenants', from: q.first, subject: 'That\'s not fair', body: `${q.first} heard that ${p.first} ${what}. They might try the same thing.` }); }
            else L.mail(S, { cat: 'tenants', from: q.first, subject: 'That\'s not fair', body: `${q.first} heard that ${p.first} ${what}: "Why do they get special treatment?"` }); } break;
        case 'paint_fix': { const u = S.building.units[x.data.u]; if (!u) break; const c = x.data.decor ? 180 : 250; S.cash -= c; S.ledger.repairs += c; u.cond = Math.min(100, u.cond + 2); u.splat = false; L.mail(S, { cat: 'building', from: 'Building', subject: x.data.decor ? 'Holes in the wall' : 'Patchy paint job', body: x.data.decor ? `${p ? p.first : 'The tenant'} drilled a few too many holes while redecorating apartment ${x.data.u + 1}. Patching them up cost ${L.fmt(S, c)}.` : `The DIY paint job in apartment ${x.data.u + 1} is streaky and dripped on the floor. A painter had to fix it: ${L.fmt(S, c)}.` }); break; }
        case 'botched': if (here) { const u = S.building.units[p.unit]; u.cond -= 5; if (/soundproof/.test(x.data.what)) u.sound = 0; p.landMood = (p.landMood || 0) - 3; L.react(S, p.id, -1); L.mail(S, { cat: 'building', from: 'Building', subject: 'Botched job', body: x.data.what }); } break;
        case 'party_late': if (here) { nbs(S, p).forEach(q => { if (q.traits.some(t => SENS.includes(t))) { q.landMood = (q.landMood || 0) - 4; L.react(S, q.id, -1); } }); L.mail(S, { cat: 'tenants', from: 'Neighbours', subject: 'Not so quiet after all', body: `${p.first}'s party went on long after 22:00. The neighbours blame you for allowing it.` }); } break;
        case 'plants_wilt': if (S.building.plants && !L.tenantsList(S).some(q => has(q, 'green'))) { S.building.plants = false; L.tenantsList(S).forEach(q => { q.landMood = (q.landMood || 0) - 2; }); S.cash -= 60; S.ledger.repairs += 60; L.mail(S, { cat: 'building', from: 'Building', subject: 'The plants died', body: `Nobody watered the stairwell plants. They wilted and you paid ${L.fmt(S, 60)} to clear them out.` }); } break;
        case 'locked_again': if (here) { p.landMood = (p.landMood || 0) - 2; S.landlordTired = S.day + 1; L.react(S, p.id, 0); L.mail(S, { cat: 'tenants', from: p.first, subject: 'Locked out. Again.', body: `${p.first} locked themselves out again and called you first, since you came last time. You drove over, tired and grumpy.` }); } break;
        case 'pests_back': if (here) { const u = S.building.units[p.unit]; u.fx = Object.assign(u.fx || {}, { pests: S.day + 6 }); nbs(S, p).forEach(q => { q.landMood = (q.landMood || 0) - 3; L.react(S, q.id, -1); }); L.mail(S, { cat: 'building', from: 'Building', subject: 'The bugs are back', body: `Pest control didn't fix the real problem. The bugs are back in ${p.first}'s apartment.` }); } break;
        case 'wifi_slow': if (S.building.wifi) { const ts = L.tenantsList(S); const hog = ts.find(q => has(q, 'online') || has(q, 'homebody')); ts.forEach(q => { if (q !== hog) { q.landMood = (q.landMood || 0) - 2; } }); S.cash -= 100; S.ledger.repairs += 100; L.mail(S, { cat: 'building', from: 'Building', subject: 'WiFi trouble', body: `${hog ? hog.first + ' streams all day and the' : 'The'} shared WiFi keeps crashing. A new router cost ${L.fmt(S, 100)}, and people are annoyed.` }); } break;
        case 'trash_again': if (here) { L.tenantsList(S).forEach(q => { q.landMood = (q.landMood || 0) - 2; }); L.mail(S, { cat: 'building', from: 'Building', subject: 'More trash', body: 'The sign did not help. There are trash bags in the stairwell again.' }); } break;
        case 'cat_scratch': if (here) { nbs(S, p).forEach(q => { q.landMood = (q.landMood || 0) - 2; }); L.mail(S, { cat: 'tenants', from: 'Neighbours', subject: 'Scratched doormats', body: `${p.first}'s cat scratched doormats all over the stairwell.` }); } break;
        case 'pests_spread': if (here) { nbs(S, p).forEach(q => { const u = S.building.units[q.unit]; u.fx = Object.assign(u.fx || {}, { pests: S.day + 4 }); q.landMood = (q.landMood || 0) - 4; }); L.mail(S, { cat: 'building', from: 'Building', subject: 'The bugs spread', body: `Bugs from ${p.first}'s apartment have spread to the neighbours.` }); } break;
        case 'leak_spread': { const u = S.building.units[x.data.u]; const pr = u && u.problems.find(q => q.type === 'plumbing' && !q.fix); if (pr) { const below = L.neighbours(S, x.data.u).filter(n => L.geom(S).cells[n].f < L.geom(S).cells[x.data.u].f)[0]; if (below != null && !S.building.units[below].problems.some(q => q.type === 'plumbing')) { S.building.units[below].problems.push({ type: 'plumbing', day: S.day }); S.building.units[below].cond -= 5; L.mail(S, { cat: 'building', from: 'Building', subject: 'Water through the ceiling', body: `The ignored leak in apartment ${x.data.u + 1} has dripped down into apartment ${below + 1}.` }); } } break; }
      }
      return false;
    });
  };

  // ---------- tenant actions (with cooldowns) ----------
  L.ACTIONS = {
    chat: { label: 'Have a chat', cd: 7 },
    gift: { label: 'Give a small gift', cd: 30, cost: 40 },
    remind: { label: 'Remind about rent & rules', cd: 14 },
    discount: { label: 'Offer a discount', cd: 180 }
  };
  L.actionReady = (S, p, k) => !p.cd || !p.cd[k] || p.cd[k] <= S.day;
  L.LATE_FEE = 50;
  // which reminder comes next: 1 friendly, 2 formal notice + late fee, 3 final warning (only while rent is owed)
  L.remindStep = (S, p) => { if (!(p.owed > 0)) return 1; const prev = p.rLast != null && S.day - p.rLast <= 60 ? (p.rStep || 0) : 0; return Math.min(3, prev + 1); };
  L.REMIND_STEP = { 1: 'Friendly reminder', 2: 'Formal notice + late fee', 3: 'Final warning' };
  L.doAction = function (S, p, k, arg) {
    p.cd = p.cd || {}; p.cd[k] = S.day + L.ACTIONS[k].cd; const m = v => { p.landMood = (p.landMood || 0) + v; L.react(S, p.id, v > 1 ? 1 : v < -1 ? -1 : 0); };
    if (k === 'chat') {
      const v = has(p, 'social') || has(p, 'gossip') ? 5 : has(p, 'quiet') || has(p, 'homebody') ? 1 : 3; m(v * charm(S));
      const hid = p.traits.filter(t => !p.known.includes(t));
      if (hid.length && R() < .45) return { text: `${p.first}: "${LL.util.pick(L.HINTS[LL.util.pick(hid)])}"`, hint: true };
      return { text: `${p.first}: "${LL.util.pick(['Nice of you to stop by!', 'All good here, thanks.', 'The building feels like home.', 'Busy week, but fine!'])}"` };
    }
    if (k === 'gift') {
      S.cash -= 40; S.ledger.repairs += 40;
      const v = has(p, 'pinch') ? 9 : has(p, 'complainer') ? 2 : has(p, 'good_cook') || has(p, 'social') ? 8 : 5; m(v);
      return { text: v >= 8 ? `${p.first} loves it!` : v <= 2 ? `${p.first}: "Hm. Thanks, I guess."` : `${p.first} smiles and thanks you.` };
    }
    if (k === 'remind') {
      // owing rent, reminders escalate: friendly, then a formal notice with a late fee, then a final warning
      const step = L.remindStep(S, p); const r2 = has(p, 'rights');
      p.reminded = S.day + 35; p.rStep = step; p.rLast = S.day;
      const paid = () => { const amt = p.owed; S.cash += amt; S.ledger.rent += amt; S.stats.rent += amt; p.owed = 0; p.rStep = 0; p.finalWarn = false; return amt; };
      if (step <= 1) { m(r2 ? -6 : -3); if (p.owed > 0 && R() < .6) { const amt = paid(); return { text: `${p.first} paid the ${L.fmt(S, amt)} they owed.` }; } return { text: `${p.first} got the message.${p.owed > 0 ? ' The debt is still open.' : ''}` }; }
      if (step === 2) { m(r2 ? -12 : -8); p.cd.remind = S.day + 7; const fee = L.LATE_FEE; if (R() < .85) { const amt = paid(); S.cash += fee; S.ledger.rent += fee; return { text: `${p.first} paid the ${L.fmt(S, amt)} plus a ${L.fmt(S, fee)} late fee. They look sour.` }; } p.owed += fee; return { text: `${p.first} still hasn't paid. A ${L.fmt(S, fee)} late fee is added to the debt.` }; }
      m(r2 ? -16 : -12); p.cd.remind = S.day + 7; if (R() < .7) { const amt = paid(); return { text: `${p.first} paid the ${L.fmt(S, amt)} at the last minute.` }; }
      p.finalWarn = true; return { text: `${p.first} ignored the final warning. You can now evict them for unpaid rent.` };
    }
    if (k === 'discount') {
      const pct = arg || 10; p.discount = { pct, until: S.day + 90 }; m(pct >= 10 ? 14 : 8); envy(S, p, 'rent', pct >= 10 ? .5 : .3);
      return { text: `${p.first} gets ${pct}% off for 3 months. They are very happy.` };
    }
  };

  // ---------- lease renewal negotiation ----------
  // state: { p, rent0, round, mood, done }
  L.renewStart = function (S, p) {
    const u = S.building.units[p.unit];
    const open = has(p, 'pinch') ? `My lease is ending. I'd like to stay — but honestly, the rent is a lot. Could we talk about it?` : has(p, 'rights') ? `My lease ends soon. As the contract says, we should agree on new terms in writing.` : has(p, 'easygoing') ? `Hey! Lease is ending, happy to stay on. What do you say?` : has(p, 'complainer') ? `Lease is ending. I might stay, if things improve around here.` : p.happy < 40 ? `My lease is ending. I'm honestly not sure I want to stay.` : `My lease is ending soon. I'd like to stay if we can agree.`;
    const fr = L.friendsOf ? L.friendsOf(S, p) : []; return { pid: p.id, rent0: u.tenantRent, round: 0, mood: Math.min(100, p.happy + (fr.length ? 8 : 0)), wantLease: L.leaseWish(p), log: [{ who: 'them', text: open + (fr.length ? ` I really want to stay near ${fr[0].first}.` : '') }], done: null };
  };
  L.renewOffer = function (S, st, pct, lease) {
    const p = P(S, st.pid); const u = S.building.units[p.unit];
    const rent = Math.round(st.rent0 * (1 + pct / 100) / 10) * 10;
    st.log.push({ who: 'you', text: `${pct === 0 ? 'Same rent' : (pct > 0 ? '+' : '') + pct + '%'} (${L.fmt(S, rent)}), ${lease} months.` });
    st.round++;
    // how acceptable is this to them?
    let tol = 4 + (st.mood - 50) / 6; // % increase they accept
    if (has(p, 'easygoing')) tol += 4; if (has(p, 'pinch')) tol -= 4; if (has(p, 'complainer')) tol -= 2; if (has(p, 'rights')) tol -= 1;
    if (rent > L.budget(p) * 1.1) tol = Math.min(tol, -1);
    const leaseOk = lease === st.wantLease;
    const score = tol - pct + (leaseOk ? 2 : -2);
    const moodHit = Math.max(0, pct - tol) * 2 + (leaseOk ? 0 : 3);
    st.mood = Math.max(0, Math.min(100, st.mood - moodHit + (pct < 0 ? 4 : 0)));
    if (score >= 0) { st.done = { ok: true, rent, lease }; st.log.push({ who: 'them', text: has(p, 'rights') ? `Agreed. Please send it in writing.` : has(p, 'pinch') && pct > 0 ? `Fine. It's more than I hoped, but fine.` : LL.util.pick(['Deal!', 'Sounds good, let\'s sign.', 'Great, I\'m staying!']) }); return st; }
    if (st.round >= 3 || score < -8 || st.mood < 20) { st.done = { ok: false }; st.log.push({ who: 'them', text: has(p, 'rights') ? `Then I'll exercise my right to leave. Expect my notice.` : `I don't think this will work. I'll start looking for another place.` }); return st; }
    const counter = Math.max(-5, Math.round(tol));
    const wantTxt = leaseOk ? '' : ` And I'd prefer a ${st.wantLease}-month lease.`;
    st.counter = { pct: counter, lease: st.wantLease };
    st.log.push({ who: 'them', text: (has(p, 'pinch') ? `That's too much. ${counter <= 0 ? 'Same rent' : '+' + counter + '%'} is my limit.` : has(p, 'rights') ? `That's above what's reasonable. I can accept ${counter <= 0 ? 'the same rent' : '+' + counter + '%'}.` : `Hmm, that's steep. Could we say ${counter <= 0 ? 'the same rent' : '+' + counter + '%'}?`) + wantTxt });
    return st;
  };
  L.renewFinish = function (S, st) {
    const p = P(S, st.pid); const u = S.building.units[p.unit];
    p.landMood = (p.landMood || 0) + (st.mood - p.happy) * .5;
    L.react(S, p.id, st.done && st.done.ok ? 1 : -1);
    if (st.done && st.done.ok) { u.tenantRent = st.done.rent; p.lease = st.done.lease; p.notice = L.noticeFor ? L.noticeFor(S, st.done.lease, p.notice === 90 ? 3 : 1) : 30; p.leaseEnd = S.day + st.done.lease * 30; p.leaseStart = S.day; p.hist.push({ d: S.day, t: `Renewed: ${st.done.lease} months at ${L.fmt(S, st.done.rent)}` }); return `${p.first} signed a new ${st.done.lease}-month lease.`; }
    p.leaving = { day: S.day + L.noticeDays(S, p), reason: 'did not renew' }; p.hist.push({ d: S.day, t: 'Did not renew' }); return `${p.first} moves out in ${L.noticeText(S, p)}.`;
  };

  // ---------- decor: every tenant brings their own style ----------
  const SOFA = ['#e86a8a', '#5aa0e8', '#6ac080', '#b07ae0', '#f0a040', '#7a6a5a', '#3a8a8a'];
  const BED = ['#5aa0e8', '#e85a7a', '#f0c040', '#6ac080', '#b07ae0', '#ff9a6a', '#8a9ab0'];
  const RUG = ['#b07ae0', '#e8a0a0', '#a0c8e8', '#d8c0a0', '#a0d8b0', '#f0d080'];
  L.makeDecor = function (p) {
    const pick = LL.util.pick; const neat = has(p, 'neat');
    const base = pick(SOFA);
    const d = { sofa: base, bed: neat ? base : pick(BED), rug: neat ? base : pick(RUG), art: pick(['#7ad0ff', '#ff9a6a', '#6ac080', '#f0c040', '#e86a8a']), items: [], lay: { flip: Math.random() < .5, sofa: Math.random() < .5 } };
    if (has(p, 'green')) d.items.push('plants');
    if (has(p, 'party') || has(p, 'social')) d.items.push('lights');
    if (has(p, 'loud_music')) d.items.push('speakers');
    if (has(p, 'messy')) d.items.push('clutter');
    if (has(p, 'online')) d.items.push('ringlight');
    if (p.age >= 65) d.items.push('armchair');
    if (p.job === 'student') d.items.push('posters');
    if (has(p, 'good_cook')) d.items.push('pots');
    if (has(p, 'homebody') && p.job === 'it') d.items.push('screens');
    return d;
  };
  L.applyDecor = function (S, p, what) {
    const d = p.decor = p.decor || L.makeDecor(p);
    // redecorating also moves the furniture around
    const old = d.lay || {}; let nl; do { nl = { flip: Math.random() < .5, sofa: Math.random() < .5 }; } while (nl.flip === old.flip && nl.sofa === old.sofa); d.lay = nl;
    if (what === 'colours') { d.sofa = LL.util.pick(SOFA); d.bed = LL.util.pick(BED); d.rug = LL.util.pick(RUG); d.art = LL.util.pick(['#7ad0ff', '#ff9a6a', '#6ac080', '#f0c040']); }
    else if (what && !d.items.includes(what)) d.items.push(what);
  };
  // small redecorations happen by themselves; big ones are asked as events
  L.decorTick = function (S) {
    for (const p of L.tenantsList(S)) {
      if (!p.decor) p.decor = L.makeDecor(p);
      if (R() < 1 / 120) { L.applyDecor(S, p, 'colours'); L.note(S, `${p.first} rearranged their apartment with new colours.`); }
    }
  };
  L.bigDecorEvent = function (S, ev) {
    const ts = L.tenantsList(S).filter(p => S.day - (p.moveIn || 0) > 45); if (!ts.length) return false;
    const p = LL.util.pick(ts); const d = p.decor || (p.decor = L.makeDecor(p));
    const opts = [['plants', 'fill the place with big plants'], ['lights', 'hang string lights along the ceiling'], ['posters', 'put up posters'], ['armchair', 'bring in a big armchair'], ['speakers', 'install big speakers'], ['screens', 'set up a home office with two screens']].filter(([k]) => !d.items.includes(k));
    if (!opts.length) return false; const [what, txt] = LL.util.pick(opts);
    ev(S, 'redecorate', 'Redecorating', `${p.first} asks: "Is it OK if I ${txt}? It means drilling into the walls."`, ['Yes', 'Yes, if they pay for damage', 'No'], { p: p.id, what });
    return true;
  };
})();
