// Landlord Simulator — lots of small, unique events: quirky moments, jobs, building life and personal stories (some come in short chains)
(function () {
  const L = LL; const R = Math.random;
  const P = (S, id) => L.person(S, id);
  const has = (p, t) => p && p.traits.includes(t);
  const ts = S => L.tenantsList(S);
  const nbs = (S, p) => L.neighbours(S, p.unit).map(n => L.tenantOf(S, S.building.units[n])).filter(Boolean);
  const SENS = ['quiet', 'night_shift', 'early_bird', 'homebody', 'complainer'];
  const sens = q => q.traits.some(t => SENS.includes(t));
  const mood = (S, q, v) => { q.landMood = (q.landMood || 0) + v; };
  const pay = (S, c) => { S.cash -= c; S.ledger.other += c; };
  const pick = a => a[Math.floor(R() * a.length)];
  // queue a follow-up chapter of a story
  const next = (S, days, k, data) => (S.storyQ = S.storyQ || []).push({ day: S.day + days, k, data });
  const C = (label, eff, go, extra) => Object.assign({ label, eff, go(S) { this.apply(S); return go(S); } }, extra || {});
  const job = (p, j) => p && p.job === j;
  const all = (S, v, f) => ts(S).map(q => [q, typeof v === 'function' ? v(q) : v]).filter(x => !f || f(x[0]));

  // when(S,p): can this happen to p now?  t: title, x: text, c: choices.  cd: days before the same story can happen again in this building
  const ST = {
    trumpet: { cd: 300, when: (S, p) => has(p, 'loud_music') || has(p, 'social') || job(p, 'student'), t: 'A new hobby', x: (S, p) => `${p.first} has started learning the trumpet. Every evening. Loudly. The neighbours are counting the wrong notes.`,
      c: (S, d, p) => { const n = nbs(S, p); return [
        C('Agree on practice hours', [[p, -1]].concat(n.map(q => [q, 3])), () => `${p.first} practises 17–19 only. Peace in the evenings.`),
        C('Let them practise', [[p, 4]].concat(n.filter(sens).map(q => [q, -4])), () => { next(S, 40, 'trumpet_concert', { p: p.id }); return `${p.first} practises with joy. The neighbours practise patience.`; }, { risk: true }),
        C('Suggest a music school room', [[p, -2]].concat(n.map(q => [q, 2])), () => `${p.first} rents a rehearsal room across town. Grumbles, but goes.`)]; } },
    trumpet_concert: { t: 'A little concert', x: (S, p) => `${p.first} has got rather good! They invite the whole building to a small trumpet concert in the yard on Sunday.`,
      c: (S, d, p) => [C('Go and bring flowers', [[p, 6]].concat(all(S, 1, q => q !== p)), () => { ts(S).forEach((a, i) => ts(S).slice(i + 1).forEach(b => L.addRel(S, a, b, 1))); return 'A surprisingly lovely afternoon. Even the grumpy neighbours clapped.'; }, { cost: 20 }), C('Politely decline', [[p, -2]], () => 'You had other plans.')] },
    pigeons: { cd: 360, when: (S, p) => L.hasBalcony(S, p.unit), t: 'Pigeons on the balcony', x: (S, p) => `A pair of pigeons has built a nest on ${p.first}'s balcony. There are eggs.`,
      c: (S, d, p) => [
        C('Let them hatch', [[p, has(p, 'green') ? 4 : 1]], () => { next(S, 25, 'pigeon_mess', { p: p.id }); return 'Two fluffy chicks a few weeks later. Very cute. Very messy.'; }, { risk: true }),
        C('Call bird control', [[p, has(p, 'green') ? -4 : 1]], () => 'The nest is moved somewhere safer.', { cost: 120 }),
        C('Put up spikes after they leave', [[p, 0]], () => 'No more pigeons next spring.', { cost: 40 })] },
    pigeon_mess: { t: 'Pigeon mess', x: (S, p) => `The pigeon family on ${p.first}'s balcony has grown up — and left a lot behind.`,
      c: (S, d, p) => [C('Pay for a clean-up', [[p, 3]], () => 'Spotless again.', { cost: 80 }), C(`Ask ${p.first} to clean it`, [[p, -3]], () => `${p.first} scrubs, muttering about "your pigeons".`)] },
    wrongmail: { cd: 200, when: (S, p) => ts(S).length >= 2, t: 'Mixed-up mail', x: (S, p, d) => `The mail carrier has been putting ${p.first}'s letters in ${P(S, d.o).first}'s box for weeks — including a birthday card.`,
      data: (S, p) => { const o = pick(ts(S).filter(q => q !== p)); return o ? { o: o.id } : null; },
      c: (S, d, p) => { const o = P(S, d.o); return [
        C('Sort it out with the post office', [[p, 3], [o, 2]], () => 'New name labels on the mailboxes. Problem solved.', { cost: 15 }),
        C('Let them swap mail themselves', [[p, 1], [o, 1]], () => { L.addRel(S, p, o, L.rel(S, p, o) >= 0 ? 4 : -5); return L.rel(S, p, o) >= 0 ? 'They had a laugh about it over coffee.' : 'It turned into an argument about who opened what.'; }, { risk: true }),
        C('Not my problem', [[p, -3], [o, -1]], () => 'The mail keeps going to the wrong box.')]; } },
    gnome: { cd: 400, when: () => true, t: 'A mysterious gnome', x: () => 'Someone has put a garden gnome on the stairwell windowsill. Nobody admits it. It seems to be smiling at people.',
      c: (S) => [C('Let it stay', all(S, q => has(q, 'neat') ? -2 : 2), () => { next(S, 20, 'gnome_more', {}); return 'The gnome stays. People start saying good morning to it.'; }), C('Put it in storage', all(S, q => has(q, 'neat') ? 3 : has(q, 'social') || has(q, 'green') ? -2 : 0), () => 'The gnome vanishes into the storage room. Someone leaves it a tiny sign: MISSED.')] },
    gnome_more: { t: 'More gnomes', x: () => 'There are now FOUR gnomes in the stairwell. One wears a tiny hat. Nobody admits anything.',
      c: (S) => [C('Name them all', all(S, 2), () => 'They are now Bert, Gunnar, Lisa and Small Bert. The building has a mascot.'), C('Enough gnomes', all(S, -1), () => 'The gnomes are evicted. A small protest note appears.')] },
    karaoke: { cd: 240, when: (S, p) => has(p, 'social') || has(p, 'party'), t: 'Karaoke night?', x: (S, p) => `${p.first} wants to host a karaoke night in the laundry room. "It has the best echo!"`,
      c: (S, d, p) => [C('Sure, until 22:00', [[p, 4]].concat(all(S, q => sens(q) ? -2 : 2, q => q !== p)), () => { ts(S).forEach((a, i) => ts(S).slice(i + 1).forEach(b => L.addRel(S, a, b, 1))); return 'Several surprisingly good singers live in your building.'; }), C('Not in the laundry room', [[p, -3]], () => 'The echo stays unused.')] },
    // jobs
    nurse: { cd: 300, when: (S, p) => !S.building.units[p.unit].sound && (job(p, 'nurse') || has(p, 'night_shift')), t: 'Sleeping in the daytime', x: (S, p) => `${p.first} works night shifts and can't sleep during the day — drilling, vacuuming and kids in the stairwell keep waking them up.`,
      c: (S, d, p) => [C('Put up a polite note', [[p, 4]].concat(all(S, q => has(q, 'loud_music') ? -2 : 0, q => q !== p)), () => 'A note asks for quiet 9–15. Most people respect it.'),
        C('Pay for blackout & soundproofing', [[p, 8]], () => { const u = S.building.units[p.unit]; u.cond = Math.min(100, u.cond + 2); u.sound = 1; return `${p.first} sleeps like a baby now.`; }, { cost: 350 }),
        C("Sorry, it's a building", [[p, -5]], () => `${p.first} buys earplugs, unhappily.`)] },
    chef: { cd: 300, when: (S, p) => job(p, 'chef') || has(p, 'good_cook'), t: 'An offer from the kitchen', x: (S, p) => `${p.first} offers to cook for a building dinner — you only pay for the ingredients.`,
      c: (S, d, p) => [C('Yes, please!', [[p, 5]].concat(all(S, 3, q => q !== p)), () => { ts(S).forEach((a, i) => ts(S).slice(i + 1).forEach(b => L.addRel(S, a, b, 3))); return `${p.first}'s lasagne is now legendary in the building.`; }, { cost: 120 }), C('Maybe another time', [[p, -2]], () => 'The offer stands, they say.')] },
    influencer: { cd: 360, when: (S, p) => has(p, 'online') || job(p, 'influencer'), t: 'Lights, camera, stairwell', x: (S, p) => `${p.first} wants to film videos in the stairwell and the yard. "Your building is SO aesthetic."`,
      c: (S, d, p) => [C('Go ahead', [[p, 5]].concat(all(S, q => has(q, 'quiet') || q.age >= 60 ? -2 : 0, q => q !== p)), () => { if (R() < .5) next(S, 15, 'viral', { p: p.id }); return 'Ring lights in the stairwell. Some neighbours wave at the camera.'; }, { risk: true }),
        C('Only for a fee', [[p, -2]], () => { S.cash += 100; S.ledger.rent += 100; return `${p.first} pays ${L.fmt(S, 100)} for a filming permit.`; }, { gain: 100 }), C('No filming', [[p, -4]], () => 'The stairwell stays off camera.')] },
    viral: { t: 'Your building went viral', x: (S, p) => `One of ${p.first}'s videos blew up — "the cosiest building in town". People are asking how to rent here.`,
      c: (S, d, p) => [C('Enjoy the fame', [[p, 4]].concat(all(S, q => has(q, 'quiet') || q.age >= 60 ? -2 : 0, q => q !== p)), () => { S.viral = S.day + 60; return 'Reputation up! Your next adverts will get extra letters.'; }, { rep: 3 }),
        C('Keep it low-key', [[p, -2]].concat(all(S, q => sens(q) || q.age >= 60 ? 3 : 1, q => q !== p)), () => `${p.first} blurs the house number in the next video. The stairwell stays yours.`)] },
    exams: { cd: 200, when: (S, p) => job(p, 'student'), t: 'Exam week', x: (S, p) => `${p.first} has big exams next week and asks if the building could be a bit quieter.`,
      c: (S, d, p) => [C('Ask everyone for quiet', [[p, 5]].concat(all(S, q => has(q, 'party') ? -2 : 0, q => q !== p)), () => { next(S, 10, 'exam_result', { p: p.id, help: 1 }); return 'A "Quiet please — exams!" sign goes up.'; }),
        C('Bring snacks for studying', [[p, 4]], () => { next(S, 10, 'exam_result', { p: p.id, help: 1 }); return 'Fruit, nuts and chocolate. Brain food.'; }, { cost: 20 }), C('Not my business', [[p, -3]], () => { next(S, 10, 'exam_result', { p: p.id }); return 'Good luck, you say.'; })] },
    exam_result: { t: 'Exam results', x: (S, p, d) => d.help && R() < .8 ? `${p.first} passed every exam — and knocks on your door to say thanks!` : `${p.first} failed one exam and is feeling down.`,
      c: (S, d, p) => [C('Congratulate / cheer them up', [[p, 4]], () => `${p.first} appreciates it.`), C('Leave them be', [[p, 0]], () => 'Life goes on.')] },
    lawyer: { cd: 400, when: (S, p) => job(p, 'lawyer') || has(p, 'rights'), t: 'Free legal advice', x: (S, p) => `${p.first} offers to look over your lease templates for free. "Some of these clauses wouldn't hold up."`,
      c: (S, d, p) => [C('Gratefully accept', [[p, 3]], () => { S.legalShield = S.day + 365; S.ruleSlack = 0; return 'Your leases are watertight now. Fines and warnings won\'t be challenged for a year.'; }), C('Politely decline', [[p, -1]], () => 'You trust your own paperwork.')] },
    trades: { cd: 300, when: (S, p) => ['plumber', 'electrician', 'carpenter', 'apprentice'].includes(p.job) || has(p, 'handy'), t: 'A helping hand', x: (S, p) => `${p.first} offers to spend a Saturday fixing things around the building — for a small fee.`,
      c: (S, d, p) => [C('Hire them for the day', [[p, 4]], () => { let n = 0; S.building.units.forEach(u => u.problems.forEach(pr => { if (!pr.fix) { pr.fix = { until: S.day + 1, how: 'tenant' }; n++; } })); S.building.units.forEach(u => { u.cond = Math.min(100, u.cond + 2); }); return n ? `${p.first} fixed ${n} problem${n > 1 ? 's' : ''} and tightened every loose hinge.` : `${p.first} oiled every door and fixed small things everywhere.`; }, { cost: 100 }), C('No thanks', [[p, -1]], () => 'Maybe next time.')] },
    dj: { cd: 300, when: (S, p) => job(p, 'dj') || has(p, 'party'), t: 'A DJ set in the yard', x: (S, p) => `${p.first} wants to play a summer-evening DJ set in the yard for the whole building.`,
      c: (S, d, p) => [C('Let the music play', [[p, 6]].concat(all(S, q => sens(q) ? -4 : 3, q => q !== p)), () => { const u = S.building.units[p.unit]; u.fx = Object.assign(u.fx || {}, { party: S.day + 2, loud: true }); return 'The yard turns into a dance floor on Saturday.'; }, { risk: true }), C('Too loud for this building', [[p, -4]], () => 'The decks stay packed away.')] },
    watch: { cd: 400, when: (S, p) => job(p, 'police') || has(p, 'watchful'), t: 'Neighbourhood watch', x: (S, p) => `${p.first} wants to start a neighbourhood watch after some break-ins down the street.`,
      c: (S, d, p) => [C('Great idea', [[p, 4]].concat(all(S, q => has(q, 'rights') ? -1 : 1, q => q !== p)), () => { S.watch = S.day + 365; return 'A sticker on the door and a group chat. People feel safer.'; }), C("Let's not", [[p, -2]], () => 'No watch for now.')] },
    retiree: { cd: 300, when: (S, p) => p.age >= 65 || job(p, 'retiree'), t: 'A green thumb volunteers', x: (S, p) => `${p.first} has time on their hands and offers to look after the plants and the entrance.`,
      c: (S, d, p) => [C('Yes, thank you!', [[p, 6]].concat(all(S, 1, q => q !== p)), () => { S.building.plants = true; S.building.flowers = S.day + 150; return `${p.first} turns the entrance into a little garden.`; }), C("That's kind, but no", [[p, -3]], () => `${p.first} looks a little lonely.`)] },
    // building life
    parcels: { cd: 300, when: (S) => !(S.building.fixed || {}).parcel, t: 'Package thief!', x: () => 'Several parcels have disappeared from the stairwell this week.',
      c: (S) => [C('Install a parcel box', all(S, 3), () => { (S.building.fixed = S.building.fixed || {}).parcel = 1; return 'A locked parcel box by the door. No more missing parcels.'; }, { cost: 200 }), C('Ask everyone to keep an eye out', all(S, q => has(q, 'watchful') ? 2 : 0), () => { if (R() < .5) next(S, 12, 'parcels_again', {}); return 'A note goes up. Everyone watches the door a bit more.'; }, { risk: true }), C('Do nothing', all(S, -2), () => { next(S, 14, 'parcels_again', {}); return 'Parcels keep going missing.'; }, { risk: true })] },
    parcels_again: { t: 'Another parcel gone', x: () => 'Another parcel was stolen — this time someone\'s new shoes.', c: (S) => [C('Install the parcel box now', all(S, 2), () => { (S.building.fixed = S.building.fixed || {}).parcel = 1; return 'Finally safe.'; }, { cost: 200 }), C('Shrug', all(S, -3), () => 'Tenants order to work instead.')] },
    smell: { cd: 300, when: () => true, t: 'A mysterious smell', x: () => 'A strange smell is drifting through the stairwell. It is getting worse.',
      c: (S) => { const m = ts(S).filter(q => has(q, 'messy')); return [
        C('Investigate', all(S, 1), () => { if (m.length) { const q = m[0]; L.reveal(S, q, 'messy', 'the mystery smell'); mood(S, q, -2); return `Found it: a forgotten bag of fish in ${q.first}'s recycling. Mystery solved.`; } return 'A dead mouse behind the radiator. Gone now.'; }),
        C('Buy air freshener', all(S, 0), () => 'Now it smells like old fish and lavender.', { cost: 15 }), C('It will pass', all(S, -2), () => 'It passes. Eventually.')]; } },
    candles: { cd: 360, when: (S) => ts(S).length >= 3, t: 'Blackout evening', x: () => 'A storm knocked out the power for the evening. Tenants are gathering in the stairwell with torches.',
      c: (S) => [C('Bring candles and snacks', all(S, 3), () => { ts(S).forEach((a, i) => ts(S).slice(i + 1).forEach(b => L.addRel(S, a, b, 3))); return 'Board games by candlelight. People who never talked before are laughing together.'; }, { cost: 30 }), C('Stay home', all(S, 0), () => 'The power came back at midnight.')] },
    keys: { cd: 200, when: () => true, t: 'Lost and found', x: () => 'You found a bunch of keys with a cat-shaped keyring on the stairs.',
      c: (S) => { const o = pick(ts(S)); return [C('Put up a "found" note', all(S, 1), () => `They belong to ${o.first}, who is very relieved.`), C('Knock on every door', all(S, 2), () => { S.landlordTired = S.day + 1; return `It takes all evening, but ${o.first} gets their keys back — and everyone got a chat.`; })]; } },
    elevator: { cd: 200, when: (S) => S.building.up && S.building.up.elevator, t: 'Stuck in the elevator', x: () => { return 'Someone is stuck in the elevator between floors!'; },
      c: (S) => { const o = pick(ts(S)); return [C('Emergency service now', [[o, 3]], () => `${o.first} is out in 20 minutes.`, { cost: 300 }), C('Normal service call', [[o, -6]], () => { if (R() < .5) L.addReview(S, o, 2, 'Was stuck in the elevator for two hours.'); return `${o.first} waits two hours. Not amused.`; }, { cost: 80, risk: true })]; } },
    straydog: { cd: 500, when: (S) => (+S.buildingDog || 0) < 3, t: 'A stray dog', x: () => 'A friendly stray dog has been sleeping in the yard for days. The tenants have started feeding it.',
      c: (S) => [C((+S.buildingDog || 0) ? 'Adopt it too' : 'Adopt it as the building dog', all(S, q => has(q, 'allergic') ? -4 : has(q, 'dog') ? 5 : 3), () => { const n = (+S.buildingDog || 0); S.buildingDog = n + 1; if (!n) next(S, 30, 'dog_vet', {}); return n ? `Meet ${['Rex', 'Bella'][n - 1]}. Buster has a new friend in the yard.` : 'Meet Buster, the building dog.'; }, { risk: true }), C('Find it a new home', all(S, q => has(q, 'dog') ? -3 : has(q, 'allergic') ? 2 : 0), () => 'A vet check, a shelter fee and a week later a family takes it home.', { cost: 40 }), C('Let the tenants feed it', all(S, q => has(q, 'dog') ? 2 : has(q, 'allergic') || has(q, 'neat') ? -2 : 0), () => 'It gets fat on sausage ends, then wanders off one morning.')] },
    dog_vet: { t: 'Buster needs the vet', x: () => 'Buster, the building dog, has a sore paw and needs to see the vet.', c: (S) => [C('Pay the vet bill', all(S, 2), () => 'Buster is back, wagging.', { cost: 150 }), C('Ask the tenants to chip in', all(S, q => has(q, 'pinch') ? -2 : 1), () => 'A collection jar goes up. It fills surprisingly fast.')] },
    // personal stories
    newjob: { cd: 120, when: (S, p) => !p.newJobDone, t: 'Good news', x: (S, p) => `${p.first} just got a great new job and is celebrating!`,
      c: (S, d, p) => [C('Send a congratulations card', [[p, 3]], () => { p.newJobDone = 1; next(S, 20, 'longer_lease', { p: p.id }); return `${p.first} beams.`; }), C('Nice for them', [[p, 0]], () => { p.newJobDone = 1; return 'Good for them.'; })] },
    longer_lease: { t: 'Staying longer', x: (S, p) => `With the new job settled, ${p.first} asks if they can extend their lease by a year.`,
      c: (S, d, p) => [C('Yes, extend it', [[p, 5]], () => { p.leaseEnd += 360; return `${p.first}'s lease now ends ${L.dateStr(p.leaseEnd)}.`; }), C('Yes, at 5% more rent', [[p, -2]], () => { const u = S.building.units[p.unit]; u.tenantRent = Math.round(u.tenantRent * 1.05 / 10) * 10; p.leaseEnd += 360; return `Extended at ${L.fmt(S, u.tenantRent)}. ${p.first} signs, a bit stiffly.`; }, { gain: Math.round((S.building.units[p.unit].tenantRent || 0) * .05 / 10) * 10 }), C('Let\'s talk at renewal', [[p, -3]], () => { (S.later = S.later || []).push({ day: S.day + 30, kind: 'leave_think', data: { p: p.id } }); return `"Fair enough," says ${p.first}, and opens a listings app.`; }, { risk: true })] },
    lostjob: { cd: 200, when: (S, p) => !['retiree', 'student', 'unemployed'].includes(p.job), t: 'Hard times', x: (S, p) => `${p.first} lost their job this week and is worried about paying the rent.`,
      c: (S, d, p) => [C('Offer a payment plan', [[p, 6]], () => { p.slid = (p.slid || 0) + 1; next(S, 50, 'lostjob_end', { p: p.id, kind: 1 }); return 'They can pay late without fees for a while.'; }),
        C('10% off for three months', [[p, 8]], () => { p.discount = { pct: 10, until: S.day + 90 }; next(S, 50, 'lostjob_end', { p: p.id, kind: 1 }); return 'A big relief for them.'; }),
        C('Rent is still due', [[p, -5]], () => { next(S, 30, 'lostjob_end', { p: p.id, kind: 0 }); return 'They nod, pale.'; }, { risk: true })] },
    lostjob_end: { t: 'An update', x: (S, p, d) => d.kind ? `${p.first} found a new job! They thank you for being patient.` : `${p.first} hasn't found work yet and is thinking about moving somewhere cheaper.`,
      c: (S, d, p) => d.kind ? [C('Wonderful!', [[p, 5]], () => { p.landMood += 2; return 'They will remember this.'; })] : [C('Offer a short discount after all', [[p, 4]], () => { p.discount = { pct: 10, until: S.day + 60 }; return 'They decide to stay.'; }), C('Wish them luck', [[p, -2]], () => { if (!p.leaving) p.leaving = { day: S.day + L.noticeDays(S, p), reason: 'could not afford the rent' }; return `${p.first} gives notice.`; })] },
    parents: { cd: 200, when: (S, p) => p.age < 45, t: 'Visitors', x: (S, p) => `${p.first}'s parents want to stay with them for two weeks.`,
      c: (S, d, p) => { const n = nbs(S, p); return [C('Of course', [[p, 4]].concat(n.map(q => [q, -1])), () => 'Mum reorganised the kitchen. Dad fixed a squeaky door.'), C('One week maximum', [[p, -1]], () => 'A shorter, sweeter visit.'), C('No overnight guests', [[p, -6]], () => 'The parents stay at a hotel. Awkward.')]; } },
    puppy: { cd: 300, when: (S, p) => !has(p, 'dog') && !has(p, 'allergic') && L.clauses && L.clauses(p).pets !== 'no', t: 'A new family member?', x: (S, p) => `${p.first} wants to adopt a puppy. "Please? It's tiny!"`,
      c: (S, d, p) => { const al = ts(S).filter(q => has(q, 'allergic')); return [C('Yes!', [[p, 7]].concat(al.map(q => [q, -2])), () => { p.puppy = 1; next(S, 18, 'puppy_chew', { p: p.id }); return `${p.first} brings home a fluffy puppy called Waffle.`; }, { risk: true }), C('Better not', [[p, -5]], () => `${p.first} is disappointed.`)]; } },
    puppy_chew: { t: 'Waffle strikes', x: (S, p) => `${p.first}'s puppy chewed through the bottom of the apartment door.`,
      c: (S, d, p) => [C(`${p.first} pays for it`, [[p, -2]], () => { next(S, 25, 'puppy_class', { p: p.id }); return 'A new door panel, on their bill.'; }), C('I\'ll fix it, puppies are puppies', [[p, 3]], () => { next(S, 25, 'puppy_class', { p: p.id }); return 'Fixed.'; }, { cost: 120 })] },
    puppy_class: { t: 'Puppy graduation', x: (S, p) => `Waffle passed puppy school! ${p.first} shows everyone the certificate.`, c: (S, d, p) => [C('Congratulate Waffle', [[p, 4]].concat(all(S, 1, q => q !== p && !has(q, 'allergic'))), () => 'Good dog.')] },
    birthday: { cd: 60, when: (S, p) => !p.bdayYear || p.bdayYear !== Math.floor(S.day / 360), t: 'A birthday', x: (S, p) => `It is ${p.first}'s birthday today — they turn ${p.age + 1}.`,
      c: (S, d, p) => [C('Send a card', [[p, 3]], () => { p.bdayYear = Math.floor(S.day / 360); return 'A small, kind gesture.'; }), C('Cake for the whole building', [[p, 6]].concat(all(S, 1, q => q !== p)), () => { p.bdayYear = Math.floor(S.day / 360); ts(S).forEach(q => { if (q !== p) L.addRel(S, p, q, 2); }); return 'Everyone sings in the stairwell.'; }, { cost: 25 }), C('Nothing', [[p, 0]], () => { p.bdayYear = Math.floor(S.day / 360); return 'Another day.'; })] },
    heartbreak: { cd: 200, when: (S, p) => !p.partner && p.age >= 20 && p.age <= 50, t: 'A broken heart', x: (S, p) => `${p.first} just went through a painful break-up and is moping around the stairwell.`,
      c: (S, d, p) => { const f = L.friendsOf ? L.friendsOf(S, p) : []; return [C('Send flowers', [[p, 5]], () => 'A little colour on a grey day.', { cost: 20 }), f.length ? C(`Tell ${f[0].first} to check on them`, [[p, 4], [f[0], 1]], () => { L.addRel(S, p, f[0], 4); return `${f[0].first} brings ice cream and a sad movie.`; }) : null, C('Give them space', [[p, 0]], () => 'Time heals.')].filter(Boolean); } },
    graduation: { cd: 300, when: (S, p) => job(p, 'student') && p.age >= 21, t: 'Graduation!', x: (S, p) => `${p.first} graduated! They'd like to hang a big banner from the window.`,
      c: (S, d, p) => [C('Hang it proudly', [[p, 5]].concat(all(S, 1, q => q !== p)), () => 'CONGRATS ' + p.first.toUpperCase() + '! flutters in the wind.'), C('No banners, sorry', [[p, -3]], () => 'They celebrate inside instead.')] }
  };
  L.STORIES = {};
  L.EV_EXTRA = L.EV_EXTRA || {};
  // other modules can add stories (and use the same helpers)
  L.storyKit = { C, next, all, nbs, has, job, P, pick, mood, pay, ts, sens };
  L.addStories = defs => Object.keys(defs).forEach(k => { ST[k] = defs[k]; reg(k); });
  const reg = k => {
    const def = ST[k];
    L.EV_EXTRA[k] = (S, d) => { const p = d.p ? P(S, d.p) : null; if (d.p && (!p || p.status !== 'tenant')) return null; return def.c(S, d, p); };
    L.STORIES[k] = { start(S, p) {
      const data = def.data ? def.data(S, p) : {}; if (!data) return; data.p = data.p || (p && p.id);
      (S.storyCd = S.storyCd || {})[k] = S.day + (def.cd || 200); S.lastEv = S.day;
      L._ev(S, k, def.t, def.x(S, p, data), ['a', 'b', 'c'], data);
    } };
  };
  Object.keys(ST).forEach(reg);
  // which stories could happen to tenant p right now (added to the random-event pool)
  L.storyOpts = function (S, p, opts) {
    Object.keys(ST).forEach(k => { const def = ST[k]; if (!def.when || (S.storyCd && S.storyCd[k] > S.day)) return; try { if (def.when(S, p)) opts.push(k); } catch (e) { } });
  };
  // follow-up chapters
  const oldTick = L.tick;
  L.tick = function (S) {
    const r = oldTick(S); if (S.over || !S.storyQ || !S.storyQ.length) return r;
    S.storyQ = S.storyQ.filter(x => { if (x.day > S.day) return true; const def = ST[x.k]; const p = x.data.p ? P(S, x.data.p) : null; if (x.data.p && (!p || p.status !== 'tenant')) return false; if (!ts(S).length) return false; L._ev(S, x.k, def.t, def.x(S, p, x.data), ['a'], x.data); return false; });
    return r;
  };
  // a viral building gets more letters
  const oldPost = L.postNotice;
  L.postNotice = function (S, ui, tier) { const r = oldPost.apply(this, arguments); const u = S.building.units[ui]; if (S.viral > S.day && u.notice) u.notice.arrivals.push(S.day + 2, S.day + 4); return r; };
})();
