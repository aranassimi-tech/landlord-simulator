// Landlord Simulator — V5: playing your own business
// Menu (3 slots from 6 items, a weekly trend, seasonal items), fame levels (New → Famous),
// star reviews, staff who level up and pick perks, a second staff member, and the daily rush hour.
(function () {
  const L = LL; const R = Math.random; const K = L.storyKit; const { C, pick } = K;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const unit = (S, i) => S.building.units[i];

  // ---------- menu ----------
  // [name, icon, sales, stock cost, fans, fame level, season]
  const M = {
    cafe: [['Coffee', 'cup', 1, 1, 1, 1], ['Croissants', 'bread', 1, 1.05, 1, 1], ['Tea', 'cup', .95, .9, 1, 1], ['Iced latte', 'cup', 1.1, 1, 2, 2, 'summer'], ['Hot chocolate', 'cup', 1.1, 1, 2, 3, 'winter'], ['Brunch plate', 'sun', 1.25, 1.15, 3, 4]],
    corner: [['Snacks', 'bag', 1, 1, 1, 1], ['Newspapers', 'book', .9, .8, 1, 1], ['Fresh fruit', 'leaf', 1, 1.05, 1, 1], ['Cold drinks', 'glass', 1.1, 1, 2, 2, 'summer'], ['Lottery', 'star', 1.15, .7, 1, 3], ['Late-night deli', 'moon', 1.25, 1.1, 3, 4]],
    barber: [['Haircut', 'scissors', 1, 1, 1, 1], ['Beard trim', 'scissors', .95, .8, 1, 1], ['Kids cut', 'people', .9, .8, 2, 1], ['Hot towel shave', 'sparkle', 1.15, 1, 2, 2], ['Wedding styling', 'heart', 1.2, 1.1, 2, 3, 'summer'], ['Signature fade', 'star', 1.3, 1.1, 3, 4]],
    laundromat: [['Wash', 'washer', 1, 1, 1, 1], ['Dry', 'sun', 1, 1, 1, 1], ['Detergent', 'box', .9, .7, 1, 1], ['Ironing', 'sparkle', 1.1, .9, 2, 2], ['Duvet wash', 'bed', 1.15, 1, 2, 3, 'winter'], ['Wash & fold', 'washer', 1.3, 1.1, 3, 4]],
    bakery: [['Sourdough', 'bread', 1, 1, 1, 1], ['Cinnamon buns', 'bread', 1, 1, 1, 1], ['Cookies', 'star', .95, .9, 1, 1], ['Cakes', 'party', 1.15, 1.1, 2, 2], ['Gingerbread', 'heart', 1.15, 1, 2, 3, 'winter'], ['Wedding cakes', 'heart', 1.35, 1.2, 3, 4]],
    pizzeria: [['Margherita', 'pizza', 1, 1, 1, 1], ['Pepperoni', 'pizza', 1, 1.05, 1, 1], ['Garlic bread', 'bread', .9, .8, 1, 1], ['Calzone', 'pizza', 1.1, 1, 2, 2], ['Summer salad', 'leaf', 1.05, .9, 2, 3, 'summer'], ['Truffle pizza', 'star', 1.35, 1.25, 3, 4]],
    florist: [['Bouquets', 'flower', 1, 1, 1, 1], ['Houseplants', 'leaf', 1, 1, 1, 1], ['Cards', 'mail', .9, .6, 1, 1], ['Tulips', 'flower', 1.15, 1, 2, 2, 'spring'], ['Wreaths', 'leaf', 1.15, 1, 2, 3, 'winter'], ['Wedding flowers', 'heart', 1.35, 1.2, 3, 4]],
    bookshop: [['Novels', 'book', 1, 1, 1, 1], ['Kids books', 'book', 1, 1, 1, 1], ['Magazines', 'book', .9, .8, 1, 1], ['Board games', 'game', 1.1, 1, 2, 2], ['Signed copies', 'pen', 1.2, 1.1, 2, 3], ['Book club', 'people', 1.25, 1, 3, 4]],
    pub: [['Ale', 'beer', 1, 1, 1, 1], ['Pub grub', 'bread', 1, 1.05, 1, 1], ['Soft drinks', 'glass', .9, .8, 1, 1], ['Cider', 'glass', 1.1, 1, 2, 2, 'summer'], ['Mulled wine', 'cup', 1.15, 1, 2, 3, 'winter'], ['Craft beer flight', 'beer', 1.3, 1.15, 3, 4]],
    icecream: [['Vanilla', 'icecream', 1, 1, 1, 1], ['Chocolate', 'icecream', 1, 1, 1, 1], ['Sorbet', 'leaf', .95, .9, 1, 1], ['Sundae', 'icecream', 1.15, 1.05, 2, 2], ['Waffles', 'bread', 1.1, 1, 2, 3, 'winter'], ['Gelato special', 'star', 1.3, 1.15, 3, 4]],
    petshop: [['Pet food', 'bag', 1, 1, 1, 1], ['Toys', 'game', 1, 1, 1, 1], ['Goldfish', 'fish', .95, .9, 1, 1], ['Aquariums', 'fish', 1.15, 1.05, 2, 2], ['Pet beds', 'bed', 1.15, 1, 2, 3, 'winter'], ['Rare birds', 'star', 1.3, 1.2, 3, 4]],
    gym: [['Day pass', 'dumbbell', 1, 1, 1, 1], ['Monthly pass', 'cal', 1, 1, 1, 1], ['Protein shake', 'cup', .95, .9, 1, 1], ['Classes', 'people', 1.1, 1, 2, 2], ['Summer bootcamp', 'sun', 1.2, 1, 2, 3, 'summer'], ['Personal training', 'star', 1.3, 1.1, 3, 4]],
    sushi: [['Maki', 'fish', 1, 1, 1, 1], ['Nigiri', 'fish', 1, 1.05, 1, 1], ['Miso soup', 'cup', .9, .8, 1, 1], ['Bento box', 'box', 1.1, 1, 2, 2], ['Poke bowl', 'leaf', 1.1, 1, 2, 3, 'summer'], ['Omakase', 'star', 1.4, 1.3, 3, 4]],
    tattoo: [['Small tattoo', 'pen', 1, 1, 1, 1], ['Piercing', 'sparkle', 1, 1, 1, 1], ['Touch-up', 'pen', .9, .8, 1, 1], ['Custom design', 'edit', 1.15, 1, 2, 2], ['Flash day', 'sun', 1.15, 1, 2, 3, 'summer'], ['Full sleeve', 'star', 1.4, 1.2, 3, 4]],
    winebar: [['Red wine', 'glass', 1, 1, 1, 1], ['White wine', 'glass', 1, 1, 1, 1], ['Cheese plate', 'bag', .95, .9, 1, 1], ['Rosé', 'glass', 1.1, 1, 2, 2, 'summer'], ['Mulled wine', 'cup', 1.15, 1, 2, 3, 'winter'], ['Vintage bottle', 'star', 1.4, 1.3, 3, 4]],
    arcade: [['Classic games', 'game', 1, 1, 1, 1], ['Racing', 'game', 1, 1, 1, 1], ['Snacks', 'bag', .9, .8, 1, 1], ['Prize machine', 'star', 1.1, 1, 2, 2], ['Tournament', 'party', 1.2, 1, 2, 3], ['VR booth', 'sparkle', 1.35, 1.2, 3, 4]]
  };
  const MCOL = ['#ff7a59', '#29adff', '#2fcf8f', '#ffb020', '#7a5af0', '#ff5aa8'];
  L.MENU = {}; Object.keys(M).forEach(v => { L.MENU[v] = M[v].map((x, n) => ({ k: n, n: x[0], icon: x[1], p: x[2], c: x[3], f: x[4], lv: x[5], s: x[6] || null, col: MCOL[n] })); });
  const key = b => (L.bizDef(b) || {}).key || b.v;
  L.menuOf = b => L.MENU[key(b)] || L.MENU.cafe;
  const ensure = (S, b) => { const m = b.mine; if (!m) return null;
    if (!m.menu) m.menu = [0, 1, 2]; if (m.fame == null) m.fame = 0; if (!m.revs) m.revs = [];
    if (!m.trend || m.trend.until <= S.day) { const ok = L.menuOf(b).filter(x => x.lv <= L.fameLv(b)); m.trend = { k: pick(ok).k, until: S.day + 7 }; }
    return m; };
  L.ownEnsure = ensure;
  L.menuSeason = (S, it) => !it.s ? 0 : L.season(S) === it.s ? 1 : -1;
  L.menuItemK = (S, b, it) => it.p * (L.menuSeason(S, it) > 0 ? 1.15 : L.menuSeason(S, it) < 0 ? .8 : 1) + (b.mine.trend && b.mine.trend.k === it.k ? .12 : 0);
  L.menuFx = function (S, b) {
    const m = b.mine; const it = m.menu.map(k => L.menuOf(b)[k]).filter(Boolean); if (!it.length) return { s: .8, c: 1, h: -6 };
    const s = it.reduce((a, x) => a + L.menuItemK(S, b, x), 0) / it.length; const c = it.reduce((a, x) => a + x.c, 0) / it.length;
    const h = it.reduce((a, x) => a + x.f + (L.menuSeason(S, x) > 0 ? 1 : L.menuSeason(S, x) < 0 ? -1 : 0) + (m.trend && m.trend.k === x.k ? 2 : 0), 0) - 3;
    return { s, c, h };
  };
  L.menuSet = function (S, i, slot, k) {
    const b = unit(S, i).biz; const m = ensure(S, b); const it = L.menuOf(b)[k]; if (!m || !it) return 'Not possible';
    if (it.lv > L.fameLv(b)) return 'Locked'; const j = m.menu.indexOf(k); if (j >= 0) m.menu[j] = m.menu[slot]; m.menu[slot] = k; return null;
  };

  // ---------- fame ----------
  L.FAME = [{ n: 'New', need: 0 }, { n: 'Local spot', need: 150 }, { n: 'Popular', need: 500 }, { n: 'Hotspot', need: 1200 }, { n: 'Famous', need: 2500 }];
  L.fameLv = b => { const f = (b.mine && b.mine.fame) || 0; let l = 1; L.FAME.forEach((x, n) => { if (f >= x.need) l = n + 1; }); return l; };
  L.fameProg = b => { const l = L.fameLv(b); if (l >= L.FAME.length) return 1; const a = L.FAME[l - 1].need, z = L.FAME[l].need; return clamp((b.mine.fame - a) / (z - a), 0, 1); };
  L.fameAdd = function (S, i, v) {
    const b = unit(S, i).biz; const m = ensure(S, b); const was = L.fameLv(b); m.fame = Math.round((m.fame + v) * 10) / 10; const now = L.fameLv(b);
    if (now > was) { const F = L.FAME[now - 1]; const it = L.menuOf(b).filter(x => x.lv === now);
      (S.toasts = S.toasts || []).push(`${b.name}: ${F.n}!`); L.note(S, `${b.name} is now ${F.n}.`, 'good'); L.xp && L.xp(S, 40 + now * 20, 'business');
      L.mail(S, { cat: 'building', from: b.name, subject: `${b.name} is now ${F.n}`, body: [it.length ? `New on the menu: ${it.map(x => x.n).join(', ')}.` : '', now === 3 ? 'You can hire a second member of staff.' : '', now === 5 ? 'People come from all over the city.' : ''].filter(Boolean).join(' ') || 'Word is spreading.' }); }
  };
  L.ownFameMax = S => Math.max(0, ...L.bizList(S).map(i => unit(S, i).biz).filter(b => b.mine && b.t).map(b => L.fameLv(b)));
  if (L.ACH) L.ACH.push({ k: 'famous', name: 'Famous', desc: 'Make your own business famous', icon: 'star', goal: 5, cur: S => L.ownFameMax(S), reward: { cash: 5000 } });

  // ---------- reviews ----------
  L.ownRating = b => { const r = (b.mine && b.mine.revs) || []; if (!r.length) return 3.5; return r.reduce((a, x) => a + x.s, 0) / r.length; };
  const LINES = {
    5: ['Best {item} in town!', 'Perfect. I\'ll be back tomorrow.', 'Amazing {item}!', 'My new favourite place.', 'Lovely staff, lovely {item}.'],
    4: ['Really good {item}.', 'Nice place, friendly service.', 'Great value.', 'Solid. Loved the {item}.'],
    3: ['It was fine.', 'OK {item}, nothing special.', 'Decent, but a bit of a wait.', 'Not bad.'],
    2: ['Too slow.', 'Cold {item}, sadly.', 'A bit pricey for what you get.', 'Expected more.'],
    1: ['Never again.', 'Rude service and a long wait.', 'Way too expensive.', 'They ran out of everything.']
  };
  L.ownReview = function (S, i, extra, line) {
    const b = unit(S, i).biz; const m = ensure(S, b); const crew = L.ownCrew(S, b);
    let s = extra && extra.rush != null ? 1 + extra.rush * 4 + (b.h - 50) / 100 + (R() - .5) * .6 : 1 + b.h / 25 + (m.price === 0 ? .3 : m.price === 2 ? -.4 : 0) + (m.stock === 2 ? .3 : m.stock === 0 ? -.4 : 0) + (crew.some(q => L.ownPerk(q, 'charm')) ? .4 : 0) + (!crew.length && (m.tired || 0) > 50 ? -.6 : 0) + (m.trend && m.menu.includes(m.trend.k) ? .2 : 0) + (R() - .5) * 1.6;
    s = clamp(Math.round(s), 1, 5); const it = L.menuOf(b)[pick(m.menu)] || L.menuOf(b)[0];
    const p = L.makePerson(S.country, {}); const t = line || pick(LINES[s]).replace('{item}', it.n.toLowerCase());
    m.revs.push({ d: S.day, s, n: p.first, av: p.avatar, t }); if (m.revs.length > 12) m.revs.shift(); return s;
  };

  // ---------- staff growth ----------
  L.PERKS = {
    fast: { n: 'Fast hands', icon: 'bolt', d: 'More time in the rush hour' },
    charm: { n: 'Charmer', icon: 'heart', d: 'Better reviews' },
    thrift: { n: 'Thrifty', icon: 'coins', d: '−8% stock cost' },
    craft: { n: 'Craftsman', icon: 'star', d: '+6% sales' },
    steady: { n: 'Steady', icon: 'leaf', d: 'Happier at work' },
    mentor: { n: 'Mentor', icon: 'people', d: 'Colleagues learn twice as fast' }
  };
  L.ownPerk = (q, k) => !!(q && q.perks && q.perks.includes(k));
  L.staffLv = q => (q && q.slv) || 1;
  L.staffNeed = q => 20 + 15 * L.staffLv(q);
  const MAXLV = 5;
  function staffDay(S, i, b) {
    const crew = L.ownCrew(S, b);
    crew.forEach(q => { if (L.staffLv(q) >= MAXLV) return; const mult = crew.some(z => z !== q && L.ownPerk(z, 'mentor')) ? 2 : 1;
      q.sxp = (q.sxp || 0) + (1 + (q.happy || 50) / 100) * mult;
      if (q.sxp >= L.staffNeed(q)) { q.sxp = 0; q.slv = L.staffLv(q) + 1; q.skill = Math.min(10, (q.skill || 0) + 1); q.hist = q.hist || []; q.hist.push({ d: S.day, t: `Reached level ${q.slv} at ${b.name}` });
        const left = Object.keys(L.PERKS).filter(k => !L.ownPerk(q, k)); const a = pick(left); const z = pick(left.filter(k => k !== a) || [a]) || a;
        L._ev(S, 'own_perk', `${q.first} levels up`, `${q.first} has got really good at the job at ${b.name}. What should they focus on now?`, ['a', 'b'], { bu: i, own: 1, s: q.id, p1: a, p2: z }); } });
  }
  L.EV_EXTRA.own_perk = (S, d) => { const u = unit(S, d.bu); const q = L.person(S, d.s); if (!u || !u.biz || !u.biz.mine || !q) return null;
    return [d.p1, d.p2].filter((k, n, a) => k && a.indexOf(k) === n).map(k => C(`${L.PERKS[k].n}: ${L.PERKS[k].d}`, [[q, 2]], () => { q.perks = (q.perks || []).concat(k); return `${q.first} is now known for being a ${L.PERKS[k].n.toLowerCase()}.`; })); };

  // ---------- rush hour ----------
  const PEAK = { cafe: 8, bar: 19, shop: 17, studio: 14 };
  L.rushPeak = b => { const o = L.bizHours(b); return clamp(PEAK[b.t] || 12, o[0], Math.max(o[0], o[1] - 3)); };
  L.rushReady = function (S, i, hour) {
    const b = unit(S, i).biz; if (!b || !b.mine || !b.t || !L.bizRun(b) || b.mine.closed > S.day || b.mine.rushDay === S.day) return false;
    const pk = L.rushPeak(b); const h = hour < 5 && L.bizHours(b)[1] > 24 ? hour + 24 : hour; return h >= pk && h < pk + 3 && L.bizOpen(b, hour);
  };
  // a rush customer: the takings of an average sale; the stock for it is paid too
  L.rushTicket = (S, i) => Math.max(3, Math.round(L.ownDayMoney(S, i).t / 50));
  L.rushStock = (S, i) => { const d = L.ownDayMoney(S, i); return d.t ? d.g / d.t : 0; };
  L.rushSetup = function (S, i) {
    const b = unit(S, i).biz; const crew = L.ownCrew(S, b); ensure(S, b);
    return { t: 20, every: crew.length > 1 ? 1.15 : 1.35, pat: 6.5 * (crew.some(q => L.ownPerk(q, 'fast')) ? 1.35 : 1) * (crew.length > 1 ? 1.15 : 1), items: b.mine.menu.map(k => L.menuOf(b)[k]), ticket: L.rushTicket(S, i), net: Math.max(1, Math.round(L.rushTicket(S, i) * (1 - L.rushStock(S, i)))), trend: b.mine.trend && b.mine.trend.k, help: crew.length > 1 };
  };
  L.rushEnd = function (S, i, r) {
    const b = unit(S, i).biz; const m = ensure(S, b); m.rushDay = S.day; const tot = r.served + r.missed;
    const sale = r.served * L.rushTicket(S, i); const cash = sale + (r.tips || 0); const stock = Math.round(sale * L.rushStock(S, i)); S.cash += cash - stock; m.mT += cash; m.mG += stock; S.stats.bizTake = (S.stats.bizTake || 0) + cash;
    L.fameAdd(S, i, Math.round(r.served * .6 + (r.missed === 0 && r.served > 4 ? 4 : 0)));
    const ratio = tot ? r.served / tot : 0; const st = L.ownReview(S, i, { rush: ratio }, ratio > .9 ? 'Busy as anything, but they served everyone fast!' : ratio < .4 ? 'Waited forever at rush hour and gave up.' : null);
    S.stats.rush = (S.stats.rush || 0) + 1; L.xp && L.xp(S, 5 + r.served, 'business');
    return { cash: cash - stock, stars: st };
  };

  // ---------- hooking into the business day ----------
  const oldMoney = L.ownDayMoney;
  L.ownDayMoney = function (S, i) {
    const r = oldMoney.apply(this, arguments); const b = unit(S, i).biz; if (!b || !b.mine || !r.t) return r; ensure(S, b);
    const fx = L.menuFx(S, b); const crew = L.ownCrew(S, b); const lk = 1 + .03 * (L.fameLv(b) - 1);
    const k = fx.s * lk * (1 + .06 * crew.filter(q => L.ownPerk(q, 'craft')).length) * (crew.length > 1 ? 1.05 : 1);
    return { t: Math.round(r.t * k), g: Math.round(r.g * k * fx.c * (crew.some(q => L.ownPerk(q, 'thrift')) ? .92 : 1)) };
  };
  const oldTarget = L.ownTarget;
  L.ownTarget = function (S, i, b) { let t = oldTarget.apply(this, arguments); if (!b.mine) return t; ensure(S, b); return t + L.menuFx(S, b).h + (L.ownRating(b) - 3.5) * 2.5; };
  const oldDay = L.ownDay;
  L.ownDay = function (S, i) {
    oldDay.apply(this, arguments); const b = unit(S, i).biz; if (!b || !b.mine || !b.t) return; const m = ensure(S, b);
    if (!(m.closed > S.day)) { L.fameAdd(S, i, b.h / 25 * L.ownRating(b) / 4 * (m.special && m.special.until > S.day ? 1.2 : 1));
      if (R() < .3) L.ownReview(S, i); }
    staffDay(S, i, b);
  };
  const oldStart = L.ownStart;
  L.ownStart = function (S, i) { const e = oldStart.apply(this, arguments); if (!e) ensure(S, unit(S, i).biz); return e; };
  // selling: fame adds to the price
  const oldOffer = L.ownOffer;
  L.ownOffer = function (S, i) { const b = unit(S, i).biz; const had = b.mine && b.mine.offer && b.mine.offer.until > S.day; const a = oldOffer.apply(this, arguments); if (had || !b.mine) return a; const x = Math.round(a * (1 + .1 * (L.fameLv(b) - 1)) / 500) * 500; b.mine.offer.amt = x; return x; };
})();
