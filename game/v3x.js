// Landlord Simulator — V3 polish: Market skills, building personalities, tower events, former tenants, rival cameos, V3 trophies
(function () {
  const L = LL; const R = Math.random;
  const K = L.storyKit; const { C, next, all, nbs, has, job, P, pick, ts } = K;
  const type = S => S.building.type;
  const st = S => S.stats || (S.stats = {});
  const sk = (S, k) => (L.sk ? L.sk(S, k) : 0);

  // ---------- Market skill branch ----------
  L.SKILLS.market = { name: 'Market', icon: 'truck', color: '#2fcf8f', list: [
    { k: 'curb', name: 'Curb appeal', tier: 0, ranks: 3, desc: r => `Your building sells for ${r * 2}% more` },
    { k: 'scout', name: 'Scout', tier: 0, ranks: 2, desc: r => `Rare finds and bank auctions ${r * 15}% more often` },
    { k: 'poker', name: 'Poker face', tier: 1, ranks: 2, desc: r => `Auction rivals give up ${r * 3}% sooner` },
    { k: 'closer', name: 'Quick closer', tier: 1, ranks: 2, desc: r => `Instant sales pay ${85 + r * 3}% instead of 85%` },
    { k: 'loyal', name: 'Loyal following', tier: 2, ranks: 2, desc: r => `Tenants ${r * 10}% more likely to move with you` },
    { k: 'grace', name: 'Grace period', tier: 2, ranks: 2, desc: r => `Auction wins: +${r * 15} days to complete, ${r * 40}% smaller deposit` },
    { k: 'dealmaker', name: 'Deal maker', tier: 3, ranks: 2, desc: r => `Asking prices ${r * 4}% lower` },
    { k: 'insider', name: 'Bank insider', tier: 3, ranks: 1, desc: () => 'Bank auctions come without hidden problems' }
  ] };
  const oldSV = L.saleValue; L.saleValue = (S, stay) => Math.round(oldSV(S, stay) * (1 + .02 * sk(S, 'curb')) / 1000) * 1000;
  const oldML = L.makeListings;
  L.makeListings = function (S) {
    const out = oldML(S); if (!S || !S.prog) return out; const lvl = S.prog.lvl;
    if (R() < .15 * sk(S, 'scout')) { const rare = Object.keys(L.BUILDINGS).filter(t => (L.BUILDINGS[t].unlock || 1) > lvl && L.BUILDINGS[t].unlock <= lvl + 6); const t = rare.length ? pick(rare) : pick(Object.keys(L.BUILDINGS)); const a = pick(Object.keys(L.AREAS)); out.push({ type: t, area: a, cond: 55 + Math.floor(R() * 30), rare: rare.length > 0, price: Math.round(L.BUILDINGS[t].price * L.AREAS[a].mult / 1000) * 1000 }); }
    if (R() < .15 * sk(S, 'scout') && !out.some(x => x.foreclosure)) { const x = out[out.length - 1]; x.foreclosure = true; x.rare = false; x.cond = 18 + Math.floor(R() * 22); x.price = Math.round(L.BUILDINGS[x.type].price * L.AREAS[x.area].mult * .62 / 1000) * 1000; }
    const d = sk(S, 'dealmaker'); if (d) out.forEach(x => { x.price = Math.round(x.price * (1 - .04 * d) / 1000) * 1000; });
    return out;
  };
  const oldAS = L.auctionStart;
  L.auctionStart = function (S, li) { const a = oldAS(S, li); const p = sk(S, 'poker'); if (p) a.bidders.forEach(b => { b.max = Math.round(b.max * (1 - .03 * p) / 1000) * 1000; }); return a; };
  // after an auction: grace period skill and the "beat every rival" trophy
  const after = (S, a) => {
    if (!a.done || a._post) return; a._post = true;
    if (a.won) {
      S.beat = S.beat || {}; a.bidders.forEach(b => { S.beat[b.n] = 1; }); if (a.li.foreclosure) st(S).foreclosures = (st(S).foreclosures || 0) + 1;
      const g = sk(S, 'grace'); if (g && S.moveTarget && S.moveTarget.won) { S.moveTarget.until += 15 * g; S.moveTarget.deposit = Math.round(S.moveTarget.deposit * (1 - .4 * g) / 1000) * 1000; }
    }
  };
  ['auctionBid', 'auctionStep', 'auctionQuit'].forEach(n => { const o = L[n]; L[n] = function (S, a) { const r = o.apply(this, arguments); after(S, a); return r; }; });

  // ---------- rival cameos ----------
  // rivals sometimes make offers on your building, in their own style
  L.rivalBuyer = function (S) {
    if (R() > .4) return null; const b = pick(L.BIDDERS);
    return { n: b.n, mult: { bargain: .86, cautious: .97, aggressive: 1.05, bluffer: 1.02, corporate: 1 }[b.style] || 1 };
  };
  const oldMove = L.moveTo;
  L.moveTo = function (S, listing, price, invited) {
    const before = ts(S).map(p => ({ id: p.id, happy: p.happy })); const oldName = S.building.name; const oldType = S.building.type;
    let buyer = S._buyer; S._buyer = null; if (!buyer || !L.BIDDERS.some(b => b.n === buyer)) buyer = R() < .5 ? pick(L.BIDDERS).n : null;
    const r = oldMove.apply(this, arguments);
    const now = new Set(ts(S).map(p => p.id)); const left = before.filter(x => !now.has(x.id));
    S.former = (S.former || []).concat(left.map(x => ({ id: x.id, from: oldName, buyer, d: S.day }))).slice(-24);
    left.forEach(x => { const p = L.person(S, x.id); if (!p) return; p.mem.formerOf = oldName; if (x.happy >= 60) p.mem.happyEx = true; });
    st(S).bestFollow = Math.max(st(S).bestFollow || 0, r.placed.length); if (type(S) === 'tower') st(S).tower = 1;
    if (buyer) L.mail(S, { cat: 'activity', from: 'Local news', subject: `${buyer} buys ${oldName}`, body: `${buyer} is the new owner of your old ${L.BUILDINGS[oldType].name.toLowerCase()}.${left.length ? ` ${left.length} of your former tenants live there now.` : ''}` });
    return r;
  };

  // ---------- former tenants ----------
  const formerList = S => (S.former || []).map(f => Object.assign({ p: L.person(S, f.id) }, f)).filter(f => f.p && f.p.status === 'free' && S.day - f.d > 20);
  // they show up as applicants more often (old friends and happy ex-tenants especially)
  const oldMag = L.magnet;
  L.magnet = function (S, p, u) { let m = oldMag ? oldMag(S, p, u) : 1; if (p.mem.formerOf) m *= p.mem.happyEx ? 3 : 1.3; return m; };
  // now and then: a review, a visit or news about the rival landlord
  const oldEM = L.endMonth;
  L.endMonth = function (S) {
    const r = oldEM.apply(this, arguments); const fl = formerList(S); if (!fl.length || R() > .35) return r;
    const f = pick(fl); const p = f.p; if (p.mem.formerNote > S.day - 120) return r; p.mem.formerNote = S.day;
    if (f.buyer && R() < .5) {
      p.mem.happyEx = true; L.mail(S, { cat: 'tenants', from: p.first + ' ' + p.last, ref: p.id, subject: `Life under ${f.buyer}`, body: `Hi! Things at ${f.from} aren't the same since ${f.buyer} took over — the rent went up and nothing gets fixed. If you ever have an apartment free, I'd love to rent from you again.` });
    } else if (R() < .5) {
      const stars = p.happy >= 70 ? 5 : p.happy >= 50 ? 4 : 3; S.reviews.unshift({ d: S.day, who: p.first + ' ' + p.last[0] + '.', stars, text: stars >= 5 ? `Lived in ${f.from} for years. Best landlord I've had — sad they sold!` : `Decent landlord back at ${f.from}. Fair and reachable.` }); if (S.reviews.length > 30) S.reviews.pop();
      L.note(S, `${p.first}, a former tenant, left you a ${stars}-star review.`);
    } else {
      L.mail(S, { cat: 'tenants', from: p.first + ' ' + p.last, ref: p.id, subject: 'Greetings from an old tenant', body: `Just wanted to say hello! I still think about the good days at ${f.from}. Hope the new place is treating you well.` });
    }
    return r;
  };

  // ---------- building personality and tower events ----------
  const isT = (S, ...t) => t.includes(type(S));
  const students = S => ts(S).filter(q => job(q, 'student') || q.age < 26);
  const others = (S, set) => ts(S).filter(q => !set.includes(q));
  L.addStories({
    // tower block
    lift_stuck: { cd: 160, when: (S, p) => isT(S, 'tower', 'seniors') && (S.building.up || {}).elevator, t: 'Stuck in the elevator', x: (S, p) => `The elevator stopped between floors with ${p.first} inside. They've pressed the alarm button three times.`,
      c: (S, d, p) => [
        C('Emergency technician, now', [[p, 4]], () => `Out in twenty minutes. ${p.first} is shaken but grateful.`, { cost: 350 }),
        C('Wait for the regular technician', [[p, -4]], () => `${p.first} waited an hour. They'll take the stairs for a while.`, { cost: 80 }),
        C('Pull the doors open yourself', [[p, 2]], () => { if (R() < .3) { S.cash -= 600; S.ledger.repairs += 600; return `${p.first} is out — but you bent the door rail. That repair cost 600.`; } return `With some effort, the doors slide open. ${p.first} climbs out laughing.`; }, { risk: true })] },
    tailgater: { cd: 220, when: (S, p) => isT(S, 'tower', 'courtyard', 'walkup') && !(S.building.fixed || {}).camera, t: 'A stranger in the stairwell', x: (S, p) => `${p.first} held the front door for someone who "lived upstairs". Since then, two parcels have gone missing.`,
      c: (S, d, p) => [
        C('Install a camera by the door', all(S, 2), () => { (S.building.fixed = S.building.fixed || {}).camera = 1; return 'Nobody wants to be on camera. The parcels stop disappearing.'; }, { cost: 1200 }),
        C('Put up a sign: don\'t hold the door', all(S, 0), () => { next(S, 45, 'tailgater_again', {}); return 'Most people follow it. Most.'; }, { risk: true }),
        C(`Have a word with ${p.first}`, [[p, -4]], () => `${p.first} feels blamed, but will be more careful.`)] },
    tailgater_again: { t: 'Another visitor', x: () => 'A neighbour spotted the same stranger trying door handles on the third floor.',
      c: (S) => [C('Camera and a new door lock', all(S, 3), () => { (S.building.fixed = S.building.fixed || {}).camera = 1; return 'The building feels safe again.'; }, { cost: 1600 }), C('Call the police', all(S, 1), () => 'The police patrol the area for a week. The stranger is gone.')] },
    intercom: { cd: 250, when: (S, p) => isT(S, 'tower', 'block', 'courtyard') && !(S.building.fixed || {}).intercom, t: 'Intercom chaos', x: (S, p) => `The entry phone is buzzing the wrong apartments. ${p.first} let in a pizza delivery for someone else — twice.`,
      c: (S, d, p) => [C('Replace the panel', all(S, 2), () => { (S.building.fixed = S.building.fixed || {}).intercom = 1; return 'A shiny new panel with names you can actually read.'; }, { cost: 700 }), C('Reprogram it yourself', all(S, 0), () => R() < .5 ? 'Fixed! Mostly.' : 'Now apartment 3 buzzes apartment 7. Progress?', { risk: true }), C('Ignore it', all(S, -2), () => 'Delivery drivers start shouting names from the street.')] },
    fire_drill: { cd: 360, when: (S, p) => isT(S, 'tower', 'walkup', 'courtyard') && ts(S).length >= 6, t: 'Fire safety check', x: () => 'The fire department recommends a fire drill in buildings this size.',
      c: (S) => [C('Hold a drill', all(S, -1), () => { S.rep = Math.min(5, Math.round((S.rep + .1) * 10) / 10); return 'Everyone grumbles down the stairs in slippers. Reputation +0.1.'; }, { cost: 150 }), C('Just test the alarms', all(S, 0), () => 'All alarms beep. Good enough.', { cost: 60 })] },
    // student house
    house_party: { cd: 120, when: (S, p) => isT(S, 'student') && students(S).length >= 3 && (has(p, 'party') || has(p, 'social') || job(p, 'student')), t: 'House party!', x: (S, p) => `${p.first} wants to throw a party for "a few friends". The group chat says 60 people.`,
      c: (S, d, p) => { const sts = students(S); return [
        C('Party on — but clean up after', sts.map(q => [q, 4]).concat(others(S, sts).map(q => [q, -4])), () => { S.building.units.forEach(u => { u.cond = Math.max(10, u.cond - 2); }); return 'Legendary night. Sticky floors. Everyone is a little worse for wear.'; }, { risk: true }),
        C('Max 20 people, ends at midnight', sts.map(q => [q, 1]), () => 'A decent party with only one broken glass.'),
        C('No parties in exam season', sts.map(q => [q, -3]).concat(others(S, sts).map(q => [q, 2])), () => 'They go to a club instead. The house sleeps.')]; } },
    exam_week: { cd: 180, when: (S, p) => isT(S, 'student') && job(p, 'student'), t: 'Exam week', x: (S, p) => `It's exam week. ${p.first} asks if the house could have quiet hours and maybe a coffee machine in the kitchen.`,
      c: (S, d, p) => { const sts = students(S); return [
        C('Buy a coffee machine', sts.map(q => [q, 4]), () => { (S.building.fixed = S.building.fixed || {}).coffee = 1; st(S).examHelp = (st(S).examHelp || 0) + 1; return 'The kitchen smells like espresso and panic.'; }, { cost: 250 }),
        C('Post quiet hours', sts.map(q => [q, 2]), () => 'Shhh. Even the fridge sounds quieter.'),
        C('Good luck!', sts.map(q => [q, -1]), () => 'They survive on instant coffee.')]; } },
    chore_war: { cd: 200, when: (S, p) => isT(S, 'student') && ts(S).length >= 3, t: 'Whose turn is it?', x: (S, p) => `The shared kitchen sink has a tower of dishes. ${p.first} put up an angry note: "WHO?!"`,
      c: (S, d, p) => [C('Hang up a chore chart', all(S, 1), () => 'A chore chart with stickers. Surprisingly effective.', { cost: 10 }), C('Hire a cleaner once a week', all(S, 3), () => 'A spotless kitchen every Monday.', { cost: 300 }), C('Let them sort it out', all(S, -1), () => { ts(S).forEach((a, i) => ts(S).slice(i + 1).forEach(b => L.addRel(S, a, b, -2))); return 'Passive-aggressive notes for weeks.'; }, { risk: true })] },
    // courtyard
    gossip_chain: { cd: 200, when: (S, p) => isT(S, 'courtyard', 'block', 'tower') && (has(p, 'gossip') || has(p, 'social')) && ts(S).length >= 4, t: 'The courtyard whispers', x: (S, p) => `${p.first} started a rumour in the courtyard that you're about to raise everyone's rent.`,
      c: (S, d, p) => [C('Post a note: no rent rises planned', all(S, 2), () => 'Rumour squashed. Everyone breathes out.'), C(`Talk to ${p.first}`, [[p, -3]].concat(all(S, 1, q => q !== p)), () => `${p.first} admits it was "just a guess".`), C('Say nothing', all(S, -2), () => 'The rumour grows. Someone heard it was 30%.')] },
    flea_market: { cd: 300, when: (S, p) => isT(S, 'courtyard', 'villa') && ts(S).length >= 2, t: 'Courtyard flea market', x: (S, p) => `${p.first} wants to hold a flea market in the yard on Saturday.`,
      c: (S, d, p) => [C('Great idea, I\'ll bring lemonade', all(S, 3), () => { ts(S).forEach((a, i) => ts(S).slice(i + 1).forEach(b => L.addRel(S, a, b, 2))); return 'Old lamps, vinyl records and new friendships change hands.'; }, { cost: 30 }), C('Fine, but clean up', all(S, 1), () => 'A nice afternoon.'), C('Not in my yard', [[p, -4]], () => 'They sell online instead.')] },
    // Victorian
    fireplace: { cd: 400, when: (S, p) => isT(S, 'victorian'), t: 'A hidden fireplace', x: (S, p) => `Behind ${p.first}'s plasterboard wall is an original 1890s fireplace with painted tiles.`,
      c: (S, d, p) => [C('Restore it', [[p, 6]], () => { const u = S.building.units[p.unit]; u.rent = Math.round(u.rent * 1.05 / 10) * 10; return `Beautiful. ${p.first} lights candles in it every night. The apartment's market rent rises 5%.`; }, { cost: 2200 }), C('Cover it up again', [[p, -2]], () => 'Out of sight.')] },
    heritage: { cd: 500, when: (S, p) => isT(S, 'victorian'), t: 'The heritage society', x: () => 'The local heritage society wants to put a plaque on your facade — but you\'d have to keep the original windows.',
      c: (S) => [C('Accept the plaque', all(S, 2), () => { S.rep = Math.min(5, Math.round((S.rep + .2) * 10) / 10); return 'Tourists take photos of your building. Reputation +0.2.'; }), C('Politely decline', all(S, 0), () => 'Modern windows it is.')] },
    // seniors' residence
    bingo: { cd: 150, when: (S, p) => isT(S, 'seniors') && p.age >= 60, t: 'Bingo night', x: (S, p) => `${p.first} asks if you'd sponsor prizes for a bingo night in the lobby.`,
      c: (S, d, p) => [C('Sponsor it', all(S, 3), () => { ts(S).forEach((a, i) => ts(S).slice(i + 1).forEach(b => L.addRel(S, a, b, 2))); return 'B-12! The lobby has never been louder.'; }, { cost: 80 }), C('Come and call the numbers', all(S, 4), () => 'You call the numbers. You are a star.'), C('Not this time', [[p, -2]], () => 'They play cards instead.')] },
    loud_tv: { cd: 200, when: (S, p) => isT(S, 'seniors') && p.age >= 65 && nbs(S, p).length, t: 'The TV is very loud', x: (S, p) => `${p.first}'s TV can be heard two floors down. The quiz shows start at 7 am.`,
      c: (S, d, p) => { const n = nbs(S, p); return [C('Gift wireless headphones', [[p, 3]].concat(n.map(q => [q, 3])), () => `${p.first} loves them. Silence returns.`, { cost: 90 }), C('Ask them kindly to turn it down', [[p, -2]].concat(n.map(q => [q, 1])), () => 'Quieter… for a few days.'), C('Leave it', n.map(q => [q, -3]), () => 'Everyone now knows all the quiz answers.')]; } },
    // loft warehouse
    photoshoot: { cd: 220, when: (S, p) => isT(S, 'loft') && (job(p, 'influencer') || has(p, 'online') || job(p, 'dj')), t: 'Magazine photoshoot', x: (S, p) => `A design magazine wants to shoot ${p.first}'s loft. They offer you 600 for access to the stairwell and roof.`,
      c: (S, d, p) => [C('Say yes', [[p, 4]].concat(all(S, -1, q => q !== p)), () => { S.cash += 600; S.ledger.rent += 600; return 'Your building ends up on page 34. +600.'; }), C('Yes, but no roof', [[p, 2]], () => { S.cash += 300; S.ledger.rent += 300; return 'A smaller shoot. +300.'; }), C('No thanks', [[p, -3]], () => 'They shoot somewhere else.')] },
    // brick walk-up
    groceries: { cd: 180, when: (S, p) => isT(S, 'walkup') && !(S.building.up || {}).elevator && L.geom(S).cells[p.unit].f >= 2 && (p.age >= 55 || has(p, 'homebody')), t: 'All those stairs', x: (S, p) => `You met ${p.first} on the third landing, out of breath, carrying six bags of groceries.`,
      c: (S, d, p) => { const f = (L.friendsOf ? L.friendsOf(S, p) : []).filter(q => q.age < 50)[0]; return [C('Carry them up', [[p, 4]], () => `${p.first} insists you stay for coffee.`), f ? C(`Ask ${f.first} to help sometimes`, [[p, 3], [f, 1]], () => { L.addRel(S, p, f, 4); return `${f.first} now does a weekly grocery run for both of them.`; }) : C('Suggest grocery delivery', [[p, 1]], () => 'They try it. They miss the shop chats.'), C('Say "good exercise!"', [[p, -4]], () => 'They don\'t laugh.')]; } },
    // duplex and villa
    hedge: { cd: 260, when: (S, p) => isT(S, 'duplex', 'villa') && ts(S).length === 2, t: 'The hedge', data: (S, p) => { const o = ts(S).find(q => q !== p); return o ? { o: o.id } : null; }, x: (S, p, d) => `${p.first} says ${P(S, d.o).first}'s side of the hedge is a jungle and is blocking the sun.`,
      c: (S, d, p) => { const o = P(S, d.o); return [C('Hire a gardener', [[p, 3], [o, 3]], () => 'Neat hedge, happy neighbours.', { cost: 180 }), C('Tell them to share the work', [[p, 1], [o, 1]], () => { L.addRel(S, p, o, L.rel(S, p, o) >= 0 ? 3 : -4); return L.rel(S, p, o) >= 0 ? 'They trimmed it together over beers.' : 'They trimmed it… in a straight, angry line.'; }, { risk: true }), C(`Side with ${p.first}`, [[p, 4], [o, -5]], () => `${o.first} cuts it, sulking.`)]; } },
    garden_party: { cd: 240, when: (S, p) => isT(S, 'villa') && (S.building.out || {}).garden && S.building.units[p.unit].size === 'b2', t: 'Garden party', x: (S, p) => `${p.first} is throwing a summer party in the garden and invites you.`,
      c: (S, d, p) => [C('Bring a cake', all(S, 3), () => 'You are the guest of honour, apparently.', { cost: 25 }), C('Drop by briefly', all(S, 1), () => 'A quick hello and a sausage.'), C('Too busy', [[p, -2]], () => 'They send you a photo.')] }
  });

  // ---------- V3 trophies ----------
  L.ACH.push(
    { k: 'moved', name: 'New horizons', desc: 'Sell your building and move to a new one', icon: 'truck', goal: 1, cur: S => Math.min(1, st(S).sold || 0), reward: { cash: 2000 } },
    { k: 'auction', name: 'Going, going, gone', desc: 'Win an auction', icon: 'mega', goal: 1, cur: S => Math.min(1, st(S).auctionsWon || 0), reward: { rep: .1 } },
    { k: 'rivals', name: 'Outbid them all', desc: 'Beat every rival bidder at auction', icon: 'star', goal: 5, cur: S => Object.keys(S.beat || {}).length, reward: { cash: 3000 } },
    { k: 'bankjob', name: 'Bank job', desc: 'Buy a building at a bank auction', icon: 'bank', goal: 1, cur: S => Math.min(1, st(S).foreclosures || 0), reward: { cash: 1500 } },
    { k: 'follow', name: 'Follow the leader', desc: '4 households move with you in one move', icon: 'people', goal: 4, cur: S => st(S).bestFollow || 0, reward: { rep: .2 } },
    { k: 'skyline', name: 'Skyline', desc: 'Own a tower block', icon: 'home', goal: 1, cur: S => (st(S).tower || type(S) === 'tower') ? 1 : 0, reward: { rep: .2 } }
  );
})();

