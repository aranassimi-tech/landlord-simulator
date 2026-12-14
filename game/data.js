// Landlord Simulator — static game data (all money in USD)
var LL = (typeof globalThis !== 'undefined' ? globalThis : window).LL = {};

LL.COUNTRIES = {
  usa: {
    id: 'usa', name: 'USA', cur: 'USD', rate: 1, style: 'brownstone',
    fmt: n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'),
    first: ['James','Mary','Michael','Jennifer','David','Linda','Chris','Sarah','Daniel','Jessica','Matthew','Ashley','Anthony','Emily','Joshua','Amanda','Tyler','Megan','Brandon','Hannah','Kevin','Olivia','Jason','Madison','Ryan','Chloe','Marcus','Tanya','Luis','Maria','Jamal','Keisha','Derek','Brittany','Cody','Dolores','Walter','Gloria','Frank','Peggy','Hank','Shirley','Ethan','Ava','Noah','Mia','Logan','Zoe','Carlos','Rosa'],
    last: ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Wilson','Anderson','Taylor','Thomas','Moore','Jackson','Martin','Lee','Thompson','White','Harris','Clark','Lewis','Robinson','Walker','Young','Allen','King','Wright','Scott','Hill','Green','Adams','Baker','Nelson','Carter','Mitchell','Perez','Turner','Collins']
  },
  sweden: {
    id: 'sweden', name: 'Sweden', cur: 'SEK', rate: 9.46, style: 'swedish',
    fmt: n => (n < 0 ? '-' : '') + Math.abs(Math.round(n * 9.46)).toLocaleString('sv-SE') + ' kr',
    first: ['Erik','Anna','Lars','Maria','Karl','Eva','Johan','Karin','Anders','Sara','Per','Emma','Nils','Elin','Oskar','Ida','Lukas','Maja','Gustav','Wilma','Axel','Alice','Hugo','Ebba','Filip','Linnea','Viktor','Matilda','Leo','Astrid','Ali','Amira','Mohammed','Fatima','Bengt','Birgitta','Gunnar','Ingrid','Sven','Margareta','Olle','Gun','Isak','Saga','Elias','Frida','Albin','Tove','Kalle','Agnes'],
    last: ['Andersson','Johansson','Karlsson','Nilsson','Eriksson','Larsson','Olsson','Persson','Svensson','Gustafsson','Pettersson','Jonsson','Jansson','Hansson','Bengtsson','Lindberg','Lindqvist','Lindgren','Berg','Axelsson','Bergström','Lundberg','Lind','Lundgren','Mattsson','Berglund','Fredriksson','Sandberg','Henriksson','Forsberg','Sjöberg','Wallin','Engström','Eklund','Danielsson','Lundin','Håkansson','Björk','Holm','Nyström']
  }
};

