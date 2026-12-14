// Landlord Simulator — V3 steps 2 & 3: the building pool's twists, selling your building and moving to a new lot
(function () {
  const L = LL; const R = Math.random;
  const B = S => L.BUILDINGS[S.building.type];
  const has = (p, t) => p && p.traits.includes(t);
  const ts = S => L.tenantsList(S);

  // ---------- building twists ----------
  // who applies: student house draws students, seniors' residence retirees, lofts creatives
  L.magnet = function (S, p) {
    const m = B(S).magnet; if (!m) return 1;
    if (m === 'students') return p.job === 'student' ? 5 : p.age < 28 ? 1.6 : .25;
    if (m === 'seniors') return p.age >= 60 ? 6 : p.age >= 50 ? 1 : .2;
    if (m === 'creatives') return ['influencer', 'dj', 'it', 'cafe', 'chef'].includes(p.job) ? 3.5 : has(p, 'online') || has(p, 'party') ? 1.6 : .6;
    return 1;
  };
  const oldBuy = L.buy;
  L.buy = function (S, listing) {
    const r = oldBuy.apply(this, arguments); const b = L.BUILDINGS[listing.type].built;
    if (b) { if (b.up) S.building.up = Object.assign({}, b.up); if (b.out) S.building.out = Object.assign({}, b.out); }
    // magnet buildings draw their crowd to the area
    const m = L.BUILDINGS[listing.type].magnet; if (m && S.pool) { const ri = (a, b) => a + Math.floor(R() * (b - a + 1)); for (let k = 0; k < 14; k++) S.pool.push(L.makePerson(S.country, m === 'students' ? { age: ri(18, 25), job: R() < .8 ? 'student' : 'cafe' } : m === 'seniors' ? { age: ri(62, 84) } : { age: ri(24, 45), job: ['influencer', 'dj', 'it', 'it', 'chef'][k % 5] })); }
    return r;
  };
  const oldParts = L.happyParts;
  L.happyParts = function (S, ui) {
    const pr = oldParts(S, ui); if (!pr) return pr; const b = B(S); const p = L._hp || L.tenantOf(S, S.building.units[ui]);
    if (b.sharedWall) pr.neighbours = Math.max(-30, Math.min(25, pr.neighbours * 1.5));
    if (b.noLift && !(S.building.up || {}).elevator) { const f = L.geom(S).cells[ui].f; if (f >= 2) pr.extra = (pr.extra || 0) - (f >= 3 ? 5 : 3) - (p.age >= 60 ? 3 : 0); }
    return pr;
  };
  if (L.seasonTypes) { const oldST = L.seasonTypes; L.seasonTypes = (S, types) => { const t = oldST(S, types); if (B(S).oldPipes && R() < .4 && t.includes('plumbing')) return ['plumbing']; return t; }; }
  if (L.ruleFactor) { const oldRF = L.ruleFactor; L.ruleFactor = (S, what, p) => oldRF(S, what, p) * (what === 'noise' && B(S).quiet ? .5 : 1); }
  const oldWish = L.leaseWish;
  L.leaseWish = function (p) { const w = oldWish.apply(this, arguments); const S = L._curS; if (!S || !S.building) return w; const m = B(S).magnet; if (m === 'students' && p.job === 'student') return 6; if (m === 'seniors' && p.age >= 60) return 24; return w; };
  if (L.hostParty) { const oldHP = L.hostParty; L.hostParty = function (S) { const r = oldHP.apply(this, arguments); if (B(S).together) { const t = ts(S); t.forEach((a, i) => t.slice(i + 1).forEach(b => L.addRel(S, a, b, 2))); } return r; }; }

  // ---------- selling ----------
  const avgHappy = S => { const t = ts(S); return t.length ? t.reduce((a, p) => a + p.happy, 0) / t.length : 60; };
  // what a buyer pays: building value adjusted for happy tenants and your reputation; tenants who stay lower the price a little
  L.saleValue = function (S, staying) {
    const base = L.buildingValue(S) * (.92 + (avgHappy(S) - 60) / 400 + (S.rep - 3) * .03);
    const st = staying == null ? ts(S).length : staying; return Math.round(base * (1 - .02 * st) / 1000) * 1000;
  };
  L.instantValue = S => Math.round(L.saleValue(S) * (.85 + .03 * (L.sk ? L.sk(S, 'closer') : 0)) / 1000) * 1000;
  const BUYERS = ['the Nordin family', 'a young couple', 'Larkspur Holdings', 'a retired dentist', 'Oakline Property', 'a local landlord', 'a pension fund', 'two siblings'];
  L.listForSale = function (S) { S.sale = { start: S.day, offers: [], next: S.day + 5 + Math.floor(R() * 6) }; L.mail(S, { cat: 'bank', from: 'Estate agent', subject: 'Your building is for sale', body: `Your building is on the market. Expect offers over the coming weeks — the agent thinks around ${L.fmt(S, L.saleValue(S))}.` }); };
  L.unlist = S => { S.sale = null; };
  function saleTick(S) {
    const s = S.sale; if (!s) return;
    s.offers = s.offers.filter(o => o.until >= S.day);
    if (S.day >= s.next && s.offers.length < 3) {
      const rv = L.rivalBuyer ? L.rivalBuyer(S) : null; const amt = Math.round(L.saleValue(S) * (.86 + R() * .2) * (rv ? rv.mult : 1) / 1000) * 1000; const who = rv ? rv.n : BUYERS[Math.floor(R() * BUYERS.length)];
      s.offers.push({ id: 'o' + S.day + Math.floor(R() * 999), amt, who, rival: !!rv, until: S.day + 10 }); s.next = S.day + 6 + Math.floor(R() * 8);
      L.mail(S, { act: true, cat: 'bank', from: 'Estate agent', subject: `Offer: ${L.fmt(S, amt)}`, body: `${who[0].toUpperCase() + who.slice(1)} offers ${L.fmt(S, amt)} for your building. The offer is valid for 10 days. Accept it under Building → Move.` });
      (S.toasts = S.toasts || []).push('New offer on your building');
    }
  }

  // ---------- moving to a new lot ----------
  // who agrees to follow you: happy tenants usually say yes; whole households move together
  L.followChance = (S, p) => Math.max(.05, Math.min(.97, (p.happy - 35) / 45 + .1 * (L.sk ? L.sk(S, 'loyal') : 0)));
  L.moveTo = function (S, listing, salePrice, invited) {
    const old = S.building; const oldName = old.name; const people = ts(S);
    // decide who comes: invited households roll once; best friends of followers may tag along
    const go = new Set();
    invited.forEach(id => { const p = L.person(S, id); if (!p || p.status !== 'tenant' || go.has(p.id)) return; const hh = L.householdOf ? L.householdOf(S, p) : [p]; if (R() < L.followChance(S, p)) hh.forEach(q => go.add(q.id)); });
    if (L.pairs) L.pairs(S).forEach(x => { if (x.st !== 'best' && x.st !== 'dating') return; if (go.has(x.a.id) && !go.has(x.b.id) && R() < .5) (L.householdOf(S, x.b)).forEach(q => go.add(q.id)); if (go.has(x.b.id) && !go.has(x.a.id) && R() < .5) (L.householdOf(S, x.a)).forEach(q => go.add(q.id)); });
    // households in their old order, heads first
    const households = []; old.units.forEach(u => { const occ = L.occupants ? L.occupants(S, u) : [L.tenantOf(S, u)].filter(Boolean); if (occ.length && go.has(occ[0].id)) households.push({ occ, size: u.size, rent: u.tenantRent, lease: occ[0].lease, kids: u.kids || [] }); });
    // everyone else stays with the buyer
    people.forEach(p => { if (go.has(p.id)) return; p.status = 'free'; p.unit = -1; p.leaving = null; p.owed = 0; p.partner = p.partner; p.mem.left = S.day; p.mem.soldWith = true; p.hist.push({ d: S.day, t: `Stayed when ${S.landlord.name} sold ${oldName}` }); });
    // money: sale in, purchase out (L.buy pays the price)
    S.cash += salePrice; S.stats.sold = (S.stats.sold || 0) + 1;
    // the buyer pays for unfinished building work (70% of what you spent)
    const unfinished = (old.works || []).reduce((a, w) => a + (w.cost || 0), 0); const workBack = Math.round(unfinished * .7 / 100) * 100; if (workBack) S.cash += workBack;
    // clear everything tied to the old building
    S.events = []; S.waiting = []; S.later = []; S.socLater = []; S.rulLater = []; S.storyQ = []; S.sale = null; S.deco = null; S.moveTarget = null; S.chal = null; S.reacts = []; S.mvAsk = {}; S.floorWork = null;
    S.inbox = (S.inbox || []).filter(m => m.cat !== 'applications' && !m.act);
    L.buy(S, listing); S.livesIn = -1; S.building.moved = S.day;
    // place followers: same size first, then any free unit
    const free = S.building.units.map((u, i) => i);
    const placed = [], dropped = [];
    households.sort((a, b) => b.occ.length - a.occ.length).forEach(h => {
      const fits = i => h.occ.length + h.kids.length < 2 || S.building.units[i].size !== 'room'; let k = free.findIndex(i => S.building.units[i].size === h.size && fits(i)); if (k < 0) k = free.findIndex(fits);
      if (k < 0) { h.occ.forEach(p => { p.status = 'free'; p.unit = -1; p.mem.left = S.day; }); dropped.push(h.occ[0].first); return; }
      const ui = free.splice(k, 1)[0]; const u = S.building.units[ui]; const [head, ...co] = h.occ;
      u.tenant = head.id; u.co = co.map(q => q.id); u.kids = h.kids; u.tenantRent = Math.round(u.rent * .95 / 10) * 10; u.setRent = u.rent;
      h.occ.forEach(p => { p.unit = ui; p.status = 'tenant'; p.leaving = null; p.moveIn = S.day; p.leaseStart = S.day; p.leaseEnd = S.day + (h.lease || 12) * 30; p.landMood = (p.landMood || 0) + 4; p.hLast = null; p.hist.push({ d: S.day, t: `Moved with you to ${S.building.name}, apt ${ui + 1}` }); });
      placed.push(head.first + (co.length ? ' & ' + co.map(q => q.first).join(' & ') : ''));
    });
    S.building.units.forEach((u, i) => { const p = L.tenantOf(S, u); if (p) p.happy = L.calcHappy(S, i); });
    S.listings = L.makeListings(S); S.reacts = [];
    if (L.xp) L.xp(S, 200, 'move');
    L.mail(S, { cat: 'building', from: 'Moving day', subject: `Welcome to ${S.building.name}!`, body: `You sold ${oldName} for ${L.fmt(S, salePrice)} and moved to a ${S.building.name.toLowerCase()} in the ${L.AREAS[S.building.area].name.toLowerCase()}. ${placed.length ? `Moving with you: ${placed.join(', ')}.` : 'Nobody came along — a fresh start.'}${dropped.length ? ` No room for ${dropped.join(', ')}.` : ''}${workBack ? ` The buyer paid ${L.fmt(S, workBack)} for your unfinished building work.` : ''}` });
    return { placed, dropped };
  };

  // ---------- auctions (live, real seconds) ----------
  // recurring rival bidders, each with a style
  // max = share of the building's value they'll pay; over = chance they go past value, and how far
  L.BIDDERS = [
    { n: 'Greta Grip', style: 'cautious', say: 'Careful, but stubborn', max: [.82, .96], over: [.08, 1.04], jump: 1 },
    { n: 'Big Bob Banks', style: 'aggressive', say: 'Raises big and often', max: [.88, 1], over: [.25, 1.08], jump: 3 },
    { n: 'Vera Voss', style: 'bluffer', say: 'Big jumps, quits early', max: [.75, .9], over: [0, 1], jump: 4 },
    { n: 'Penny Pincher', style: 'bargain', say: 'Only wants a steal', max: [.62, .78], over: [0, 1], jump: 1 },
    { n: 'Oakline Property', style: 'corporate', say: 'Deep pockets, steady', max: [.85, .98], over: [.15, 1.05], jump: 2 }
  ];
  const rr = (a, b) => a + R() * (b - a);
  const oldML = L.makeListings;
  L.makeListings = function (S) {
    const out = oldML(S);
    // now and then a bank sells a rundown building: auction only, cheap start, hidden problems
    if (S && S.prog && out.length > 2 && R() < .45) { const x = out[1 + Math.floor(R() * (out.length - 1))]; x.foreclosure = true; x.rare = false; x.cond = 18 + Math.floor(R() * 22); x.price = Math.round(L.BUILDINGS[x.type].price * L.AREAS[x.area].mult * .62 / 1000) * 1000; }
    return out;
  };
  L.bidderAv = function (S, n) { S.bidAv = S.bidAv || {}; return S.bidAv[n] || (S.bidAv[n] = L.randomAvatar(30 + Math.floor(R() * 30))); };
  L.maxBid = S => Math.max(0, Math.round(S.cash + L.instantValue(S)));
  // turn-based, like Monopoly: everyone in turn raises or folds, until only one bidder is left
  L.auctionStart = function (S, li) {
    const value = li.foreclosure ? li.price / .62 * .72 : li.price; // what the building is worth to the rivals
    const step = Math.max(1000, Math.round(li.price * .01 / 1000) * 1000);
    const pool = L.BIDDERS.slice().sort(() => R() - .5).slice(0, 2 + (R() < .5 ? 1 : 0));
    const a = { li, value, step, bid: Math.round(li.price * (li.foreclosure ? .55 : .7) / 1000) * 1000, leader: null, turn: 0, round: 1, log: [], done: false,
      bidders: pool.map(b => ({ n: b.n, style: b.style, say: b.say, jump: b.jump, out: false, max: Math.round(value * (R() < b.over[0] ? rr(1, b.over[1]) : rr(b.max[0], b.max[1])) / 1000) * 1000 })) };
    a.seats = ['you'].concat(a.bidders.map(b => b.n)); a.log.push('Bidding opens at ' + L.fmt(S, a.bid) + '. Your turn.');
    return a;
  };
  const isOut = (a, n) => n === 'you' ? !!a.youOut : a.bidders.find(b => b.n === n).out;
  const left = a => a.seats.filter(n => !isOut(a, n));
  function advance(S, a) {
    const l = left(a);
    if (l.length <= 1 && (a.leader || l.length === 0)) return finish(S, a);
    if (l.length === 1 && !a.leader) { a.leader = l[0]; return finish(S, a); } // last one standing gets it at the opening bid
    do { a.turn = (a.turn + 1) % a.seats.length; if (a.turn === 0) a.round++; } while (isOut(a, a.seats[a.turn]) || a.seats[a.turn] === a.leader);
  }
  L.auctionWho = a => a.done ? null : a.seats[a.turn];
  L.auctionBid = function (S, a, k) {
    if (a.done || L.auctionWho(a) !== 'you') return false; const amt = a.bid + a.step * k; if (amt > L.maxBid(S)) return false;
    a.bid = amt; a.leader = 'you'; a.log.push('You bid ' + L.fmt(S, amt)); advance(S, a); return true;
  };
  L.auctionQuit = function (S, a) { if (a.done || L.auctionWho(a) !== 'you') return; a.youOut = true; a.log.push('You fold'); advance(S, a); };
  // one rival takes its turn
  L.auctionStep = function (S, a) {
    const who = L.auctionWho(a); if (!who || who === 'you') return a; const b = a.bidders.find(x => x.n === who);
    let k = b.jump > 1 && R() < .45 ? 1 + Math.floor(R() * b.jump) : 1;
    if (b.style === 'bluffer' && a.bid < a.value * .75) k = Math.max(k, 3);
    let amt = a.bid + a.step * k; if (amt > b.max) amt = a.bid + a.step;
    if (amt > b.max) { b.out = true; a.log.push(b.n + ' folds'); } else { a.bid = amt; a.leader = b.n; a.log.push(b.n + ' bids ' + L.fmt(S, amt)); }
    advance(S, a); return a;
  };
  function finish(S, a) {
    a.done = true; const li = a.li; S.stats.auctions = (S.stats.auctions || 0) + 1;
    if (a.leader === 'you') {
      a.won = true; S.stats.auctionsWon = (S.stats.auctionsWon || 0) + 1; a.log.push('Sold to you for ' + L.fmt(S, a.bid) + '!');
      S.moveTarget = Object.assign({}, li, { price: a.bid, won: true, deposit: Math.round(a.bid * .05 / 1000) * 1000, until: S.day + 30 });
      li.won = true; if (L.xp) L.xp(S, 100, 'auction');
      L.mail(S, { cat: 'bank', from: 'Auction house', subject: 'You won the auction!', body: `${L.BUILDINGS[li.type].name} in the ${L.AREAS[li.area].name.toLowerCase()} is yours for ${L.fmt(S, a.bid)}. Sell your building within 30 days to complete the move, or you lose the ${L.fmt(S, S.moveTarget.deposit)} deposit.` });
    } else {
      const w = a.leader || 'nobody'; a.log.push(a.leader ? `Sold to ${w} for ${L.fmt(S, a.bid)}` : 'No sale');
      S.rivals = S.rivals || {}; if (a.leader) S.rivals[w] = (S.rivals[w] || 0) + 1;
      S.listings = S.listings.filter(x => x !== li); if (S.moveTarget === li) S.moveTarget = null;
    }
  }
  // a won auction must be completed within 30 days
  const oldTick2 = L.tick;
  L.tick = function (S) { const r = oldTick2(S); const t = S.moveTarget; if (t && t.won && S.day > t.until && !S.over) { S.cash -= t.deposit; S.moveTarget = null; L.mail(S, { cat: 'bank', from: 'Auction house', subject: 'Auction purchase cancelled', body: `You didn't complete the purchase in time, so the auction house kept your ${L.fmt(S, t.deposit)} deposit.` }); } return r; };
  // ---------- buy first, then sell: a listing you pick is reserved for 30 days while you sell your building ----------
  L.RES_DAYS = 30;
  L.reserve = function (S, li) {
    if (S.moveTarget && S.moveTarget.won) return 'You already won an auction';
    S.moveTarget = li; li.res = true; li.until = S.day + L.RES_DAYS; li.warned = false;
    L.mail(S, { cat: 'bank', from: 'Estate agent', subject: `${L.BUILDINGS[li.type].name} reserved`, body: `The ${L.BUILDINGS[li.type].name.toLowerCase()} in the ${L.AREAS[li.area].name.toLowerCase()} is reserved for you for ${L.RES_DAYS} days. Sell your building in that time to complete the move.` });
    return null;
  };
  L.unreserve = function (S) { const t = S.moveTarget; if (!t || t.won) return; t.res = false; t.until = null; S.moveTarget = null; };
  const oldTick3 = L.tick;
  L.tick = function (S) {
    const r = oldTick3.apply(this, arguments); const t = S.moveTarget;
    if (t && !t.won && t.res && t.until != null && !S.over) {
      if (!t.warned && t.until - S.day <= 7) { t.warned = true; L.mail(S, { cat: 'bank', from: 'Estate agent', subject: 'Reservation ends soon', body: `Your reservation on the ${L.BUILDINGS[t.type].name.toLowerCase()} ends in ${Math.max(0, t.until - S.day)} days.` }); }
      if (S.day > t.until) { S.moveTarget = null; S.listings = S.listings.filter(x => x !== t); L.mail(S, { cat: 'bank', from: 'Estate agent', subject: 'Reservation ended', body: `Your reservation ran out and the ${L.BUILDINGS[t.type].name.toLowerCase()} was sold to someone else.` }); (S.toasts = S.toasts || []).push('Reservation ended'); }
    }
    return r;
  };
  // a new batch of listings keeps the one you reserved or won
  const oldML2 = L.makeListings;
  L.makeListings = function (S) { const out = oldML2.apply(this, arguments); const t = S && S.moveTarget; if (t) { const keep = t.won ? (S.listings || []).find(x => x.won && x.type === t.type && x.area === t.area) : t; if (keep) out.unshift(keep); } return out; };
  L.giveUpWon = function (S) { const t = S.moveTarget; if (!t || !t.won) return; S.cash -= t.deposit; S.moveTarget = null; S.listings = S.listings.filter(x => !(x.won && x.type === t.type && x.area === t.area)); L.mail(S, { cat: 'bank', from: 'Auction house', subject: 'Auction purchase cancelled', body: `You backed out, so the auction house kept your ${L.fmt(S, t.deposit)} deposit.` }); };
  // foreclosures hide problems you only find after buying
  const oldBuy2 = L.buy;
  L.buy = function (S, li) { const r = oldBuy2.apply(this, arguments); if (li.foreclosure && !L.sk(S, 'insider')) { const types = Object.keys(L.PROBLEMS); S.building.units.forEach(u => { if (R() < .45) u.problems.push({ type: types[Math.floor(R() * types.length)], day: S.day }); }); S.building.foreclosed = true; } return r; };
  const oldTick = L.tick;
  L.tick = function (S) { L._curS = S; const r = oldTick(S); if (!S.over) saleTick(S); return r; };
})();