// ---------- the skill tree, take two: real parent → child paths, plus skills that unlock new actions ----------
(function () {
  const L = LL; const R = Math.random;
  const add = (b, s) => { if (!L.SKILLS[b].list.some(x => x.k === s.k)) L.SKILLS[b].list.push(s); };
  add('money', { k: 'bridge', name: 'Bridge loan', ranks: 1, action: true, desc: () => 'Unlocks a 1% bridge loan of 40,000 for tight months' });
  add('people', { k: 'insight', name: 'People reader', ranks: 2, desc: r => `${r * 25}% chance each applicant shows an extra trait` });
  add('people', { k: 'openhouse', name: 'Open house', ranks: 1, action: true, desc: () => 'Unlocks open houses: more applicants, and you see more of who they are' });
  add('builder', { k: 'diy', name: 'DIY know-how', ranks: 1, action: true, desc: () => 'Unlocks fixing any problem yourself, for free' });
  add('market', { k: 'viewing', name: 'Private viewing', ranks: 1, action: true, desc: () => 'Unlocks private viewings: invite a buyer for a quick, strong offer' });
  // parent of each skill (no parent = the branch's root)
  L.SKILL_PARENT = {
    adsavvy: 'thrifty', haggler: 'adsavvy', utility: 'haggler', rentsense: 'thrifty', banker: 'rentsense', bridge: 'banker', tax: 'rentsense', investor: 'tax',
    listener: 'welcome', insight: 'listener', openhouse: 'insight', peacemaker: 'listener', matchmaker: 'peacemaker', planner: 'welcome', trust: 'planner', popular: 'trust', lifter: 'popular',
    maint: 'bulk', handy: 'maint', diy: 'handy', turnover: 'maint', fastcrew: 'bulk', quiet: 'fastcrew', renovator: 'quiet', architect: 'renovator',
    scout: 'curb', dealmaker: 'scout', insider: 'dealmaker', closer: 'curb', poker: 'closer', grace: 'poker', loyal: 'closer', viewing: 'loyal'
  };
  const findSk = k => { for (const b in L.SKILLS) { const s = L.SKILLS[b].list.find(x => x.k === k); if (s) return s; } return null; };
  L.skillState = function (S, b, s) {
    const r = L.sk(S, s.k); if (r >= s.ranks) return { max: true };
    const par = L.SKILL_PARENT[s.k]; if (par && !L.sk(S, par)) return { locked: true, why: `Learn ${findSk(par).name} first` };
    if (L.prog(S).pts < 1) return { nopts: true, why: 'No skill points — level up to earn one' };
    return { ok: true };
  };

  // People reader: applicants sometimes show an extra trait in their letter
  const oldLetter = L.letter;
  L.letter = function (a) { const S = L._curS; const r = S ? L.sk(S, 'insight') : 0; if (r && a && R() < .25 * r) { const hid = a.traits.filter(t => !a.known.includes(t)); if (hid.length) a.known.push(hid[Math.floor(R() * hid.length)]); } return oldLetter.apply(this, arguments); };
  // Open house: two extra applicants within two days, and each one shows an extra trait
  L.openHouseReady = (S, ui) => { const u = S.building.units[ui]; return L.sk(S, 'openhouse') && u.notice && !u.notice.open && S.cash >= 150; };
  L.openHouse = function (S, ui) {
    const u = S.building.units[ui]; if (!L.openHouseReady(S, ui)) return false; S.cash -= 150; S.ledger.notices += 150; u.notice.open = true;
    u.notice.arrivals.push(S.day + 1, S.day + 2); u.notice.arrivals.sort((a, b) => a - b);
    u.notice.apps.forEach(a => { const p = L.person(S, a.id); if (p) { const hid = p.traits.filter(t => !p.known.includes(t)); if (hid.length) p.known.push(hid[0]); } });
    L.note(S, `Open house for apartment ${ui + 1}.`); return true;
  };
  const oldTick = L.tick;
  L.tick = function (S) { const before = {}; S.building.units.forEach((u, i) => { if (u.notice && u.notice.open) before[i] = u.notice.apps.length; }); const r = oldTick(S);
    Object.keys(before).forEach(i => { const u = S.building.units[i]; if (!u.notice) return; u.notice.apps.slice(before[i]).forEach(a => { const p = L.person(S, a.id); if (p) { const hid = p.traits.filter(t => !p.known.includes(t)); if (hid.length) p.known.push(hid[0]); } }); });
    return r; };
  // Bridge loan
  if (L.NEW_LOANS && !L.NEW_LOANS.some(o => o.skill)) L.NEW_LOANS.push({ amount: 40000, rate: 1.0, years: 2, label: 'Bridge loan', skill: 'bridge' });
  // DIY know-how: fix anything yourself
  const oldRO = L.repairOptions;
  L.repairOptions = function (S, ui, pi) { const o = oldRO.apply(this, arguments); if (L.sk(S, 'diy') && !o.some(x => x.id === 'self')) o.push({ id: 'self', label: `Fix it yourself (free, ${L.REPAIR.self.days} days)` }); return o; };
  // Private viewing: a buyer comes round and makes a strong offer right away (once a month)
  L.viewingReady = S => L.sk(S, 'viewing') && S.sale && (S.viewCd || 0) <= S.day;
  L.privateViewing = function (S) {
    if (!L.viewingReady(S)) return null; S.viewCd = S.day + 30; const b = L.BIDDERS[Math.floor(R() * L.BIDDERS.length)];
    const amt = Math.round(L.saleValue(S) * (1.01 + R() * .05) / 1000) * 1000; const o = { id: 'v' + S.day, amt, who: b.n, rival: true, until: S.day + 7 };
    S.sale.offers.push(o); L.mail(S, { act: true, cat: 'bank', from: 'Estate agent', subject: `Viewing offer: ${L.fmt(S, amt)}`, body: `${b.n} loved the private viewing and offers ${L.fmt(S, amt)}. Valid for 7 days.` });
    return o;
  };
})();