// Traits. likes/dislikes: trait ids, or '*' for everyone, or 'NOISY'
LL.NOISY = ['night_owl', 'loud_music', 'party', 'dog'];
LL.TRAITS = {
  handy:      { name: 'Handy', base: 10, effect: 'Fixes small things in their own apartment for free', likes: ['*'], dislikes: [] },
  night_shift:{ name: 'Night shift', base: 2, effect: 'Sleeps in the daytime, hates daytime noise', likes: ['quiet'], dislikes: ['party', 'loud_music', 'dog'] },
  watchful:   { name: 'Watchful', base: 3, effect: 'Fewer break-ins and less vandalism', likes: ['quiet'], dislikes: ['party'] },
  good_cook:  { name: 'Good cook', base: 8, effect: 'Shares food, neighbours love it', likes: ['social'], dislikes: [] },
  loud_music: { name: 'Loud music', base: 5, effect: 'Music noise at night', likes: ['night_owl', 'party'], dislikes: ['quiet', 'night_shift'] },
  homebody:   { name: 'Homebody', base: 10, effect: 'Home all day, notices everything, needs quiet', likes: ['quiet'], dislikes: ['NOISY'] },
  rights:     { name: 'Knows their rights', base: 3, effect: 'Expects the contract followed to the letter', likes: [], dislikes: ['complainer'] },
  online:     { name: 'Online presence', base: 3, effect: 'Their mood boosts or wrecks your reputation', likes: ['social'], dislikes: [] },
  night_owl:  { name: 'Night owl', base: 12, effect: 'Loud late at night', likes: ['night_owl'], dislikes: ['early_bird', 'night_shift'] },
  early_bird: { name: 'Early bird', base: 10, effect: 'Up at 5am', likes: ['quiet'], dislikes: ['night_owl', 'party'] },
  party:      { name: 'Party animal', base: 8, effect: 'Throws parties, wears out the apartment', likes: ['social'], dislikes: ['quiet'] },
  quiet:      { name: 'Quiet type', base: 12, effect: 'Never causes trouble, complains about noise', likes: ['quiet'], dislikes: ['NOISY'] },
  social:     { name: 'Social butterfly', base: 10, effect: 'Raises the mood of everyone next door', likes: ['party'], dislikes: [] },
  gossip:     { name: 'Gossip', base: 8, effect: "Reveals neighbours' traits, spreads rumours", likes: ['social'], dislikes: ['quiet'] },
  neat:       { name: 'Neat freak', base: 8, effect: 'Apartment stays in great condition', likes: ['neat'], dislikes: ['messy', 'dog'] },
  messy:      { name: 'Messy', base: 8, effect: 'Apartment wears faster, attracts pests', likes: ['messy'], dislikes: ['neat'] },
  dog:        { name: 'Dog owner', base: 10, effect: 'Barking, wear on floors', likes: ['dog', 'cat'], dislikes: ['neat', 'allergic'] },
  cat:        { name: 'Cat owner', base: 10, effect: 'Quiet, but scratches', likes: ['dog', 'cat'], dislikes: ['allergic'] },
  allergic:   { name: 'Allergic', base: 6, effect: 'Unhappy next to pets and smoke', likes: [], dislikes: ['dog', 'cat', 'smoker'] },
  smoker:     { name: 'Smoker', base: 8, effect: 'Smell spreads, apartment loses value', likes: ['smoker'], dislikes: ['allergic', 'neat'] },
  green:      { name: 'Green thumb', base: 6, effect: 'Plants brighten the building', likes: ['green'], dislikes: [] },
  complainer: { name: 'Complainer', base: 6, effect: 'Complains over small things, reviews harshly', likes: [], dislikes: ['*'] },
  easygoing:  { name: 'Easygoing', base: 10, effect: 'Rarely unhappy, calms neighbours', likes: ['*'], dislikes: [] },
  forgetful:  { name: 'Forgetful', base: 6, effect: 'Pays rent late, never on purpose', likes: [], dislikes: [] },
  pinch:      { name: 'Penny-pincher', base: 6, effect: 'Haggles over rent, never misses a payment', likes: [], dislikes: [] }
};
LL.OPPOSITES = [['night_owl', 'early_bird'], ['neat', 'messy'], ['party', 'quiet'], ['complainer', 'easygoing'], ['forgetful', 'pinch']];

