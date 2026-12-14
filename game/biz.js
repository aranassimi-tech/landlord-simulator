// Landlord Simulator — V5: ground-floor businesses
// A ground-floor apartment can be converted into a business space. You pick the type, an owner moves their business in,
// and they pay a fixed rent plus a share of their sales. Each business has a health bar; when it struggles, the owner asks for help.
(function () {
  const L = LL; const R = Math.random; const K = L.storyKit; const { C, has, pick } = K;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));

  // fixed: share of the apartment's base rent paid as fixed rent. sales: monthly sales at full health, in apartment rents.
  // swing: how much health jumps around. area: health bonus by area. likes/dislikes: tenant traits that enjoy or mind it.
  L.BIZ = {
    cafe: { desc: 'Steady customers and the smell of coffee. Social tenants love it; early deliveries bother night workers above.', name: 'Café', icon: 'cup', unlock: 5, open: [7, 17], fixed: .8, sales: 7, swing: 1, area: { centre: 12, suburbs: 4, outskirts: -6 }, season: { summer: 6, winter: -3 },
      vars: { cafe: 'Café', bakery: 'Bakery' }, likes: ['social', 'good_cook', 'gossip'], col: '#e8893a' },
    bar: { desc: 'The highest rent. Night owls and party people love it; quiet tenants, early birds and families hate the noise.', name: 'Bar', icon: 'glass', unlock: 7, open: [17, 25], fixed: 1, sales: 9, swing: 1.3, area: { centre: 14, suburbs: 0, outskirts: -10 }, season: { summer: 4, winter: 2 },
      vars: { bar: 'Bar', pub: 'Pub' }, likes: ['party', 'night_owl', 'social'], dislikes: ['quiet', 'early_bird', 'night_shift', 'homebody'], col: '#b04a8a' },
    shop: { desc: 'Handy for everyone, steady rent, no trouble.', name: 'Shop', icon: 'bag', unlock: 5, open: [8, 21], fixed: .9, sales: 5, swing: .6, area: { centre: 6, suburbs: 8, outskirts: 2 }, season: { winter: 2 },
      vars: { shop: 'Corner shop', kiosk: 'Kiosk' }, likes: ['*'], col: '#2bb673' },
    studio: { desc: 'Quiet and reliable. The lowest rent, and nobody minds.', name: 'Studio', icon: 'scissors', unlock: 5, open: [9, 18], fixed: 1.05, sales: 2.5, swing: .4, area: { centre: 8, suburbs: 4, outskirts: 0 }, season: {},
      vars: { salon: 'Salon', gym: 'Gym', office: 'Office' }, likes: [], col: '#4c8cff' }
  };
  L.BIZ_UP = {
    terrace: { name: 'Outdoor seating', icon: 'sun', cost: 3500, days: 5, sales: 8, summer: true },
    oven: { name: 'Bakery oven', icon: 'box', cost: 5000, days: 7, health: 6 },
    sign: { name: 'Big sign', icon: 'star', cost: 1500, days: 2, sales: 6 },
    soundproof: { name: 'Soundproofing', icon: 'vol', cost: 6000, days: 10, quiet: true },
    neon: { name: 'Neon sign', icon: 'sparkle', cost: 1500, days: 2, sales: 8 },
    bay: { name: 'Loading zone', icon: 'truck', cost: 2500, days: 4, health: 2, noTruck: true },
    fridge: { name: 'Fridges and freezers', icon: 'snow', cost: 3000, days: 3, sales: 6 },
    aircon: { name: 'Air con', icon: 'snow', cost: 3000, days: 4, health: 5 },
    espresso: { name: 'Espresso machine', icon: 'cup', cost: 2500, days: 2, sales: 7 },
    woodoven: { name: 'Wood-fired oven', icon: 'pizza', cost: 6000, days: 7, health: 7 },
    scooter: { name: 'Delivery scooter', icon: 'truck', cost: 3000, days: 2, sales: 10 },
    tank: { name: 'Fish tank', icon: 'fish', cost: 2500, days: 3, health: 5 },
    freezer: { name: 'Big freezer', icon: 'snow', cost: 3000, days: 3, sales: 8 },
    cone: { name: 'Giant cone sign', icon: 'icecream', cost: 2000, days: 2, sales: 8 },
    garden: { name: 'Beer garden', icon: 'sun', cost: 4000, days: 6, sales: 10, summer: true },
    tv: { name: 'Big-screen TV', icon: 'game', cost: 2500, days: 1, sales: 8 },
    winewall: { name: 'Wine wall', icon: 'glass', cost: 4000, days: 4, sales: 7 },
    display: { name: 'Window display', icon: 'flower', cost: 1500, days: 2, sales: 8 },
    coolroom: { name: 'Cool room', icon: 'snow', cost: 4000, days: 5, health: 6 },
    reading: { name: 'Reading corner', icon: 'book', cost: 2000, days: 3, health: 6 },
    coffee: { name: 'Coffee corner', icon: 'cup', cost: 2000, days: 2, sales: 6 },
    grooming: { name: 'Grooming table', icon: 'scissors', cost: 2500, days: 3, sales: 9 },
    chair2: { name: 'Second chair', icon: 'people', cost: 3000, days: 3, sales: 12 },
    pole: { name: 'Barber pole', icon: 'star', cost: 1200, days: 1, sales: 6 },
    machines: { name: 'More machines', icon: 'plus', cost: 5000, days: 5, sales: 12 }
  };
  // one effect, for cards: +8% sales, +6 health, half the noise, no early trucks
  L.bizUpFx = d => d.sales ? `+${d.sales}% sales${d.summer ? ' ' + '☀' : ''}` : d.health ? `+${d.health} health` : d.quiet ? '−50% noise' : d.noTruck ? 'No truck noise' : '';
  L.bizUps = b => { const D = b && L.bizDef(b); return (D && D.ups) || L.BIZ_UPS[b && b.t] || []; };
  L.BIZ_UPS = { cafe: ['terrace', 'oven', 'sign'], bar: ['soundproof', 'neon', 'terrace'], shop: ['bay', 'sign', 'fridge'], studio: ['sign', 'aircon'] };
  // ---------- the businesses you can choose: each belongs to a family (food, drinks, shop, service) and has 2-3 traits ----------
  L.BIZ_TRAITS = {
    loud: { n: 'Loud', icon: 'vol', d: 'Party people love it; quiet tenants, early birds and families above hate it', bad: 1 },
    smell: { n: 'Strong smells', icon: 'smoke', d: 'Good cooks like it; neat and allergic tenants above don\'t', bad: 1 },
    aroma: { n: 'Lovely smells', icon: 'sparkle', d: 'The whole building smells nice' },
    early: { n: 'Early deliveries', icon: 'truck', d: 'Trucks at dawn wake night workers above', bad: 1 },
    late: { n: 'Late nights', icon: 'moon', d: 'Open late: night owls like it, early birds and families above don\'t', bad: 1 },
    crowds: { n: 'Busy', icon: 'people', d: 'Social tenants like the bustle; quiet tenants above don\'t' },
    handy: { n: 'Handy', icon: 'heart', d: 'Everyone likes having it downstairs, older tenants most' },
    kids: { n: 'Kid magnet', icon: 'party', d: 'Families with kids love it' },
    pets: { n: 'Animals', icon: 'paw', d: 'Pet owners love it; allergic tenants don\'t' },
    green: { n: 'Flowers', icon: 'leaf', d: 'Plant lovers adore it; brightens everyone\'s day' },
    young: { n: 'Young crowd', icon: 'star', d: 'Tenants under 35 like it' },
    quiet: { n: 'Calm', icon: 'book', d: 'Quiet tenants and homebodies like it' },
    steady: { n: 'Steady', icon: 'chart', d: 'Health barely moves: few good or bad surprises', swing: .5 },
    swingy: { n: 'Ups and downs', icon: 'bolt', d: 'Health jumps around: booms and slumps', swing: 1.6 },
    stock: { n: 'Pricey stock', icon: 'bag', d: 'Sells more, but the stock costs more', sales: 1.12, cogs: .12 },
    margin: { n: 'High margins', icon: 'coins', d: 'Sells less, but keeps more of each sale', sales: .9, cogs: -.15 },
    gear: { n: 'Costly equipment', icon: 'wrench', d: 'A pricier fit-out and rent, but customers stay loyal', setup: 1.6, fixed: 1.1, health: 4 },
    summer: { n: 'Summer business', icon: 'sun', d: 'Booms in summer, slow in winter', season: { summer: 12, spring: 4, winter: -12 } }
  };
  L.BIZD = {
    cafe: { f: 'cafe', n: 'Café', icon: 'cup', col: '#e8893a', lv: 10, open: [7, 17], tr: ['crowds', 'early', 'steady'], ups: ['terrace', 'espresso', 'sign'] },
    corner: { f: 'shop', n: 'Corner shop', icon: 'bag', col: '#2bb673', lv: 10, open: [8, 22], area: { centre: 4, suburbs: 8, outskirts: 6 }, tr: ['handy', 'steady'], ups: ['fridge', 'bay', 'sign'] },
    barber: { f: 'studio', n: 'Barber', icon: 'scissors', col: '#4c8cff', lv: 11, open: [9, 18], fixed: 1, sales: 2.5, tr: ['margin', 'steady'], ups: ['chair2', 'pole', 'aircon'] },
    laundromat: { f: 'studio', n: 'Laundromat', icon: 'washer', col: '#29adff', lv: 11, open: [7, 22], fixed: .9, sales: 2.6, area: { centre: 4, suburbs: 8, outskirts: 6 }, tr: ['handy', 'steady', 'gear'], ups: ['machines', 'coffee', 'sign'] },
    bakery: { f: 'cafe', n: 'Bakery', icon: 'bread', col: '#d0903a', lv: 12, open: [6, 15], area: { centre: 8, suburbs: 8, outskirts: 0 }, tr: ['aroma', 'early', 'steady'], ups: ['oven', 'terrace', 'sign'] },
    pizzeria: { f: 'cafe', n: 'Pizzeria', icon: 'pizza', col: '#e5484d', lv: 12, open: [11, 23], fixed: .9, sales: 8, area: { centre: 10, suburbs: 8, outskirts: 0 }, tr: ['smell', 'late', 'crowds'], ups: ['woodoven', 'terrace', 'scooter'] },
    florist: { f: 'shop', n: 'Florist', icon: 'flower', col: '#ff5aa8', lv: 13, open: [9, 18], fixed: .85, sales: 5, area: { centre: 8, suburbs: 6, outskirts: 0 }, tr: ['green', 'stock'], ups: ['display', 'coolroom', 'sign'] },
    bookshop: { f: 'shop', n: 'Bookshop', icon: 'book', col: '#8a5a3a', lv: 13, open: [10, 19], fixed: .85, sales: 4, area: { centre: 8, suburbs: 4, outskirts: -2 }, tr: ['quiet', 'steady'], ups: ['reading', 'coffee', 'sign'] },
    pub: { f: 'bar', n: 'Pub', icon: 'beer', col: '#b8742a', lv: 14, open: [16, 25], area: { centre: 12, suburbs: 4, outskirts: -4 }, tr: ['loud', 'late', 'crowds'], ups: ['garden', 'tv', 'soundproof'] },
    icecream: { f: 'cafe', n: 'Ice-cream parlour', icon: 'icecream', col: '#ff9ab8', lv: 15, open: [11, 21], fixed: .75, sales: 6.5, area: { centre: 10, suburbs: 6, outskirts: 0 }, tr: ['summer', 'kids', 'swingy'], ups: ['freezer', 'terrace', 'cone'] },
    petshop: { f: 'shop', n: 'Pet shop', icon: 'paw', col: '#2fcf8f', lv: 15, open: [10, 19], fixed: .9, sales: 5.4, area: { centre: 2, suburbs: 10, outskirts: 4 }, tr: ['pets', 'stock'], ups: ['tank', 'grooming', 'bay'] },
    gym: { f: 'studio', n: 'Gym', icon: 'dumbbell', col: '#3a4a7a', lv: 16, open: [6, 22], fixed: 1.05, sales: 3, tr: ['young', 'loud', 'gear'], ups: ['machines', 'soundproof', 'aircon'] },
    sushi: { f: 'cafe', n: 'Sushi bar', icon: 'fish', col: '#2a2040', lv: 17, open: [11, 22], fixed: .95, sales: 9, area: { centre: 14, suburbs: 2, outskirts: -8 }, tr: ['stock', 'crowds', 'swingy'], ups: ['tank', 'neon', 'aircon'] },
    tattoo: { f: 'studio', n: 'Tattoo parlour', icon: 'pen', col: '#5a2a4a', lv: 18, open: [12, 21], fixed: 1.05, sales: 3.2, area: { centre: 12, suburbs: 0, outskirts: -6 }, tr: ['young', 'margin', 'swingy'], ups: ['chair2', 'neon', 'aircon'] },
    winebar: { f: 'bar', n: 'Wine bar', icon: 'glass', col: '#8a1c3a', lv: 19, open: [17, 24], fixed: 1.05, area: { centre: 16, suburbs: -2, outskirts: -12 }, tr: ['late', 'margin', 'quiet'], ups: ['winewall', 'terrace', 'soundproof'] },
    arcade: { f: 'studio', n: 'Arcade', icon: 'game', col: '#7a5af0', lv: 20, open: [12, 23], fixed: .95, sales: 3.6, area: { centre: 10, suburbs: 4, outskirts: -4 }, tr: ['kids', 'loud', 'late'], ups: ['machines', 'neon', 'soundproof'] }
  };
  // older saves used other names
  L.BIZ_OLD = { bar: 'winebar', shop: 'corner', kiosk: 'corner', salon: 'barber', office: 'tattoo' };
  Object.keys(L.BIZ).forEach(f => { L.BIZ[f].vars = {}; });
  Object.keys(L.BIZD).forEach(k => { const D = L.BIZD[k]; L.BIZ[D.f].vars[k] = D.n; });
  Object.keys(L.BIZ).forEach(f => { L.BIZ[f].unlock = Math.min(...Object.keys(L.BIZ[f].vars).map(k => L.BIZD[k].lv)); });
  const DEF = {};
  // everything about one business: its family's numbers, its own numbers, and what its traits add
  L.bizDef = function (b, v) {
    let k = v || (b && (typeof b === 'string' ? b : b.v)); if (!L.BIZD[k]) k = L.BIZ_OLD[k] || k; const D = L.BIZD[k]; if (!D) return null; if (DEF[k]) return DEF[k];
    const F = L.BIZ[D.f]; const o = Object.assign({}, F, D, { key: k, name: D.n, traits: D.tr, area: Object.assign({}, F.area, D.area), season: Object.assign({}, D.season || F.season) });
    o.swing = (D.swing || F.swing); o.sales = D.sales || F.sales; o.fixed = D.fixed || F.fixed; o.cogs = 0; o.setup = 1; o.health = 0;
    D.tr.forEach(t => { const T = L.BIZ_TRAITS[t]; if (T.swing) o.swing *= T.swing; if (T.sales) o.sales *= T.sales; if (T.cogs) o.cogs += T.cogs; if (T.setup) o.setup *= T.setup; if (T.fixed) o.fixed *= T.fixed; if (T.health) o.health += T.health; if (T.season) Object.keys(T.season).forEach(z => { o.season[z] = (o.season[z] || 0) + T.season[z]; }); });
    return (DEF[k] = o);
  };
  L.bizHasTr = (b, t) => { const d = L.bizDef(b); return !!d && d.traits.includes(t); };
  L.bizKeys = () => Object.keys(L.BIZD).sort((a, z) => L.BIZD[a].lv - L.BIZD[z].lv);
  L.bizUnlockedV = (S, k) => (S.prog ? S.prog.lvl : 1) >= L.BIZD[k].lv;
  // bring old saves over to the new list
  L.bizMigrate = function (S) {
    if (!S.building || S.bizList2) return; S.bizList2 = 1;
    S.building.units.forEach(u => { const b = u.biz; if (!b) return; if (b.v && !L.BIZD[b.v]) b.v = L.BIZ_OLD[b.v] || Object.keys(L.BIZ[b.t].vars)[0]; if (b.v) b.t = L.BIZD[b.v].f; if (b.ad) b.ad.pitches.forEach(x => { if (!L.BIZD[x.v]) x.v = L.BIZ_OLD[x.v] || Object.keys(L.BIZ[x.t].vars)[0]; x.t = L.BIZD[x.v].f; }); });
  };
  const NAMES = {
    cafe: ['Luna', 'Bean There', 'The Cosy Cup', 'Morning Glory', 'Little Fika', 'Corner Brew'],
    bakery: ['Golden Crust', 'Rise & Shine', 'The Daily Loaf', 'Sugar & Flour', 'Bun Bun'],
    pizzeria: ['Mamma Mia', 'Slice of Life', 'Forno Rosso', 'Pizza Pronto', 'Little Napoli'],
    sushi: ['Koi', 'Sushi Go', 'Little Tokyo', 'Wasabi', 'Maki Maki'],
    icecream: ['Two Scoops', 'Frosty', 'The Cone Zone', 'Gelato Bella', 'Sprinkles'],
    pub: ['The Red Lion', 'The Rusty Anchor', 'Old Oak', 'The Kings Arms', 'The Fiddler'],
    winebar: ['Velvet', 'The Cellar', 'Grape Escape', 'Vino', 'The Cork'],
    corner: ['Quick Stop', 'Daily Goods', 'Corner Mart', 'Handy Shop', 'Kiosk 24'],
    florist: ['Petal & Stem', 'Bloom', 'The Flower Pot', 'Daisy Days', 'Wild Rose'],
    bookshop: ['Dog-Eared', 'Chapter One', 'The Reading Nook', 'Paper Moon', 'Bookworm'],
    petshop: ['Paws & Claws', 'Happy Tails', 'The Fish Bowl', 'Furry Friends', 'Woof'],
    barber: ['Snip Snip', 'Sharp Cuts', 'The Barber Pole', 'Shear Joy', 'Fade Away'],
    laundromat: ['Spin City', 'Suds', 'Clean Machine', 'Bubbles', 'Wash & Go'],
    gym: ['Iron Den', 'Fit Corner', 'Pump House', 'Move', 'Sweat'],
    tattoo: ['Black Ink', 'Needle & Thread', 'Inkwell', 'Skin Deep', 'The Crow'],
    arcade: ['Pixel Palace', 'Game On', 'Insert Coin', 'High Score', 'Level Up']
  };
  const SIZEK = { s: .8, b1: 1, b2: 1.3, b3: 1.6, b4: 1.9, room: .6, loft: 1.4 };
  L.CONVERT_COST = 12000; L.CONVERT_DAYS = 14; L.UNCONVERT_COST = 6000; L.UNCONVERT_DAYS = 10;

  L.isBiz = u => !!(u && u.biz);
  L.bizBusy = u => !!(u && u.bizConv);
  L.bizList = S => S.building ? S.building.units.map((u, i) => i).filter(i => S.building.units[i].biz) : [];
  L.bizOwner = (S, u) => u && u.biz && u.biz.owner ? L.person(S, u.biz.owner) : null;
  // a business is running when a renter has it (owner) or you run it yourself (mine)
  L.bizRun = b => !!(b && b.t && (b.owner || b.mine));
  // who stands behind the counter: the renter, your hired staff, or nobody (you)
  L.bizFace = (S, u) => { const b = u && u.biz; if (!b) return null; if (b.owner) return L.person(S, b.owner); if (b.mine && b.mine.staff) return L.person(S, b.mine.staff); return null; };
  L.bizName = b => b.name || (b.t && L.bizDef(b) ? L.bizDef(b).name : 'Business space');
  L.bizKind = b => b.t && L.bizDef(b) ? L.bizDef(b).name : 'Business space';
  L.bizOpen = (b, hour) => { const o = L.bizHours ? L.bizHours(b) : L.bizDef(b).open; const h = hour < 5 && o[1] > 24 ? hour + 24 : hour; return h >= o[0] && h < o[1]; };
  L.bizUnlocked = (S, t) => (S.prog ? S.prog.lvl : 1) >= L.BIZ[t].unlock;
  L.bizLevel = () => Math.min(...Object.values(L.BIZ).map(b => b.unlock));
  L.isGround = (S, i) => { const c = L.geom(S).cells[i]; return !!c && c.f === 0; };
  const base = (S, u) => u.baseRent != null ? u.baseRent : u.rent;
  L.convertCost = (S, i) => Math.round(L.CONVERT_COST * (SIZEK[S.building.units[i].size] || 1) / 100) * 100;
  L.uncovertCost = (S, i) => Math.round(L.UNCONVERT_COST * (SIZEK[S.building.units[i].size] || 1) / 100) * 100;
  L.bizUpCost = (S, k, i) => Math.round(L.BIZ_UP[k].cost * (SIZEK[S.building.units[i].size] || 1) / 50) * 50;

  // ---------- converting: the apartment becomes an empty business space ----------
  L.convertState = function (S, i) {
    const u = S.building.units[i];
    if (!L.isGround(S, i)) return { na: true };
    if ((S.prog ? S.prog.lvl : 1) < L.bizLevel()) return { locked: true, why: 'Level ' + L.bizLevel() };
    if (u.biz || u.bizConv) return { na: true };
    if (u.tenant || S.livesIn === i) return { locked: true, why: 'Needs it empty' };
    if (u.notice) return { locked: true, why: 'Cancel the advert first' };
    if (L.unitWork && L.unitWork(S, i)) return { busy: true, why: 'Work already going on here' };
    const c = L.convertCost(S, i); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c };
    return { ok: true, cost: c, days: L.CONVERT_DAYS };
  };
  L.startConvert = function (S, i) {
    const st = L.convertState(S, i); if (!st.ok) return st.why || 'Not possible';
    S.cash -= st.cost; S.ledger.other += st.cost; S.building.units[i].bizConv = { to: 'space', start: S.day, until: S.day + st.days, cost: st.cost };
    return null;
  };
  // an empty business space can be turned back into an apartment
  L.uncovertState = function (S, i) { const u = S.building.units[i]; if (!u.biz || u.biz.owner || u.bizConv || (u.biz.ad && u.biz.ad.pitches.length)) return { na: true }; const c = L.uncovertCost(S, i); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c }; return { ok: true, cost: c, days: L.UNCONVERT_DAYS }; };
  L.startUnconvert = function (S, i) { const st = L.uncovertState(S, i); if (!st.ok) return st.why || 'Not possible'; L.cancelPitches(S, i); S.cash -= st.cost; S.ledger.other += st.cost; S.building.units[i].bizConv = { to: 'apt', start: S.day, until: S.day + st.days, cost: st.cost }; return null; };

  function emptySpace(S) { return { t: null, v: null, name: null, owner: null, h: 60, up: {}, since: S.day, low: 0, sales: 0, paid: 0, hist: [] }; }
  function finishConvert(S, i) {
    const u = S.building.units[i]; const c = u.bizConv; u.bizConv = null;
    if (c.to === 'apt') { u.biz = null; u.setRent = u.rent; u.cond = Math.min(100, u.cond + 10); L.mail(S, { cat: 'building', from: 'Builders', subject: `Apartment ${i + 1} is a home again`, body: `The shop fittings are gone and apartment ${i + 1} is ready for tenants.` }); (S.toasts = S.toasts || []).push(`Apartment ${i + 1} is a home again`); return; }
    u.biz = emptySpace(S); u.cond = 100; u.problems = [];
    L.mail(S, { cat: 'building', from: 'Builders', subject: `Business space ready`, body: `The business space in unit ${i + 1} is finished. Advertise it to find a business to rent it.` });
    (S.toasts = S.toasts || []).push('Business space ready');
    if (L.xp) L.xp(S, 40, 'business');
  }

  // ---------- pitches: renters send a business plan, you choose ----------
  L.BIZ_SHARE = .08;
  L.BIZ_AD_COST = 300;
  const SKILL_LINE = {
    hi: ['I have run a {k} for twelve years and know the trade inside out.', 'This will be my second {k}; the first one is still going strong across town.', 'I trained in the best {k} in the city and I\'m ready to run my own.'],
    mid: ['I have worked in a {k} for a few years and now I want my own.', 'I\'ve saved up for this for a long time.', 'My partner does the books, I do the rest.'],
    lo: ['This is my first business ever, but I have a lot of passion!', 'I don\'t have much experience, but I learn fast.', 'My friends say my {k} idea is brilliant.']
  };
  const IDEA = {
    cafe: ['a cosy café with homemade cakes', 'a little espresso bar for busy mornings', 'a café with big tables for people who work on laptops'],
    bakery: ['a sourdough bakery', 'a bakery with cinnamon buns every morning', 'a small bakery with bread from old family recipes'],
    pizzeria: ['a wood-fired pizzeria', 'a family pizzeria with takeaway until late', 'a pizzeria with my grandmother\'s sauce'],
    sushi: ['a small sushi bar with a conveyor belt', 'a sushi takeaway with fresh fish every day'],
    icecream: ['an ice-cream parlour with twenty flavours', 'a gelato shop with homemade waffle cones'],
    pub: ['a proper pub with ale on tap', 'a pub with live music on Fridays', 'a cosy pub with a big fireplace'],
    winebar: ['a wine bar with small plates', 'a quiet wine bar with candles and jazz'],
    corner: ['a corner shop that is open late', 'a grocery with fresh fruit', 'a little shop with a bit of everything'],
    florist: ['a flower shop with fresh flowers every morning', 'a florist with plants and wedding bouquets'],
    bookshop: ['a second-hand bookshop with an armchair', 'a bookshop with readings on Thursdays'],
    petshop: ['a pet shop with fish tanks and treats', 'a pet shop that also does dog grooming'],
    barber: ['a barber shop with old leather chairs', 'a hair salon for the whole family'],
    laundromat: ['a laundromat with a little coffee corner', 'a self-service laundromat open every day'],
    gym: ['a small gym with early classes', 'a boxing and fitness studio'],
    tattoo: ['a tattoo parlour', 'a tattoo and piercing studio'],
    arcade: ['an arcade with old-school games', 'a games arcade with pinball and claw machines']
  };
  // the person behind the pitch is kept out of the applicant pool until you decide
  L.makePitch = function (S, i, t, v) {
    const u = S.building.units[i]; if (!v || !L.BIZD[v]) v = pick(L.bizKeys().filter(k => L.bizUnlockedV(S, k) && (!t || L.BIZD[k].f === t))) || 'cafe'; t = L.BIZD[v].f; const T = L.bizDef(v);
    const p = L.makePerson(S.country, { age: ri(26, 62) }); p.job = 'bizowner'; p.status = 'pitch'; p.unit = -1;
    if (T.traits.includes('late') && !p.traits.includes('night_owl') && R() < .6) p.traits[p.traits.length - 1] = 'night_owl';
    if (T.traits.includes('crowds') && !p.traits.includes('social') && R() < .5) p.traits[p.traits.length - 1] = 'social';
    p.known = [p.traits[0]]; S.pool.push(p);
    const skill = ri(-8, 10); const rent = Math.round(base(S, u) * T.fixed * (.85 + R() * .3) * (1 + skill / 100) / 10) * 10; const share = ri(5, 10) / 100;
    const k = T.name.toLowerCase(); const V = L.VOICES[R() < .5 ? 'plain' : 'formal'];
    const lines = [pick(V.hi), `I'm ${p.first} ${p.last} and I'd love to open ${pick(IDEA[v])} in your building. I'll call it ${pick(NAMES[v])}.`];
    const sk = skill >= 4 ? 'hi' : skill >= -2 ? 'mid' : 'lo'; lines.push(pick(SKILL_LINE[sk]).replace('{k}', k));
    p.traits.slice(1).forEach(tr => { if (R() < .55 && L.HINTS[tr]) lines.push(pick(L.HINTS[tr])); });
    const lease = pick([12, 24, 24, 36]);
    lines.push(`I can offer ${L.fmt(S, rent)} a month plus ${Math.round(share * 100)}% of sales, on a ${lease / 12}-year lease.`); lines.push(pick(V.bye) + '\n' + p.first);
    const name = lines[1].match(/call it (.*)\.$/)[1];
    return { id: p.id, t, v, name, rent, share, skill, lease, letter: lines.join('\n'), day: S.day };
  };
  L.advertiseSpace = function (S, i) {
    const b = S.building.units[i].biz; if (!b || b.owner || b.ad) return 'Not possible'; const c = Math.round(L.BIZ_AD_COST * (L.sk ? 1 - .15 * L.sk(S, 'adsavvy') : 1)); if (S.cash < c) return 'Not enough savings';
    S.cash -= c; S.ledger.notices += c; const n = ri(3, 4); b.ad = { arrivals: Array.from({ length: n }, (_, k) => S.day + 2 + k * ri(1, 3)).sort((a, z) => a - z), pitches: [] }; return null;
  };
  L.cancelPitches = function (S, i) { const b = S.building.units[i].biz; if (!b || !b.ad) return; b.ad.pitches.forEach(x => dropPitch(S, i, x)); b.ad = null; };
  function dropPitch(S, i, x) { const q = L.person(S, x.id); if (q && q.status === 'pitch') S.pool = S.pool.filter(z => z !== q); L.removeMail(S, m => m.cat === 'applications' && m.ref === x.id); }
  L.pitchOf = (S, i, id) => { const b = S.building.units[i].biz; return b && b.ad ? b.ad.pitches.find(x => x.id === id) : null; };
  L.rejectPitch = function (S, i, id) { const b = S.building.units[i].biz; const x = L.pitchOf(S, i, id); if (!x) return; dropPitch(S, i, x); b.ad.pitches = b.ad.pitches.filter(z => z !== x); };
  // one question before deciding; the answer shows something real about them
  L.PITCH_Q = {
    exp: { q: 'How much experience do you have?', a: (S, x, p) => x.skill >= 4 ? 'Years and years. I know exactly what I\'m doing.' : x.skill >= -2 ? 'Some. Enough to know it\'s hard work.' : 'Honestly? Not much. But I\'m very motivated!' },
    hours: { q: 'Will it be noisy for the tenants?', a: (S, x, p) => x.t === 'bar' ? (p.traits.includes('party') || p.traits.includes('loud_music') ? 'It\'s a bar! There will be music. Lots of it.' : 'We close at one and keep the music down after ten.') : x.t === 'cafe' ? 'Only the coffee machine, and deliveries early in the morning.' : 'Not at all. Quiet as a library.' },
    why: { q: 'Why this building?', a: (S, x, p) => { const hid = p.traits.filter(t => !p.known.includes(t)); if (hid.length) { L.reveal(S, p, hid[0], 'business pitch'); return `${pick(L.HINTS[hid[0]] || ['It just feels right.'])}`; } return 'It just feels right. Good street, good people.'; } }
  };
  L.askPitch = function (S, i, id, k) { const x = L.pitchOf(S, i, id); if (!x || x.asked) return null; const p = L.person(S, id); x.asked = k; x.answer = L.PITCH_Q[k].a(S, x, p); if (k === 'exp') x.skillKnown = 1; return x.answer; };
  // haggle: ask for more fixed rent or a bigger share; they may agree, refuse, or walk away
  L.counterPitch = function (S, i, id, kind) {
    const x = L.pitchOf(S, i, id); if (!x || x.countered) return null; const p = L.person(S, id); x.countered = 1;
    let ch = kind === 'rent10' ? .6 : kind === 'rent20' ? .3 : .5; ch += x.skill / 40; if (p.traits.includes('pinch')) ch -= .25; if (p.traits.includes('easygoing')) ch += .2; if (L.hasLT(S, 'charming')) ch += .1; if (L.sk) ch += .05 * L.sk(S, 'haggler');
    if (R() < ch) { if (kind === 'share') x.share = Math.round((x.share + .02) * 100) / 100; else x.rent = Math.round(x.rent * (kind === 'rent20' ? 1.2 : 1.1) / 10) * 10; return { ok: true, text: `${p.first}: "Fair enough. Deal, if you'll have me."` }; }
    if (R() < (kind === 'rent20' ? .5 : .25)) { L.rejectPitch(S, i, id); return { gone: true, text: `${p.first}: "Then I'll look elsewhere." They withdraw their pitch.` }; }
    return { text: `${p.first}: "Sorry, that's as far as I can go."` };
  };
  L.acceptPitch = function (S, i, id) {
    const u = S.building.units[i]; const b = u.biz; const x = L.pitchOf(S, i, id); if (!x) return 'Not possible'; const p = L.person(S, id);
    b.ad.pitches.filter(z => z !== x).forEach(z => dropPitch(S, i, z)); L.removeMail(S, m => m.cat === 'applications' && m.ref === x.id); b.ad = null;
    Object.assign(b, { t: x.t, v: x.v, name: x.name, owner: p.id, rent: x.rent, share: x.share, skill: x.skill, lease: x.lease || 24, leaseEnd: S.day + (x.lease || 24) * 30, owed: 0, since: S.day, low: 0, help: null, patch: null, leaving: null, mine: null, up: b.up || {} });
    b.h = clamp(55 + (L.bizDef(x).area[S.building.area] || 0) * .5 + x.skill + ri(-4, 4), 25, 85);
    p.status = 'owner'; p.biz = i; p.moveIn = S.day; p.landMood = 4; p.happy = 65; p.hist.push({ d: S.day, t: `Opened ${x.name}` });
    L.note(S, `${p.first} opened ${x.name} in unit ${i + 1}.`, 'good'); (S.toasts = S.toasts || []).push(`${x.name} is open!`);
    L.xp && L.xp(S, 30, 'business'); return null;
  };
  function pitchDay(S, i) {
    const b = S.building.units[i].biz; const ad = b.ad; if (!ad) return;
    while (ad.arrivals.length && ad.arrivals[0] <= S.day) { ad.arrivals.shift(); const ty = L.bizKeys().filter(k => L.bizUnlockedV(S, k)); const fresh = ty.filter(k => !ad.pitches.some(z => z.v === k)); const x = L.makePitch(S, i, null, R() < .8 && fresh.length ? pick(fresh) : null); ad.pitches.push(x); const p = L.person(S, x.id); L.mail(S, { cat: 'applications', from: p.first + ' ' + p.last, subject: `Business plan: ${x.name}`, body: x.letter, unit: i, ref: p.id }); }
    // pitches you leave too long find another place
    ad.pitches.slice().forEach(x => { if (S.day - x.day > 25) { L.rejectPitch(S, i, x.id); } });
  }


  // the owner leaves and the space stands empty
  L.bizClose = function (S, i, why) {
    const u = S.building.units[i]; const b = u.biz; const p = L.bizOwner(S, u); if (!b) return;
    if (p) { p.status = 'free'; p.unit = -1; p.biz = null; p.hist.push({ d: S.day, t: 'Closed their business' }); p.mem.bizGone = 1; }
    (b.hist = b.hist || []).push({ d: S.day, n: L.bizName(b), who: p ? p.first : '' });
    b.owner = null; b.help = null; b.patch = null; b.mk = null; b.low = 0; b.h = 50; b.leaving = null; b.t = null; b.v = null; b.name = null; b.upW = null; b.ad = null; b.mine = null; b.lease = null; b.leaseEnd = null; b.owed = 0; b.renewAsked = null;
    L.removeMail(S, m => m.act && m.bu === i);
    if (why !== 'quiet') { L.mail(S, { cat: 'building', from: p ? p.first + ' ' + p.last : 'Building', subject: `${L.bizName(b)} has closed`, body: why || `${L.bizName(b)} has closed its doors. The space in unit ${i + 1} is empty. Open it to advertise for a new business, or turn it back into an apartment.` }); (S.toasts = S.toasts || []).push(`${L.bizName(b)} has closed`); }
  };
  // ask the owner to leave: they go at the end of next month and are not pleased
  L.bizEvict = function (S, i) { const u = S.building.units[i]; const b = u.biz; const p = L.bizOwner(S, u); if (!b || !p || b.leaving) return; b.leaving = S.day + 30; p.landMood = (p.landMood || 0) - 15; S.rep = clamp(Math.round((S.rep - .1) * 10) / 10, 1, 5); };

  // upgrades for the business space: paid by you, a few days of work, the business stays open
  L.bizUpState = function (S, i, k) { const b = S.building.units[i].biz; if (!b || !L.bizUps(b).includes(k)) return { na: true }; if (b.owner) return { na: true }; if ((b.up || {})[k]) return { done: true }; if (b.upW) return { busy: true, why: 'Work going on' }; const c = L.bizUpCost(S, k, i); if (S.cash < c) return { locked: true, why: 'Not enough savings', cost: c }; return { ok: true, cost: c }; };
  L.startBizUp = function (S, i, k) { const st = L.bizUpState(S, i, k); if (!st.ok) return st.why || 'Not possible'; const b = S.building.units[i].biz; S.cash -= st.cost; S.ledger.other += st.cost; b.upW = { k, until: S.day + L.BIZ_UP[k].days }; (S.stats.upgrades = (S.stats.upgrades || 0) + 1); return null; };
  function finishBizUp(S, i) { const b = S.building.units[i].biz; const k = b.upW.k; b.upW = null; (b.up = b.up || {})[k] = 1; const p = L.bizOwner(S, S.building.units[i]); if (p) { p.landMood = (p.landMood || 0) + 4; L.react(S, p.id, 1); } L.mail(S, { cat: 'building', from: 'Builders', subject: `${L.BIZ_UP[k].name} done`, body: `${L.BIZ_UP[k].name} at ${L.bizName(b)} is finished.` }); (S.toasts = S.toasts || []).push(`${L.BIZ_UP[k].name} finished`); }

  // ---------- money ----------
  L.bizSales = function (S, i) {
    const u = S.building.units[i]; const b = u.biz; if (!L.bizRun(b)) return 0; const T = L.bizDef(b);
    let mult = .35 + b.h / 100 * 1.1; const sea = L.season ? L.season(S) : null;
    Object.keys(b.up || {}).filter(k => L.bizUps(b).includes(k)).forEach(k => { const d = L.BIZ_UP[k]; if (d && d.sales) mult *= 1 + d.sales * (d.summer ? (sea === 'summer' ? 2 : sea === 'winter' ? .3 : 1) : 1) / 100; });
    return Math.round(base(S, u) * T.sales * mult / 10) * 10;
  };
  L.bizIncome = function (S, i) { const b = S.building.units[i].biz; if (!b || !b.owner) return 0; const cut = b.help && b.help.until > S.day && b.help.k === 'cut' ? .7 : 1; return Math.round(b.rent * cut + L.bizSales(S, i) * (b.share || L.BIZ_SHARE)); };

  // health drifts toward a target set by the area, season, owner mood, upgrades, your help and bad patches
  L.bizTarget = function (S, i) {
    const u = S.building.units[i]; const b = u.biz; const T = L.bizDef(b); const p = L.bizFace(S, u); const sea = L.season ? L.season(S) : null;
    let t = 47 + T.health + (T.area[S.building.area] || 0) + (sea && T.season[sea] || 0) + (p ? (p.happy - 55) / 4 : 0) + ((S.rep || 3) - 3) * 4;
    Object.keys(b.up || {}).filter(k => L.bizUps(b).includes(k)).forEach(k => { const d = L.BIZ_UP[k]; if (d && d.health) t += d.health; });
    if (b.mine && L.ownTarget) t += L.ownTarget(S, i, b);
    if (p) { if (has(p, 'neat')) t += 3; if (has(p, 'messy')) t -= 3; if (has(p, 'social')) t += 3; if (has(p, 'forgetful')) t -= 2; }
    t += (b.skill || 0) * .6;
    if (b.help && b.help.until > S.day) t += 12;
    if (b.patch && b.patch.until > S.day) t -= b.patch.amt;
    if (b.buzz && b.buzz > S.day) t += 10;
    if (b.early && b.early > S.day) t -= 5;
    return clamp(t, 5, 98);
  };

  // ---------- daily ----------
  function bizDay(S) {
    const B = S.building; if (!B) return; L.bizMigrate(S);
    B.units.forEach((u, i) => {
      if (u.bizConv && u.bizConv.until <= S.day) finishConvert(S, i);
      const b = u.biz; if (!b) return;
      if (b.upW && b.upW.until <= S.day) finishBizUp(S, i);
      if (b.mine) { L.ownDay(S, i); return; }
      if (!b.owner) { pitchDay(S, i); return; }
      if (L.leaseDay && L.leaseDay(S, i) === 'gone') return;
      const p = L.bizOwner(S, u); if (!p) { b.owner = null; return; }
      if (b.leaving && b.leaving <= S.day) { L.bizClose(S, i, `${p.first} has packed up ${L.bizName(b)} and moved out, as you asked. The space in unit ${i + 1} is empty.`); return; }
      const T = L.bizDef(b);
      if (!b.patch || b.patch.until <= S.day) { b.patch = null; if (R() < .006 * T.swing) b.patch = { until: S.day + ri(30, 60), amt: ri(15, 28) }; }
      b.h = clamp(b.h + (L.bizTarget(S, i) - b.h) * .04 + (R() - .5) * 2.4 * T.swing, 0, 100);
      if (b.mk && b.mk > S.day) b.h = clamp(b.h + .5, 0, 100);
      // owner mood
      p.landMood = (p.landMood || 0) * .985;
      p.happy = clamp(Math.round(55 + clamp(p.landMood || 0, -25, 20) + (b.h - 50) / 3 + (has(p, 'easygoing') ? 8 : 0) - (has(p, 'complainer') ? 6 : 0)), 0, 100);
      if (S.day >= (p.revealIn || (p.revealIn = S.day + 45))) { const hid = p.traits.filter(t => !p.known.includes(t)); if (hid.length) L.reveal(S, p, hid[0], 'over time'); p.revealIn = S.day + 60; }
      // struggling: ask for help, and close if it goes on too long
      b.low = b.h < 15 ? (b.low || 0) + 1 : 0;
      if (b.h < 35 && !(b.helpCd > S.day) && !S.events.some(e => e.kind === 'bizhelp' && e.data.bu === i)) { b.helpCd = S.day + 60; L._ev(S, 'bizhelp', `${L.bizName(b)} is struggling`, `${p.first} looks tired. "Sales are down and I'm not sure we'll make it. Can you help?"`, ['a', 'b', 'c'], { o: p.id, bu: i }); }
      if (b.low > 20) { L.bizClose(S, i, `${L.bizName(b)} couldn't keep going and has closed. ${p.first} thanks you for the time in your building. The space in unit ${i + 1} is empty.`); return; }
      if (!b.leaving && p.happy < 15 && R() < .02) { b.leaving = S.day + 30; L.mail(S, { cat: 'building', from: p.first + ' ' + p.last, ref: p.id, subject: `${L.bizName(b)} is moving out`, body: `I've had enough. ${L.bizName(b)} moves somewhere else in 30 days.` }); (S.toasts = S.toasts || []).push(`${L.bizName(b)} is moving out`); }
      u.cond = clamp(u.cond - .02, 5, 100);
    });
    bizEvents(S);
  }
  const oldTick = L.tick;
  L.tick = function (S) { const r = oldTick(S); if (S.over || !S.building) return r; bizDay(S); return r; };

  // month end: fixed rent plus a share of sales, paid before the bank takes its cut
  const oldEnd = L.endMonth;
  L.endMonth = function (S) {
    let tot = 0; const lines = [];
    L.bizList(S).forEach(i => { const u = S.building.units[i]; const b = u.biz; if (!b.owner) return; const frac = Math.min(1, (S.day - b.since) / 30); const sales = L.bizSales(S, i); let amt = Math.round(L.bizIncome(S, i) * frac); if (b.h < 20) amt = Math.round(amt * .6); if (L.leaseRent) amt = L.leaseRent(S, i, amt); b.sales = Math.round(sales * frac); b.paid = amt; tot += amt; lines.push(b); });
    const own = L.ownMonth ? L.ownMonth(S) : null;
    S.cash += tot; S.stats.bizRent = (S.stats.bizRent || 0) + tot;
    const sum = oldEnd.apply(this, arguments);
    if (sum && own) { own.rows.forEach((r, k) => sum.rows.splice(1 + k, 0, r)); sum.income += own.income; sum.profit += own.profit; }
    if (sum && (tot || own)) {
      if (tot) { sum.rows.splice(1, 0, ['Business rent', tot]); sum.income += tot; sum.profit += tot; } if (sum.profit > S.stats.profitBest) S.stats.profitBest = sum.profit;
      const m = (S.inbox || []).find(x => x.subject && x.subject.startsWith('Statement for') && x.d === S.day); if (m) m.body = sum.rows.map(r => r[0] + ': ' + L.fmt(S, r[1])).join('\n') + `\nProfit: ${L.fmt(S, sum.profit)}\nCash: ${L.fmt(S, sum.cash)}`;
    }
    return sum;
  };

  // ---------- effects on tenants ----------
  // each business type has perks and nuisances; the apartments right above feel it most
  L.bizMood = function (S, ui, p, only) {
    let x = 0; const g = L.geom(S); const me = g.cells[ui]; if (!me) return 0;
    L.bizList(S).forEach(i => {
      if (only != null && i !== only) return; const u = S.building.units[i]; const b = u.biz; if (!L.bizRun(b)) return; const c = g.cells[i];
      const above = me.f === 1 && Math.min(c.x + c.w, me.x + me.w) - Math.max(c.x, me.x) >= 16;
      const q = b.up || {};
      const tr = L.bizDef(b).traits; const kids = L.kidsOf && L.kidsOf(S.building.units[ui]).length; const snd = q.soundproof ? .5 : 1;
      tr.forEach(k => {
        if (k === 'loud') { if (has(p, 'party') || has(p, 'night_owl') || has(p, 'loud_music')) x += 2; else if (has(p, 'quiet') || has(p, 'early_bird') || has(p, 'night_shift') || has(p, 'homebody') || kids) x -= Math.round((above ? 5 : 2) * snd); else if (above) x -= Math.round(snd); }
        else if (k === 'smell') { if (has(p, 'good_cook')) x += 1; if (above) x -= has(p, 'neat') || has(p, 'allergic') ? 3 : 1; }
        else if (k === 'aroma') { x += 1 + (above ? 1 : 0) + (has(p, 'good_cook') ? 1 : 0) + (q.oven ? 1 : 0); }
        else if (k === 'early') { if (above && (has(p, 'night_shift') || has(p, 'night_owl')) && !q.bay) x -= 3; }
        else if (k === 'late') { if (has(p, 'night_owl')) x += 1; if (above && (has(p, 'early_bird') || kids)) x -= Math.round(3 * snd); }
        else if (k === 'crowds') { if (has(p, 'social') || has(p, 'gossip')) x += 2; if (above && has(p, 'quiet')) x -= 2; }
        else if (k === 'handy') { x += 2 + (p.age >= 65 ? 2 : 0); }
        else if (k === 'kids') { if (kids) x += 3; }
        else if (k === 'pets') { if (has(p, 'dog') || has(p, 'cat')) x += 3; if (has(p, 'allergic')) x -= above ? 4 : 2; }
        else if (k === 'green') { x += has(p, 'green') ? 3 : 1; }
        else if (k === 'young') { if (p.age < 35) x += 2; }
        else if (k === 'quiet') { if (has(p, 'quiet') || has(p, 'homebody')) x += 2; }
      });
    });
    return clamp(x, -10, 8);
  };
  const oldParts = L.happyParts;
  L.happyParts = function (S, ui) { const pr = oldParts(S, ui); if (!pr) return pr; const p = L._hp || L.tenantOf(S, S.building.units[ui]); if (p && S.building.units.some(u => L.bizRun(u.biz))) { const v = L.bizMood(S, ui, p); if (v) { pr.extra = (pr.extra || 0) + v; pr.biz = v; } } return pr; };

  // ---------- guards: a business space is not an empty apartment ----------
  const oldEmpty = L.emptyUnits;
  if (oldEmpty) L.emptyUnits = S => oldEmpty(S).filter(i => !S.building.units[i].biz && !S.building.units[i].bizConv);
  const oldPost = L.postNotice;
  L.postNotice = function (S, ui) { const u = S.building.units[ui]; if (u.biz || u.bizConv) return; return oldPost.apply(this, arguments); };
  // business owners take part in events and previews like people, but they are not tenants
  const oldStale = L.eventStale;
  L.eventStale = function (S, e) { const d = e.data || {}; if (d.bu != null) { const u = S.building.units[d.bu]; if (!u || !u.biz || (d.o && u.biz.owner !== d.o)) return true; } return oldStale(S, e); };

  // ---------- events ----------
  const owner = (S, d) => L.person(S, d.o);
  const ts = S => L.tenantsList(S);
  const cdOk = (S, k, days) => { S.bizCd = S.bizCd || {}; if ((S.bizCd[k] || 0) > S.day) return false; return true; };
  const setCd = (S, k, days) => { (S.bizCd = S.bizCd || {})[k] = S.day + days; };
  const minders = (S, i) => ts(S).filter(q => L.BIZ.bar.dislikes.some(t => has(q, t)));
  const startUp = (S, i, k) => { const b = S.building.units[i].biz; (b.up = b.up || {})[k] = 1; };
  const DEFS = {
    biz_truck: { cd: 120, when: (S, b) => b.t !== 'studio' && !(b.up || {}).bay, t: 'A truck at the door', x: (S, b, p) => `${L.bizName(b)}'s delivery truck parks in front of the entrance every morning. Tenants have to squeeze past the crates.`,
      c: (S, d, p) => [C(`Ask ${p.first} to deliver earlier`, [[p, -2]].concat(ts(S).map(q => [q, 1])), () => 'The truck now comes before seven.'),
        C('Mark a loading zone', [[p, 3]].concat(ts(S).map(q => [q, 1])), () => { startUp(S, d.bu, 'bay'); return 'A painted loading zone. No more crates in the doorway.'; }, { cost: 600 }),
        C('It\'s fine', ts(S).map(q => [q, has(q, 'complainer') || has(q, 'neat') ? -3 : -1]), () => 'The tenants keep squeezing past.')] },
    biz_queue: { cd: 90, when: (S, b) => (b.t === 'cafe' || b.t === 'shop') && b.h > 60, t: 'A queue outside', x: (S, b, p) => `${L.bizName(b)} is so popular there's a queue on the pavement every morning.`,
      c: (S, d, p) => { const b = S.building.units[d.bu].biz; return [C('Put out benches', [[p, 3]].concat(ts(S).map(q => [q, 1])), () => { b.h = clamp(b.h + 5, 0, 100); return 'People chat on the benches while they wait.'; }, { cost: 150 }),
        C('Let them queue', [[p, 1]].concat(ts(S).filter(q => has(q, 'quiet') || has(q, 'homebody')).map(q => [q, -2])), () => { b.h = clamp(b.h + 3, 0, 100); return 'Good for business, a little crowded for the neighbours.'; }),
        C(`Ask ${p.first} to sort it out`, [[p, -2]], () => 'They hand out numbered tickets.')]; } },
    biz_tasting: { cd: 150, when: (S, b) => b.t === 'cafe' || b.t === 'bar', t: 'A tasting night', x: (S, b, p) => `${p.first} is holding a tasting night at ${L.bizName(b)} and invites the whole building.`,
      c: (S, d, p) => { const b = S.building.units[d.bu].biz; return [C('Go and bring the tenants', [[p, 5]].concat(ts(S).map(q => [q, has(q, 'social') || has(q, 'good_cook') ? 3 : 1])), () => { b.h = clamp(b.h + 5, 0, 100); ts(S).forEach((a, k) => ts(S).slice(k + 1).forEach(c => L.addRel && L.addRel(S, a, c, 1))); return 'A full house and good food. Neighbours got to know each other.'; }),
        C('Ask them to end by ten', [[p, -2]].concat(ts(S).filter(q => has(q, 'quiet') || has(q, 'early_bird')).map(q => [q, 2])), () => 'A short and civilised evening.'),
        C('Wish them luck', [[p, 1]], () => 'You hear it went well.')]; } },
    biz_noise: { cd: 60, when: (S, b) => L.bizHasTr(b, 'loud') && minders(S).length && !(b.up || {}).soundproof, t: 'Noise from the bar', data: (S, b) => { const q = pick(minders(S)); return q ? { q: q.id } : null; }, x: (S, b, p, d) => `${L.person(S, d.q).first} complains that the music from ${L.bizName(b)} keeps them up at night.`,
      c: (S, d, p) => { const q = L.person(S, d.q); const b = S.building.units[d.bu].biz; return [C(`Ask ${p.first} to close at 23`, [[q, 5], [p, -4]], () => { b.early = S.day + 90; return 'Quieter nights. Fewer customers.'; }),
        C('Pay half the soundproofing', [[q, 4], [p, 5]], () => { startUp(S, d.bu, 'soundproof'); return 'Thick panels and a heavy door. Much better.'; }, { cost: 3000 }),
        C('It\'s city life', [[q, -6], [p, 2]], () => `${q.first} buys earplugs, grumbling.`, { risk: true })].filter(Boolean); } },
    biz_smell: { cd: 120, when: (S, b) => b.v === 'bakery', t: 'Fresh bread', x: (S, b, p) => `The smell of fresh bread from ${L.bizName(b)} fills the stairwell every morning. ${p.first} offers a deal on morning buns for the tenants.`,
      c: (S, d, p) => [C('Treat the whole building', [[p, 4]].concat(ts(S).map(q => [q, 2])), () => 'Warm buns at every door.', { cost: 40 }), C('Nice, but no thanks', [[p, -1]], () => 'The smell is free, at least.')] },
    // owner stories
    bizs_contest: { cd: 300, when: (S, b) => b.t === 'cafe', t: 'A big competition', x: (S, b, p) => `${p.first} has entered ${L.bizName(b)} in the city's best-${b.v === 'bakery' ? 'bakery' : 'café'} competition and asks if you'll help with the entry fee.`,
      c: (S, d, p) => [C('Pay the fee', [[p, 6]], () => { K.next(S, 20, 'bizs_contest_res', { o: p.id, bu: d.bu, win: R() < .55 ? 1 : 0 }); return 'They practise every evening.'; }, { cost: 250, risk: true }), C('Cheer them on', [[p, 2]], () => { K.next(S, 20, 'bizs_contest_res', { o: p.id, bu: d.bu, win: R() < .35 ? 1 : 0 }); return 'They enter with their own savings.'; }), C('Not this year', [[p, -3]], () => 'They skip the competition.')] },
    bizs_contest_res: { t: 'The results', x: (S, b, p, d) => d.win ? `${L.bizName(b)} won! There's a photo of ${p.first} with the trophy in the local paper.` : `${L.bizName(b)} came fourth. ${p.first} is disappointed but already planning next year.`,
      c: (S, d, p) => { const b = S.building.units[d.bu].biz; return d.win ? [C('Congratulate them', [[p, 5]].concat(ts(S).map(q => [q, 1])), () => { b.buzz = S.day + 90; b.h = clamp(b.h + 12, 0, 100); S.rep = clamp(Math.round((S.rep + .1) * 10) / 10, 1, 5); return 'Customers come from all over the city.'; })] : [C('Next year!', [[p, 3]], () => 'They frame the certificate anyway.')]; } },
    bizs_band: { cd: 200, when: (S, b) => b.t === 'bar', t: 'Live music', x: (S, b, p) => `${p.first} wants to put on a live band at ${L.bizName(b)} every Friday.`,
      c: (S, d, p) => { const b = S.building.units[d.bu].biz; const lk = ts(S).filter(q => L.BIZ.bar.likes.some(t => has(q, t))); return [C('Rock on', [[p, 5]].concat(lk.map(q => [q, 3])).concat(minders(S).map(q => [q, -4])), () => { b.buzz = S.day + 60; return 'Friday nights are packed.'; }, { risk: true }),
        C('Acoustic only', [[p, 1]], () => { b.h = clamp(b.h + 3, 0, 100); return 'Guitars and quiet songs.'; }), C('No bands', [[p, -4]], () => `${p.first} sighs.`)]; } },
    bizs_rival: { cd: 300, when: (S, b) => b.t === 'shop', t: 'A chain store', x: (S, b, p) => `A big chain store has opened down the street and ${L.bizName(b)} is losing customers.`,
      c: (S, d, p) => { const b = S.building.units[d.bu].biz; return [C('Pay for a loyalty card', [[p, 5]], () => { b.h = clamp(b.h + 10, 0, 100); return 'Regulars collect stamps and stay loyal.'; }, { cost: 500 }), C('Cut their rent for 3 months', [[p, 6]], () => { b.help = { k: 'cut', until: S.day + 90 }; return 'Rent 30% lower for three months.'; }), C('They\'ll manage', [[p, -2]], () => { b.patch = { until: S.day + 45, amt: 15 }; return 'A tough few weeks ahead.'; }, { risk: true })]; } },
    bizs_grow: { cd: 360, when: (S, b) => b.h > 75 && S.day - b.since > 120, t: 'Business is booming', x: (S, b, p) => `${L.bizName(b)} is doing great. ${p.first} offers to pay 10% more rent to stay for the long run.`,
      c: (S, d, p) => { const b = S.building.units[d.bu].biz; return [C('Deal', [[p, 3]], () => { b.rent = Math.round(b.rent * 1.1 / 10) * 10; return `Fixed rent is now ${L.fmt(S, b.rent)}.`; }), C('Keep it as it is', [[p, 5]], () => `${p.first} is grateful.`)]; } },
    bizs_anniv: { cd: 360, when: (S, b) => S.day - b.since >= 360, t: 'One year open', x: (S, b, p) => `${L.bizName(b)} has been open a year! ${p.first} wants to celebrate with the building.`,
      c: (S, d, p) => { const b = S.building.units[d.bu].biz; return [C('Throw a party', [[p, 6]].concat(ts(S).map(q => [q, 1])), () => { b.h = clamp(b.h + 5, 0, 100); return 'Balloons on the door and cake for everyone.'; }, { cost: 100 }), C('Send flowers', [[p, 3]], () => 'A big bouquet on the counter.', { cost: 30 })]; } },
    // tenants and businesses
    bizt_job: { cd: 180, when: (S, b) => b.t !== 'studio' && ts(S).some(q => ['unemployed', 'student'].includes(q.job)), t: 'Looking for work', data: (S, b) => { const q = pick(ts(S).filter(x => ['unemployed', 'student'].includes(x.job))); return q ? { q: q.id } : null; }, x: (S, b, p, d) => `${L.person(S, d.q).first} asks if you could put in a good word with ${p.first} at ${L.bizName(b)}. They need a job.`,
      c: (S, d, p) => { const q = L.person(S, d.q); return [C('Put in a word', [[q, 5], [p, 1]], () => { if (q.job === 'unemployed') { q.job = 'cafe'; q.wage = L.JOBS.cafe.wage[0]; } q.hist.push({ d: S.day, t: `Works at ${L.bizName(S.building.units[d.bu].biz)}` }); L.addRel && L.addRel(S, q, p, 4); return `${q.first} starts on Monday.`; }), C('Stay out of it', [[q, -2]], () => `${q.first} keeps looking.`)]; } },
    bizt_rowdy: { cd: 150, when: (S, b) => b.t === 'bar' && ts(S).some(q => has(q, 'party')), t: 'Banned from the bar', data: (S, b) => { const q = pick(ts(S).filter(x => has(x, 'party'))); return q ? { q: q.id } : null; }, x: (S, b, p, d) => `${p.first} has banned ${L.person(S, d.q).first} from ${L.bizName(b)} after a loud night. ${L.person(S, d.q).first} wants you to step in.`,
      c: (S, d, p) => { const q = L.person(S, d.q); return [C(`Back ${p.first}`, [[p, 4], [q, -5]], () => `${q.first} drinks elsewhere now.`), C('Ask for a second chance', [[p, -2], [q, 4]], () => `${p.first} lets ${q.first} back in, on probation.`), C('Not my business', [[q, -2]], () => 'They sort it out themselves.')]; } },
    bizt_regular: { cd: 150, when: (S, b) => (b.t === 'cafe' || b.t === 'shop') && ts(S).length, t: 'A regular', data: (S, b) => { const q = pick(ts(S)); return q ? { q: q.id } : null; }, x: (S, b, p, d) => `${L.person(S, d.q).first} pops into ${L.bizName(b)} every day. ${p.first} and ${L.person(S, d.q).first} have become good friends.`,
      c: (S, d, p) => { const q = L.person(S, d.q); return [C('How lovely', [[p, 3], [q, 3]], () => { L.addRel && L.addRel(S, q, p, 6); return 'The building feels more like a neighbourhood.'; })]; } },
    bizt_deal: { cd: 360, when: (S, b) => ts(S).length >= 2, t: 'A neighbour deal', x: (S, b, p) => `${p.first} offers 10% off at ${L.bizName(b)} for everyone in the building, if you put up a notice.`,
      c: (S, d, p) => { const b = S.building.units[d.bu].biz; return [C('Put up the notice', [[p, 2]].concat(ts(S).map(q => [q, 2])), () => { b.h = clamp(b.h + 3, 0, 100); return 'Tenants love a discount.'; }), C('No notices in my stairwell', [[p, -2]], () => 'The offer stays a secret.')]; } }
  };
  // story text uses the business and the owner
  Object.keys(DEFS).forEach(k => { L.EV_EXTRA[k] = (S, d) => { const u = S.building.units[d.bu]; const p = owner(S, d); if (!u || !u.biz || !p) return null; return DEFS[k].c(S, d, p); }; });
  // follow-up chapters reuse the story queue's day check, but are raised here because the story module only knows tenants
  K.next = ((old) => (S, days, k, data) => DEFS[k] ? (S.bizQ = S.bizQ || []).push({ day: S.day + days, k, data }) : old(S, days, k, data))(K.next);
  function raise(S, k, i, extra) { const u = S.building.units[i]; const b = u.biz; const p = L.bizOwner(S, u); const def = DEFS[k]; if (!p) return; const data = Object.assign({ o: p.id, bu: i }, extra || {}); L._ev(S, k, def.t, def.x(S, b, p, data), ['a', 'b', 'c'], data); }
  function bizEvents(S) {
    if (S.bizQ && S.bizQ.length) S.bizQ = S.bizQ.filter(x => { if (x.day > S.day) return true; const u = S.building.units[x.data.bu]; if (u && u.biz && u.biz.owner === x.data.o) raise(S, x.k, x.data.bu, x.data); return false; });
    if (S.events.length || (S.lastBizEv || 0) > S.day - 18) return;
    const open = L.bizList(S).filter(i => L.bizRun(S.building.units[i].biz) && S.day - S.building.units[i].biz.since > 5); if (!open.length || R() > .025 * open.length) return;
    const i = pick(open); const b = S.building.units[i].biz;
    if (b.mine) { if (L.ownEvent) L.ownEvent(S, i); return; }
    const opts = Object.keys(DEFS).filter(k => DEFS[k].when && cdOk(S, k + i) && (() => { try { return DEFS[k].when(S, b); } catch (e) { return false; } })()); if (!opts.length) return;
    const k = pick(opts); const extra = DEFS[k].data ? DEFS[k].data(S, b) : {}; if (!extra) return;
    setCd(S, k + i, DEFS[k].cd || 150); S.lastBizEv = S.day; raise(S, k, i, extra);
  }
  L.bizDefs = DEFS;

  // the owner asks for help
  L.EV_EXTRA.bizhelp = (S, d) => {
    const u = S.building.units[d.bu]; const p = owner(S, d); if (!u || !u.biz || !p) return null; const b = u.biz; const mk = Math.round(base(S, u) * .8 / 50) * 50;
    return [C('Cut their rent for 3 months', [[p, 6]], () => { b.help = { k: 'cut', until: S.day + 90 }; return `Fixed rent is 30% lower until ${L.dateStr(S.day + 90)}. ${p.first} can breathe again.`; }),
      C('Pay for marketing', [[p, 4]], () => { b.h = clamp(b.h + 18, 0, 100); b.mk = S.day + 30; return 'Flyers, a new website and an opening-week special. Customers come back.'; }, { cost: mk }),
      C('Let them close', [[p, -6]], () => { L.bizClose(S, d.bu, 'quiet'); L.mail(S, { cat: 'building', from: p.first + ' ' + p.last, ref: p.id, subject: `${L.bizName(b)} has closed`, body: `It was a good try. ${L.bizName(b)} has closed and the space in unit ${d.bu + 1} is empty.` }); return `${L.bizName(b)} closes for good. The space is empty.`; })];
  };

  // owners can't be reminded about rent or offered the tenant discount
  L.ownerActions = ['chat', 'gift'];
})();