// old news expires: notifications (not mail that needs an answer) older than 90 days are cleared on rent day
(function () {
  const L = LL; const old = L.endMonth;
  L.endMonth = function (S) { const r = old.apply(this, arguments); if (S.inbox) S.inbox = S.inbox.filter(m => m.act || m.cat === 'applications' || (S.waiting || []).some(w => w.mailId === m.id) || S.day - m.d <= 90); return r; };
})();

// ---------- building pets ----------
(function () {
  const L = LL; const { C, all, has } = L.storyKit;
  L.addStories({
    straycat: { cd: 500, when: (S) => (+S.buildingCat || 0) < 3, t: 'A cat on the roof', x: (S) => (S.catVisit = S.day + 60) && `A scruffy cat has moved onto the roof. It sunbathes by the chimney and the tenants have named it ${S.country === 'sweden' ? 'Misse' : 'Mittens'}.`,
      c: (S) => [C((+S.buildingCat || 0) ? 'Adopt it too' : 'Adopt it as the building cat', all(S, q => has(q, 'allergic') ? -4 : has(q, 'cat') ? 5 : 2), () => { const n = (+S.buildingCat || 0); S.buildingCat = n + 1; S.catVisit = 0; return n ? 'Another cat joins the roof gang.' : `${S.country === 'sweden' ? 'Misse' : 'Mittens'} now rules the roof — and the yard.`; }),
        C('Find it a new home', all(S, q => has(q, 'cat') ? -3 : has(q, 'allergic') ? 2 : 0), () => { S.catVisit = 0; return 'A vet check, a shelter fee and a week later someone takes it home.'; }, { cost: 40 }),
        C('Let it be a roof cat', all(S, q => has(q, 'cat') ? 2 : has(q, 'allergic') ? -2 : 0), () => { S.catVisit = S.day + 4; return 'It naps by the chimney for a few days, then goes back to its rounds.'; })] }
  });
  // a building pet makes pet lovers happy and allergic people a little less so
  const old = L.happyParts;
  L.happyParts = function (S, ui) { const pr = old(S, ui); if (!pr) return pr; const p = L._hp || L.tenantOf(S, S.building.units[ui]); if (!p) return pr;
    const n = (S.buildingDog ? 1 : 0) + (S.buildingCat ? 1 : 0); if (n) pr.extra = (pr.extra || 0) + (has(p, 'allergic') ? -2 * n : (has(p, 'dog') && S.buildingDog) || (has(p, 'cat') && S.buildingCat) ? 3 : 1); return pr; };
})();
