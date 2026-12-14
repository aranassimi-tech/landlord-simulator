// Landlord Simulator — V4: families and kids, tenant dreams, the yearly building meeting, city inspections
(function () {
  const L = LL; const R = Math.random; const K = L.storyKit; const { C, all, has, job, pick } = K;
  const ts = S => L.tenantsList(S);
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const st = S => S.stats || (S.stats = {});
  const xp = (S, n, why) => { if (L.xp) L.xp(S, n, why); };
  const unitOf = (S, p) => p && p.unit >= 0 ? S.building.units[p.unit] : null;
  const occ = (S, u) => L.occupants ? L.occupants(S, u) : [L.tenantOf(S, u)].filter(Boolean);

  // =====================================================================
  // FAMILIES AND KIDS
  // =====================================================================
  const KYEAR = 120; // kids age one year every 120 days, so you see them grow up
  L.KYEAR = KYEAR;
  const KIDNAMES = { usa: ['Mia', 'Leo', 'Ava', 'Noah', 'Lily', 'Ezra', 'Zoe', 'Max', 'Ruby', 'Finn', 'Ivy', 'Owen', 'Nora', 'Theo'], sweden: ['Elsa', 'Liam', 'Alma', 'Hugo', 'Ella', 'Nils', 'Saga', 'Otto', 'Freja', 'Ivar', 'Moa', 'Viggo', 'Stella', 'Melker'] };
  L.kidAge = (S, k) => Math.max(0, Math.floor((S.day - k.b) / KYEAR));
  L.kidStage = (S, k) => { const a = L.kidAge(S, k); return a < 2 ? 'baby' : a < 12 ? 'kid' : 'teen'; };
  L.kidsOf = u => (u && u.kids) || [];
  L.newKid = (S, born) => ({ id: 'k' + S.day + Math.floor(R() * 1e5), n: pick(KIDNAMES[S.country] || KIDNAMES.usa), b: born, av: L.randomAvatar(9) });
  const CAP = { room: 1, s: 2, b1: 3, b2: 4, b3: 5, b4: 6, loft: 3 };
  L.homeCap = u => CAP[u.size] || 2;
  L.householdSize = (S, u) => occ(S, u).length + L.kidsOf(u).length;
  L.crowded = (S, u) => L.householdSize(S, u) > L.homeCap(u);
  L.kidLabel = (S, k) => `${k.n} (${L.kidAge(S, k) < 1 ? 'baby' : L.kidAge(S, k)})`;

  // some applicants are families
  const oldMP = L.makePerson;
  L.makePerson = function (country, opts) { const p = oldMP.apply(this, arguments); if (!(opts && opts.custom) && p.age >= 27 && p.age <= 48 && R() < .18) p.kidsPending = Array.from({ length: R() < .6 ? 1 : 2 }, () => ri(0, Math.min(15, p.age - 20))); return p; };
  const oldMag = L.magnet;
  L.magnet = function (S, p, u) { let m = oldMag ? oldMag(S, p, u) : 1; if (p.kidsPending && u && (u.size === 'room' || u.size === 's')) m *= .08; if (p.kidsPending && u && (u.size === 'b2' || u.size === 'b3' || u.size === 'b4')) m *= 1.6; return m; };
  const oldLetter = L.letter;
  L.letter = function (a) { let t = oldLetter.apply(this, arguments); if (a && a.kidsPending && typeof t === 'string') t += ` We're a family — ${a.kidsPending.length === 1 ? 'one kid' : 'two kids'} (${a.kidsPending.map(y => y < 1 ? 'a baby' : y + ' years').join(' and ')}).`; return t; };
  const oldAccept = L.acceptApplicant;
  L.acceptApplicant = function (S, ui, pid) { const r = oldAccept.apply(this, arguments); const p = L.person(S, pid); const u = S.building.units[ui];
    if (p && p.kidsPending && u && u.tenant === p.id) { u.kids = (u.kids || []).concat(p.kidsPending.map(y => L.newKid(S, S.day - y * KYEAR - ri(0, KYEAR - 1)))); delete p.kidsPending; }
    if (p) L.giveDream(S, p); return r; };
  // kids move with their family, and leave when the family leaves
  const oldMT = L.moveTenant;
  L.moveTenant = function (S, p, to) { const from = p.unit; const kids = (S.building.units[from] || {}).kids; const r = oldMT.apply(this, arguments); if (kids && kids.length && S.building.units[from].tenant !== p.id) { S.building.units[to].kids = kids; S.building.units[from].kids = []; } return r; };
  // a single parent moving in with a partner brings the kids along
  const oldMIW = L.moveInWith;
  if (oldMIW) L.moveInWith = function (S, mover, ui) { const fu = S.building.units[mover.unit]; const r = oldMIW.apply(this, arguments);
    if (fu && !fu.tenant) { const to = S.building.units[ui]; if (fu.kids && fu.kids.length) to.kids = (to.kids || []).concat(fu.kids); if (fu.babyDue && !to.babyDue) to.babyDue = fu.babyDue; fu.kids = []; fu.babyDue = null; } return r; };
  const oldMO = L.moveOut;
  L.moveOut = function (S, ui) { const r = oldMO.apply(this, arguments); const u = S.building.units[ui]; if (u && !u.tenant) u.kids = []; return r; };

  // babies: couples living together may start a family
  function familyMonth(S) {
    S.building.units.forEach((u, i) => {
      const head = L.tenantOf(S, u); if (!head) return; const co = L.coOf ? L.coOf(S, u) : [];
      const partner = co.find(q => L.relStatus(S, head, q) === 'dating');
      if (partner && !u.babyDue && L.kidsOf(u).length < 3 && head.age >= 22 && head.age <= 44 && partner.age >= 22 && partner.age <= 44 && R() < .035 && !S.events.some(e => e.kind === 'baby_news'))
        L._ev(S, 'baby_news', 'Big news!', `${head.first} and ${partner.first} are expecting a baby!`, ['a', 'b', 'c'], { p: head.id, b: partner.id });
      // growing families need room
      if (L.crowded(S, u) && (!u.crowdAsk || S.day > u.crowdAsk) && R() < .5 && !S.events.some(e => e.kind === 'needspace')) { u.crowdAsk = S.day + 120; L._ev(S, 'needspace', 'We need more space', `${head.first}'s home is getting cramped: ${L.householdSize(S, u)} people in a ${L.SIZES[u.size].name.toLowerCase()}.`, ['a', 'b', 'c'], { p: head.id }); }
      // teens grow up and move out
      (u.kids || []).slice().forEach(k => { if (L.kidAge(S, k) >= 18) { u.kids = u.kids.filter(x => x !== k); L.note(S, `${k.n}, ${head.first}'s kid, is all grown up and moved out to study.`, 'good'); (S.toasts = S.toasts || []).push(`${k.n} moved out to study`); } });
    });
  }
  function familyDay(S) {
    S.building.units.forEach(u => { if (!u.tenant && ((u.kids && u.kids.length) || u.babyDue)) { u.kids = []; u.babyDue = null; } });
    S.building.units.forEach(u => { if (u.babyDue && S.day >= u.babyDue) { const head = L.tenantOf(S, u); u.babyDue = null; if (!head) return; const k = L.newKid(S, S.day); u.kids = (u.kids || []).concat(k); st(S).babies = (st(S).babies || 0) + 1;
      L._ev(S, 'baby_born', 'A new neighbour!', `${head.first}'s baby ${k.n} was born today.`, ['a', 'b', 'c'], { p: head.id, k: k.id }); } });
  }
  const EX = L.EV_EXTRA;
  EX.baby_news = (S, d) => { const p = L.person(S, d.p), b = L.person(S, d.b); if (!p || !b) return null; const u = unitOf(S, p);
    return [C('Congratulations — send flowers', [[p, 4], [b, 4]], () => { u.babyDue = S.day + 150; return 'They are over the moon.'; }, { cost: 40 }),
      C('Congratulate them', [[p, 2], [b, 2]], () => { u.babyDue = S.day + 150; return 'Due in about five months.'; }),
      C('Remind them about the lease size', [[p, -3], [b, -3]], () => { u.babyDue = S.day + 150; return 'They look a bit hurt.'; })]; };
  EX.baby_born = (S, d) => { const p = L.person(S, d.p); if (!p) return null; const u = unitOf(S, p); const nb = L.neighbours(S, p.unit).map(n => L.tenantOf(S, S.building.units[n])).filter(Boolean);
    return [C('Bring a baby gift', [[p, 5]].concat(nb.map(q => [q, has(q, 'social') ? 2 : 0])), () => 'A tiny knitted hat. The parents are touched.', { cost: 35 }),
      C('Send a card', [[p, 2]], () => 'They pin it on the fridge.'),
      C('Ask the neighbours to sign a card', all(S, q => q === p ? 4 : has(q, 'social') ? 2 : 0), () => { ts(S).forEach(q => { if (q !== p) L.addRel(S, p, q, 2); }); return 'Everyone signs. The building feels a little warmer.'; })]; };
  EX.needspace = (S, d) => { const p = L.person(S, d.p); if (!p) return null; const u = unitOf(S, p); const need = L.householdSize(S, u);
    const free = L.emptyUnits(S).filter(i => L.homeCap(S.building.units[i]) >= need && i !== p.unit).sort((a, b) => L.homeCap(S.building.units[a]) - L.homeCap(S.building.units[b]));
    const list = [];
    if (free.length) { const to = free[0]; const T = S.building.units[to]; list.push(C(`Offer them apartment ${to + 1} (${L.SIZES[T.size].name.toLowerCase()})`, [[p, 8]], () => { L.moveTenant(S, p, to); u.crowdAsk = null; S.building.units[to].crowdAsk = null; return `${p.first}'s family moves into apartment ${to + 1}. More room for everyone.`; }, { cost: 150 })); }
    list.push(C('Sorry, nothing bigger right now', [[p, -4]], () => { if (R() < .4) { p.leaving = { day: S.day + 60, reason: 'needed a bigger home' }; return `${p.first} gives notice — they found a bigger place elsewhere.`; } return 'They will squeeze in for now.'; }, { risk: true }));
    list.push(C('Give a 10% discount while they look', [[p, 3]], () => { p.discount = { pct: 10, until: S.day + 90 }; return 'A little breathing room for three months.'; }, { cost: Math.round((u.tenantRent || 0) * .3) }));
    return list; };

  // kids affect their neighbours (and their own home if it's too small)
  const oldHP = L.happyParts;
  L.happyParts = function (S, ui) {
    const pr = oldHP(S, ui); if (!pr) return pr; const p = L._hp || L.tenantOf(S, S.building.units[ui]); if (!p) return pr; const u = S.building.units[ui];
    let x = 0; if (L.crowded(S, u)) x -= 4;
    L.neighbours(S, ui).forEach(n => { const k = L.kidsOf(S.building.units[n]); if (!k.length) return; const babies = k.filter(c => L.kidStage(S, c) === 'baby').length, kids = k.length - babies;
      if (babies && (has(p, 'quiet') || has(p, 'early_bird') || has(p, 'night_shift'))) x -= 3; if (kids && (has(p, 'social') || has(p, 'easygoing'))) x += 1; if (kids && (has(p, 'quiet') || has(p, 'complainer'))) x -= 1; });
    if (L.kidsOf(u).length && (S.building.out || {}).playground) x += 2;
    if (p.mem.dreamDone) x += 5;
    if (x) pr.extra = (pr.extra || 0) + x; return pr;
  };

  // kid events
  const kidOf = (S, p, stage) => { const u = unitOf(S, p); return u ? L.kidsOf(u).find(k => L.kidStage(S, k) === stage) : null; };
  const kidName = (S, d) => { const p = L.person(S, d.p); const u = unitOf(S, p); const k = u && L.kidsOf(u).find(x => x.id === d.k); return k ? k.n : 'the kid'; };
  const kd = stage => (S, p) => { const k = kidOf(S, p, stage); return k ? { p: p.id, k: k.id } : null; };
  L.addStories({
    baby_cry: { cd: 140, when: (S, p) => !!kidOf(S, p, 'baby') && L.neighbours(S, p.unit).some(n => S.building.units[n].tenant), data: kd('baby'), t: 'Crying at night', x: (S, p, d) => `Baby ${kidName(S, d)} has been crying every night. ${p.first} looks exhausted — and the neighbours have noticed.`,
      c: (S, d, p) => { const nb = L.neighbours(S, p.unit).map(n => L.tenantOf(S, S.building.units[n])).filter(Boolean); return [
        C('Give the neighbours earplugs', nb.map(q => [q, 2]).concat([[p, 1]]), () => 'Small foam miracles.', { cost: 20 }),
        C(`Bring ${p.first} a coffee and some sympathy`, [[p, 4]].concat(nb.map(q => [q, -1])), () => `${p.first} nearly cries too. Happy tears.`, { cost: 5 }),
        C('Ask the parents to keep it down', [[p, -5]].concat(nb.map(q => [q, 1])), () => 'As if they could.')]; } },
    school_concert: { cd: 260, when: (S, p) => !!kidOf(S, p, 'kid'), data: kd('kid'), t: 'School concert', x: (S, p, d) => `${kidName(S, d)} has a solo in the school concert and asks if you'll come.`,
      c: (S, d, p) => [C('Go and cheer', [[p, 5]], () => { xp(S, 20, 'concert'); return `${kidName(S, d)} waves at you from the stage.`; }), C('Send flowers', [[p, 2]], () => 'They arrive just in time.', { cost: 30 }), C('Too busy', [[p, -2]], () => 'Maybe next time.')] },
    football: { cd: 220, when: (S, p) => !!kidOf(S, p, 'kid'), data: kd('kid'), t: 'Crash!', x: (S, p, d) => `A football just went through the stairwell window. ${kidName(S, d)} is standing outside looking very sorry.`,
      c: (S, d, p) => [C('Fix it, no fuss', [[p, 4]], () => `${kidName(S, d)} promises to play further from the windows.`, { cost: 140 }),
        C('Ask the parents to pay', [[p, -3]], () => `${p.first} pays up, a little embarrassed.`),
        (S.building.out || {}).playground ? C('Point them to the playground', [[p, 2]], () => 'The goal on the playground gets a lot more use.', { cost: 140 }) : C('Put up a "no ball games" sign', all(S, q => has(q, 'quiet') ? 2 : q === p ? -2 : 0), () => 'The yard gets very quiet.', { cost: 140 })] },
    kid_party: { cd: 300, when: (S, p) => !!kidOf(S, p, 'kid'), data: kd('kid'), t: 'Birthday party', x: (S, p, d) => `${kidName(S, d)} turns ${L.kidAge(S, unitOf(S, p).kids.find(x => x.id === d.k)) + 1}! ${p.first} asks if they can have a party in the yard.`,
      c: (S, d, p) => [C('Of course — and here is a present', all(S, q => q === p ? 5 : has(q, 'quiet') ? -2 : has(q, 'social') ? 1 : 0), () => 'Balloons, cake and a bouncy castle. Pure chaos, pure joy.', { cost: 25 }),
        C('Sure, until 6 pm', all(S, q => q === p ? 3 : 0), () => 'A lovely afternoon.'), C('Not in the yard', [[p, -3]], () => 'They rent a play centre instead.')] },
    teen_music: { cd: 220, when: (S, p) => !!kidOf(S, p, 'teen') && !S.building.units[p.unit].sound, data: kd('teen'), t: 'The drummer', x: (S, p, d) => `${kidName(S, d)} got a drum kit. The whole building can hear the practice.`,
      c: (S, d, p) => { const nb = L.neighbours(S, p.unit).map(n => L.tenantOf(S, S.building.units[n])).filter(Boolean); return [
        C('Buy a sound-damping mat', [[p, 3]].concat(nb.map(q => [q, 2])), () => { S.building.units[p.unit].sound = 1; return 'Thud instead of BANG. Everyone can live with that.'; }, { cost: 180 }),
        C('Practice only 4–6 pm', [[p, 1]].concat(nb.map(q => [q, 1])), () => 'A truce is signed.'),
        C('Ignore it', nb.map(q => [q, -3]), () => 'The neighbours learn every beat of the song.')]; } },
    teen_job: { cd: 360, when: (S, p) => !!kidOf(S, p, 'teen'), data: kd('teen'), t: 'A summer job', x: (S, p, d) => `${kidName(S, d)} asks if they can earn some money helping around the building this summer.`,
      c: (S, d, p) => [C('Hire them', [[p, 4]], () => { S.building.units.forEach(u => { u.cond = Math.min(100, u.cond + 2); }); return 'Painted railings and a swept yard. Every apartment +2% condition.'; }, { cost: 150 }),
        C('Give them one small job', [[p, 2]], () => 'They clean the bike room. Proudly.', { cost: 40 }), C('Not this year', [[p, -1]], () => 'They get a job at the café instead.')] }
  });

  // =====================================================================
  // DREAMS — every adult has a life goal that unfolds in a few steps
  // =====================================================================
  const D = (name, icon, fits, steps, done) => ({ name, icon, fits, steps, done });
  // each step: [title, text(p), [big help, cost], [small help, cost], [stay out]]
  L.DREAMS = {
    promotion: D('Get a promotion', 'chart', p => !['student', 'retiree', 'unemployed'].includes(p.job) && p.age < 60, [
      ['The big interview', p => `${p.first} has an interview for a promotion next week and is very nervous.`, ['Let them practise on you', 0], ['Wish them luck', 0], ['Stay out of it', 0]],
      ['Long evenings', p => `${p.first} is working late every night to prove themself.`, ['Ask the neighbours for a quiet week', 0], ['Bring a coffee now and then', 15], ['Not my business', 0]],
      ['The decision', p => `${p.first} finds out about the promotion this week. Fingers crossed.`, ['Plan a little surprise for the news', 30], ['Ask how it went', 0], ['Forget about it', 0]]
    ], p => `${p.first} got the promotion! They are staying for years.`),
    band: D('Start a band', 'music', p => has(p, 'loud_music') || p.job === 'dj' || (has(p, 'social') && p.age < 35), [
      ['Looking for bandmates', p => `${p.first} wants to start a band and put up a notice in the stairwell.`, ['Let them practise in the storage room', 0], ['Share the notice', 0], ['Take the notice down', 0]],
      ['Rehearsals', p => `The band rehearses at ${p.first}'s place twice a week.`, ['Buy foam panels for their room', 120], ['Agree on rehearsal hours', 0], ['Let the neighbours sort it out', 0]],
      ['The first gig', p => `${p.first}'s band has its first gig at a local bar!`, ['Go and bring the building', 20], ['Like their post', 0], ['Skip it', 0]]
    ], p => `${p.first}'s band played a sold-out show. They dedicated a song to "the best landlord in town".`),
    wedding: D('Get married', 'heart', (p, S) => { const u = unitOf(S, p); return !!(u && L.coOf && L.coOf(S, u).some(q => L.relStatus(S, p, q) === 'dating')); }, [
      ['The proposal', p => `${p.first} wants to propose and asks if they can decorate the yard with candles one evening.`, ['Help set up the candles', 40], ['Sure, go ahead', 0], ['Rather not', 0]],
      ['Wedding plans', p => `${p.first} is planning the wedding and is drowning in costs.`, ['Lend the yard for the reception', 0], ['Send a gift', 60], ['Stay out of it', 0]],
      ['The big day', p => `${p.first}'s wedding is this Saturday. You are invited!`, ['Go and give a toast', 50], ['Send a card', 0], ['Skip it', 0]]
    ], p => `${p.first} got married! The whole building threw rice in the yard.`),
    garden: D('Grow their own food', 'leaf', p => has(p, 'green'), [
      ['A balcony jungle', p => `${p.first} wants to grow tomatoes and herbs and asks about space.`, ['Give them a corner of the yard', 0], ['Sure, on the balcony', 0], ['No soil in my building', 0]],
      ['Pests!', p => `Snails are eating ${p.first}'s lettuce.`, ['Buy organic snail traps', 25], ['Sympathise', 0], ['Not my problem', 0]],
      ['Harvest', p => `${p.first}'s first harvest is ready — and there is too much of it.`, ['Organise a building dinner', 60], ['Take a basket', 0], ['No thanks', 0]]
    ], p => `${p.first}'s garden is famous on the street. Free tomatoes for everyone!`),
    novel: D('Write a novel', 'book', p => has(p, 'quiet') || has(p, 'homebody') || has(p, 'online'), [
      ['Chapter one', p => `${p.first} is writing a novel and needs peace and quiet.`, ['Ask the neighbours for quiet evenings', 0], ['Lend them a desk lamp', 20], ['Shrug', 0]],
      ['Writer\'s block', p => `${p.first} is stuck on chapter twelve.`, ['Offer to read a draft', 0], ['Tell them a funny story', 0], ['Change the subject', 0]],
      ['Publishers', p => `${p.first} is sending the book to publishers.`, ['Help pay for printing copies', 80], ['Wish them luck', 0], ['Ignore it', 0]]
    ], p => `${p.first}'s novel was published! The landlord character is suspiciously like you — and very kind.`),
    marathon: D('Run a marathon', 'bolt', p => has(p, 'early_bird') || (p.age < 45 && R() < .3), [
      ['Training', p => `${p.first} is training for a marathon and leaves at 5 am every day.`, ['Install a bike-and-shoe rack in the hall', 90], ['Cheer them on', 0], ['Shrug', 0]],
      ['An injury', p => `${p.first} twisted an ankle. Training is on hold.`, ['Bring groceries for a week', 30], ['Send a get-well card', 0], ['Stay out of it', 0]],
      ['Race day', p => `It is race day for ${p.first}!`, ['Make a banner with the tenants', 20], ['Watch it online', 0], ['Sleep in', 0]]
    ], p => `${p.first} finished the marathon! The medal hangs in the stairwell for a week.`),
    business: D('Open a café', 'sparkle', p => has(p, 'good_cook') || p.job === 'chef' || p.job === 'cafe', [
      ['The dream', p => `${p.first} dreams of opening a little café and wants your advice.`, ['Help with the business plan', 0], ['Say it sounds great', 0], ['Say it\'s risky', 0]],
      ['Test kitchen', p => `${p.first} is testing recipes and offers samples to the building.`, ['Host a tasting in the yard', 40], ['Try a cinnamon bun', 0], ['No thanks', 0]],
      ['Opening day', p => `${p.first}'s café opens this weekend, just down the street.`, ['Be the first customer and bring friends', 30], ['Drop by later', 0], ['Skip it', 0]]
    ], p => `${p.first}'s café is a hit. Tenants get 10% off — and so do you.`),
    degree: D('Graduate', 'book', p => p.job === 'student', [
      ['Exam season', p => `${p.first} has finals coming up.`, ['Post quiet hours for exam weeks', 0], ['Bring snacks', 15], ['Not my business', 0]],
      ['The thesis', p => `${p.first} is writing the thesis and the Wi-Fi keeps dropping.`, ['Upgrade the building Wi-Fi', 150], ['Lend them your hotspot', 0], ['Shrug', 0]],
      ['Graduation', p => `${p.first} graduates this week!`, ['Hang a banner in the stairwell', 20], ['Send a card', 0], ['Forget it', 0]]
    ], p => `${p.first} graduated with honours! Their first job offer came the same week.`),
    travel: D('See the world', 'sun', p => p.age >= 25, [
      ['Saving up', p => `${p.first} is saving for a trip around the world and asks if rent can be paid a few days later each month.`, ['Allow it', 0], ['Offer a small discount for a month', 0], ['Rent is rent', 0]],
      ['Plant-sitter wanted', p => `${p.first} needs someone to water the plants while they're away for a month.`, ['Do it yourself', 0], ['Ask a neighbour', 0], ['Say no', 0]],
      ['Postcards', p => `A postcard from ${p.first} arrived from the other side of the world.`, ['Pin it up in the stairwell', 0], ['Keep it', 0], ['Throw it away', 0]]
    ], p => `${p.first} is back from the trip of a lifetime with presents for the whole building.`)
  };
  L.giveDream = function (S, p) {
    if (!p || p.dream || p.mem.dreamDone || p.status !== 'tenant') return;
    const opts = Object.keys(L.DREAMS).filter(k => { try { return L.DREAMS[k].fits(p, S); } catch (e) { return false; } });
    // only a few dreamers at a time, so dreams stay special
    if (ts(S).filter(q => q.dream).length >= Math.max(2, Math.ceil(S.building.units.length / 4))) return;
    const k = opts.length ? pick(opts) : 'travel'; p.dream = { k, prog: 0, step: 0, next: S.day + ri(90, 200) };
  };
  L.dreamOf = p => p && p.dream ? Object.assign({ def: L.DREAMS[p.dream.k] }, p.dream) : null;
  function dreamTick(S) {
    ts(S).forEach(p => {
      if (!p.dream && !p.mem.dreamDone && S.day - (p.moveIn || 0) > 30) L.giveDream(S, p);
      const d = p.dream; if (!d || S.day < d.next || S.events.some(e => e.kind === 'dream' && e.data.p === p.id)) return;
      const def = L.DREAMS[d.k]; const s = def.steps[Math.min(d.step, def.steps.length - 1)];
      d.next = S.day + 999; // set properly when answered
      L._ev(S, 'dream', s[0], s[1](p) + ` (${p.first}'s dream: ${def.name.toLowerCase()})`, ['a', 'b', 'c'], { p: p.id });
    });
  }
  EX.dream = (S, d) => { const p = L.person(S, d.p); if (!p || !p.dream) return null; const dr = p.dream, def = L.DREAMS[dr.k]; const s = def.steps[Math.min(dr.step, def.steps.length - 1)];
    const nb = L.neighbours(S, p.unit).map(n => L.tenantOf(S, S.building.units[n])).filter(Boolean); const quietAsk = /quiet|neighbours/i.test(s[2][0]);
    const adv = (gain, mood, lab) => () => { (dr.hist = dr.hist || []).push({ t: s[0], c: lab, g: Math.min(gain, 100 - dr.prog) }); dr.prog = Math.min(100, dr.prog + gain); dr.step++; dr.next = S.day + ri(100, 170);
      if (dr.step >= def.steps.length) { if (dr.prog >= 70) { dreamDone(S, p); return `${def.name}: done!`; } if (dr.step >= def.steps.length + 1) { p.dream = null; p.mem.dreamFail = S.day; return `It didn't work out this time. ${p.first} will find a new dream.`; } return `Not quite there yet — ${p.first} will try once more.`; }
      return gain >= 30 ? `${p.first} is so grateful. Dream ${dr.prog}% there.` : gain >= 15 ? `It helps a little. Dream ${dr.prog}% there.` : `${p.first} carries on alone. Dream ${dr.prog}% there.`; };
    return [C(s[2][0], [[p, 5]].concat(quietAsk ? nb.map(q => [q, -1]) : []), adv(40, 5, s[2][0]), s[2][1] ? { cost: s[2][1] } : {}),
      C(s[3][0], [[p, 2]], adv(22, 2, s[3][0]), s[3][1] ? { cost: s[3][1] } : {}),
      C(s[4][0], [[p, -2]], adv(6, -2, s[4][0]))]; };
  function dreamDone(S, p) {
    const def = L.DREAMS[p.dream.k]; p.mem.dreamDone = p.dream.k; p.mem.dreamHist = p.dream.hist || []; p.dream = null; p.landMood = (p.landMood || 0) + 10; p.leaseEnd = Math.max(p.leaseEnd || 0, S.day + 360);
    L.addReview(S, p, 5, `My landlord helped me ${def.name.toLowerCase()}. Can't recommend this place enough!`); S.rep = Math.min(5, Math.round((S.rep + .05) * 100) / 100); xp(S, 150, 'dream');
    st(S).dreams = (st(S).dreams || 0) + 1; L.react(S, p.id, 3, true);
    (S.achPop = S.achPop || []).push({ type: 'dream', name: def.name, icon: def.icon, text: def.done(p), who: p.id });
  }

  // =====================================================================
  // THE YEARLY BUILDING MEETING — tenants propose and vote; you decide what to fund
  // =====================================================================
  const PROPOSALS = {
    garden: { name: 'A garden', out: 'garden', score: p => (has(p, 'green') ? 3 : 0) + (has(p, 'homebody') ? 1 : 0) },
    bbqarea: { name: 'A BBQ area', out: 'bbqarea', score: p => (has(p, 'social') || has(p, 'party') ? 2 : 0) + (has(p, 'good_cook') ? 2 : 0) },
    playground: { name: 'A playground', out: 'playground', score: (p, S) => (L.kidsOf(unitOf(S, p)).length ? 5 : 0) + (has(p, 'social') ? 1 : 0) },
    parking: { name: 'Parking spots', out: 'parking', score: p => (p.age > 30 && p.age < 65 ? 1.5 : 0) + (['carpenter', 'plumber', 'electrician', 'nurse'].includes(p.job) ? 2 : 0) },
    bikes: { name: 'A bike room', up: 'bikes', score: p => (p.age < 35 ? 2 : 0) + (has(p, 'early_bird') ? 1 : 0) },
    laundry: { name: 'A laundry room', up: 'laundry', score: p => 1 + (has(p, 'neat') ? 2 : 0) },
    solar: { name: 'Solar panels', up: 'solar', score: p => (has(p, 'green') ? 3 : 0) + (has(p, 'pinch') ? 1 : 0) },
    secdoor: { name: 'A locked entry door', up: 'secdoor', score: p => (has(p, 'watchful') ? 3 : 0) + (p.age >= 65 ? 2 : 0) },
    elevator: { name: 'An elevator', up: 'elevator', score: (p, S) => (p.age >= 60 ? 4 : 0) + (L.geom(S).cells[p.unit].f >= 2 ? 1.5 : 0) },
    party: { name: 'A building party', cost: S => (L.PARTY ? L.PARTY.party.cost : 300), score: p => (has(p, 'party') || has(p, 'social') ? 3 : 0) },
    paint: { name: 'Paint the stairwell', cost: S => 600 + S.building.units.length * 60, score: p => (has(p, 'neat') ? 2 : 0) + .5 },
    plants: { name: 'Plants in the stairwell', cost: () => 250, score: p => (has(p, 'green') ? 2 : 0) + .5, done: S => S.building.plants }
  };
  L.PROPOSALS = PROPOSALS;
  const propOk = (S, k) => { const P = PROPOSALS[k]; if (P.up) { const s = L.buildUpState(S, P.up); return !s.done && !s.na && !s.busy; } if (P.out) { const s = L.outUpState(S, P.out); return !s.done && !s.na && !(s.why && /space|spot|lot/i.test(s.why)); } return !(P.done && P.done(S)); };
  L.propCost = (S, k) => { const P = PROPOSALS[k]; if (P.up) return L.buildCost(S, P.up); if (P.out) { const s = L.outUpState(S, P.out); return s.cost || (L.OUT_UP[P.out] || {}).cost || 0; } return P.cost(S); };
  L.meetingVotes = function (S) {
    const keys = Object.keys(PROPOSALS).filter(k => propOk(S, k)); const votes = {};
    ts(S).forEach(p => { let best = null, bs = -1; keys.forEach(k => { const s = PROPOSALS[k].score(p, S) + R() * 1.6; if (s > bs) { bs = s; best = k; } }); if (best) (votes[best] = votes[best] || []).push(p.id); });
    return Object.entries(votes).sort((a, b) => b[1].length - a[1].length).slice(0, 3).map(([k, v]) => ({ k, v }));
  };
  function meetingCheck(S) {
    if (S.day % 360 !== 75 || ts(S).length < 3 || S.day - (S.building.moved || 0) < 60 || S.events.some(e => e.kind === 'meeting')) return;
    const top = L.meetingVotes(S); if (!top.length) return;
    S.meeting = { day: S.day, top };
    L._ev(S, 'meeting', 'The building meeting', `Once a year the tenants meet to vote on one improvement. Results: ${top.map(x => `${PROPOSALS[x.k].name} — ${x.v.length} vote${x.v.length > 1 ? 's' : ''}`).join(', ')}.`, ['a', 'b', 'c', 'd'], {});
  }
  EX.meeting = (S) => { const m = S.meeting; if (!m) return null;
    const list = m.top.map(x => { const P = PROPOSALS[x.k]; const cost = L.propCost(S, x.k); return C(`Fund ${P.name.toLowerCase()} (${x.v.length})`, ts(S).map(q => [q, x.v.includes(q.id) ? 5 : 1]), () => fund(S, x.k), { cost: 0, gain: 0, price: cost }); });
    list.push(C('Not this year', ts(S).map(q => [q, -3]), () => 'Grumbling on the way out. Maybe next year.'));
    return list; };
  function fund(S, k) {
    const P = PROPOSALS[k]; st(S).meetings = (st(S).meetings || 0) + 1; xp(S, 60, 'meeting');
    if (P.up) { const r = L.startBuildUp(S, P.up); return typeof r === 'string' ? `Couldn't start it: ${r}` : `${P.name} is on its way. Applause in the meeting room!`; }
    if (P.out) { const r = L.startOutUp(S, P.out); return typeof r === 'string' ? `Couldn't start it: ${r}` : `${P.name} is on its way. Applause in the meeting room!`; }
    const c = P.cost(S); S.cash -= c; S.ledger.other += c;
    if (k === 'party') { ts(S).forEach((a, i) => ts(S).slice(i + 1).forEach(b => L.addRel(S, a, b, 3))); return 'The party is a hit. New friendships everywhere.'; }
    if (k === 'paint') { S.building.units.forEach(u => { u.cond = Math.min(100, u.cond + 3); }); return 'Fresh paint in the stairwell. Every apartment +3% condition.'; }
    if (k === 'plants') { S.building.plants = true; return 'The stairwell turns green.'; }
    return 'Done.';
  }
  // the meeting's fund choices show their price as a cost tag; charge it via the start functions above
  const oldPV = L.choicePreview;
  L.choicePreview = function (S, e) { const pv = oldPV.apply(this, arguments); if (e.kind === 'meeting' && pv && S.meeting) S.meeting.top.forEach((x, i) => { if (pv[i]) pv[i].cost = L.propCost(S, x.k); }); return pv; };

  // =====================================================================
  // CITY INSPECTIONS — announced, with fines or an award
  // =====================================================================
  L.inspIssues = function (S) {
    const out = []; const U = S.building.units;
    U.forEach((u, i) => { u.problems.filter(pr => S.day - pr.day > 7).forEach(pr => out.push({ t: `${L.PROBLEMS[pr.type].name} in apartment ${i + 1}`, ui: i })); if (u.cond < 35) out.push({ t: `Apartment ${i + 1} is run down: condition ${Math.round(u.cond)}%, needs 35%`, ui: i }); if (u.tenant && L.crowded(S, u)) out.push({ t: `Apartment ${i + 1} is overcrowded`, ui: i }); });
    const avg = U.reduce((a, u) => a + u.cond, 0) / U.length; if (avg < 45) { const worst = U.map((u, i) => ({ u, i })).sort((a, z) => a.u.cond - z.u.cond).slice(0, 2); out.push({ t: `The building is in poor shape: average condition ${Math.round(avg)}%, needs 45% (worst: ${worst.map(w => `apartment ${w.i + 1} at ${Math.round(w.u.cond)}%`).join(', ')})`, ui: worst[0].i }); }
    return out;
  };
  L.inspAvg = S => Math.round(S.building.units.reduce((a, u) => a + u.cond, 0) / S.building.units.length);
  function schedule(S, inDays, why) { S.insp = { day: S.day + inDays, why }; L.mail(S, { cat: 'building', from: 'City housing office', subject: `Inspection on ${L.dateStr(S.insp.day)}`, body: `${why === 'complaint' ? 'After a complaint from a tenant, the' : 'The'} city will inspect your building on ${L.dateStr(S.insp.day)}. Open problems, run-down apartments and overcrowding can lead to fines. A spotless building earns an award.` }); (S.toasts = S.toasts || []).push('City inspection announced'); }
  function inspMonth(S) {
    if (S.insp) return; if (S.inspNext == null) S.inspNext = S.day + ri(300, 520);
    if (S.day >= S.inspNext) { schedule(S, 21, 'routine'); S.inspNext = S.day + ri(360, 560); return; }
    // ignored problems + an unhappy tenant = a complaint to the city
    if (S.day - (S.inspLast || -999) < 150) return;
    S.building.units.forEach(u => { const p = L.tenantOf(S, u); if (!p || S.insp) return; const old = u.problems.some(pr => !pr.fix && S.day - pr.day > 45); if (old && p.happy < 40 && R() < (has(p, 'rights') || has(p, 'complainer') ? .35 : .1)) { schedule(S, 14, 'complaint'); L.reveal && has(p, 'rights') && L.reveal(S, p, 'rights', 'reporting you to the city'); } });
  }
  function inspDay(S) {
    if (!S.insp || S.day < S.insp.day) return; const iss = L.inspIssues(S); const avg = L.inspAvg(S); const re = S.insp.re; S.inspLast = S.day; S.insp = null;
    let kind, title, text;
    if (!iss.length && avg >= 70) { kind = 'award'; S.building.plaque = Math.floor(S.day / 360) + 1; S.rep = Math.min(5, Math.round((S.rep + .2) * 10) / 10); xp(S, 200, 'award'); st(S).awards = (st(S).awards || 0) + 1; title = 'Model building award!'; text = 'The inspector found nothing at all and gives your building the city\'s Model Building award. A golden plaque goes up by the door.'; }
    else if (!iss.length) { kind = 'pass'; xp(S, 80, 'inspection'); title = 'Inspection passed'; text = 'No remarks. The inspector nods approvingly.'; }
    else if (iss.length <= 2 && !re) { kind = 'warn'; S.insp = { day: S.day + 30, why: 'follow-up', re: true }; title = 'Inspection: a warning'; text = `The inspector found ${iss.length} issue${iss.length > 1 ? 's' : ''}: ${iss.map(x => x.t.toLowerCase()).join('; ')}. Fix ${iss.length > 1 ? 'them' : 'it'} within 30 days or there will be a fine.`; }
    else { kind = 'fine'; const fine = Math.round(iss.length * 400 * (1 + S.building.units.length / 8) / 50) * 50; S.inspFine = fine; title = 'Inspection: a fine'; text = `${iss.length} issue${iss.length > 1 ? 's' : ''}: ${iss.map(x => x.t.toLowerCase()).join('; ')}. The city fines you ${L.fmt(S, fine)}.`; }
    S.inspResult = { kind, iss: iss.map(x => x.t), day: S.day };
    L._ev(S, 'insp', title, text, ['a', 'b'], { kind });
  }
  EX.insp = (S, d) => {
    if (d.kind === 'fine') { const fine = S.inspFine || 500; return [C('Pay the fine', all(S, 0), () => { S.cash -= fine; S.ledger.other += fine; return 'Paid. Lesson learned.'; }),
      C('Appeal (50% chance to halve it)', all(S, 0), () => { if (R() < .5) { const f = Math.round(fine / 2 / 50) * 50; S.cash -= f; S.ledger.other += f; return `Appeal won: you pay ${L.fmt(S, f)}.`; } const f = Math.round(fine * 1.2 / 50) * 50; S.cash -= f; S.ledger.other += f; return `Appeal lost — with legal costs you pay ${L.fmt(S, f)}.`; }, { risk: true })]; }
    if (d.kind === 'warn') return [C('Get on it', all(S, 0), () => 'The follow-up inspection is in 30 days.')];
    if (d.kind === 'award') return [C('Hang up the plaque', all(S, 3), () => 'Your tenants are proud to live here.')];
    return [C('Great', all(S, 1), () => 'Another year without remarks.')];
  };

  // =====================================================================
  // hooks into the day and the month
  // =====================================================================
  const oldTick = L.tick;
  // GIANT CAT WEEK — the last week of February in leap years, every cat in town is enormous
  L.giantCats = S => { const x = L.dateOf(S.day); return x.year % 4 === 0 && x.month === 1 && x.day >= 24; };
  function catWeek(S) {
    const x = L.dateOf(S.day); if (!(x.year % 4 === 0 && x.month === 1 && x.day === 24)) return;
    const cats = (+S.buildingCat || 0) + L.tenantsList(S).filter(p => has(p, 'cat')).length; if (!cats) return;
    L.mail(S, { cat: 'building', from: 'Building', subject: 'Giant Cat Week!', body: `It happens every four years. Nobody knows why. For one week, every cat in town is ENORMOUS. ${cats > 1 ? 'Your cats are' : 'Your cat is'} taking up the whole yard. It will pass on the 30th of February.` });
    (S.toasts = S.toasts || []).push('Giant Cat Week!');
  }
  L.tick = function (S) { const r = oldTick(S); if (!S.over) { familyDay(S); dreamTick(S); meetingCheck(S); inspDay(S); catWeek(S); } return r; };
  const oldEM = L.endMonth;
  L.endMonth = function (S) { const r = oldEM.apply(this, arguments); familyMonth(S); inspMonth(S); return r; };

  // V4 trophies
  if (L.ACH) L.ACH.push(
    { k: 'family', name: 'Family home', desc: 'A baby is born in your building', icon: 'heart', goal: 1, cur: S => Math.min(1, st(S).babies || 0), reward: { rep: .1 } },
    { k: 'dreams', name: 'Dream maker', desc: 'Help 3 tenants reach their dreams', icon: 'star', goal: 3, cur: S => st(S).dreams || 0, reward: { cash: 3000 } },
    { k: 'democracy', name: 'Democracy', desc: 'Fund a building meeting\'s proposal', icon: 'people', goal: 1, cur: S => Math.min(1, st(S).meetings || 0), reward: { cash: 1000 } },
    { k: 'model', name: 'Model building', desc: 'Win the city\'s Model Building award', icon: 'star', goal: 1, cur: S => Math.min(1, st(S).awards || 0), reward: { rep: .2 } }
  );
})();
