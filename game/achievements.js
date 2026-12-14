// Landlord Simulator — achievements (trophy shelf with progress) and situational challenges
(function () {
  const L = LL;
  const st = S => S.stats || (S.stats = {});
  const avgHappy = S => { const t = L.tenantsList(S); return t.length ? t.reduce((a, p) => a + p.happy, 0) / t.length : 0; };
  // cur(S) → progress number, goal → target. reward: cash, rep or a facade colour
  L.ACH = [
    { k: 'first', name: 'Open for business', desc: 'Get your first tenant', icon: 'key', goal: 1, cur: S => Math.min(1, st(S).housed || 0), reward: { cash: 500 } },
    { k: 'full', name: 'Full house', desc: 'Every apartment rented at once', icon: 'home', goal: 1, cur: S => { const u = S.building.units.filter((u, i) => S.livesIn !== i); return u.length && u.every(x => x.tenant || (x.biz && x.biz.owner)) ? 1 : 0; }, reward: { rep: .1 } },
    { k: 'happy', name: 'Happy home', desc: 'Average happiness 75+ with at least 3 tenants', icon: 'heart', goal: 75, cur: S => L.tenantsList(S).length >= 3 ? Math.round(avgHappy(S)) : 0, reward: { paint: 'mint' } },
    { k: 'longstay', name: 'Part of the furniture', desc: 'A tenant stays 2 years', icon: 'cal', goal: 720, cur: S => Math.max(0, ...L.tenantsList(S).map(p => S.day - (p.moveIn || S.day))), reward: { cash: 1000 } },
    { k: 'friends', name: 'Good neighbours', desc: '5 friendships at the same time', icon: 'people', goal: 5, cur: S => L.pairs ? L.pairs(S).filter(x => L.friendly(x.st)).length : 0, reward: { paint: 'lavender' } },
    { k: 'match', name: 'Matchmaker', desc: 'A couple moves in together', icon: 'heart', goal: 1, cur: S => st(S).moveIns || 0, reward: { rep: .1 } },
    { k: 'noLate', name: 'Clockwork', desc: '12 rent days in a row with no late rent', icon: 'clock', goal: 12, cur: S => st(S).noLateBest || 0, reward: { cash: 1000 } },
    { k: 'upgrades', name: 'Renovator', desc: 'Finish 5 upgrades', icon: 'wrench', goal: 5, cur: S => st(S).upgradesDone || 0, reward: { cash: 500 } },
    { k: 'floor', name: 'Sky\'s the limit', desc: 'Build an extra floor', icon: 'plus', goal: 1, cur: S => L.addedFloors ? L.addedFloors(S) : 0, reward: { paint: 'night' } },
    { k: 'parties', name: 'Party host', desc: 'Host 3 building parties or cleaning days', icon: 'party', goal: 3, cur: S => st(S).parties || 0, reward: { rep: .1 } },
    { k: 'holidays', name: 'Holiday spirit', desc: 'Decorate the stairwell for 3 holidays', icon: 'sparkle', goal: 3, cur: S => st(S).decorated || 0, reward: { paint: 'candy' } },
    { k: 'peace', name: 'Peacemaker', desc: 'Settle 3 feuds by mediating', icon: 'heart', goal: 3, cur: S => st(S).peace || 0, reward: { rep: .2 } },
    { k: 'fixer', name: 'Always on call', desc: 'Repair 40 problems', icon: 'wrench', goal: 40, cur: S => st(S).repairs || 0, reward: { cash: 500 } },
    { k: 'green', name: 'Green building', desc: 'Solar panels and a garden', icon: 'leaf', goal: 2, cur: S => ((S.building.up || {}).solar ? 1 : 0) + ((S.building.out || {}).garden ? 1 : 0), reward: { paint: 'forest' } },
    { k: 'stars', name: 'Five stars', desc: 'Reach a 5.0 reputation', icon: 'star', goal: 50, cur: S => Math.round(S.rep * 10), reward: { cash: 2000 } },
    { k: 'debtfree', name: 'Debt-free', desc: 'Pay off every loan', icon: 'bank', goal: 1, cur: S => (L.loanTotal ? L.loanTotal(S) : S.loan.balance) <= 0 ? 1 : 0, reward: { paint: 'gold' } },
    { k: 'million', name: 'Millionaire', desc: 'Net worth of 1,000,000', icon: 'coins', goal: 1000, cur: S => Math.max(0, Math.round(L.netWorth(S) / 1000)), reward: { rep: .2 } },
    { k: 'veteran', name: 'Veteran landlord', desc: 'Play for 3 years', icon: 'cal', goal: 3, cur: S => Math.floor(S.day / 360), reward: { cash: 1500 } }
  ];
  // extra facade colours unlocked by achievements (art.js adds them to each country's style list)
  L.PAINTS = { mint: { name: 'Mint', main: '#7ac8a8', trim: '#fbf6ec', roof: '#3a4a48' }, lavender: { name: 'Lavender', main: '#a890d0', trim: '#fbf6ec', roof: '#3a3448' }, night: { name: 'Night blue', main: '#3a4a78', trim: '#f0e8d0', roof: '#22283a' }, candy: { name: 'Candy pink', main: '#e890b0', trim: '#fff6f0', roof: '#4a3440' }, forest: { name: 'Forest', main: '#4a7a58', trim: '#f4ecd8', roof: '#2a3430' }, gold: { name: 'Gold', main: '#d8a838', trim: '#fff8e0', roof: '#4a3a28' } };
  L.achDone = (S, k) => !!(S.ach && S.ach[k]);
  L.paintUnlocked = (S, key) => !L.PAINTS[key] || L.ACH.some(a => a.reward.paint === key && L.achDone(S, a.k));
  L.paintCost = 3000;
  function give(S, rw) {
    if (rw.cash) { S.cash += rw.cash; S.ledger.rent += 0; }
    if (rw.rep) S.rep = Math.min(5, Math.round((S.rep + rw.rep) * 10) / 10);
  }
  const rwText = (S, rw) => rw.cash ? `+${L.fmt(S, rw.cash)}` : rw.rep ? `+${rw.rep} reputation` : rw.paint ? `New facade colour: ${L.PAINTS[rw.paint].name}` : '';
  L.rewardText = rwText;
  function checkAch(S) {
    S.ach = S.ach || {};
    L.ACH.forEach(a => { if (S.ach[a.k]) return; let v = 0; try { v = a.cur(S); } catch (e) { } if (v >= a.goal) { S.ach[a.k] = S.day; give(S, a.reward); (S.achPop = S.achPop || []).push({ type: 'ach', k: a.k }); L.note(S, 'Achievement: ' + a.name, 'good'); } });
  }

  // ---------- challenges: offered when the situation fits, one at a time ----------
  L.CHAL = {
    fill: { name: 'Quick let', desc: d => `Find a tenant for apartment ${d.u + 1} within 30 days`, days: 30, done: (S, d) => !!S.building.units[d.u].tenant, reward: { cash: 300 } },
    peace: { name: 'Make peace', desc: (d, S) => `Get ${L.person(S, d.a).first} and ${L.person(S, d.b).first} past "enemies" within 45 days`, days: 45, done: (S, d) => { const a = L.person(S, d.a), b = L.person(S, d.b); return !a || !b || a.status !== 'tenant' || b.status !== 'tenant' || L.rel(S, a, b) > -20; }, reward: { rep: .1 } },
    cheer: { name: 'Cheer them up', desc: () => 'Raise average happiness to 60 within 60 days', days: 60, done: S => avgHappy(S) >= 60, reward: { cash: 500 } },
    fixall: { name: 'Fix-it week', desc: () => 'Have no unfixed problems within 7 days', days: 7, done: S => !S.building.units.some(u => u.problems.some(p => !p.fix)), reward: { cash: 200 } },
    buffer: { name: 'Rainy-day fund', desc: (d, S) => `Save up ${L.fmt(S, d.goal)} as a rainy-day buffer within 90 days`, days: 90, done: (S, d) => S.cash >= d.goal, reward: { rep: .1 } }
  };
  function offer(S, k, data) { const c = L.CHAL[k]; (S.chalKCd = S.chalKCd || {})[k] = S.day + 90; S.chal = Object.assign({ k, start: S.day, until: S.day + c.days }, data || {}); S.chalCd = S.day + 20; (S.achPop = S.achPop || []).push({ type: 'chal', k }); L.note(S, 'New challenge: ' + c.name, 'good'); }
  function checkChal(S) {
    const c = S.chal;
    if (c) {
      const def = L.CHAL[c.k]; if (!def) { S.chal = null; return; }
      if (def.done(S, c)) { give(S, def.reward); (S.stats.chalsWon = (S.stats.chalsWon || 0) + 1); (S.achPop = S.achPop || []).push({ type: 'chalWon', k: c.k, d: c }); L.note(S, 'Challenge complete: ' + def.name, 'good'); S.chal = null; S.chalCd = S.day + 15; }
      else if (S.day > c.until) { L.note(S, 'Challenge missed: ' + def.name, 'good'); S.chal = null; S.chalCd = S.day + 15; }
      return;
    }
    if ((S.chalCd || 0) > S.day || S.day < 20) return;
    const empty = S.building.units.map((u, i) => i).filter(i => !S.building.units[i].tenant && !S.building.units[i].biz && !S.building.units[i].bizConv && S.livesIn !== i && S.building.units[i].cleanUntil <= S.day && !(L.unitWork && L.unitWork(S, i)));
    const feud = L.pairs ? L.pairs(S).find(x => x.st === 'feud') : null;
    const probs = S.building.units.reduce((a, u) => a + u.problems.filter(p => !p.fix).length, 0);
    const ok = k => !((S.chalKCd || {})[k] > S.day); // the same kind of challenge never comes back-to-back
    if (empty.length && ok('fill')) return offer(S, 'fill', { u: empty[0] });
    if (feud && ok('peace')) return offer(S, 'peace', { a: feud.a.id, b: feud.b.id });
    if (probs >= 2 && ok('fixall')) return offer(S, 'fixall');
    if (L.tenantsList(S).length >= 3 && avgHappy(S) < 50 && ok('cheer')) return offer(S, 'cheer');
    const need = Math.round((L.loanPayments ? L.loanPayments(S) : S.loan.payment) * 6 / 1000) * 1000; if (S.cash < need * .6 && S.day > 120 && ok('buffer')) return offer(S, 'buffer', { goal: need });
  }

  // ---------- counters for achievements ----------
  const wrap = (name, f) => { const old = L[name]; if (!old) return; L[name] = function () { const r = old.apply(this, arguments); try { f.apply(this, [r].concat([].slice.call(arguments))); } catch (e) { } return r; }; };
  wrap('hostParty', (r, S) => { st(S).parties = (st(S).parties || 0) + 1; });
  wrap('doGesture', (r, S, g) => { if (g === 'decorate' && /decorated/.test(r || '')) st(S).decorated = (st(S).decorated || 0) + 1; });
  wrap('mediate', (r, S) => { if (r && r.ok) st(S).peace = (st(S).peace || 0) + 1; });
  wrap('repair', (r, S, ui, pi, how) => { if (how !== 'ignore') st(S).repairs = (st(S).repairs || 0) + 1; });
  wrap('moveInWith', (r, S) => { st(S).moveIns = (st(S).moveIns || 0) + 1; });
  wrap('endMonth', (r, S) => { if (!r) return; if (r.late && !r.late.length) { st(S).noLate = (st(S).noLate || 0) + 1; st(S).noLateBest = Math.max(st(S).noLateBest || 0, st(S).noLate); } else st(S).noLate = 0; });
  const oldTick = L.tick;
  L.tick = function (S) {
    const before = (S.building.works || []).length; const r = oldTick(S); if (S.over) return r;
    const after = (S.building.works || []).length; if (after < before) st(S).upgradesDone = (st(S).upgradesDone || 0) + (before - after);
    checkAch(S); checkChal(S); return r;
  };
  L.paintBuilding = function (S, idx) { if (S.cash < L.paintCost) return 'Not enough savings'; S.cash -= L.paintCost; S.ledger.other += L.paintCost; S.building.paint = idx; S.building.painted = S.day; L.tenantsList(S).forEach(p => { p.landMood = (p.landMood || 0) + 1; }); return null; };
})();
