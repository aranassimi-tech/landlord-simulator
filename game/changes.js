// Landlord Simulator — what's new: shown when you tap the version text. One entry per build (the build number is the
// commit count on main once the change is pushed), newest first; the date groups builds. Start each line with
// Added, Fixed, Changed or Removed. Keep lines short.
LL.CHANGES = [
  { b: 75, d: '15 Dec 2026', items: ['Added: each basement room has its own perk: less mess (laundry), commuters stay (bike room), tenants stay (storage), neighbours bond (sauna), fitter tenants (gym), fewer noise complaints (party room) and free fixes by handy tenants (workshop)', 'Added: 21 basement events, from a stolen bike to a sauna club', 'Added: higher room levels make good events likelier and breakdowns rarer; Deluxe rooms have their own events'] },
  { b: 74, d: '15 Dec 2026', items: ['Added: tap a built basement room to open it and upgrade it: Basic, Good, then Deluxe', 'Added: each level gives more rent and mood, and gets new walls, floor and lights', 'Added: an apartment button in the lease renewal chat shows the building with their home marked; tap to come back', 'Changed: the apartment chip on other events works the same way'] },
  { b: 73, d: '15 Dec 2026', items: ['Changed: the reminder envelope now shows in the tenant\'s own screen, not on the list cards'] },
  { b: 72, d: '15 Dec 2026', items: ['Changed: reminding a tenant who owes rent now escalates: a friendly reminder, then a formal notice with a late fee, then a final warning', 'Added: after an ignored final warning you can evict for unpaid rent, whatever the amount', 'Added: tenants you have reminded show an envelope on their card, with one mark per step', 'Added: the reminder button shows how many days until you can use it again'] },
  { b: 71, d: '15 Dec 2026', items: ['Fixed: after an update, phones could show the new game with an old layout (unstyled skill bubble, old buttons); the game now reloads itself once to get matching files'] },
  { b: 70, d: '15 Dec 2026', items: ['Fixed: tapping your player card opens your profile again; the tree icon opens the skill tree', 'Fixed: the X on the Providers tab in Money didn\'t close it', 'Fixed: every X now closes its page, even if something went wrong while opening it', 'Fixed: tapping an empty basement space while builders were busy downstairs did nothing; the room picker now always opens', 'Fixed: basement rooms with a broken position in old saves are put back in place', 'Changed: the rent hint under the price is now a slim meter from loved to too high'] },
  { b: 69, d: '15 Dec 2026', items: ['Added: a skill tree icon on your player card; it lights up with a badge when you have points'] },
  { b: 68, d: '15 Dec 2026', items: ['Changed: tap your level to open the skill tree; a red badge shows points to spend', 'Changed: tap a skill to read about it in a bubble and learn it from there', 'Changed: the skill tree fills the whole sheet', 'Changed: your profile moved to the Menu', 'Removed: the separate skill tree button'] },
  { b: 67, d: '15 Dec 2026', items: ['Added: tenants who owe rent show the unpaid amount on their card in the Tenants and Building tabs'] },
  { b: 66, d: '14 Dec 2026', items: ['Added: pick where each basement room goes: tap an empty space in the basement', 'Added: basement rooms can be 1, 2 or 3 spaces wide; wider rooms cost more and do more', 'Added: redesign the house sign for a fee: plate style, colours, where it sits, and a name sign over the door, on the roof or lit up', 'Added: a neon plate that glows at night', 'Changed: the house number only shows in the outside view'] },
  { b: 65, d: '14 Dec 2026', items: ['Added: a house number by the main door, in each building\'s own style (above the door on classic buildings)', 'Added: tap the house number to see the building\'s name', 'Added: set the house number where you name the building', 'Changed: the name sign on the building is gone', 'Changed: the outside view shows the street again; a basement only shows as small cellar windows'] },
  { b: 64, d: '14 Dec 2026', items: ['Added: basements, which many buildings have and others can dig', 'Added: basement rooms: laundry, bike room, storage units, sauna, gym, party room and workshop', 'Changed: with a basement, the laundry and bike room move down there'] },
  { b: 63, d: '14 Dec 2026', items: ['Changed: laundry room and bike room are now buildings in the yard', 'Changed: the elevator has a moving cabin and a roof machine room', 'Changed: the security door has a camera'] },
  { b: 62, d: '14 Dec 2026', items: ['Added: Businesses tab in the bottom bar (from level 10)', 'Changed: Market moved back into the Building tab as a Move button'] },
  { b: 61, d: '14 Dec 2026', items: ['Added: combine two empty neighbouring apartments, or split one in two', 'Added: 3-bedroom and 4-bedroom apartments'] },
  { b: 60, d: '14 Dec 2026', items: ['Fixed: people and kids stand still while the game is paused'] },
  { b: 59, d: '14 Dec 2026', items: ['Changed: What\'s new lines say what was added or fixed'] },
  { b: 58, d: '14 Dec 2026', items: ["Changed: What's new is sorted by build"] },
  { b: 56, d: '14 Dec 2026', items: ['Changed: businesses unlock from level 10 to 20'] },
  { b: 55, d: '14 Dec 2026', items: ['Added: Market tab in the bottom bar', 'Changed: tidier Building tab with quick stats, four tiles and apartments', 'Changed: Settings moved to their own page in the menu'] },
  { b: 54, d: '14 Dec 2026', items: ['Changed: new market with a compact list; tap a building for details', 'Added: your budget shows cash plus what your building sells for', 'Added: buy and sell yours in one go, or reserve for 30 days'] },
  { b: 53, d: '14 Dec 2026', items: ['Changed: new loan tab; pay back any amount with a slider', 'Added: bank trust; pay on time for better loan offers', 'Added: three new loan offers every 6 months', "Added: tap the version text to see what's new"] },
  { b: 52, d: '14 Dec 2026', items: ['Changed: rent mood shown as hearts and bolts'] },
  { b: 51, d: '14 Dec 2026', items: ['Added: applicants can ask for changes to your lease terms', 'Changed: rent has no limits; high rent upsets tenants fast', 'Added: run-down buildings look run-down; repaint to freshen up'] },
  { b: 50, d: '14 Dec 2026', items: ['Added: locked businesses show when they unlock'] },
  { b: 48, d: '14 Dec 2026', items: ['Added: businesses! Rent out or run your own'] },
  { b: 37, d: '13 Dec 2026', items: ['Added: rename your building', 'Added: apartments go dark during power cuts'] },
  { b: 32, d: '13 Dec 2026', items: ['Added: condition info screen and pest control'] },
  { b: 28, d: '13 Dec 2026', items: ['Added: Giant Cat Week in leap years'] }
];