// Jobs. group: young 18-25, adult 26-64, senior 65+
LL.JOBS = {
  bizstaff:   { name: 'Shop worker', groups: {}, wage: [2800, 2800], fixed: 'social', mods: {}, voice: 'casual' },
  student:    { name: 'Student', groups: { young: 40 }, wage: [1500, 1500], fixed: 'night_owl', mods: { forgetful: 2, party: 2, pinch: .5 }, voice: 'casual' },
  cafe:       { name: 'Café worker', groups: { young: 22, adult: 3 }, wage: [2600, 2600], fixed: 'social', mods: {}, voice: 'casual' },
  apprentice: { name: 'Apprentice carpenter', groups: { young: 12 }, wage: [2500, 2500], fixed: 'handy', mods: { early_bird: 2, messy: 2 }, voice: 'plain' },
  carpenter:  { name: 'Carpenter', groups: { adult: 9 }, wage: [4500, 4500], fixed: 'handy', mods: { early_bird: 2, messy: 2 }, voice: 'plain', repair: 'wood' },
  plumber:    { name: 'Plumber', groups: { adult: 7 }, wage: [4800, 4800], fixed: 'handy', mods: { early_bird: 2, messy: 2 }, voice: 'plain', repair: 'plumbing' },
  electrician:{ name: 'Electrician', groups: { adult: 7 }, wage: [5000, 5000], fixed: 'handy', mods: { early_bird: 2, messy: 2 }, voice: 'plain', repair: 'electrical' },
  nurse:      { name: 'Nurse', groups: { adult: 10 }, wage: [5200, 5200], fixed: 'night_shift', mods: { neat: 2, easygoing: 2, party: .5 }, voice: 'formal' },
  police:     { name: 'Police officer', groups: { adult: 7 }, wage: [5000, 5000], fixed: 'watchful', mods: { early_bird: 2, dog: 2, smoker: .5 }, voice: 'formal' },
  chef:       { name: 'Chef', groups: { adult: 7 }, wage: [3500, 3500], fixed: 'good_cook', mods: { social: 2, smoker: 2 }, voice: 'plain' },
  dj:         { name: 'DJ / musician', groups: { young: 6, adult: 5 }, wage: [2000, 8000], unstable: true, fixed: 'loud_music', mods: { night_owl: 2.5, party: 2.5, smoker: 2, early_bird: .3 }, voice: 'casual' },
  it:         { name: 'Remote IT worker', groups: { adult: 11 }, wage: [7000, 7000], fixed: 'homebody', mods: { cat: 2.5, quiet: 2, social: .5 }, voice: 'formal' },
  lawyer:     { name: 'Lawyer', groups: { adult: 6 }, wage: [9000, 9000], fixed: 'rights', mods: { neat: 2, complainer: 2, forgetful: .5 }, voice: 'formal' },
  influencer: { name: 'Influencer', groups: { young: 6, adult: 3 }, wage: [500, 12000], unstable: true, fixed: 'online', mods: { social: 2.5, party: 2, quiet: .3 }, voice: 'casual' },
  media:      { name: 'Media manager', groups: { young: 3, adult: 6 }, wage: [6500, 6500], fixed: 'social', mods: { online: 2, party: 1.5, quiet: .5 }, voice: 'formal' },
  film:       { name: 'Film worker', groups: { young: 5, adult: 4 }, wage: [2500, 8000], unstable: true, fixed: 'night_owl', mods: { party: 2, smoker: 1.5, messy: 1.5, early_bird: .3 }, voice: 'casual' },
  bizowner:   { name: 'Business owner', groups: {}, wage: [5000, 5000], fixed: 'social', mods: {}, voice: 'formal' },
  unemployed: { name: 'Unemployed', groups: { young: 8, adult: 9 }, wage: [1500, 1500], fixed: 'homebody', mods: { gossip: 2, forgetful: 2, pinch: .5 }, voice: 'plain' },
  retiree:    { name: 'Retiree', groups: { senior: 80 }, wage: [2400, 2400], fixed: 'quiet', mods: { gossip: 2.5, cat: 2, pinch: 2 }, voice: 'warm' },
  rhandyman:  { name: 'Retired handyman', groups: { senior: 20 }, wage: [2600, 2600], fixed: 'handy', mods: { complainer: 2, early_bird: 2 }, voice: 'warm', repair: 'wood' }
};
LL.AGE_MODS = {
  young: { party: 2.5, night_owl: 2, messy: 2, early_bird: .5, green: .5 },
  adult: { dog: 2, neat: 2, early_bird: 2, party: .5 },
  senior: { early_bird: 3, quiet: 3, green: 3, complainer: 2.5, gossip: 2.5, party: .3, night_owl: .3, loud_music: .3 }
};

