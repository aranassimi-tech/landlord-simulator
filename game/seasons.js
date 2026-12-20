// Landlord Simulator — V2 step 4: seasons, heating, holidays and casual seasonal events
(function () {
  const L = LL; const R = Math.random;
  const has = (p, t) => p && p.traits.includes(t);
  const mood = (S, p, v, show) => { p.landMood = (p.landMood || 0) + v; if (show) L.react(S, p.id, v > 1 ? 1 : v < -1 ? -1 : 0); };
  const pick = a => a[Math.floor(R() * a.length)];

  // ---------- seasons ----------
  L.season = S => { const m = L.dateOf(S.day).month; return m === 11 || m <= 1 ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'autumn'; };
  L.SEASON_NAME = { winter: 'Winter', spring: 'Spring', summer: 'Summer', autumn: 'Autumn' };

  // ---------- holidays per country: [key, name, month(0-11), day, days of build-up, decoration styles] ----------
  L.HOLIDAYS = {
    usa: [['newyear', 'New Year', 0, 1, 2, ['Fireworks', 'Balloons']], ['valentine', "Valentine's Day", 1, 14, 6, ['Hearts', 'Roses']], ['easter', 'Easter', 3, 5, 8, ['Eggs', 'Bunnies']], ['july4', 'Fourth of July', 6, 4, 6, ['Flags', 'Bunting']], ['halloween', 'Halloween', 9, 30, 12, ['Pumpkins', 'Spooky']], ['thanks', 'Thanksgiving', 10, 26, 6, ['Autumn wreath', 'Corn & gourds']], ['xmas', 'Christmas', 11, 25, 24, ['Lights', 'Tree', 'Wreath']]],
    sweden: [['newyear', 'Nyår', 0, 1, 2, ['Fireworks', 'Balloons']], ['easter', 'Påsk', 3, 5, 8, ['Feather twigs', 'Eggs']], ['walpurgis', 'Valborg', 3, 30, 4, ['Bonfire lanterns', 'Spring flags']], ['midsummer', 'Midsommar', 5, 20, 6, ['Maypole', 'Flower wreaths']], ['crayfish', 'Kräftskiva', 7, 20, 5, ['Paper lanterns', 'Crayfish bunting']], ['halloween', 'Halloween', 9, 30, 8, ['Pumpkins', 'Spooky']], ['lucia', 'Lucia', 11, 13, 6, ['Candles', 'Star lamps']], ['xmas', 'Jul', 11, 24, 24, ['Lights', 'Tree', 'Wreath']]]
  };
  const dayOf = (m, d) => m * 30 + (d - 1);
  // the holiday that is coming up or happening now (from the build-up until the day after)
  L.holiday = function (S) {
    const list = L.HOLIDAYS[S.country] || L.HOLIDAYS.usa; const y = S.day % 360;
    for (const h of list) { const d = dayOf(h[2], h[3]); if (y >= d - h[4] && y <= d + 1) return { key: h[0], name: h[1], day: S.day - y + d, styles: h[5], today: y === d, left: d - y }; }
    return null;
  };
  L.holidayDeco = S => { const h = L.holiday(S); return h && S.deco && S.deco.key === h.key && S.deco.year === Math.floor(S.day / 360) ? Object.assign({ hol: h.key }, S.deco) : null; };
  L.gestureDone = (S, g) => { const h = L.holiday(S); return h && S.gest && S.gest[h.key + Math.floor(S.day / 360) + g]; };
  L.GESTURES = {
    decorate: { name: 'Decorate the stairwell', icon: 'sparkle', cost: 60, desc: 'Pick a style — everyone sees it on the way in.' },
    gifts: { name: 'Gifts for everyone', icon: 'heart', cost: 25, per: true, desc: 'A small gift at every door. Most love it; complainers shrug.' },
    party: { name: 'Holiday party', icon: 'party', cost: 250, desc: 'A themed building party. Brings neighbours together.' },
    cards: { name: 'Send cards', icon: 'mail', cost: 0, desc: 'Free. Social tenants appreciate it.' }
  };
  L.doGesture = function (S, g, style) {
    const h = L.holiday(S); if (!h) return 'No holiday right now.'; const G = L.GESTURES[g]; const ts = L.tenantsList(S); const yr = Math.floor(S.day / 360);
    if (L.gestureDone(S, g)) return 'Already done this year.';
    const cost = G.per ? G.cost * ts.length : G.cost; if (g === 'party' && !L.partyReady(S, 'party')) return 'You held a party recently.';
    (S.gest = S.gest || {})[h.key + yr + g] = 1;
    if (g === 'decorate') { S.cash -= cost; S.ledger.other += cost; S.deco = { key: h.key, year: yr, style: style || h.styles[0] }; ts.forEach(p => mood(S, p, has(p, 'complainer') ? 1 : 3, true)); return `The stairwell is decorated (${S.deco.style.toLowerCase()}). People smile on the way in.`; }
    if (g === 'gifts') { S.cash -= cost; S.ledger.other += cost; ts.forEach(p => mood(S, p, has(p, 'complainer') ? 1 : has(p, 'pinch') || has(p, 'social') ? 7 : 5, true)); return `Everyone found a small gift at their door. ${L.fmt(S, cost)} well spent.`; }
    if (g === 'party') { return L.hostParty(S, 'party') + ` It was a lovely ${h.name} party.`; }
    if (g === 'cards') { ts.forEach(p => mood(S, p, has(p, 'social') || p.age >= 60 ? 3 : 1, true)); return 'Cards are in every mailbox. A small, kind gesture.'; }
  };

  // ---------- heating ----------
  L.HEAT = { cool: { name: '18°C · Cool', cost: 15, mood: -5 }, normal: { name: '20°C · Normal', cost: 30, mood: 0 }, warm: { name: '22°C · Warm', cost: 50, mood: 3 } };
  L.heatLevel = S => S.heat || 'normal';
  L.heatingOn = S => { const m = L.dateOf(S.day).month; return m >= 10 || m <= 2; };
  const oldRC = L.runningCosts;
  L.runningCosts = function (S) {
    const rc = oldRC(S); const n = S.building.units.length; let heat = L.heatingOn(S) ? L.HEAT[L.heatLevel(S)].cost * n * (S.building.up && S.building.up.solar ? .85 : 1) : 0;
    rc.parts = rc.parts || {}; rc.parts.heating = heat; rc.utilities += heat; return rc;
  };

  // ---------- happiness: season, heating, holiday spirit ----------
  const oldParts = L.happyParts;
  L.happyParts = function (S, ui) {
    const pr = oldParts(S, ui); if (!pr) return pr; const p = L._hp || L.tenantOf(S, S.building.units[ui]); const s = L.season(S); let x = 0;
    if (s === 'winter') x -= has(p, 'homebody') ? 0 : 2; if (s === 'summer') x += 2;
    if (L.heatingOn(S)) { const hm = L.HEAT[L.heatLevel(S)].mood; x += hm < 0 && p.age >= 60 ? hm - 3 : hm; }
    const h = L.holiday(S); if (h && h.left <= 7) x += 1 + (L.holidayDeco(S) ? 2 : 0);
    pr.extra = (pr.extra || 0) + x; return pr;
  };

  // seasonal breakdowns: heating in winter, frozen pipes in cold snaps
  L.seasonTypes = function (S, types) {
    const s = L.season(S); if (s === 'winter' && R() < .45) { const t = types.filter(t => t === 'heating' || t === 'plumbing'); if (t.length) return t; }
    if (s === 'summer') { const t = types.filter(t => t !== 'heating'); if (t.length) return t; }
    return types;
  };

  // ---------- casual seasonal events ----------
  L.EV_EXTRA = L.EV_EXTRA || {};
  Object.assign(L.EV_EXTRA, {
    snow(S) { const ts = L.tenantsList(S); const old = ts.filter(p => p.age >= 60);
      return [
        { label: 'Shovel it myself', eff: ts.map(p => [p, 1]), go(S) { this.apply(S); S.landlordTired = S.day + 1; return 'You cleared the steps before breakfast. Your back hurts — repairs you do yourself take a day longer.'; } },
        { label: 'Hire snow clearing', cost: 80, eff: ts.map(p => [p, 2]), go(S) { this.apply(S); return 'A little tractor cleared everything. Neat!'; } },
        { label: 'Leave it', eff: old.map(p => [p, -3]), risk: true, go(S) { this.apply(S); if (ts.length && R() < .4) { const v = pick(old.length ? old : ts); mood(S, v, -8, true); if (R() < .5) L.addReview(S, v, 2, 'Slipped on the icy steps. Nobody cleared the snow.'); return `${v.first} slipped on the icy steps. Not badly hurt — but not happy either.`; } return 'The snow got trampled flat. Luckily nobody slipped.'; } }
      ]; },
    spring(S) { const ts = L.tenantsList(S); const g = ts.filter(p => has(p, 'green'));
      return [
        { label: 'Buy flowers for the front', cost: 60, eff: ts.map(p => [p, has(p, 'green') ? 4 : 2]), go(S) { this.apply(S); S.building.flowers = S.day + 120; return 'Tulips and pansies by the entrance. Spring has arrived.'; } },
        { label: 'Hold a planting day', cost: 20, eff: ts.map(p => [p, has(p, 'green') ? 5 : has(p, 'social') ? 3 : 0]), go(S) { this.apply(S); S.building.flowers = S.day + 90; const in_ = ts.filter(p => has(p, 'green') || has(p, 'social')); in_.forEach((a, i) => in_.slice(i + 1).forEach(b => L.addRel(S, a, b, 2))); return in_.length ? `Seeds, soil and dirty knees. ${in_[0].first} names the pansies.` : 'A few pots and one lonely trowel. It still looks nice.'; } },
        { label: 'Not this year', eff: ts.map(p => [p, has(p, 'green') ? -3 : has(p, 'pinch') ? 2 : 0]), go(S) { this.apply(S); return 'The flower bed stays bare. A dandelion moves in.'; } }
      ]; },
    bbq(S, d) { const p = L.person(S, d.p); if (!p || p.status !== 'tenant') return null; const ts = L.tenantsList(S); const sens = ts.filter(q => has(q, 'quiet') || has(q, 'allergic'));
      return [
        { label: 'Buy a shared grill', cost: 150, eff: ts.map(q => [q, has(q, 'social') || has(q, 'good_cook') ? 5 : sens.includes(q) ? -2 : 2]), risk: sens.length > 0, go(S) { this.apply(S); S.building.grill = 1; ts.forEach((a, i) => ts.slice(i + 1).forEach(b => L.addRel(S, a, b, 2))); return 'Sausages, burgers and long evenings outside. Neighbours got to know each other.'; } },
        { label: 'They can bring their own', eff: [[p, 3]].concat(sens.map(q => [q, -2])), go(S) { this.apply(S); return `${p.first} wheels out a tiny grill. Smoke drifts past a few windows.`; } },
        { label: 'No grilling here', eff: [[p, -4]], go(S) { this.apply(S); return 'No barbecue this summer.'; } }
      ]; },
    heatwave(S) { const ts = L.tenantsList(S); const g = L.geom(S); const top = ts.filter(p => g.cells[p.unit].f === g.floors - 1);
      return [
        { label: 'Buy fans for everyone', cost: 20 * S.building.units.length, eff: ts.map(p => [p, top.includes(p) ? 5 : 3]), go(S) { this.apply(S); return 'Every apartment got a fan. Sweet relief.'; } },
        { label: 'Fans for the top floor only', cost: 20 * top.length, eff: top.map(p => [p, 4]).concat(ts.filter(p => !top.includes(p)).map(p => [p, -1])), go(S) { this.apply(S); return 'The top floor cools down; downstairs feels a bit forgotten.'; } },
        { label: 'Tips: blinds down, windows open at night', eff: top.map(p => [p, -3]), go(S) { this.apply(S); return 'It helps a little. The top floor is still roasting.'; } }
      ].filter((c, i) => i !== 1 || top.length); },
    leaves(S) { const ts = L.tenantsList(S); const neat = ts.filter(p => has(p, 'neat'));
      return [
        { label: 'Rake them myself', eff: neat.map(p => [p, 2]), go(S) { this.apply(S); S.landlordTired = S.day + 1; return 'Big piles of leaves — and sore arms.'; } },
        { label: 'Hire a gardener', cost: 50, eff: ts.map(p => [p, 1]), go(S) { this.apply(S); return 'The yard is tidy again.'; } },
        { label: 'Let them lie', eff: neat.map(p => [p, -3]), risk: true, go(S) { this.apply(S); S.building.units.forEach(u => { u.cond = Math.max(5, u.cond - .5); }); return 'Wet leaves get tracked up the stairs.'; } }
      ]; },
    storm(S) { const ts = L.tenantsList(S);
      return [
        { label: 'Fix the window properly', cost: 120, eff: ts.map(p => [p, 1]), go(S) { this.apply(S); return 'A new pane went in the next morning.'; } },
        { label: 'Tape it up for now', eff: [], risk: true, go(S) { this.apply(S); const u = pick(S.building.units); u.cond = Math.max(5, u.cond - 3); if (R() < .4 && !u.problems.some(p => p.type === 'plumbing')) u.problems.push({ type: 'plumbing', day: S.day + 5 }); return 'Tape and cardboard. It holds — mostly.'; } }
      ]; },
    heatoff(S) { return [{ label: 'Good — lower bills!', eff: [], go(S) { return 'No heating costs until November.'; } }]; },
    heatset(S) { const ts = L.tenantsList(S); const old = ts.filter(p => p.age >= 60);
      const per = S.building.units.length * (S.building.up && S.building.up.solar ? .85 : 1);
      return Object.keys(L.HEAT).map(k => ({ label: L.HEAT[k].name, cost: Math.round(L.HEAT[k].cost * per) * 12, costLabel: '/month', eff: ts.map(p => [p, L.HEAT[k].mood + (L.HEAT[k].mood < 0 && old.includes(p) ? -3 : 0)]), go(S) { this.apply(S); S.heat = k; return k === 'cool' ? 'Jumpers on! Cheap, but people grumble — especially older tenants.' : k === 'warm' ? 'Toasty warm all winter. Tenants love it; the bill will show it.' : 'A comfortable 20 degrees all winter.'; } }));
    }
  });
  const quiet = (S, from, subject, body) => { L.mail(S, { cat: 'tenants', from, subject, body }); };
  function seasonal(S) {
    const dt = L.dateOf(S.day); const s = L.season(S); const ts = L.tenantsList(S);
    const wk = dt.month >= 10 ? dt.year : dt.year - 1;
    if (L.heatingOn(S) && S.heatAsk !== wk && !S.events.some(e => e.kind === 'heatset')) { S.heatAsk = wk; L._ev(S, 'heatset', 'Heating is on', `${dt.month >= 10 ? 'It is getting cold — the heating season has started.' : 'It is the middle of winter and the heating is running.'} How warm should the building be?`, ['Cool', 'Normal', 'Warm'], {}); }
    if (dt.month === 3 && dt.day === 1 && S.heatOffAsk !== dt.year && !S.events.some(e => e.kind === 'heatoff')) { S.heatOffAsk = dt.year; L._ev(S, 'heatoff', 'Heating is off', `Spring is here, so the heating is switched off until November. Last winter you kept the building at ${L.HEAT[L.heatLevel(S)].name.split(' · ')[0]}.`, ['OK'], {}); }
    if (!ts.length) return;
    S.seasonEv = S.seasonEv || {}; const yk = dt.year + s;
    // heating choice at the start of each heating season
    if (S.seasonEv[yk] >= 2 || R() > .03) return;
    const opts = { winter: ['snow', 'snowman'], spring: ['spring', 'spring'], summer: ['bbq', 'heatwave', 'icecream'], autumn: ['leaves', 'storm'] }[s];
    const k = pick(opts); if ((S.seasonEv[yk + k]) || S.events.some(e => e.kind === k)) return; S.seasonEv[yk + k] = 1; S.seasonEv[yk] = (S.seasonEv[yk] || 0) + 1;
    const p = pick(ts);
    if (k === 'snowman') { ts.forEach(q => mood(S, q, 1)); S.building.snowman = S.day + 20; return quiet(S, p.first, 'A snowman!', `${p.first} built a snowman by the entrance. It has a carrot nose and someone's old scarf.`); }
    if (k === 'icecream') { ts.forEach(q => mood(S, q, 1)); return quiet(S, p.first, 'Ice cream van', `The ice cream van stopped outside. ${p.first} bought cones for the kids on the block.`); }
    const T = { snow: ['Snow on the steps', 'It snowed all night. The front steps are icy.'], spring: ['Spring is here', `${p.first} asks if the building could have some flowers by the entrance.`], bbq: ['Barbecue season', `${p.first} asks if tenants can grill in the yard this summer.`], heatwave: ['Heatwave', 'It is over 30 degrees. The top floor is like an oven.'], leaves: ['Leaves everywhere', 'The yard and the steps are covered in wet leaves.'], storm: ['Stormy night', 'A branch hit one of the windows in the storm last night.'] }[k];
    L._ev(S, k, T[0], T[1], ['a', 'b', 'c'], { p: p.id });
  }
  function holidays(S) {
    const h = L.holiday(S); if (!h) return; S.holMail = S.holMail || {}; const k = h.key + Math.floor(S.day / 360);
    if (!S.holMail[k] && L.tenantsList(S).length) { S.holMail[k] = 1; L.mail(S, { cat: 'building', from: 'Calendar', subject: `${h.name} is coming`, body: `${h.name} is in ${Math.max(0, h.left)} days. Decorate the stairwell, give gifts, throw a party or send cards under Building → Holiday.` }); (S.toasts = S.toasts || []).push(`${h.name} is coming`); }
    if (h.today) { const dec = L.tenantsList(S).filter(p => has(p, 'social') || has(p, 'party') || has(p, 'good_cook')); if (dec.length && !S.holMail[k + 'd']) { S.holMail[k + 'd'] = 1; dec.forEach(p => mood(S, p, 2, true)); } }
  }
  const oldTick = L.tick;
  L.tick = function (S) { const r = oldTick(S); if (S.over) return r; seasonal(S); holidays(S); return r; };
  // which tenants decorate their own windows for this holiday
  L.decorates = (S, p) => { const h = L.holiday(S); if (!h || h.left > 10) return null; if (has(p, 'complainer') && !has(p, 'social')) return null; let n = 0; for (const ch of p.id) n += ch.charCodeAt(0); return (has(p, 'social') || has(p, 'party') || has(p, 'homebody') || has(p, 'good_cook') || n % 3 === 0) ? h.key : null; };
})();
