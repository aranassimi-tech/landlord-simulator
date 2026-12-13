// Landlord Simulator — V2 step 1: friendships, feuds, gossip and tenant-to-tenant life
(function () {
  const L = LL; const R = Math.random;
  const P = (S, id) => L.person(S, id);
  const has = (p, t) => p && p.traits.includes(t);
  const key = (a, b) => L.relKey(a.id || a, b.id || b);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = a => a[Math.floor(R() * a.length)];
  const charm = S => L.hasLT(S, 'charming') ? 1.35 : 1;
  const SENS = ['quiet', 'night_shift', 'early_bird', 'homebody'];
  const mood = (S, p, v, show) => { if (!p) return; p.landMood = (p.landMood || 0) + v; if (show) L.react(S, p.id, v > 1 ? 1 : v < -1 ? -1 : 0); };
  // small social news goes to the activity log and a toast, not the mailbox
  // only the big moments pop up; small favours and gossip just go in the log
  const BIG = ['Best friends', 'Love in the stairwell', 'A break-up'];
  const quiet = (S, from, subject, body) => { L.note(S, body, 'good'); if (BIG.includes(subject) || subject.startsWith('A new ')) (S.toasts = S.toasts || []).push(subject); };

  // ---------- relationship values and status ----------
  // S.rel[key]: -40..40. Friends at 15, best friends at 30, feud at -15. S.couples[key] = day they started dating.
  L.rel = (S, a, b) => S.rel[key(a, b)] || 0;
  L.addRel = (S, a, b, v) => { const k = key(a, b); S.rel[k] = clamp(Math.round(((S.rel[k] || 0) + v) * 100) / 100, -40, 40); };
  // a first name, plus a last initial when two tenants share the same first name
  L.shortName = (S, p) => L.tenantsList(S).some(q => q !== p && q.first === p.first) ? `${p.first} ${p.last}` : p.first;
  L.relStatus = (S, a, b) => {
    const k = key(a, b); if (S.couples && S.couples[k] != null) return 'dating';
    const v = S.rel[k] || 0; return v >= 28 ? 'best' : v >= 18 ? 'good' : v >= 8 ? 'friend' : v <= -20 ? 'feud' : v <= -8 ? 'disliked' : null;
  };
  L.REL_LABEL = { dating: 'Dating', best: 'Best friends', good: 'Good friends', friend: 'Friends', disliked: 'Dislike each other', feud: 'Enemies' };
  // one relationship bar with Sims-style levels
  L.REL_LEVELS = [{ k: 'feud', name: 'Enemies', min: -40 }, { k: 'disliked', name: 'Disliked', min: -20 }, { k: 'acq', name: 'Acquaintances', min: -8 }, { k: 'friend', name: 'Friends', min: 8 }, { k: 'good', name: 'Good friends', min: 18 }, { k: 'best', name: 'Best friends', min: 28 }];
  L.relLevel = v => { let lv = 0; L.REL_LEVELS.forEach((l, i) => { if (v >= l.min) lv = i; }); return lv; };
  L.friendly = st => st === 'friend' || st === 'good' || st === 'best' || st === 'dating';
  L.pairs = function (S) {
    const ts = L.tenantsList(S); const out = [];
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { const st = L.relStatus(S, ts[i], ts[j]); if (st) out.push({ a: ts[i], b: ts[j], st, v: L.rel(S, ts[i], ts[j]), k: key(ts[i], ts[j]) }); }
    const ord = { feud: 0, disliked: 1, dating: 2, best: 3, good: 4, friend: 5 }; return out.sort((x, y) => ord[x.st] - ord[y.st] || Math.abs(y.v) - Math.abs(x.v));
  };
  L.relationsOf = (S, p) => L.tenantsList(S).filter(q => q.id !== p.id).map(q => ({ q, st: L.relStatus(S, p, q), v: L.rel(S, p, q) })).filter(x => x.st);
  L.friendsOf = (S, p) => L.relationsOf(S, p).filter(x => L.friendly(x.st)).map(x => x.q);
  const nbSet = (S, p) => new Set(L.neighbours(S, p.unit).map(n => (L.tenantOf(S, S.building.units[n]) || {}).id).filter(Boolean));
  const baseAff = (S, a, b) => (L.affinity(S, a.traits, b.traits) + L.affinity(S, b.traits, a.traits)) / 2;

  // ---------- happiness: friends and enemies elsewhere in the building ----------
  // (next-door neighbours already count through L.affinity, which includes the relationship value)
  const oldParts = L.happyParts;
  L.happyParts = function (S, ui) {
    const pr = oldParts(S, ui); if (!pr) return pr;
    const p = L._hp || L.tenantOf(S, S.building.units[ui]); const nb = nbSet(S, p); let s = 0;
    // soften the relationship part already inside the neighbour score, so friendships help but don't make everyone blissful
    let relNb = 0; nb.forEach(id => { relNb += L.rel(S, p.id, id); }); pr.neighbours = clamp(pr.neighbours - relNb * .5, -30, 25);
    L.relationsOf(S, p).forEach(x => { if (nb.has(x.q.id)) return; s += x.st === 'feud' ? -3 : x.st === 'disliked' ? -1 : x.st === 'dating' ? 4 : x.st === 'best' ? 3 : 2; });
    pr.social = clamp(s, -6, 6); return pr;
  };
  L.calcHappy = function (S, ui) {
    const pr = L.happyParts(S, ui); if (!pr) return 0;
    return clamp(Math.round(pr.base + pr.neighbours + pr.condition + pr.rent + pr.landlord + (pr.social || 0) + (pr.extra || 0)), 0, 100);
  };

  // ---------- moving a tenant to another apartment ----------
  L.emptyUnits = S => S.building.units.map((u, i) => i).filter(i => { const u = S.building.units[i]; return !u.tenant && S.livesIn !== i && !(u.notice && u.notice.apps && u.notice.apps.length); });
  L.moveTenant = function (S, p, to) {
    const from = p.unit; const A0 = S.building.units[from], B0 = S.building.units[to];
    if (B0.notice) L.cancelNotice(S, to);
    B0.tenant = p.id; B0.tenantRent = A0.tenantRent; A0.tenant = null; A0.tenantRent = null; A0.cleanUntil = S.day + 2;
    p.unit = to; p.hist.push({ d: S.day, t: `Moved from apartment ${from + 1} to ${to + 1}` }); p.happy = L.calcHappy(S, to); p.hLast = null;
  };

  // ---------- feud handling (also used from the Relations tab) ----------
  L.mediate = function (S, a, b) {
    (S.medCd = S.medCd || {})[key(a, b)] = S.day + 30;
    let ch = .5 * charm(S) + (has(a, 'easygoing') || has(b, 'easygoing') ? .15 : 0) - (has(a, 'complainer') || has(b, 'complainer') ? .12 : 0);
    if (R() < ch) { L.addRel(S, a, b, 18); mood(S, a, 3, true); mood(S, b, 3, true); return { ok: true, text: `${a.first} and ${b.first} talked it through over coffee. They shook hands.` }; }
    L.addRel(S, a, b, -8); mood(S, a, -3, true); mood(S, b, -3, true); return { ok: false, text: `The talk turned into a shouting match. ${a.first} and ${b.first} are angrier than before — and a bit annoyed with you.` };
  };
  L.PARTY = { party: { cost: 250, cd: 60 }, cleaning: { cost: 60, cd: 45 } };
  L.partyReady = (S, kind) => !(S.partyCd && S.partyCd[kind] > S.day);
  L.hostParty = function (S, kind, paid) {
    const ts = L.tenantsList(S); (S.partyCd = S.partyCd || {})[kind] = S.day + L.PARTY[kind].cd;
    if (paid !== false) { S.cash -= L.PARTY[kind].cost; S.ledger.other += L.PARTY[kind].cost; }
    const boost = paid === false ? 1.5 : kind === 'party' ? 4 : 2;
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) L.addRel(S, ts[i], ts[j], boost + (L.relStatus(S, ts[i], ts[j]) === 'feud' ? 4 : 0));
    if (kind === 'party') {
      ts.forEach(q => { const v = has(q, 'social') || has(q, 'party') ? 5 : q.traits.some(t => SENS.includes(t)) ? -3 : 2; mood(S, q, v, true); });
      if (R() < .3) (S.socLater = S.socLater || []).push({ day: S.day + 1, kind: 'party_mess' });
      return 'The stairwell turned into a dance floor. Most people had a great time; the quiet ones went to bed early, grumbling.';
    }
    ts.forEach(q => { const v = has(q, 'neat') ? 5 : has(q, 'messy') ? -3 : 2; mood(S, q, v, true); });
    S.building.units.forEach(u => { u.cond = Math.min(100, u.cond + (paid === false ? 1 : 3)); });
    return 'Everyone scrubbed, swept and carried out junk together. The building looks fresher — the messy ones complained the whole time.';
  };

  // ---------- event choice tables (picked up by events.js) ----------
  L.EV_EXTRA = L.EV_EXTRA || {};
  Object.assign(L.EV_EXTRA, {
    feud(S, d) {
      const a = P(S, d.a), b = P(S, d.b); if (!a || !b || a.status !== 'tenant' || b.status !== 'tenant') return null;
      const empty = L.emptyUnits(S); const mover = (a.happy || 0) < (b.happy || 0) ? a : b; const stay = mover === a ? b : a;
      const nbOf = new Set(L.neighbours(S, stay.unit)); const to = empty.filter(i => !nbOf.has(i))[0] ?? empty[0];
      const list = [
        { label: 'Mediate between them', eff: [[a, 2], [b, 2]], risk: true, go(S) { const r = L.mediate(S, a, b); return r.text; } }
      ];
      if (to != null) list.push({ label: `Offer ${mover.first} apartment ${to + 1}`, cost: 150, eff: [[mover, 3], [stay, 4]], risk: true, go(S) { this.apply(S); L.moveTenant(S, mover, to); L.addRel(S, a, b, 6); if (R() < .3) { const nb = L.neighbours(S, to).map(n => L.tenantOf(S, S.building.units[n])).filter(Boolean); nb.forEach(q => L.addRel(S, q, mover, -4)); } return `${mover.first} moved into apartment ${to + 1}. With a wall less between them, things calm down — for now.`; } });
      if (L.partyReady(S, 'party')) list.push({ label: 'Throw a building party', cost: L.PARTY.party.cost, eff: L.tenantsList(S).map(q => [q, has(q, 'social') || has(q, 'party') ? 5 : q.traits.some(t => SENS.includes(t)) ? -3 : 2]), risk: true, go(S) { return L.hostParty(S, 'party'); } });
      list.push({ label: 'Let them sort it out', eff: [[a, -1], [b, -1]], risk: true, go(S) { this.apply(S); L.addRel(S, a, b, R() < .4 ? 3 : -4); return L.rel(S, a, b) > -20 ? 'They cool off on their own. For now.' : 'The feud drags on.'; } });
      return list;
    },
    argue(S, d) {
      const a = P(S, d.a), b = P(S, d.b); if (!a || !b || a.status !== 'tenant' || b.status !== 'tenant') return null;
      const fix = { parking: 'Mark out parking spots', laundry: 'Put up a laundry schedule', noise: 'Set quiet hours' }[d.topic] || 'Set a clear rule';
      return [
        { label: `Side with ${L.shortName(S, a)}`, eff: [[a, 5], [b, -8]], risk: true, go(S) { this.apply(S); L.addRel(S, a, b, -3); return `${a.first} feels heard. ${b.first} thinks you play favourites.`; } },
        { label: `Side with ${L.shortName(S, b)}`, eff: [[b, 5], [a, -8]], risk: true, go(S) { this.apply(S); L.addRel(S, a, b, -3); return `${b.first} feels heard. ${a.first} thinks you play favourites.`; } },
        { label: fix, cost: 40, eff: [[a, 2], [b, 2]], risk: true, go(S) { this.apply(S); L.addRel(S, a, b, 4); if (R() < .3) { const q = pick(L.tenantsList(S)); mood(S, q, -2, true); return `A fair rule for everyone. ${q.first} finds it a bit fussy.`; } return 'A fair rule for everyone. The argument fizzles out.'; } },
        { label: 'Stay out of it', eff: [[a, -2], [b, -2]], risk: true, go(S) { this.apply(S); L.addRel(S, a, b, -8); return 'They keep at it. Their relationship gets worse.'; } }
      ];
    },
    partysuggest(S, d) {
      const p = P(S, d.p); if (!p || p.status !== 'tenant') return null; const ts = L.tenantsList(S); const sens = ts.filter(q => q.traits.some(t => SENS.includes(t)));
      return [
        { label: 'Great — I pay for it', cost: L.PARTY.party.cost, eff: [[p, 6]].concat(ts.filter(q => q !== p).map(q => [q, q.traits.some(t => SENS.includes(t)) ? -3 : 3])), risk: true, go(S) { mood(S, p, 3); return L.hostParty(S, 'party'); } },
        { label: `Sure, ${p.first} can organise it`, eff: [[p, 5]].concat(sens.map(q => [q, -3])), risk: true, go(S) { this.apply(S); L.hostParty(S, 'party', false); if (R() < .4) sens.forEach(q => mood(S, q, -2)); return `${p.first} put up posters and borrowed speakers. A cosy evening — it ran a little late.`; } },
        { label: 'No, not this time', eff: [[p, -5]], go(S) { this.apply(S); (S.partyCd = S.partyCd || {}).party = S.day + 30; return `${p.first} is disappointed.`; } }
      ];
    },
    cleaningsuggest(S, d) {
      const p = P(S, d.p); if (!p || p.status !== 'tenant') return null; const ts = L.tenantsList(S); const messy = ts.filter(q => has(q, 'messy'));
      return [
        { label: 'Yes, I buy the supplies', cost: L.PARTY.cleaning.cost, eff: [[p, 6]].concat(messy.map(q => [q, -3])), risk: messy.length > 0, go(S) { mood(S, p, 2); return L.hostParty(S, 'cleaning'); } },
        { label: `Let ${p.first} organise it`, eff: [[p, 4]].concat(messy.map(q => [q, -2])), risk: true, go(S) { this.apply(S); return L.hostParty(S, 'cleaning', false); } },
        { label: 'No thanks', eff: [[p, -4]], go(S) { this.apply(S); (S.partyCd = S.partyCd || {}).cleaning = S.day + 30; return 'The stairwell stays as it is.'; } }
      ];
    }
  });

  // ---------- daily social life ----------
  const LATER = {
    party_mess(S) { S.building.units.forEach(u => { u.cond = Math.max(5, u.cond - 2); }); L.mail(S, { cat: 'building', from: 'Building', subject: 'After the party', body: 'Confetti everywhere, a scuffed stairwell and a broken lamp. The building condition dropped a little.' }); }
  };
  function transitions(S, a, b, prev, now) {
    if (prev === now) return;
    const ann = (S.relAnn = S.relAnn || {}); const ak = key(a, b) + now; if ((now === 'friend' || now === 'best') && ann[ak]) return; if (now === 'friend' || now === 'best') ann[ak] = 1;
    if (now === 'friend' && (!prev || !L.friendly(prev))) { quiet(S, a.first, 'New friends', `${a.first} and ${b.first} have become friends.`); L.react(S, a.id, 1); L.react(S, b.id, 1); }
    else if (now === 'best' && (prev === 'good' || prev === 'friend')) { quiet(S, a.first, 'Best friends', `${a.first} and ${b.first} are now best friends.`); L.react(S, a.id, 1); L.react(S, b.id, 1); }
    else if (now === 'feud' && prev !== 'feud') {
      L.react(S, a.id, -1); L.react(S, b.id, -1);
      if (!S.events.some(e => e.kind === 'feud')) L._ev(S, 'feud', 'A feud has started', `${a.first} and ${b.first} can't stand each other anymore. They glare at each other in the stairwell and complain about each other to everyone.`, ['Mediate'], { a: a.id, b: b.id });
    }
  }
  function t2tEvent(S, ts) {
    const opts = [];
    const g = ts.filter(q => has(q, 'gossip')); if (g.length) opts.push('gossip');
    if (ts.length >= 2) opts.push('borrow', 'borrow', 'argue');
    const clubs = [['green', 'garden club', 'planted flowers in front of the building'], ['good_cook', 'dinner club', 'take turns cooking for each other'], ['social', 'board-game night', 'meet every Thursday'], ['handy', 'bike-repair corner', 'fix bikes in the basement'], ['online', 'game night', 'play video games together']];
    const club = clubs.filter(c => ts.filter(q => has(q, c[0])).length >= 2); if (club.length) opts.push('project');
    const soc = ts.filter(q => has(q, 'social') || has(q, 'party')); if (soc.length && L.partyReady(S, 'party')) opts.push('partysuggest');
    const neat = ts.filter(q => has(q, 'neat')); if (neat.length && L.partyReady(S, 'cleaning')) opts.push('cleaningsuggest');
    const pend = (S.events || []).concat(S.waiting || []); for (let i = opts.length - 1; i >= 0; i--) if ((L.evCool && L.evCool(S, opts[i])) || pend.some(e => e.kind === opts[i])) opts.splice(i, 1);
    if (!opts.length) return;
    const k = pick(opts);
    if (k === 'gossip') {
      const gp = pick(g); const others = ts.filter(o => o.id !== gp.id && o.traits.some(t => !o.known.includes(t))); if (!others.length) return; const o = pick(others); const t = pick(o.traits.filter(x => !o.known.includes(x)));
      L.reveal(S, gp, 'gossip', 'spreading gossip'); L.reveal(S, o, t, 'gossip');
      if (R() < .4) { L.addRel(S, gp, o, -14); mood(S, o, -2, true); quiet(S, o.first, 'Gossip backfired', `${gp.first} told everyone that ${o.first} is ${L.TRAITS[t].name.toLowerCase()}. ${o.first} found out and is furious with ${gp.first}.`); }
      else quiet(S, gp.first, 'Juicy gossip', `${gp.first} whispers: "Did you know ${o.first} is ${L.TRAITS[t].name.toLowerCase()}?"`);
    } else if (k === 'borrow') {
      const a = pick(ts), b = pick(ts.filter(q => q !== a)); const what = pick(['a drill', 'some sugar', 'a ladder', 'a vacuum cleaner', 'a camping tent', 'a cake tin']);
      if (R() < (has(a, 'forgetful') || has(a, 'messy') ? .5 : .2)) { L.addRel(S, a, b, -7); mood(S, b, -2, true); quiet(S, b.first, 'Never returned', `${a.first} borrowed ${what} from ${b.first} weeks ago and still hasn't given it back.`); }
      else { L.addRel(S, a, b, 3); quiet(S, a.first, 'Good neighbours', `${a.first} borrowed ${what} from ${b.first} and brought it back with a thank-you note.`); }
    } else if (k === 'project') {
      const c = pick(club); const mem = ts.filter(q => has(q, c[0]));
      for (let i = 0; i < mem.length; i++) for (let j = i + 1; j < mem.length; j++) L.addRel(S, mem[i], mem[j], 6);
      mem.forEach(q => mood(S, q, 2, true)); if (c[0] === 'green') S.building.plants = true;
      quiet(S, mem[0].first, 'A new ' + c[1], `${mem.map(q => q.first).join(', ').replace(/, ([^,]*)$/, ' and $1')} started a ${c[1]} — they ${c[2]}.`);
    } else if (k === 'argue') {
      const pairs = []; ts.forEach(a => L.neighbours(S, a.unit).forEach(n => { const b = L.tenantOf(S, S.building.units[n]); if (b && a.id < b.id) pairs.push([a, b]); }));
      const cand = pairs.length ? pairs : [[ts[0], ts[1]]]; cand.sort((x, y) => L.rel(S, x[0], x[1]) - L.rel(S, y[0], y[1]));
      const [a, b] = R() < .7 ? cand[0] : pick(cand); if (S.events.some(e => e.kind === 'argue')) return;
      const topic = pick(['parking', 'laundry', 'noise'].filter(t => !(t === 'parking' && (S.building.out || {}).parking) && !(t === 'laundry' && (S.building.up || {}).laundry))); const txt = { parking: `${a.first} and ${b.first} are arguing about who parked in whose spot.`, laundry: `${a.first} took ${b.first}'s laundry out of the machine mid-cycle. Now they're arguing in the stairwell.`, noise: `${a.first} and ${b.first} are arguing about footsteps, doors and music at night.` }[topic];
      L._ev(S, 'argue', 'Neighbours arguing', txt, ['Side with ' + L.shortName(S, a), 'Side with ' + L.shortName(S, b), 'Set a rule', 'Stay out of it'], { a: a.id, b: b.id, topic });
    } else if (k === 'partysuggest') {
      const p = pick(soc); if (S.events.some(e => e.kind === 'partysuggest')) return;
      L._ev(S, 'partysuggest', 'Building party?', `${p.first} asks: "Can we have a party for the whole building? It would be so nice to get to know everyone."`, ['Yes, I pay', 'They organise', 'No'], { p: p.id });
    } else if (k === 'cleaningsuggest') {
      const p = pick(neat); if (S.events.some(e => e.kind === 'cleaningsuggest')) return;
      L._ev(S, 'cleaningsuggest', 'Cleaning day?', `${p.first} suggests a cleaning day: "If we all help out for a few hours, the building will look great."`, ['Yes, I buy supplies', 'They organise', 'No'], { p: p.id });
    }
  }
  L.socialTick = function (S) {
    S.relSt = S.relSt || {}; S.couples = S.couples || {};
    if (S.socLater && S.socLater.length) S.socLater = S.socLater.filter(x => { if (x.day > S.day) return true; if (LATER[x.kind]) LATER[x.kind](S, x); return false; });
    const ts = L.tenantsList(S); if (ts.length < 2) return;
    let helped = false;
    for (let i = 0; i < ts.length; i++) {
      const a = ts[i]; const nb = nbSet(S, a);
      for (let j = i + 1; j < ts.length; j++) {
        const b = ts[j]; const k = key(a, b); const close = nb.has(b.id) || a.unit === b.unit;
        const aff = baseAff(S, a, b); let drift = clamp(aff / 10, -1, 1) * (close ? .07 : .02) + (R() - .5) * .08;
        if (S.couples[k] != null) drift += .04;
        L.addRel(S, a, b, drift - (S.rel[k] || 0) * .002);
        const st = L.relStatus(S, a, b); if (k in S.relSt) transitions(S, a, b, S.relSt[k] || null, st); S.relSt[k] = st;
        // romance
        if (S.couples[k] == null && (S.rel[k] || 0) >= 22 && a.age >= 20 && b.age >= 20 && a.age <= 65 && b.age <= 65 && Math.abs(a.age - b.age) <= 15 && !a.partner && !b.partner && R() < .006) {
          S.couples[k] = S.day; a.partner = b.id; b.partner = a.id; mood(S, a, 4, true); mood(S, b, 4, true);
          quiet(S, a.first, 'Love in the stairwell', `${a.first} and ${b.first} have started dating! The whole building is talking about it.`); S.relSt[k] = 'dating';
        } else if (S.couples[k] != null && (S.rel[k] || 0) < 8) {
          delete S.couples[k]; a.partner = null; b.partner = null; L.addRel(S, a, b, -18); mood(S, a, -4, true); mood(S, b, -4, true);
          quiet(S, a.first, 'A break-up', `${a.first} and ${b.first} broke up. Things are awkward on the stairs.`); S.relSt[k] = L.relStatus(S, a, b);
        }
        // friends help each other
        const st2 = S.relSt[k];
        if (!helped && L.friendly(st2) && R() < .004) { helped = true; help(S, a, b); }
      }
    }
    if (S.day >= (S.t2tNext || 0)) { S.t2tNext = S.day + 10 + Math.floor(R() * 11); t2tEvent(S, ts); }
  };
  function help(S, a, b) {
    const [x, y] = R() < .5 ? [a, b] : [b, a];
    const uy = S.building.units[y.unit]; const pr = uy.problems.findIndex(q => !q.fix);
    if (y.owed > 0 && R() < .6 && !has(x, 'pinch')) { const amt = y.owed; S.cash += amt; S.ledger.rent += amt; S.stats.rent += amt; y.owed = 0; L.addRel(S, x, y, 4); quiet(S, y.first, 'A friend paid', `${x.first} paid the ${L.fmt(S, amt)} ${y.first} owed you. Good friends!`); return; }
    if (pr >= 0 && has(x, 'handy')) { uy.problems[pr].fix = { until: S.day + 1, how: 'friend' }; L.addRel(S, x, y, 4); mood(S, y, 2, true); quiet(S, y.first, 'Fixed by a friend', `${x.first} came over and is fixing the ${L.PROBLEMS[uy.problems[pr].type].name.toLowerCase()} in ${y.first}'s apartment for free.`); return; }
    if (has(y, 'dog') || has(y, 'cat')) { L.addRel(S, x, y, 3); mood(S, y, 2, true); quiet(S, y.first, 'Pet-sitting', `${x.first} looked after ${y.first}'s ${has(y, 'dog') ? 'dog' : 'cat'} for the weekend.`); return; }
    L.addRel(S, x, y, 3); mood(S, x, 1); mood(S, y, 2, true); quiet(S, y.first, 'A helping hand', `${x.first} ${pick(['helped carry a new sofa up the stairs for', 'brought soup to', 'watered the plants for', 'helped move a bookcase for'])} ${y.first}.`);
  }

  // ---------- hook into the daily tick, leaving and moving out ----------
  const oldTick = L.tick;
  L.tick = function (S) { const r = oldTick(S); if (!S.over) L.socialTick(S); return r; };
  const oldMove = L.moveOut;
  L.moveOut = function (S, ui, reason) {
    const p = L.tenantOf(S, S.building.units[ui]); const fr = p ? L.relationsOf(S, p).filter(x => L.friendly(x.st)) : [];
    const r = oldMove.apply(this, arguments);
    if (p) {
      if (p.partner) { const q = P(S, p.partner); if (q) q.partner = null; if (S.couples) delete S.couples[key(p.id, p.partner)]; p.partner = null; }
      fr.forEach(({ q, st }) => {
        if (q.status !== 'tenant' || q.leaving) return; const ch = st === 'dating' ? .6 : st === 'best' ? .4 : .15;
        if (R() < ch) { q.leaving = { day: S.day + (L.noticeDays ? L.noticeDays(S, q) : 30), reason: `moving out with ${p.first}` }; L.mail(S, { cat: 'tenants', from: q.first, subject: 'Following a friend', body: `${q.first} doesn't want to stay without ${p.first} and gives notice. They move out in ${(L.noticeDays ? L.noticeDays(S, q) : 30) > 30 ? 'three months' : 'one month'}.` }); }
        else { mood(S, q, -3, true); }
      });
    }
    return r;
  };
  // visits between friends in the evening (for the building art)
  L.visits = function (S, hour, home) {
    const out = { host: {}, guest: {} }; if (hour < 17 || hour >= 22 || !S.couples) return out;
    L.pairs(S).forEach(x => { if (!L.friendly(x.st)) return; const a = x.a, b = x.b; if (!home(a) || !home(b)) return;
      let h = 0; const s = x.k + ':' + S.day; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; if (Math.abs(h) % (x.st === 'dating' ? 2 : 4)) return;
      const [host, guest] = Math.abs(h >> 3) % 2 ? [a, b] : [b, a]; if (out.host[host.unit] != null || out.guest[host.id] || out.guest[guest.id] || out.host[guest.unit] != null) return;
      out.host[host.unit] = { id: guest.id, st: x.st }; out.guest[guest.id] = host.unit; });
    return out;
  };
})();