LL.LANDLORD_TRAITS = {
  handy:      { name: 'Handy', effect: 'Fix wood, furniture and appliances yourself', fixes: ['wood', 'appliance'] },
  plumbing:   { name: 'Plumbing know-how', effect: 'Fix water problems yourself', fixes: ['plumbing'] },
  electrical: { name: 'Electrical know-how', effect: 'Fix power and lighting yourself', fixes: ['electrical'] },
  charming:   { name: 'Charming', effect: 'Complaints and requests settle more easily' },
  negotiator: { name: 'Negotiator', effect: '15% cheaper running costs and repair companies' },
  strict:     { name: 'Strict', effect: 'Less late rent, but tenants like you a little less' },
  easygoing:  { name: 'Easygoing', effect: 'Tenants like you more, but pay late more often' },
  night_owl:  { name: 'Night owl', effect: 'Lifestyle: matters if you live in the building', asTrait: 'night_owl' },
  early_bird: { name: 'Early bird', effect: 'Lifestyle: matters if you live in the building', asTrait: 'early_bird' },
  dog:        { name: 'Dog owner', effect: 'Lifestyle: matters if you live in the building', asTrait: 'dog' }
};

LL.SIZES = { s: { name: 'Studio', rent: 650 }, b1: { name: '1-bedroom', rent: 1100 }, b2: { name: '2-bedroom', rent: 1650 }, b3: { name: '3-bedroom', rent: 2200 }, b4: { name: '4-bedroom', rent: 2700 }, room: { name: 'Room', rent: 400 }, loft: { name: 'Loft', rent: 1800 } };
LL.BUILDINGS = {
  // rows: apartments per floor from the ground up; stair: inside (stairwell) or outside (external stairs)
  small:  { name: 'Small house', rows: [1, 1], stair: 'outside', mix: ['b2', 'b2'], balconies: [], price: 280000, wear: 1, note: 'Safe first building' },
  fixer:  { name: 'Old fixer-upper', rows: [3, 3], stair: 'inside', mix: ['s', 's', 'b1', 's', 's', 'b1'], balconies: [5], rickety: true, price: 290000, wear: 1.9, rentMult: .9, repairMult: 1.5, note: 'Cheap, but things break constantly, repairs cost extra and rents are lower' },
  town:   { name: 'Townhouse', rows: [2, 2], stair: 'inside', mix: ['b1', 'b1', 'b2', 'b2'], balconies: [2, 3], price: 560000, wear: 1, note: 'Balanced' },
  block:  { name: 'Apartment block', rows: [3, 3, 2], stair: 'inside', mix: ['s', 'b1', 's', 'b1', 'b1', 'b1', 'b2', 'b2'], balconies: [6, 7], price: 800000, wear: 1.1, note: 'Most income and most drama' },
  // V3 building pool: unlock = landlord level needed to see it in the market (rare listings can show up a few levels early)
  duplex:    { name: 'Duplex', rows: [2], stair: 'outside', mix: ['b1', 'b2'], balconies: [], price: 300000, wear: 1, unlock: 3, sharedWall: true, note: 'One shared wall: how the two tenants get along decides everything' },
  villa:     { name: 'Garden villa', rows: [2], stair: 'outside', mix: ['b2', 's'], balconies: [], price: 450000, wear: .9, unlock: 4, built: { out: { garden: 1 } }, note: 'A big family home plus a granny flat, with its own garden' },
  student:   { name: 'Student house', rows: [3, 3], stair: 'inside', mix: ['room', 'room', 'room', 'room', 'room', 'room'], balconies: [], price: 330000, wear: 1.3, unlock: 6, magnet: 'students', note: 'Six rooms: mostly students apply, short leases and lots of parties' },
  victorian: { name: 'Victorian conversion', rows: [3, 2], stair: 'inside', mix: ['b1', 'b2', 's', 'b1', 'b2'], balconies: [4], price: 520000, wear: 1.2, unlock: 8, rentMult: 1.15, oldPipes: true, note: 'High ceilings and charm: higher rent, but old pipes' },
  seniors:   { name: "Seniors' residence", rows: [2, 2, 2], stair: 'inside', mix: ['b1', 'b1', 'b1', 'b1', 'b1', 'b1'], balconies: [4, 5], price: 560000, wear: .9, unlock: 10, rentMult: .8, magnet: 'seniors', quiet: true, built: { up: { elevator: 1 } }, note: 'Mostly retirees apply: modest rents, quiet, long leases, elevator included' },
  loft:      { name: 'Loft warehouse', rows: [2, 2], stair: 'inside', mix: ['loft', 'loft', 'loft', 'loft'], balconies: [], price: 900000, wear: 1, unlock: 13, magnet: 'creatives', note: 'Four huge open-plan lofts that draw DJs, influencers and creatives' },
  walkup:    { name: 'Brick walk-up', rows: [4, 3, 3], stair: 'inside', mix: ['s', 's', 'b1', 'b1', 's', 'b1', 'b2', 's', 'b1', 'b2'], balconies: [7, 9], price: 950000, wear: 1.1, unlock: 16, noLift: true, note: 'Ten apartments and no elevator: the top floors get grumpy' },
  courtyard: { name: 'Courtyard building', rows: [4, 4, 4], stair: 'inside', mix: ['s', 'b1', 'b1', 's', 'b1', 'b2', 'b2', 'b1', 's', 'b1', 'b2', 'b1'], balconies: [8, 11], price: 1400000, wear: 1.05, unlock: 20, built: { out: { garden: 1 } }, together: true, note: 'Twelve homes around a shared courtyard: parties reach everyone' },
  tower:     { name: 'Tower block', rows: [4, 4, 4, 4], stair: 'inside', mix: ['s', 'b1', 'b1', 's', 'b1', 'b2', 'b2', 'b1', 's', 'b1', 'b2', 'b1', 'b1', 'b2', 'b2', 'b1'], balconies: [12, 15], price: 2000000, wear: 1.15, unlock: 25, built: { up: { elevator: 1, secdoor: 1 } }, note: 'Late game: huge income, but elevator and security headaches' }
};
LL.AREAS = {
  centre:    { name: 'City centre', mult: 1.4, bias: { young: 1.5, adult: 1.2, senior: .5, it: 2, lawyer: 2, influencer: 2 } },
  suburbs:   { name: 'Suburbs', mult: 1.0, bias: { adult: 1.4 } },
  outskirts: { name: 'Outskirts', mult: .75, bias: { young: 1.3, senior: 1.6, student: 2, retiree: 1.5, unemployed: 1.5 } }
};
LL.START_SAVINGS = 40000;
LL.LOAN_OFFERS = [
  { amount: 260000, rate: 5.0, years: 30, label: 'Small' },
  { amount: 520000, rate: 5.5, years: 30, label: 'Medium' },
  { amount: 800000, rate: 6.0, years: 30, label: 'Large' }
];
LL.NOTICES = {
  basic:    { name: 'Basic', cost: 50, n: [2, 3] },
  standard: { name: 'Standard', cost: 150, n: [4, 5] },
  premium:  { name: 'Premium', cost: 400, n: [6, 8] }
};
LL.LIVING_COST = 600;
LL.LEASES = [6, 12, 24];

LL.PROBLEMS = {
  plumbing:   { name: 'Water leak', kind: 'plumbing', icon: 'drip', mood: 3 },
  electrical: { name: 'Power out', kind: 'electrical', icon: 'spark', mood: 3 },
  wood:       { name: 'Broken door', kind: 'wood', icon: 'door', mood: 1.5 },
  appliance:  { name: 'Broken fridge', kind: 'appliance', icon: 'box', mood: 2 },
  heating:    { name: 'No heating', kind: 'heating', icon: 'cold', mood: 3 },
  balcony:    { name: 'Loose balcony railing', kind: 'wood', icon: 'door', mood: 2, balconyOnly: true }
};
LL.REPAIR = { slow: { cost: 150, days: 5 }, fast: { cost: 400, days: 1 }, self: { days: 3 }, tenant: { cost: 50, days: 2 } };

// Letter hint phrases per trait (shown in application letters)
LL.HINTS = {
  handy: ['I can fix most things myself, so I won\'t bother you over small stuff.', 'I always have my toolbox handy.'],
  night_shift: ['I work odd hours, so I sleep during the day.', 'My shifts are mostly nights.'],
  watchful: ['I keep an eye on things around where I live.', 'I notice when something is off in a building.'],
  good_cook: ['I love cooking for people.', 'Neighbours usually end up tasting my food.'],
  loud_music: ['Music is my whole life.', 'I make music, mostly at home.'],
  homebody: ['I spend most of my time at home.', 'I\'m home most days, so I\'ll always be around.'],
  rights: ['I read contracts carefully.', 'I expect everything in writing.'],
  online: ['I share my life with a lot of followers.', 'My followers love seeing where I live.'],
  night_owl: ['I\'m most alive after midnight.', 'I\'m not really a morning person.'],
  early_bird: ['I\'m up before the sun, every day.', 'I go to bed early and wake up early.'],
  party: ['I love having friends over.', 'Weekends are for having people round.'],
  quiet: ['I live a calm and quiet life.', 'You will hardly notice I\'m there.'],
  social: ['I like getting to know my neighbours.', 'I\'m a people person.'],
  gossip: ['I always know what\'s going on around me.', 'I like a good chat with the neighbours.'],
  neat: ['I keep my home spotless.', 'Everything has its place with me.'],
  messy: ['I\'m a bit relaxed about cleaning, honestly.', 'My place is lived-in, let\'s say.'],
  dog: ['My best friend has four legs and a tail.', 'I hope a walk-loving companion is OK.'],
  cat: ['I come with a furry roommate who purrs.', 'My cat is very well behaved.'],
  allergic: ['I\'m quite sensitive to animals and smoke.', 'I have some allergies.'],
  smoker: ['I enjoy a cigarette on the balcony now and then.', 'I\'m a smoker, but a considerate one.'],
  green: ['I bring a lot of plants wherever I go.', 'I love gardening.'],
  complainer: ['I have high standards for where I live.', 'I will tell you when something isn\'t right.'],
  easygoing: ['I\'m pretty relaxed about most things.', 'I\'m easy to get along with.'],
  forgetful: ['I\'m a bit scatterbrained sometimes.', 'I sometimes lose track of dates.'],
  pinch: ['I\'m careful with my money.', 'I always pay, but I like a good deal.']
};
const jn = j => (/^[AEIOU]/.test(j) ? 'an ' : 'a ') + j.toLowerCase().replace(/\bdj\b/, 'DJ').replace(/\bit\b/, 'IT');
LL.VOICES = {
  casual: { hi: ['Hey!', 'Hi there!', 'Yo!'], intro: (p, j) => `I'm ${p.first}, ${p.age}. ${j === 'Student' ? 'Studying full time' : j === 'Unemployed' ? 'Between jobs right now' : 'Working as ' + jn(j)}.`, bye: ['Hit me up!', 'Hope to hear from you :)', 'Cheers!'] },
  formal: { hi: ['Dear landlord,', 'Good day,'], intro: (p, j) => `My name is ${p.first} ${p.last}. I am ${p.age} years old and work as ${jn(j)}.`, bye: ['Kind regards,', 'Sincerely,'] },
  plain:  { hi: ['Hello,', 'Hi,'], intro: (p, j) => `I'm ${p.first} ${p.last}, ${p.age}. ${j === 'Unemployed' ? 'I am looking for work at the moment' : 'I work as ' + jn(j)}.`, bye: ['Thanks,', 'Best,'] },
  warm:   { hi: ['Hello dear,', 'Good morning,'], intro: (p, j) => `My name is ${p.first} ${p.last} and I am ${p.age}. I'm ${j === 'Retiree' ? 'retired now' : 'a retired handyman'}.`, bye: ['Warm wishes,', 'All the best,'] }
};
LL.MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
